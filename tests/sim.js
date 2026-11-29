'use strict';
/* Simulation d'une partie complète : 1 hôte + N joueurs bots, IA simulée. Lancer : npm test */
const http = require('http');
const assert = require('assert');
const { io: ioc } = require('socket.io-client');

const N = parseInt(process.env.BOTS || '30', 10);
const PORT = 3990, AIPORT = 3991;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// --- faux serveur Anthropic ---
const mock = http.createServer((req, res) => {
  let b = ''; req.on('data', c => b += c); req.on('end', () => {
    const body = JSON.parse(b);
    const prompt = body.messages[0].content;
    let text;
    if (String(body.system).includes('Explique')) text = JSON.stringify({ explanation: 'Parce que c\'est écrit dans le cours.' });
    else if (prompt.includes('Nombre de questions')) {
      text = JSON.stringify({ title: 'Quiz IA test', questions: [
        { type: 'qcm', text: 'Q IA 1 ?', correct: 'bon', wrong: ['a', 'b', 'c'], time: 10 },
        { type: 'vf', text: 'Le ciel est bleu', answer: true, time: 10 },
      ] });
    } else text = 'Voici : {"wrong":["faux1","faux2","faux3"]}';
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ content: [{ type: 'text', text }] }));
  });
}).listen(AIPORT);

process.env.PORT = PORT;
process.env.ANTHROPIC_API_KEY = 'test';
process.env.REMOTE_CODE = 'code-secret-test';
process.env.ANTHROPIC_BASE_URL = 'http://127.0.0.1:' + AIPORT;
process.env.DATA_DIR = require('fs').mkdtempSync(require('os').tmpdir() + '/kq-');
const { server } = require('../server.js');

