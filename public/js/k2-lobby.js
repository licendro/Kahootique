/* Accueil vivant : qui est en ligne, et défis en duel sur un quiz (7 questions, 1 contre 1). */
(function () {
  if (!document.documentElement.classList.contains('k2')) return;
  const { h, store } = K;
  const main = document.querySelector('main');
  const socket = io();
  let me = store.get('lastName', '') || '', myId = null, list = [], quizzes = null;

  const box = h('div.card.k2-online');
  main.insertBefore(box, document.querySelector('.disclaimer'));

  const hello = () => K.emit(socket, 'lobby:hello', { name: me }).then(r => { if (r && r.id) myId = r.id; });
  socket.on('connect', () => { if (me) hello(); });
  socket.on('lobby:list', l => { list = l; draw(); });
  addEventListener('kq:profile', e => { me = e.detail.name; hello(); draw(); });

  function draw() {
    if (!me) {
      const inp = h('input.input', { maxlength: 16, placeholder: 'Ton pseudo', value: store.get('lastName', '') });
      box.replaceChildren(h('b', null, '⚔️ Duels en ligne'),
        h('p.k2-small', null, 'Montre-toi en ligne pour défier les autres sur un quiz, en 1 contre 1.'),
        h('form.k2-row', { onsubmit: e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; me = v; store.set('lastName', v); hello(); draw(); } }, inp, h('button.btn.green', { type: 'submit' }, 'Go')));
      return;
    }
    const others = list.filter(p => p.id !== myId);
    box.replaceChildren(
      h('div.k2-row', { style: { justifyContent: 'space-between' } }, h('b', null, h('span.k2-dot'), ` ${list.length} en ligne`), h('small.k2-small', null, 'toi : ' + me)),
      others.length
        ? h('div.k2-people', null, ...others.map(p => h('div.k2-person', null, K.avatar(null, { name: p.name }, 34), h('span', null, p.name),
            p.busy ? h('small.k2-small', null, 'en duel') : h('button.btn.small.k2-defy', { type: 'button', onclick: () => pickQuiz(p) }, '⚔️ Défier'))))
        : h('p.k2-small', null, 'Personne d\'autre pour l\'instant. Partage le lien au P3 ! 🐗'));
  }
  draw();

  /* ---- envoyer un défi ---- */
  async function pickQuiz(p) {
    if (!quizzes) { try { const j = await K.api('/api/quizzes'); quizzes = (Array.isArray(j) ? j : j.quizzes || []).filter(q => q.count > 0); } catch { return K.toast('Impossible de charger les quiz'); } }
    const sel = h('select.input', null, ...quizzes.map(q => h('option', { value: q.id }, `${q.title} (${q.count})`)));
    const m = modal(h('h3', null, `⚔️ Défier ${p.name}`), h('p.k2-small', null, '7 questions au hasard, 20 s chacune. Le plus rapide et le plus juste gagne.'), sel,
      h('div.k2-row', null, h('button.btn.ghost', { type: 'button', onclick: () => m.remove() }, 'Annuler'),
        h('button.btn.green', { type: 'button', onclick: async () => {
          const r = await K.emit(socket, 'duel:invite', { to: p.id, quizId: sel.value });
          m.remove();
          K.toast(r && r.ok ? `Défi envoyé à ${p.name} ⏳` : (r && r.error) || 'Erreur', 2500);
        } }, 'Envoyer le défi')));
  }
  socket.on('duel:declined', d => K.toast(`🐔 ${d.name} a refusé le duel`, 2500));

  /* ---- recevoir un défi ---- */
  socket.on('duel:invited', d => {
    K.beep(660, .12, 'square', .06); setTimeout(() => K.beep(880, .14, 'square', .06), 140); K.vibrate && K.vibrate([80, 60, 80]);
    const reply = accept => { m.remove(); K.emit(socket, 'duel:reply', { id: d.id, accept }).then(r => { if (r && r.error) K.toast(r.error); }); };
    const m = modal(h('div.k2-big', null, '⚔️'), h('h3', null, `${d.from} te défie !`), h('p', null, 'Quiz : ' + d.quiz),
      h('div.k2-row', null, h('button.btn.ghost', { type: 'button', onclick: () => reply(false) }, 'Refuser'), h('button.btn.green', { type: 'button', onclick: () => reply(true) }, 'Accepter 💪')));
    setTimeout(() => m.isConnected && m.remove(), 60000);
  });

  /* ---- le duel ---- */
  let ov = null, stage = null, timerEl = null, tick = null;
  const COLORS = ['#e21b3c', '#1368ce', '#d89e00', '#26890c'];
  socket.on('duel:start', d => {
    ov && ov.remove();
    stage = h('div.k2-stage');
    ov = h('div.k2-duel', null, h('div.k2-duelhead', null, h('b', null, `⚔️ ${d.players[0]} vs ${d.players[1]}`), h('button.btn.ghost.small', { type: 'button', onclick: () => { if (confirm('Abandonner le duel ?')) { socket.emit('duel:leave', {}); } } }, 'Abandonner')), stage);
    document.body.append(ov);
    stage.replaceChildren(h('div.k2-big', null, '3'), h('p', null, d.title));
    let n = 3; const c = setInterval(() => { n--; if (n <= 0) return clearInterval(c); stage.firstChild.textContent = n; K.beep(500, .08, 'triangle', .05); }, 1000);
  });
  socket.on('duel:q', q => {
    timerEl = h('div.rtimer', null, h('div'));
    const btns = q.answers.map((a, k) => h('button.k2-ans', { type: 'button', style: { background: COLORS[k] }, onclick: () => {
      K.emit(socket, 'duel:pick', { i: q.i, k }); btns.forEach(b => { b.disabled = true; b.classList.add('dim'); }); btns[k].classList.remove('dim'); btns[k].classList.add('mine');
      stage.append(h('p.k2-small', { style: { textAlign: 'center' } }, 'Réponse envoyée… on attend l\'adversaire 🐗'));
    } }, a));
    stage.replaceChildren(h('div.k2-row', { style: { justifyContent: 'space-between' } }, h('b', null, `Question ${q.i + 1}/${q.n}`)), timerEl, h('h2.k2-q', null, q.text), h('div.k2-answers', null, ...btns));
    const t0 = performance.now(); clearInterval(tick);
    tick = setInterval(() => { const r = Math.max(0, 1 - (performance.now() - t0) / q.time); if (timerEl.firstChild) timerEl.firstChild.style.transform = `scaleX(${r})`; if (!r) clearInterval(tick); }, 60);
  });
  socket.on('duel:reveal', r => {
    clearInterval(tick);
    stage.querySelectorAll('.k2-ans').forEach((b, k) => { b.disabled = true; b.classList.toggle('dim', k !== r.ok); if (k === r.ok) b.classList.add('win'); });
    const mine = r.players.find(p => p.name === me) || r.players[0];
    mine.gain ? (K.beep(880, .1, 'triangle', .07), setTimeout(() => K.beep(1175, .14, 'triangle', .07), 100)) : K.beep(200, .25, 'sawtooth', .05);
    stage.append(h('div.k2-scores', null, ...r.players.map(p => h('div', null, h('b', null, p.name), h('span', null, p.gain ? ` +${p.gain}` : ' +0'), h('span.k2-sc', null, p.score)))));
  });
  socket.on('duel:end', e => {
    clearInterval(tick);
    const won = e.winner === me;
    if (won) K.confetti && K.confetti(2500);
    stage.replaceChildren(h('div.k2-big', null, e.winner == null ? '🤝' : won ? '🏆' : '🐗'),
      h('h2', null, e.winner == null ? 'Égalité !' : won ? 'Victoire !' : `${e.winner} gagne`),
      e.forfeit ? h('p.k2-small', null, 'Duel terminé par abandon.') : null,
      h('div.k2-scores', null, ...e.players.map(p => h('div', null, h('b', null, p.name), h('span.k2-sc', null, p.score)))),
      h('button.btn.green.big', { type: 'button', style: { width: '100%', marginTop: '1rem' }, onclick: () => { ov.remove(); ov = null; } }, 'Retour à l\'accueil'));
  });

  function modal(...kids) {
    const m = h('div.k2-modal', null, h('div.card.stack', null, ...kids));
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    document.body.append(m);
    return m;
  }
})();
