/* Accueil du nouveau design : le sanglier du P3 + un menu par méthode de révision. Le Kahoot passe dans un sous-menu. */
(function () {
  if (!document.documentElement.classList.contains('k2')) return;
  const box = document.getElementById('step-choice');
  const $ = s => box.querySelector(s);
  const join = $('#b-join'), host = $('a[href="/host"]'), solo = $('a[href="/solo"]'), create = $('a[href="/create"]'), jeux = $('a[href="/jeux"]');

  const BOAR = `<svg class="boar" viewBox="0 0 220 214" aria-hidden="true">
    <ellipse cx="110" cy="206" rx="70" ry="7" fill="rgba(0,0,0,.3)"/>
    <path d="M40 70 L18 22 L72 50 Z" fill="#3b2414"/><path d="M180 70 L202 22 L148 50 Z" fill="#3b2414"/>
    <path d="M42 62 L31 36 L60 52 Z" fill="#b56d5c"/><path d="M178 62 L189 36 L160 52 Z" fill="#b56d5c"/>
    <path d="M110 34 C168 34 196 76 192 122 C189 160 160 186 110 186 C60 186 31 160 28 122 C24 76 52 34 110 34 Z" fill="#5b3820"/>
    <path d="M44 118 C40 150 70 182 110 184 C150 182 180 150 176 118 C166 140 140 150 110 150 C80 150 54 140 44 118 Z" fill="#4a2c18"/>
    <g class="eyes">
      <ellipse cx="80" cy="96" rx="11" ry="9" fill="#fff"/><ellipse cx="140" cy="96" rx="11" ry="9" fill="#fff"/>
      <circle cx="83" cy="98" r="5.5" fill="#1b1b1b"/><circle cx="137" cy="98" r="5.5" fill="#1b1b1b"/>
      <circle cx="85" cy="96" r="1.8" fill="#fff"/><circle cx="139" cy="96" r="1.8" fill="#fff"/></g>
    <path d="M60 80 L96 90 L94 97 L62 88 Z M160 80 L124 90 L126 97 L158 88 Z" fill="#24150a"/>
    <path d="M146 74 L136 108 M152 78 L142 110" stroke="#c98b7a" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="110" cy="134" rx="40" ry="27" fill="#d99a92" stroke="#9c5a52" stroke-width="3"/>
    <ellipse cx="97" cy="134" rx="7" ry="10" fill="#6e3030"/><ellipse cx="123" cy="134" rx="7" ry="10" fill="#6e3030"/>
    <path d="M70 150 Q56 126 66 96 Q76 124 84 150 Z" fill="#fffbe8" stroke="#bfae7c" stroke-width="2.5"/>
    <path d="M150 150 Q164 126 154 96 Q144 124 136 150 Z" fill="#fffbe8" stroke="#bfae7c" stroke-width="2.5"/>
    <path d="M92 166 Q112 172 128 160" fill="none" stroke="#24150a" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M40 176 Q110 206 180 176 L186 196 Q110 222 34 196 Z" fill="#c62828"/>
    <path d="M60 184 L58 200 M84 190 L83 206 M110 192 L110 208 M136 190 L137 206 M160 184 L162 200" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <path d="M150 192 L172 212 L182 196 Z" fill="#a91f1f"/>
    <path d="M48 52 Q110 -14 172 52 Z" fill="#1f8a3a"/>
    <path d="M70 30 L78 40 M94 18 L98 32 M126 18 L122 32 M150 30 L142 40" stroke="#16702e" stroke-width="5" stroke-linecap="round"/>
    <rect x="40" y="46" width="140" height="20" rx="10" fill="#f4f4f4"/>
    <text x="110" y="61.5" font-size="14" font-weight="900" fill="#146c2e" text-anchor="middle" font-family="Montserrat,sans-serif">P3</text>
    <circle cx="110" cy="10" r="12" fill="#f4f4f4"/>
  </svg>`;
  K.spider = () => {}; // en hiver, pas d'araignée
  const PHRASES = [
    'Groin groin ! Bienvenue au P3. On révise quoi aujourd\'hui ?',
    'Salut l\'élève gendarme ! Une fiche, un jeu ou un quiz ?',
    'Le sanglier ne lâche rien. Toi non plus. Au boulot !',
    'Une révision par jour, et le BPT ne te fait plus peur 💪',
    'Grouik ! Choisis ta méthode, je surveille 👀',
    'Pas de note pourrie cette semaine, c\'est un ordre du sanglier.',
    'Il caille dehors, mais ici on révise au chaud ❄️',
    'Avant Noël, on bosse. Après, on mange la dinde 🦃',
    'Touche-moi pour me poser une question. J\'ai réponse à tout… presque.',
  ];
  const head = document.querySelector('.badge-gend').parentElement;
  const hero = K.h('div.k2-hero', null, K.h('div.k2-boar', { html: BOAR }), K.h('div.k2-bubble', null, PHRASES[Math.random() * PHRASES.length | 0]));
  head.prepend(hero);
  const boar = hero.firstChild, bubble = hero.lastChild;
  const go3d = () => { if (!window.Boar3D || boar.classList.contains('is3d')) return; boar.classList.add('is3d'); window.Boar3D.hero(boar); setTimeout(() => window.Boar3D.warm(), 300); };
  if (window.Boar3D) go3d(); else addEventListener('boar3d', go3d);
  const chatBtn = K.h('button.btn.small.k2-chatbtn', { type: 'button' }, '💬 Parler au sanglier');
  hero.after(chatBtn);
  const hist = [];
  const log = K.h('div.k2-log'), input = K.h('input.input.left', { maxlength: 400, placeholder: 'Pose ta question…', 'aria-label': 'Question au sanglier' });
  const send = K.h('button.btn.green', { type: 'submit' }, 'Envoyer');
  const chat = K.h('form.card.k2-chat.hidden', null, K.h('div.k2-chathead', null, K.h('b', null, '🐗 Le Sanglier du P3'), K.h('button.btn.ghost.small', { type: 'button', onclick: () => { chat.classList.add('hidden'); chatBtn.classList.remove('hidden'); } }, '✕')), log, K.h('div.k2-chatrow', null, input, send));
  chatBtn.after(chat);
  // le sanglier peut mettre des **mots en gras** : on les affiche proprement (texte échappé avant)
  const fmt = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const say = (from, text) => { log.append(K.h('div.k2-msg.' + from, { html: fmt(text) })); log.scrollTop = log.scrollHeight; };
  chatBtn.addEventListener('click', () => {
    chat.classList.remove('hidden'); chatBtn.classList.add('hidden');
    if (!log.children.length) say('boar', 'Groin. Pose-moi une question sur le site ou sur un cours, je te réponds en deux coups de défense.');
    setTimeout(() => input.focus(), 50);
  });
  chat.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = input.value.trim(); if (!msg || send.disabled) return;
    input.value = ''; say('me', msg); send.disabled = true;
    const wait = K.h('div.k2-msg.boar.typing', null, 'Groin…'); log.append(wait);
    try {
      const r = await fetch('/api/boar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: msg, history: hist.slice(-6) }) });
      const raw = await r.text(); wait.remove();
      let j = {}; try { j = JSON.parse(raw); } catch {}
      const rep = j.reply || j.error || (r.status === 404 ? 'Groin… le serveur n\'est pas à jour (pm2 restart kahootique).' : `Groin… souci serveur (code ${r.status}). Réessaie.`);
      say('boar', rep); hist.push({ from: 'me', text: msg }, { from: 'boar', text: rep });
      boar.classList.remove('hop'); void boar.offsetWidth; boar.classList.add('hop');
    } catch { wait.remove(); say('boar', 'Groin… la connexion a lâché, réessaie.'); }
    send.disabled = false;
  });
  boar.addEventListener('click', () => {
    boar.classList.remove('hop'); void boar.offsetWidth; boar.classList.add('hop');
    K.beep(140, .12, 'sawtooth', .06); setTimeout(() => K.beep(110, .16, 'sawtooth', .06), 130); K.vibrate && K.vibrate(40);
    let p; do p = PHRASES[Math.random() * PHRASES.length | 0]; while (p === bubble.textContent);
    bubble.textContent = p;
  });

  const tile = (tag, cls, ic, title, sub, attrs = {}) => K.h(tag + '.btn.big.home-btn.k2t.' + cls, attrs, K.h('span.ic', null, ic), K.h('span', null, K.h('b', null, title), K.h('small', null, sub)));
  const tFiches = tile('a', 'fiches', '📖', 'Fiches de révision', 'L\'essentiel de chaque cours', { href: '/cours' });
  const tJeux = tile('a', 'jeux', '🎮', 'Mini-jeux', 'Ordre, scénarios, zones, réflexes', { href: '/jeux' });
  // mini-jeux : cadenas tant que la pratique n'est pas ouverte (accès test ou PRATIQUE_OUVERTE=1)
  let jeuxOpen = K.store.get('beta', false);
  const lockSub = () => tJeux.querySelector('small').textContent = jeuxOpen ? 'Ordre, scénarios, zones, réflexes' : '🔒 Arrive bientôt';
  if (!jeuxOpen) K.api('/api/config').then(c => { jeuxOpen = !!c.practiceOpen; lockSub(); }).catch(() => {});
  lockSub();
  tJeux.addEventListener('click', e => { if (jeuxOpen) return; e.preventDefault(); tJeux.classList.remove('shake'); void tJeux.offsetWidth; tJeux.classList.add('shake'); K.toast('🔒 Les mini-jeux arrivent bientôt !', 2200); });
  const tCartes = tile('a', 'cartes', '🧠', 'Cartes mentales', 'Un schéma par cours', { href: '/cours?mode=carte' });
  const tCarriere = tile('button', 'carriere', '🎖️', 'Mode carrière', '🔒 Arrive bientôt', { type: 'button' });
  const tQuiz = tile('button', 'quiz', '🟣', 'Quiz Kahoot', 'Rejoindre, héberger, solo, créer', { type: 'button' });
  tCarriere.addEventListener('click', e => { e.preventDefault(); tCarriere.classList.remove('shake'); void tCarriere.offsetWidth; tCarriere.classList.add('shake'); K.toast('🎖️ Le mode carrière arrive bientôt !', 2200); });

  // sous-menu Kahoot : on y range les boutons d'origine (leurs actions restent les mêmes)
  const sub = K.h('div.k2-sub.hidden', null, K.h('div.k2-subhead', null, K.h('button.btn.ghost.small', { type: 'button', onclick: () => { sub.classList.add('hidden'); grid.classList.remove('hidden'); } }, '← Menu'), K.h('b', null, '🟣 Quiz Kahoot')));
  [join, host, solo, create].forEach(b => { b.classList.remove('ghost'); sub.append(b); });
  create.classList.add('home-btn', 'create'); create.style.textAlign = 'left'; create.innerHTML = '<span class="ic">✏️</span><span><b>Créer un quiz</b><small>Ou modifier un des tiens</small></span>';
  tQuiz.addEventListener('click', () => charge(tQuiz, () => { try { sessionStorage.removeItem('k2drop'); } catch {} grid.classList.add('hidden'); sub.classList.remove('hidden'); sub.classList.remove('k2-fall'); void sub.offsetWidth; sub.classList.add('k2-fall'); }));
  const grid = K.h('div.k2-grid', null, tFiches, tJeux, tCartes, tQuiz, tCarriere);
  // le sanglier fonce dans la case, puis la page suivante tombe du ciel
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function charge(target, go) {
    if (reduce || document.querySelector('.k2-charge')) return go();
    if (window.Boar3D) {
      if (charge.busy) return; charge.busy = true;
      const r3 = target.getBoundingClientRect(), dir = r3.left + r3.width / 2 > innerWidth / 2 ? 1 : -1;
      K.beep(90, .5, 'sawtooth', .05);
      window.Boar3D.charge(r3, () => {
        K.beep(70, .3, 'square', .09); K.vibrate && K.vibrate([60, 30, 120]);
        target.animate([{ transform: 'none' }, { transform: `translateX(${18 * dir}px) rotate(${6 * dir}deg) scale(.94)` }, { transform: `translateX(${-8 * dir}px) rotate(${-3 * dir}deg)` }, { transform: 'none' }], { duration: 380 });
        for (let i = 0; i < 10; i++) {
          const d = K.h('i.k2-dust'); d.style.left = (dir > 0 ? r3.left : r3.right) + 'px'; d.style.top = (r3.top + r3.height / 2) + 'px'; document.body.append(d);
          d.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: .9 }, { transform: `translate(${(Math.random() - .5) * 160}px, ${(Math.random() - .7) * 140}px) scale(1.6)`, opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = () => d.remove();
        }
        setTimeout(() => { charge.busy = false; try { sessionStorage.setItem('k2drop', '1'); } catch {} go(); }, 320);
      });
      return;
    }
    const r = target.getBoundingClientRect();
    const fromLeft = r.left + r.width / 2 > innerWidth / 2;
    const el = K.h('div.k2-charge', { html: BOAR });
    const size = Math.min(170, innerWidth * .42);
    Object.assign(el.style, { width: size + 'px', top: (r.top + r.height / 2 - size / 2) + 'px', left: '0px' });
    document.body.append(el);
    const startX = fromLeft ? -size - 20 : innerWidth + 20, hitX = fromLeft ? r.left - size * .55 : r.right - size * .45;
    const face = fromLeft ? 1 : -1;
    K.beep(90, .5, 'sawtooth', .05);
    const run = el.animate([
      { transform: `translateX(${startX}px) perspective(500px) rotateY(${-35 * face}deg) scale(.6)` },
      { transform: `translateX(${(startX + hitX) / 2}px) translateY(-18px) perspective(500px) rotateY(${-25 * face}deg) scale(.85)`, offset: .5 },
      { transform: `translateX(${hitX}px) perspective(500px) rotateY(${-10 * face}deg) scale(1.05)` },
    ], { duration: 520, easing: 'cubic-bezier(.55,0,.9,.4)', fill: 'forwards' });
    run.onfinish = () => {
      K.beep(70, .3, 'square', .09); K.vibrate && K.vibrate([60, 30, 120]);
      target.animate([{ transform: 'none' }, { transform: `translateX(${18 * face}px) rotate(${6 * face}deg) scale(.94)` }, { transform: `translateX(${-8 * face}px) rotate(${-3 * face}deg)` }, { transform: 'none' }], { duration: 380 });
      for (let i = 0; i < 9; i++) {
        const d = K.h('i.k2-dust'); d.style.left = (fromLeft ? r.left : r.right) + 'px'; d.style.top = (r.top + r.height / 2) + 'px'; document.body.append(d);
        d.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: .9 }, { transform: `translate(${(Math.random() - .5) * 160}px, ${(Math.random() - .7) * 140}px) scale(1.6)`, opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = () => d.remove();
      }
      el.animate([{ transform: `translateX(${hitX}px) scale(1.05)` }, { transform: `translateX(${hitX - 40 * face}px) translateY(-30px) rotate(${-15 * face}deg) scale(1)` }], { duration: 300, fill: 'forwards' });
      setTimeout(() => { try { sessionStorage.setItem('k2drop', '1'); } catch {} go(); setTimeout(() => el.remove(), 400); }, 330);
    };
  }
  [tFiches, tJeux, tCartes].forEach(t => t.addEventListener('click', e => {
    if (e.defaultPrevented) return;
    e.preventDefault(); charge(t, () => { location.href = t.href; });
  }));
  [host, solo, create].forEach(t => t.addEventListener('click', e => { e.preventDefault(); charge(t, () => { location.href = t.href; }); }));
  [...box.children].forEach(el => el.remove());
  box.append(grid, sub);
  // le lien direct /?pin=… ou « Rejoindre » depuis un QR code reste géré par la page
})();
