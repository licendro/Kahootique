/* Données sur disque : écritures atomiques (jamais de fichier à moitié écrit) et sauvegardes automatiques.
   Sauvegardes : data/sauvegardes/sauvegarde-AAAA-MM-JJ-HHMM-<raison>.json.gz, on garde les 30 plus récentes. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function writeAtomicSync(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data, { mode: 0o600 });
  fs.renameSync(tmp, file);
}
async function writeAtomic(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.promises.writeFile(tmp, data, { mode: 0o600 });
  await fs.promises.rename(tmp, file);
}

const parisStamp = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(d).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, full: `${p.year}-${p.month}-${p.day}-${p.hour}${p.minute}` };
};
const NAME_RE = /^sauvegarde-\d{4}-\d{2}-\d{2}-\d{4}-[a-z]{2,12}\.json\.gz$/;
const KEEP = 30;

function createBackups(dataDir, getData) {
  const dir = path.join(dataDir, 'sauvegardes');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const list = () => fs.readdirSync(dir).filter(n => NAME_RE.test(n)).sort().reverse()
    .map(name => { const st = fs.statSync(path.join(dir, name)); return { name, size: st.size, date: st.mtime.toISOString() }; });
  function make(reason = 'auto') {
    const data = getData();
    const name = `sauvegarde-${parisStamp().full}-${reason}.json.gz`;
    writeAtomicSync(path.join(dir, name), zlib.gzipSync(JSON.stringify({ version: 1, date: new Date().toISOString(), ...data })));
    for (const old of list().slice(KEEP)) { try { fs.unlinkSync(path.join(dir, old.name)); } catch {} }
    return name;
  }
  function read(name) {
    if (!NAME_RE.test(name)) throw Object.assign(new Error('Nom de sauvegarde invalide'), { status: 400 });
    return JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, name))).toString('utf8'));
  }
  const file = name => { if (!NAME_RE.test(name)) return null; const f = path.join(dir, name); return fs.existsSync(f) ? f : null; };
  function latest() {
    for (const b of list()) { try { const d = read(b.name); if (d && d.quizzes) return { name: b.name, data: d }; } catch {} }
    return null;
  }
  // une sauvegarde par jour au minimum
  function daily() { const today = parisStamp().day; if (!list().some(b => b.name.startsWith(`sauvegarde-${today}`))) make('auto'); }
  return { list, make, read, file, latest, daily, dir };
}

module.exports = { writeAtomic, writeAtomicSync, createBackups, parisStamp };
