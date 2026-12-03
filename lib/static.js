/* Service des fichiers du site, optimisé :
   - tout est chargé en mémoire au démarrage et compressé une fois (brotli + gzip) ;
   - chaque page reçoit la version du site (?v=…) sur ses CSS/JS : cache d'un an côté téléphone,
     et les nouvelles versions sont prises tout de suite après une mise à jour ;
   - le design choisi (cookie kq_design=k2) est appliqué directement dans la page : plus de flash. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary',
};
const COMPRESSIBLE = /\.(html|css|js|json|webmanifest|svg|txt|glb)$/;

function createStatic(dir, { onPage } = {}) {
  const files = new Map();
  const walk = (d, base) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const abs = path.join(d, e.name), url = base + '/' + e.name;
      if (e.isDirectory()) walk(abs, url);
      else files.set(url, { abs, ext: path.extname(e.name).toLowerCase(), buf: fs.readFileSync(abs) });
    }
  };
  walk(dir, '');
  const h = crypto.createHash('sha1');
  for (const url of [...files.keys()].sort()) h.update(url).update(files.get(url).buf);
  const build = h.digest('hex').slice(0, 10);

  const pack = (buf, ext) => {
    const o = { raw: buf, etag: crypto.createHash('sha1').update(buf).digest('base64url').slice(0, 16), type: TYPES[ext] || 'application/octet-stream' };
    if (COMPRESSIBLE.test(ext) && buf.length > 600) {
      o.br = zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10 } });
      o.gz = zlib.gzipSync(buf, { level: 9 });
    }
    return o;
  };

  const HEAD = [
    `<meta name="kq-build" content="${build}">`,
    '<link rel="manifest" href="/manifest.webmanifest">',
    '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">',
    '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="Kahootique">',
    '<link rel="preload" href="/fonts/montserrat-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="preload" href="/fonts/montserrat-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin>',
  ].join('');
  function renderPage(buf, k2) {
    let s = buf.toString('utf8');
    s = s.replace(/(href|src)="(\/(?:css|js)\/[^"?#]+)"/g, `$1="$2?v=${build}"`);
    s = s.replace('src="/socket.io/socket.io.js"', 'src="/socket.io/socket.io.min.js"'); // client socket.io minifié (47 Ko au lieu de 150)
    s = s.replace(/<link rel="icon"[^>]*>/, '<link rel="icon" type="image/png" href="/icons/favicon-64.png">');
    s = s.replace('</head>', HEAD + '</head>');
    if (k2) {
      s = s.replace(/<html([^>]*)>/, (m, a) => (/class="/.test(a) ? m.replace('class="', 'class="k2 ') : `<html${a} class="k2">`));
      s = s.replace(/(<link rel="stylesheet" href="\/css\/app\.css\?v=[^"]+">)/, `$1<link rel="stylesheet" href="/css/k2.css?v=${build}">`);
      s = s.replace(/<meta name="theme-color" content="[^"]*">/, '<meta name="theme-color" content="#146c2e">');
    }
    return Buffer.from(s);
  }

  const cache = new Map();
  function serve(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    let p;
    try { p = decodeURIComponent(req.path); } catch { return next(); }
    if (p.includes('\0') || p.includes('..')) return next();
    if (p.endsWith('/')) p += 'index';
    const f = files.get(p) || files.get(p + '.html') || files.get(p + '/index.html');
    if (!f) return next();
    const page = f.ext === '.html';
    let key = f.abs, o;
    if (page) {
      const k2 = true; // le nouveau design est celui de tout le monde
      key += k2 ? '|k2' : '';
      o = cache.get(key) || cache.set(key, pack(renderPage(f.buf, k2), '.html')).get(key);
      if (onPage) onPage(req);
    } else {
      o = cache.get(key) || cache.set(key, pack(f.buf, f.ext)).get(key);
    }
    const ae = String(req.headers['accept-encoding'] || '');
    const enc = o.br && /\bbr\b/.test(ae) ? 'br' : o.gz && /\bgzip\b/.test(ae) ? 'gzip' : '';
    const body = enc === 'br' ? o.br : enc === 'gzip' ? o.gz : o.raw;
    const etag = `"${o.etag}${enc ? '-' + enc : ''}"`;
    res.setHeader('Content-Type', o.type);
    res.setHeader('ETag', etag);
    if (o.br) res.setHeader('Vary', page ? 'Accept-Encoding, Cookie' : 'Accept-Encoding');
    else if (page) res.setHeader('Vary', 'Cookie');
    const versioned = /[?&]v=/.test(req.url);
    res.setHeader('Cache-Control', page || p === '/sw.js' ? 'no-cache'
      : versioned ? 'public, max-age=31536000, immutable'
        : /^\/(fonts|icons|3d)\//.test(p) ? 'public, max-age=2592000' : 'public, max-age=3600');
    if (req.headers['if-none-match'] === etag) { res.statusCode = 304; return res.end(); }
    if (enc) res.setHeader('Content-Encoding', enc);
    res.setHeader('Content-Length', body.length);
    res.end(req.method === 'HEAD' ? undefined : body);
  }
  return { serve, build, count: files.size };
}

module.exports = { createStatic };