const URL = 'http://127.0.0.1:' + PORT;
const emit = (s, ev, d) => new Promise(r => s.emit(ev, d, r));
const api = async (p, opts = {}) => {
  const r = await fetch(URL + p, { method: opts.method || 'GET', headers: { 'content-type': 'application/json', ...(opts.headers || {}) }, body: opts.body && JSON.stringify(opts.body) });
  return { status: r.status, data: await r.json().catch(() => null) };
};
function waitFor(getter, pred, ms = 5000, label = '') {
  return new Promise((res, rej) => {
    const t0 = Date.now();
    const iv = setInterval(() => {
      const v = getter();
      if (v && pred(v)) { clearInterval(iv); res(v); }
      else if (Date.now() - t0 > ms) { clearInterval(iv); rej(new Error('timeout ' + label + ' - dernier état : ' + JSON.stringify(v && { phase: v.phase, q: v.qIndex }))); }
    }, 20);
  });
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  let ok = 0; const pass = m => { ok++; console.log('  ✔', m); };

  // ---- API quiz ----
  const bad = await api('/api/quizzes', { method: 'POST', body: { title: 'x', questions: [{ text: 'sans réponse' }] } });
  assert.strictEqual(bad.status, 400); pass('quiz invalide refusé');
  const created = await api('/api/quizzes', { method: 'POST', body: { title: 'Test', questions: [
    { text: 'Q1', time: 5, answers: [{ text: 'A', correct: true }, { text: 'B' }, { text: 'C' }, { text: 'D' }] },
    { text: 'Q2', time: 5, points: 'double', answers: [{ text: 'A' }, { text: 'B', correct: true }] },
    { type: 'vf', text: 'Q3', time: 5, correct: false },
    { text: 'Q4', time: 5, answers: [{ text: 'A' }, { text: 'B' }, { text: 'C', correct: true }] },
  ] } });
  assert.strictEqual(created.status, 200); pass('quiz créé');
  const qid = created.data.id;
  const put403 = await api('/api/quizzes/' + qid, { method: 'PUT', body: { title: 'hack', questions: [] } });
  assert.strictEqual(put403.status, 403); pass('modification sans clé refusée');
  const getq = await api('/api/quizzes/' + qid);
  assert.ok(!('editKey' in getq.data)); pass('clé de modification jamais renvoyée');
  assert.ok(getq.data.questions.every(q => q.answers.every(a => !a.correct))); pass('bonnes réponses cachées sans la clé (anti-triche)');
  const getk = await api('/api/quizzes/' + qid, { headers: { 'x-edit-key': created.data.editKey } });
  assert.ok(getk.data.questions[0].answers[0].correct); pass('bonnes réponses visibles avec la clé');
  assert.strictEqual((await api('/api/quizzes/__proto__')).status, 404); pass('/api/quizzes/__proto__ → 404');
  const gen = await api('/api/ai/generate', { method: 'POST', body: { theme: 'test', count: 2 } });
  assert.strictEqual(gen.data.questions.length, 2); pass('génération IA (mock)');
  const comp = await api('/api/ai/complete', { method: 'POST', body: { text: 'Q', correct: 'R', count: 3 } });
  assert.deepStrictEqual(comp.data.wrong, ['faux1', 'faux2', 'faux3']); pass('fausses réponses IA (mock)');
  const qr = await fetch(URL + '/api/qr.svg?pin=123456');
  assert.ok((await qr.text()).startsWith('<svg')); pass('QR code SVG');

  // ---- tentatives de plantage ----
  const evil = ioc(URL, { transports: ['websocket'], forceNew: true });
  await new Promise(r => evil.on('connect', r));
  evil.emit('host:create', { quiz: { title: { toString: 1 }, questions: [{ text: { toString: 1 } }] } });
  evil.emit('player:join', { pin: '1', name: { toString: 1 } });
  evil.emit('player:answer'); evil.emit('player:answer', null); evil.emit('host:next', 'x');
  evil.emit('player:propose', [1, 2]); evil.emit('host:goto', { index: { toString: 1 } });
  await sleep(300);
  assert.ok((await api('/api/health')).data.ok); pass('données piégées : le serveur ne plante pas');
  evil.disconnect();

  // ---- partie ----
  const host = ioc(URL, { transports: ['websocket'] });
  let hs = null; host.on('state', s => hs = s);
  const c = await emit(host, 'host:create', { quizId: qid, settings: { introSeconds: 0, allowProposals: true } });
  assert.ok(c.pin && /^\d{6}$/.test(c.pin)); pass('partie créée, PIN ' + c.pin);

  const bots = [];
  for (let i = 0; i < N; i++) {
    const s = ioc(URL, { transports: ['websocket'], forceNew: true });
    const bot = { s, st: null, name: 'Bot' + i }; s.on('state', x => bot.st = x);
    bots.push(bot);
  }
  const joins = await Promise.all(bots.map(b => emit(b.s, 'player:join', { pin: c.pin, name: b.name })));
  joins.forEach((j, i) => { assert.ok(j.playerId, 'join ' + i + ' ' + JSON.stringify(j)); bots[i].sess = { pin: c.pin, playerId: j.playerId, token: j.token }; });
  pass(N + ' joueurs ont rejoint');
  const dup = ioc(URL, { transports: ['websocket'], forceNew: true });
  assert.ok((await emit(dup, 'player:join', { pin: c.pin, name: 'bot0' })).error); pass('pseudo en double refusé (insensible à la casse)');
  assert.ok((await emit(dup, 'player:join', { pin: '000000', name: 'X' })).error); pass('mauvais PIN refusé');
  assert.ok((await emit(dup, 'player:join', { pin: c.pin, name: '<script>' })).error); pass('pseudo avec caractères dangereux refusé');
  await waitFor(() => hs, s => s.players.length === N, 3000, 'lobby'); pass('hôte voit ' + N + ' joueurs');

  // proposition de question, complétée par l'IA
  const pr = await emit(bots[0].s, 'player:propose', { type: 'qcm', text: 'Proposée ?', correct: 'oui', wrong: [] });
  assert.ok(pr.ok); await waitFor(() => hs, s => s.proposals.length === 1, 2000, 'prop');
  await emit(host, 'host:proposal', { id: hs.proposals[0].id, accept: true });
  await waitFor(() => hs, s => s.qCount === 5, 3000, 'prop acceptée');
  const added = hs.questions[4]; assert.strictEqual(added.text, 'Proposée ?'); pass('proposition acceptée et complétée par l\'IA (5 questions)');

  // Q1 : tout le monde répond, la moitié juste
  await emit(host, 'host:next');
  await waitFor(() => bots[0].st, s => s.phase === 'question' && s.qIndex === 0, 3000, 'q1');
  const leaked = bots.some(b => b.st.question.answers.some(a => a.correct !== undefined));
  assert.ok(!leaked); pass('la bonne réponse n\'est PAS envoyée aux joueurs pendant la question');
  const goodIdx = hs.question.answers.findIndex(a => a.correct);
  const badIdx = hs.question.answers.findIndex(a => !a.correct);
  await Promise.all(bots.map((b, i) => emit(b.s, 'player:answer', { qIndex: 0, choice: i % 2 === 0 ? goodIdx : badIdx })));
  const again = await emit(bots[0].s, 'player:answer', { qIndex: 0, choice: 1 });
  assert.ok(again.error); pass('double réponse refusée');
  await waitFor(() => hs, s => s.phase === 'reveal', 3000, 'auto-fin quand tout le monde a répondu'); pass('question terminée automatiquement quand tous ont répondu');
  await sleep(100);
  const good = bots.filter((b, i) => i % 2 === 0);
  good.forEach(b => assert.ok(b.st.me.result.correct && b.st.me.result.points > 500 && b.st.me.result.points <= 1000, JSON.stringify(b.st.me.result)));
  bots.filter((b, i) => i % 2).forEach(b => assert.strictEqual(b.st.me.result.points, 0));
  pass('scores Q1 corrects (bons: 500-1000, faux: 0)');
  { const exp = [0, 0, 0, 0]; exp[goodIdx] += Math.ceil(N / 2); exp[badIdx] += Math.floor(N / 2);
    assert.deepStrictEqual(hs.distribution, exp); } pass('répartition des réponses correcte');
  assert.ok(hs.question.answers[0].correct !== undefined); pass('l\'hôte connaît la bonne réponse, pas les joueurs');

  // classement → Q2 (double) avec pause + changement de chrono
  await emit(host, 'host:next'); await waitFor(() => hs, s => s.phase === 'leaderboard', 2000, 'lb'); pass('classement');
  await emit(host, 'host:next'); await waitFor(() => hs, s => s.phase === 'question' && s.qIndex === 1, 2000, 'q2');
  await emit(host, 'host:pause'); await waitFor(() => hs, s => s.paused, 1000, 'pause');
  assert.ok((await emit(bots[1].s, 'player:answer', { qIndex: 1, choice: 1 })).error); pass('réponse refusée pendant la pause');
  await sleep(300);
  await emit(host, 'host:unpause'); await waitFor(() => hs, s => !s.paused, 1000, 'resume'); pass('pause / reprise');
  await emit(host, 'host:setRemaining', { seconds: 2 });
  await waitFor(() => hs, s => s.endsAt - s.serverNow <= 2100, 1000, 'setRemaining'); pass('chrono modifié en direct (2 s)');
  await emit(bots[1].s, 'player:answer', { qIndex: 1, choice: hs.question.answers.findIndex(a => a.correct) });
  await waitFor(() => hs, s => s.phase === 'reveal', 4000, 'fin chrono'); pass('fin au chrono');
  await sleep(100);
  const p1 = bots[1].st.me.result.points;
  assert.ok(p1 > 1000, 'points doublés ' + p1); pass('points doublés (' + p1 + ')');
  assert.strictEqual(bots[2].st.me.result.choice, null); pass('pas de réponse = 0 point');

  // déconnexion / reconnexion d'un joueur
  const b3 = bots[3]; const before = b3.st.me.score;
  b3.s.disconnect();
  await waitFor(() => hs, s => s.players.find(p => p.name === 'Bot3' && !p.connected), 2000, 'déco'); pass('joueur déconnecté visible');
  const s3 = ioc(URL, { transports: ['websocket'], forceNew: true }); b3.s = s3; s3.on('state', x => b3.st = x);
  const rj = await emit(s3, 'player:rejoin', b3.sess); assert.ok(!rj.error, JSON.stringify(rj));
  await waitFor(() => b3.st, s => s.me.score === before, 2000, 'rejoin'); pass('reconnexion avec score conservé');

  // Q3 : passer (skip) puis revenir dessus avec goto
  await emit(host, 'host:next'); await emit(host, 'host:next');
  await waitFor(() => hs, s => s.phase === 'question' && s.qIndex === 2, 2000, 'q3');
  await emit(host, 'host:skip');
  await waitFor(() => hs, s => s.qIndex === 3 && s.phase === 'question', 2000, 'skip'); assert.strictEqual(hs.questions[2].status, 'skipped'); pass('question passée');
  await emit(host, 'host:goto', { index: 2 });
  await waitFor(() => hs, s => s.qIndex === 2 && s.phase === 'question', 2000, 'goto'); pass('retour à une question passée (goto)');
  await Promise.all(bots.map(b => emit(b.s, 'player:answer', { qIndex: 2, choice: 1 })));
  await waitFor(() => hs, s => s.phase === 'reveal', 3000, 'q3 reveal');
  await sleep(100);
  const scoreAfterQ3 = bots[0].st.me.score;
  // rejouer Q3 : les points de Q3 doivent être retirés puis redonnés, pas doublés
  await emit(host, 'host:goto', { index: 2 });
  await waitFor(() => hs, s => s.phase === 'question' && s.qIndex === 2, 2000, 'replay');
  await Promise.all(bots.map(b => emit(b.s, 'player:answer', { qIndex: 2, choice: 1 })));
  await waitFor(() => hs, s => s.phase === 'reveal', 3000, 'replay reveal'); await sleep(100);
  const diff = bots[0].st.me.score - scoreAfterQ3;
  assert.ok(Math.abs(diff) < 400, 'pas de double comptage : diff ' + diff); pass('rejouer une question ne double pas les points');

  // télécommande : mauvais code refusé, bon code = pilotage + bonne réponse visible
  const rc = ioc(URL, { transports: ['websocket'], forceNew: true }); let rs = null; rc.on('state', s => rs = s);
  assert.ok((await emit(rc, 'remote:attach', { pin: c.pin, token: 'invente' })).error); pass('télécommande : faux jeton refusé');
  // un élève tape le PIN : l'animateur refuse
  const intrus = ioc(URL, { transports: ['websocket'], forceNew: true }); let denied = false; intrus.on('remote:denied', () => denied = true);
  const askP = new Promise(r => host.once('remote:ask', r));
  assert.ok((await emit(intrus, 'remote:request', { pin: c.pin, device: 'Android 123' })).ok);
  const ask1 = await askP; assert.strictEqual(ask1.device, 'Android 123'); pass('l\'écran animateur reçoit la demande de télécommande');
  await emit(host, 'host:remoteAnswer', { id: ask1.id, accept: false });
  await waitFor(() => denied, x => x, 2000, 'refus'); pass('demande refusée par l\'animateur');
  // ton téléphone tape le PIN : l'animateur accepte
  let granted = null; rc.on('remote:granted', g => granted = g);
  const askP2 = new Promise(r => host.once('remote:ask', r));
  await emit(rc, 'remote:request', { pin: c.pin, device: 'iPhone 427' });
  await emit(host, 'host:remoteAnswer', { id: (await askP2).id, accept: true });
  await waitFor(() => granted, x => x && x.token, 2000, 'accord'); pass('télécommande autorisée par l\'animateur');
  await waitFor(() => rs, s => s.role === 'remote' && s.question, 2000, 'remote state'); pass('télécommande reçoit l\'état de la partie');
  assert.ok(rs.question.answers.some(a => a.correct)); pass('la télécommande voit la bonne réponse (en privé)');
  await emit(rc, 'host:explain');
  await waitFor(() => bots[0].st, s => s.question && s.question.explanation, 3000, 'explication joueurs'); pass('explication IA affichée sur les téléphones (demandée depuis la télécommande)');
  await emit(rc, 'host:explain'); await waitFor(() => hs, s => !s.explainShown, 2000, 'masquer'); pass('explication masquée au 2e clic');
  // kick
  await emit(host, 'host:kick', { id: hs.players.find(p => p.name === 'Bot5').id });
  await waitFor(() => hs, s => !s.players.some(p => p.name === 'Bot5'), 2000, 'kick'); pass('joueur retiré par l\'hôte');

  // reprise de l'hôte (rechargement de page)
  host.disconnect();
  const host2 = ioc(URL, { transports: ['websocket'], forceNew: true }); hs = null; host2.on('state', s => hs = s);
  assert.ok(!(await emit(host2, 'host:resume', { pin: c.pin, hostToken: c.hostToken })).error);
  await waitFor(() => hs, s => s.qIndex === 2, 2000, 'resume host'); pass('l\'hôte reprend la partie après rechargement');
  assert.ok((await emit(dup, 'host:resume', { pin: c.pin, hostToken: 'faux' })).error); pass('reprise hôte avec mauvais jeton refusée');
  assert.ok((await emit(bots[0].s, 'host:next')).error); pass('un joueur ne peut pas piloter la partie');

  // fin
  await emit(host2, 'host:podium'); await waitFor(() => hs, s => s.phase === 'podium', 2000, 'podium');
  await waitFor(() => bots[0].st, s => s.phase === 'podium', 2000, 'podium joueur');
  const ranks = hs.players.map(p => p.rank); assert.deepStrictEqual(ranks, ranks.slice().sort((a, b) => a - b));
  for (let i = 1; i < hs.players.length; i++) assert.ok(hs.players[i - 1].score >= hs.players[i].score);
  pass('podium et classement triés');
  assert.ok((await emit(dup, 'player:join', { pin: c.pin, name: 'Tard' })).error); pass('impossible de rejoindre une partie terminée');
  await emit(host2, 'host:restart'); await waitFor(() => hs, s => s.phase === 'lobby' && s.players.every(p => p.score === 0), 2000, 'restart'); pass('rejouer avec les mêmes joueurs');

  console.log(`\n${ok} vérifications OK avec ${N} joueurs`);
  process.exit(0);
})().catch(e => { console.error('\n✖ ÉCHEC :', e.message); process.exit(1); });
