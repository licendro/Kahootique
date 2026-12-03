/* Kahootique - outils partagés */
/* Nouveau design : choisi avec /nouveau (retour : /ancien). Le serveur l'applique directement grâce au cookie kq_design. */
(function () {
  try {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="kq-build"]'), v = meta ? '?v=' + meta.content : '';
    const q = new URLSearchParams(location.search).get('design');
    if (q === 'nouveau') localStorage.setItem('kq:design', 'k2');
    if (q === 'ancien') { localStorage.removeItem('kq:design'); document.cookie = 'kq_design=; Path=/; Max-Age=0; SameSite=Lax'; }
    if (root.classList.contains('k2')) localStorage.setItem('kq:design', 'k2');
    const k2 = true; // nouveau design pour tout le monde
    // anciens téléphones (réglage gardé seulement dans le téléphone) : on pose le cookie pour les prochaines pages
    if (k2 && !/(?:^|;\s*)kq_design=k2/.test(document.cookie)) document.cookie = 'kq_design=k2; Path=/; Max-Age=31536000; SameSite=Lax';
    if (k2 && !root.classList.contains('k2')) { root.classList.add('k2'); document.write(`<link rel="stylesheet" href="/css/k2.css${v}">`); }
    if (k2) {
      if (sessionStorage.getItem('k2drop')) { sessionStorage.removeItem('k2drop'); root.classList.add('k2-drop'); }
      // ambiance hiver sur tout le site : neige, guirlande ; pas de screamer
      document.addEventListener('DOMContentLoaded', () => {
        if (window.K) K.maybeScare = () => false;
        // précharge le sanglier 3D (gardé en cache sur le téléphone par le service worker)
        if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
        const busyPage = /^\/(play|host|solo|remote)/.test(location.pathname); // pages de jeu : rien qui consomme
        if (!busyPage && !window.Boar3D && !document.getElementById('boar3d')) { const sc = document.createElement('script'); sc.id = 'boar3d'; sc.src = '/js/boar3d.min.js' + v; sc.async = true; document.head.append(sc); }
        const snow = document.createElement('div'); snow.className = 'k2-snow'; snow.setAttribute('aria-hidden', 'true');
        let h = '';
        for (let i = 0; i < (matchMedia('(min-width: 820px)').matches ? 22 : 14); i++) h += `<i style="left:${Math.random() * 100}%;--s:${3 + Math.random() * 6}px;--d:${7 + Math.random() * 9}s;animation-delay:-${Math.random() * 16}s;--x:${(Math.random() - .5) * 80}px"></i>`;
        snow.innerHTML = h;
        const lights = document.createElement('div'); lights.className = 'k2-lights'; lights.setAttribute('aria-hidden', 'true');
        lights.innerHTML = '<i></i>'.repeat(14);
        document.body.append(...(busyPage ? [lights] : [snow, lights]));
      });
    }
  } catch {}
})();
/* En direct : nouvelle version du site, annonces de l'animateur, redémarrage du serveur */
(function () {
  const meta = document.querySelector('meta[name="kq-build"]');
  const BUILD = meta ? meta.content : '';
  let updateShown = false, waiting = false;
  const el = (cls, html) => { const d = document.createElement('div'); d.className = 'kq-bar ' + cls; d.innerHTML = html; document.body.append(d); return d; };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function newVersion() {
    if (updateShown) return;
    updateShown = true;
    const b = el('kq-update', '🆕 Le site a été mis à jour <button type="button">Recharger</button>');
    b.querySelector('button').onclick = () => location.reload();
  }
  function annonce(a) {
    const old = document.querySelector('.kq-annonce');
    if (!a) { if (old) old.remove(); return; }
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem('kq:annonces') || '[]'); } catch {}
    if (seen.includes(a.id) || (old && old.dataset.id === a.id)) return;
    if (old) old.remove();
    const b = el('kq-annonce', `📣 <span>${esc(a.text)}</span><button type="button" aria-label="Fermer">✕</button>`);
    b.dataset.id = a.id;
    b.querySelector('button').onclick = () => { b.remove(); try { localStorage.setItem('kq:annonces', JSON.stringify([...seen, a.id].slice(-30))); } catch {} };
    if (window.K && K.beep) { K.beep(660, .1, 'triangle', .05); setTimeout(() => K.beep(990, .14, 'triangle', .05), 120); }
  }
  // questionnaire d'améliorations lancé par l'admin
  function sondage(q) {
    const old = document.querySelector('.kq-sondage');
    if (!q) { if (old) old.remove(); return; }
    let done = [];
    try { done = JSON.parse(localStorage.getItem('kq:sondages') || '[]'); } catch {}
    if (done.includes(q.id) || (old && old.dataset.id === q.id) || sessionStorage.getItem('kq:sondage-later') === q.id) return;
    if (old) old.remove();
    const b = document.createElement('form'); b.className = 'kq-sondage'; b.dataset.id = q.id;
    b.innerHTML = `<b>💡 ${esc(q.question)}</b><small>Ta réponse aide à améliorer le site. Propose ce que tu veux.</small>
      <textarea maxlength="600" rows="3" placeholder="Ton idée, ce qui manque, ce qui ne marche pas…" required></textarea>
      <p class="kq-s-err"></p><div><button type="button" class="kq-s-later">Plus tard</button><button type="submit">Envoyer</button></div>`;
    const remember = () => { try { localStorage.setItem('kq:sondages', JSON.stringify([...done, q.id].slice(-30))); } catch {} };
    b.querySelector('.kq-s-later').onclick = () => { try { sessionStorage.setItem('kq:sondage-later', q.id); } catch {} b.remove(); };
    b.onsubmit = async e => {
      e.preventDefault();
      const ta = b.querySelector('textarea'), btn = b.querySelector('[type=submit]'); btn.disabled = true;
      let nom = ''; try { nom = JSON.parse(localStorage.getItem('kq:lastName') || '""'); } catch {}
      try {
        const r = await fetch('/api/sondage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: q.id, texte: ta.value, nom }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok && r.status !== 429 && r.status !== 410) throw new Error(j.error || 'Envoi impossible');
        remember(); b.innerHTML = '<b>🐗 Merci ! Ton idée est bien arrivée.</b>'; setTimeout(() => b.remove(), 2200);
      } catch (x) { btn.disabled = false; b.querySelector('.kq-s-err').textContent = x.message; }
    };
    document.body.append(b);
  }
  async function check() {
    try {
      const r = await fetch('/api/live', { cache: 'no-store' });
      if (!r.ok) return false;
      const j = await r.json();
      if (BUILD && j.build && j.build !== BUILD) newVersion();
      annonce(j.annonce);
      sondage(j.sondage);
      return true;
    } catch { return false; }
  }
  // le serveur va redémarrer (mise à jour) : on attend son retour puis on recharge tout seul
  function waitRestart() {
    if (waiting) return;
    waiting = true;
    el('kq-restart', '<b>🔄 Mise à jour du site…</b><span>La page se recharge toute seule dans quelques secondes.</span>');
    setTimeout(() => { const t = setInterval(async () => { if (await check() || updateShown) { clearInterval(t); location.reload(); } }, 1500); }, 1500);
  }
  if (window.io) {
    const orig = window.io;
    const wrapped = function (...a) { const s = orig.apply(this, a); s.on('server:restart', waitRestart); s.on('annonce', annonce); s.on('sondage', sondage); return s; };
    Object.assign(wrapped, orig);
    window.io = wrapped;
  }
  setTimeout(check, 2500);
  setInterval(() => { if (!document.hidden) check(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
})();
(function () {
  const SHAPES = [
    '<svg class="shape" viewBox="0 0 32 32"><path d="M16 4 L29 27 L3 27 Z"/></svg>',
    '<svg class="shape" viewBox="0 0 32 32"><path d="M16 2 L30 16 L16 30 L2 16 Z"/></svg>',
    '<svg class="shape" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13"/></svg>',
    '<svg class="shape" viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="2"/></svg>',
  ];
  const K = {
    SHAPES,
    $: s => document.querySelector(s),
    $$: s => [...document.querySelectorAll(s)],
    /** crée un élément : K.h('div.cls#id', {attrs}, enfants...) - le texte est toujours échappé */
    h(tag, attrs, ...kids) {
      const m = tag.match(/^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i) || [];
      const el = document.createElement(m[1] || 'div');
      (m[2] || '').replace(/([.#])([\w-]+)/g, (_, t, v) => { if (t === '.') el.classList.add(v); else el.id = v; });
      if (attrs) for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
        else if (k === 'html') el.innerHTML = v;      // réservé au code interne (formes SVG)
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else el.setAttribute(k, v === true ? '' : v);
      }
      for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
      return el;
    },
    shape(i) { const t = document.createElement('template'); t.innerHTML = SHAPES[i % 4]; return t.content.firstChild; },
    toast(msg, ms = 2600) {
      let t = document.getElementById('toast');
      if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
      t.textContent = msg; t.classList.add('show');
      clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
    },
    store: {
      get(k, d) { try { const v = localStorage.getItem('kq:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
      set(k, v) { try { localStorage.setItem('kq:' + k, JSON.stringify(v)); } catch {} },
      del(k) { try { localStorage.removeItem('kq:' + k); } catch {} },
    },
    /* décalage d'horloge client/serveur pour des chronos synchronisés */
    offset: 0,
    sync(serverNow) {
      if (!serverNow) return;
      const o = serverNow - Date.now();
      // on garde le plus grand décalage observé (latence la plus faible) en lissant
      K.offset = K._synced ? (Math.abs(o - K.offset) > 2000 ? o : K.offset * 0.7 + o * 0.3) : o;
      K._synced = true;
    },
    serverNow() { return Date.now() + K.offset; },
    remainingMs(st) { return st.paused ? st.remaining : Math.max(0, st.endsAt - K.serverNow()); },
    async api(url, opts = {}) {
      const r = await fetch(url, {
        method: opts.method || 'GET',
        headers: { 'content-type': 'application/json', ...(opts.headers || {}) },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || ('Erreur ' + r.status));
      return data;
    },
    emit(socket, ev, data) {
      return new Promise(res => {
        let done = false;
        const t = setTimeout(() => { if (!done) { done = true; res({ error: 'Pas de réponse du serveur' }); } }, 8000);
        socket.emit(ev, data, r => { if (!done) { done = true; clearTimeout(t); res(r || {}); } });
      });
    },
    /* petits sons (WebAudio, sans fichier) */
    _ac: null,
    beep(freq = 660, dur = 0.08, type = 'square', vol = 0.05) {
      try {
        if (K.muted) return;
        // pas encore touché la page : le navigateur interdit le son, on n'essaie même pas
        if (!K._ac && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        K._ac = K._ac || new (window.AudioContext || window.webkitAudioContext)();
        if (K._ac.state === 'suspended') K._ac.resume();
        const ac = K._ac, o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = freq; g.gain.value = vol;
        o.connect(g); g.connect(ac.destination);
        o.start(); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur); o.stop(ac.currentTime + dur + 0.02);
      } catch {}
    },
    /* tic-tac du chrono : 1 tic par seconde, puis de plus en plus vite à la fin, et un gong à zéro.
       getMs() renvoie le temps restant en ms, null en pause, false pour arrêter. Renvoie une fonction pour l'arrêter. */
    startTicker(getMs) {
      let stopped = false, n = 0, ended = false, timer = null;
      const loop = () => {
        if (stopped) return;
        const ms = getMs();
        if (ms === false) return;
        if (ms == null) { timer = setTimeout(loop, 200); return; }
        if (ms <= 0) {
          if (!ended) { ended = true; K.beep(330, .35, 'triangle', .09); setTimeout(() => K.beep(220, .55, 'triangle', .09), 160); }
          return;
        }
        const low = ms <= 5000, crit = ms <= 3000;
        const tock = n++ % 2;
        K.beep(crit ? (tock ? 1250 : 1500) : low ? (tock ? 1050 : 1300) : (tock ? 700 : 900), crit ? .05 : .035, 'square', crit ? .07 : low ? .055 : .035);
        const gap = ms > 10000 ? 1000 : ms > 5000 ? 500 : ms > 3000 ? 330 : 200;
        timer = setTimeout(loop, Math.min(gap, Math.max(60, ms)));
      };
      timer = setTimeout(loop, 250);
      return () => { stopped = true; clearTimeout(timer); };
    },
    muted: false,
    vibrate(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch {} },
  };
  let silent = null;
  const unlock = () => {
    try {
      // iPhone : sans ça, le bouton « silencieux » coupe tous les sons du site
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
      if (!silent) {
        silent = new Audio('data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');
        silent.loop = true; silent.volume = 0.01; silent.setAttribute('playsinline', '');
      }
      if (silent.paused) silent.play().catch(() => {});
      K._ac = K._ac || new (window.AudioContext || window.webkitAudioContext)();
      if (K._ac.state !== 'running') K._ac.resume();
      // un son vide joué pendant le geste débloque l'audio sur Safari
      const b = K._ac.createBuffer(1, 1, 22050), src = K._ac.createBufferSource();
      src.buffer = b; src.connect(K._ac.destination); src.start(0);
    } catch {}
  };
  ['pointerdown', 'keydown', 'touchend', 'click'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  K.AI_WARN = '⚠️ Chaque génération IA coûte de vrais euros à Julien : un kebab en moins à chaque clic 🥙. Utilise les quiz existants quand tu peux !';
  window.K = K;
  /* fond animé : des formes Kahoot (triangle, losange, rond, carré) qui flottent doucement */
  const shapes = ['<polygon points="50,6 96,92 4,92"/>', '<polygon points="50,2 98,50 50,98 2,50"/>', '<circle cx="50" cy="50" r="46"/>', '<rect x="8" y="8" width="84" height="84" rx="10"/>'];
  const fillBg = () => {
    const bg = document.querySelector('.bg-shapes');
    if (!bg || bg.dataset.fl) return;
    bg.dataset.fl = 1;
    for (let i = 0; i < 6; i++) {
      const sz = 120 + Math.random() * 200;
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', '0 0 100 100'); el.setAttribute('class', 'fl'); el.innerHTML = shapes[i % 4];
      el.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random() * 95}%;top:${Math.random() * 95}%;--d:${30 + Math.random() * 20}s;--x:${(Math.random() - .5) * 160}px;--y:${(Math.random() - .5) * 160}px;--r:${(Math.random() - .5) * 120}deg;animation-delay:-${Math.random() * 10}s`;
      bg.append(el);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillBg); else fillBg();
})();

/* ---------- Thèmes : « gendarmerie » (par défaut) et « classique » ---------- */
(function () {
  const TXT = {
    gendarmerie: {
      tagline: 'Brigade de recherche… des bonnes réponses',
      pin: 'Code PIN de la brigade', name: 'Ton matricule (pseudo)',
      enter: 'Valider', go: 'Se présenter au rapport 🫡',
      lobbyEmoji: '🫡', lobbyTitle: 'Présent, mon adjudant !',
      lobbySub: 'Ton matricule s\'affiche à l\'écran ? Rassemblement en cours, garde-à-vous…',
      propose: '📝 Déposer une question (main courante)',
      ready: 'Préparez vos papiers…', double: '⚡ Prime de risque : points doublés',
      sent: 'Déposition enregistrée', waitOthers: 'Les autres sont encore en audition…',
      pause: 'Pause café ☕ (réglementaire)',
      ok: ['Procédure validée ✅', 'Bien vu, brigadier !', 'Dans le mille 🎯', 'Affaire élucidée 🕵️', 'Propre, net, sans bavure', 'Le parquet valide 👌', 'Du travail de pro', 'Mission accomplie 🫡'],
      ko: ['Raté !', 'Erreur de procédure 😬', 'Classé sans suite', 'Mauvaise piste…', 'Vice de procédure !', 'Le parquet refuse 🙅'],
      none: ['Trop tard !', 'Délit de fuite ! 🏃', 'Absent à l\'appel', 'Le chrono a gagné ⏱️'],
      okSub: ['Ton chef de brigade veut te voir… pour te féliciter', 'Inscription au tableau d\'honneur en cours', 'Les collègues prennent des notes', 'Même l\'IGGN n\'a rien à redire', 'Café offert par la brigade ☕', 'Continue comme ça et c\'est la médaille 🎖️'],
      koSub: ['Pas grave, on refait la procédure à la prochaine', 'Même les meilleurs OPJ se trompent', 'Une petite révision et ça passe', 'Le cours t\'attend au foyer 📚', 'Ça reste entre nous, promis 🤫', 'On respire et on y retourne'],
      noneSub: ['Pas de réponse = pas de points', 'Même au hasard, ça peut rapporter', 'La prochaine fois, on fonce !', 'Le chrono n\'attend personne'],
      streak: n => `🔥 Série de ${n} - avancement en vue`,
      top5: '🎖️ Inscrit au tableau d\'avancement (top 5)',
      podiumWin: 'Médaille de la défense… du quiz', podiumOther: 'Rompez ! La prochaine sera la bonne 💪',
      stay: 'Reste en position : si l\'animateur relance, tu rempiles automatiquement.',
      hostJoin: 'Rassemblement ! Rejoins sur', hostWait: 'En attente des effectifs…',
      leaderboard: 'Tableau d\'avancement', podium: '🎖️ Remise de décorations',
      answers: 'dépositions', kicked: '👋',
      grades: ['Général 👑', 'Colonel', 'Capitaine', 'Lieutenant', 'Adjudant-chef', 'Adjudant', 'Maréchal des logis-chef', 'Gendarme', 'Brigadier-chef', 'Brigadier', 'Gendarme adjoint 1re classe', 'Gendarme adjoint 2e classe'],
    },
    classique: {
      tagline: 'Le quiz qui fait chauffer les pouces',
      pin: 'Code PIN', name: 'Pseudo', enter: 'Entrer', go: 'C\'est parti !',
      lobbyEmoji: '✅', lobbyTitle: 'Tu es dans la partie !',
      lobbySub: 'Ton pseudo s\'affiche sur l\'écran ? La partie va bientôt commencer.',
      propose: '➕ Proposer une question',
      ready: 'Prépare-toi !', double: '⚡ Points doublés',
      sent: 'Réponse envoyée !', waitOthers: 'On attend les autres…', pause: 'Pause',
      ok: ['Correct !', 'Bien joué !', 'Dans le mille 🎯', 'Trop fort 💪', 'Yes !'],
      ko: ['Raté !', 'Presque…', 'Pas cette fois', 'Oups 😬'],
      none: ['Trop tard !', 'Temps écoulé ⏱️'],
      okSub: ['Continue comme ça', 'Tu chauffes !', 'Rien ne t\'arrête'],
      koSub: ['Ça arrive aux meilleurs', 'La prochaine est pour toi', 'On se reprend !'],
      noneSub: ['Pas de réponse', 'Même au hasard, ça peut rapporter'],
      streak: n => `🔥 Série de ${n}`, top5: '🏅 Tu es dans le top 5 !',
      podiumWin: 'Sur le podium, respect !', podiumOther: 'Bien joué, la prochaine sera la bonne 💪',
      stay: 'Reste sur cette page : si l\'animateur relance, tu rejoues automatiquement.',
      hostJoin: 'Rejoins sur', hostWait: 'En attente des joueurs…',
      leaderboard: 'Classement', podium: '🏆', answers: 'réponses', kicked: '👋', grades: null,
    },
  };
  K.theme = 'gendarmerie';
  K.setTheme = t => {
    K.theme = TXT[t] ? t : 'gendarmerie';
    document.body.classList.toggle('theme-gend', K.theme === 'gendarmerie');
  };
  K.seed = 0; // fixe le choix de phrase pour un même écran (évite qu'elle change à chaque rafraîchissement)
  K.t = (key, ...a) => { let v = TXT[K.theme][key]; if (Array.isArray(v)) v = v[Math.abs(K.seed | 0) % v.length]; return typeof v === 'function' ? v(...a) : v; };
  K.grade = (rank, score, total, bitos) => {
    if (bitos) return '🤡 Bitos';
    const g = TXT[K.theme].grades; if (!g || !rank) return null;
    if (score === 0) return g[g.length - 1];
    if (rank === 1) return g[0];
    const n = Math.max(total || g.length, 2);
    return g[Math.min(g.length - 1, Math.max(1, Math.floor((rank - 1) / n * g.length)))];
  };
  /* sirène deux tons « pin-pon » */
  K.siren = (times = 2) => {
    if (K.muted) return;
    for (let i = 0; i < times * 2; i++) setTimeout(() => K.beep(i % 2 ? 488 : 435, .38, 'triangle', .06), i * 400);
  };
  if (document.body) K.setTheme('gendarmerie'); else document.addEventListener('DOMContentLoaded', () => K.setTheme(K.theme));
})();

/* ---------- Avatars ---------- */
(function () {
  const COLORS = ['#e21b3c', '#1368ce', '#d89e00', '#26890c', '#864cbf', '#0aa3a3', '#e2631b', '#c2185b'];
  const hash = s => { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) | 0; return Math.abs(x); };
  /** Pastille ronde : la photo si le joueur en a une, sinon ses initiales sur une couleur. */
  K.avatar = (pin, p, size = 40) => {
    const box = K.h('span.avatar', { style: { width: size + 'px', height: size + 'px', fontSize: Math.round(size * 0.42) + 'px' } });
    if (p && p.av) {
      const img = K.h('img', { src: `/api/avatar/${pin}/${encodeURIComponent(p.id)}?v=${p.av}`, alt: '' });
      img.onerror = () => { img.remove(); box.textContent = initials(p.name); box.style.background = COLORS[hash(p.name || '?') % COLORS.length]; };
      box.append(img);
    } else {
      box.textContent = initials(p && p.name);
      box.style.background = COLORS[hash((p && p.name) || '?') % COLORS.length];
    }
    return box;
  };
  const initials = n => (n || '?').trim().split(/\s+/).slice(0, 2).map(w => [...w][0]).join('').toUpperCase();
  /** Lit une photo choisie par l'utilisateur, la recadre en carré 128 px et la compresse en JPEG. */
  K.photoToDataUrl = file => new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error('Choisis une image'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, S, S);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Image illisible')); };
    img.src = url;
  });
  /** Confettis (canvas plein écran, se nettoie tout seul). */
  K.confetti = (ms = 4000) => {
    const c = K.h('canvas', { style: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 40 } });
    document.body.append(c);
    const ctx = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = ['#e21b3c', '#1368ce', '#d89e00', '#26890c', '#ffffff', '#c9a227'];
    const parts = Array.from({ length: 160 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, col: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of parts) { p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); ctx.restore(); }
      if (t - t0 < ms) requestAnimationFrame(frame); else c.remove();
    })(t0);
  };
  /** Compteur qui défile d'une valeur à l'autre. */
  K.countUp = (el, from, to, ms = 900) => {
    const t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / ms); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))).toLocaleString('fr-FR'); if (k < 1) requestAnimationFrame(f); })(t0);
  };
})();

/* recherche sans accents ni majuscules */
K.norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
