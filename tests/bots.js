#!/usr/bin/env node
/*
 * Test de charge : des joueurs IA rejoignent une vraie partie et répondent.
 * Usage (sur le VPS) :  node tests/bots.js PIN [nombre=50] [url=PUBLIC_URL du .env]
 * Chaque bot répond au hasard après un délai variable (certains sont rapides, d'autres lents,
 * quelques-uns ne répondent pas). Ctrl+C pour tout arrêter.
 */
const { io } = require('socket.io-client');
try { require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true }); } catch { /* sans .env */ }

const PIN = String(process.argv[2] || '').replace(/\D/g, '');
const N = Math.min(200, Math.max(1, +process.argv[3] || 50));
const URL = process.argv[4] || process.env.PUBLIC_URL || `http://127.0.0.1:${process.env.PORT || 3020}`;
if (PIN.length !== 6) { console.log('Usage : node tests/bots.js PIN [nombre=50] [url]'); process.exit(1); }

const NOMS = ['Pandore', 'Gendarmette', 'Brigadier', 'Képi', 'Sirène', 'Gyro', 'Matricule', 'Planton', 'Rondier', 'Motard',
  'Maréchaussée', 'Cadet', 'Cibiste', 'Fourrier', 'Vaguemestre', 'Sentinelle', 'Escadron', 'Patrouille', 'Radar', 'Galon'];
const stats = { joined: 0, answers: 0, errors: 0, disconnects: 0, reconnects: 0, latency: [] };
const bots = [];

function emit(s, ev, data) {
  return new Promise(res => {
    const t = setTimeout(() => res({ error: 'délai dépassé' }), 8000);
    s.emit(ev, data, r => { clearTimeout(t); res(r || {}); });
  });
}

function makeBot(i) {
  const bot = { name: `${NOMS[i % NOMS.length]}${i + 1}`, skill: Math.random(), session: null, answeredQ: -1 };
  const s = io(URL, { transports: ['websocket'], reconnection: true, reconnectionDelay: 500 });
  bot.s = s;
  s.on('connect', async () => {
    if (bot.session) {
      const r = await emit(s, 'player:rejoin', bot.session);
      if (r.error) { stats.errors++; console.log(`✗ ${bot.name} rejoin : ${r.error}`); } else stats.reconnects++;
      return;
    }
    const t0 = Date.now();
    const r = await emit(s, 'player:join', { pin: PIN, name: bot.name });
    if (r.error) { stats.errors++; console.log(`✗ ${bot.name} : ${r.error}`); return; }
    stats.latency.push(Date.now() - t0);
    bot.session = { pin: r.pin, playerId: r.playerId, token: r.token };
    stats.joined++;
  });
  s.on('disconnect', () => { stats.disconnects++; });
  s.on('state', st => {
    bot.st = st;
    if (st.phase === 'podium' && !bot.done) { bot.done = true; console.log(`🏁 ${bot.name} : ${st.me.score} pts, rang ${st.me.rank}`); }
    if (st.phase !== 'question' || st.paused || st.me.answered || st.me.locked || bot.answeredQ === st.qIndex) return;
    const n = st.question && st.question.answers ? st.question.answers.length : 0;
    if (!n) return;
    bot.answeredQ = st.qIndex;
    if (Math.random() < 0.06) return; // quelques distraits ne répondent pas
    const left = Math.max(500, (st.endsAt || Date.now() + 20000) - (st.serverNow || Date.now()));
    const delay = 300 + Math.random() * left * (1 - bot.skill * 0.7) * 0.8;
    setTimeout(async () => {
      const t0 = Date.now();
      const r = await emit(s, 'player:answer', { qIndex: st.qIndex, choice: Math.floor(Math.random() * n) });
      if (r.error) { if (!/déjà|terminé|fermé/i.test(r.error)) { stats.errors++; console.log(`✗ ${bot.name} réponse : ${r.error}`); } }
      else { stats.answers++; stats.latency.push(Date.now() - t0); }
    }, delay);
  });
  return bot;
}

console.log(`🚓 ${N} joueurs IA vers ${URL}, partie ${PIN}…`);
(async () => {
  for (let i = 0; i < N; i++) { bots.push(makeBot(i)); await new Promise(r => setTimeout(r, 60)); }
})();

setInterval(() => {
  const l = stats.latency.splice(0);
  const avg = l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0;
  const max = l.length ? Math.max(...l) : 0;
  const mem = process.memoryUsage().rss / 1048576 | 0;
  const phase = (bots.find(b => b.st) || {}).st;
  console.log(`[${new Date().toLocaleTimeString('fr-FR')}] connectés ${bots.filter(b => b.s.connected).length}/${N} · inscrits ${stats.joined} · réponses ${stats.answers} · erreurs ${stats.errors} · coupures ${stats.disconnects} · latence moy ${avg} ms / max ${max} ms · phase ${phase ? phase.phase + ' Q' + (phase.qIndex + 1) : '-'} · RAM bots ${mem} Mo`);
}, 5000);

process.on('SIGINT', () => {
  console.log('\nArrêt : les bots quittent la partie.');
  bots.forEach(b => b.s.disconnect());
  setTimeout(() => process.exit(0), 300);
});
