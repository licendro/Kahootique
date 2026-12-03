/* Suivi du serveur : dernières erreurs (pour le panneau admin) et petites statistiques par jour.
   Les visiteurs sont comptés avec une empreinte de l'IP salée chaque jour : aucune IP n'est enregistrée. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { writeAtomicSync, parisStamp } = require('./store');

function createMonitor(dataDir) {
  const errors = [];
  const orig = console.error.bind(console);
  console.error = (...a) => {
    orig(...a);
    const m = a.map(x => (x instanceof Error ? x.stack || x.message : typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })())).join(' ');
    errors.push({ t: Date.now(), m: m.slice(0, 600) });
    if (errors.length > 40) errors.shift();
  };

  const file = path.join(dataDir, 'stats.json');
  let stats = {};
  try { stats = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch {}
  let dirty = false, salt = { day: '', v: '' }, seen = new Set();
  const today = () => parisStamp().day;
  const row = () => (stats[today()] ||= {});
  function bump(k, n = 1) { const r = row(); r[k] = (r[k] || 0) + n; dirty = true; }
  function peak(k, v) { const r = row(); if ((r[k] || 0) < v) { r[k] = v; dirty = true; } }
  function visitor(ip) {
    const d = today();
    if (salt.day !== d) { salt = { day: d, v: crypto.randomBytes(16).toString('hex') }; seen = new Set(); }
    const h = crypto.createHash('sha256').update(salt.v + (ip || '')).digest('base64url').slice(0, 12);
    if (!seen.has(h)) { seen.add(h); bump('visiteurs'); }
  }
  function flush() {
    if (!dirty) return;
    dirty = false;
    const days = Object.keys(stats).sort();
    for (const d of days.slice(0, Math.max(0, days.length - 90))) delete stats[d];
    try { writeAtomicSync(file, JSON.stringify(stats)); } catch (e) { orig('[stats]', e.message); }
  }
  setInterval(flush, 60000).unref();
  return { errors, bump, peak, visitor, flush, last: (n = 14) => Object.keys(stats).sort().slice(-n).map(d => ({ day: d, ...stats[d] })) };
}

module.exports = { createMonitor };
