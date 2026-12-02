/* Accueil du nouveau design : le sanglier du P3 + un menu par méthode de révision. Le Kahoot passe dans un sous-menu. */
(function () {
  if (!document.documentElement.classList.contains('k2')) return;
  const box = document.getElementById('step-choice');
  const $ = s => box.querySelector(s);
  const join = $('#b-join'), host = $('a[href="/host"]'), solo = $('a[href="/solo"]'), create = $('a[href="/create"]'), jeux = $('a[href="/jeux"]');

  const BOAR = `<svg class="boar" viewBox="0 0 200 190" aria-hidden="true">
    <ellipse cx="100" cy="182" rx="62" ry="7" fill="rgba(0,0,0,.25)"/>
    <path d="M38 62 L22 18 L66 44 Z" fill="#5a3a22"/><path d="M162 62 L178 18 L134 44 Z" fill="#5a3a22"/>
    <path d="M40 56 L31 30 L58 46 Z" fill="#d98c8c"/><path d="M160 56 L169 30 L142 46 Z" fill="#d98c8c"/>
    <path d="M100 30 C150 30 176 70 172 112 C168 156 136 176 100 176 C64 176 32 156 28 112 C24 70 50 30 100 30 Z" fill="#7a5032"/>
    <path d="M78 34 l8 -14 l6 14 l8 -16 l6 16 l8 -14 l4 16" fill="none" stroke="#3e2716" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M46 44 Q100 0 154 44 L150 56 Q100 34 50 56 Z" fill="#1f8a3a"/><rect x="52" y="48" width="96" height="9" rx="4" fill="#0f5a24"/>
    <text x="100" y="38" font-size="15" font-weight="900" fill="#fff" text-anchor="middle" font-family="Montserrat,sans-serif">P3</text>
    <g class="eyes"><ellipse cx="72" cy="86" rx="11" ry="13" fill="#fff"/><ellipse cx="128" cy="86" rx="11" ry="13" fill="#fff"/>
      <circle cx="75" cy="89" r="6" fill="#1b1b1b"/><circle cx="125" cy="89" r="6" fill="#1b1b1b"/><circle cx="77" cy="86" r="2" fill="#fff"/><circle cx="127" cy="86" r="2" fill="#fff"/></g>
    <path d="M58 70 L84 76 M142 70 L116 76" stroke="#3e2716" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="100" cy="128" rx="36" ry="26" fill="#e6a3a3" stroke="#b86f6f" stroke-width="3"/>
    <ellipse cx="88" cy="128" rx="6" ry="9" fill="#8a4646"/><ellipse cx="112" cy="128" rx="6" ry="9" fill="#8a4646"/>
    <path d="M66 140 Q58 120 66 104 Q70 124 76 140 Z" fill="#fffbe8" stroke="#c9b98a" stroke-width="2"/>
    <path d="M134 140 Q142 120 134 104 Q130 124 124 140 Z" fill="#fffbe8" stroke="#c9b98a" stroke-width="2"/>
    <path d="M84 158 Q100 168 116 158" fill="none" stroke="#3e2716" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
  const PHRASES = [
    'Groin groin ! Bienvenue au P3. On révise quoi aujourd\'hui ?',
    'Salut l\'élève gendarme ! Une fiche, un jeu ou un quiz ?',
    'Le sanglier ne lâche rien. Toi non plus. Au boulot !',
    'Une révision par jour, et le BPT ne te fait plus peur 💪',
    'Grouik ! Choisis ta méthode, je surveille 👀',
    'Pas de note pourrie cette semaine, c\'est un ordre du sanglier.',
  ];
  const head = document.querySelector('.badge-gend').parentElement;
  const hero = K.h('div.k2-hero', null, K.h('div.k2-boar', { html: BOAR }), K.h('div.k2-bubble', null, PHRASES[Math.random() * PHRASES.length | 0]));
  head.prepend(hero);
  const boar = hero.firstChild, bubble = hero.lastChild;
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
  const tCartes = tile('button', 'cartes', '🧠', 'Cartes mentales', 'Arrive bientôt', { type: 'button' });
  const tQuiz = tile('button', 'quiz', '🟣', 'Quiz Kahoot', 'Rejoindre, héberger, solo, créer', { type: 'button' });
  tCartes.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); tCartes.classList.remove('shake'); void tCartes.offsetWidth; tCartes.classList.add('shake'); K.toast('🧠 Les cartes mentales arrivent bientôt !', 2200); }, true);

  // sous-menu Kahoot : on y range les boutons d'origine (leurs actions restent les mêmes)
  const sub = K.h('div.k2-sub.hidden', null, K.h('div.k2-subhead', null, K.h('button.btn.ghost.small', { type: 'button', onclick: () => { sub.classList.add('hidden'); grid.classList.remove('hidden'); } }, '← Menu'), K.h('b', null, '🟣 Quiz Kahoot')));
  [join, host, solo, create].forEach(b => { b.classList.remove('ghost'); sub.append(b); });
  create.classList.add('home-btn', 'create'); create.style.textAlign = 'left'; create.innerHTML = '<span class="ic">✏️</span><span><b>Créer un quiz</b><small>Ou modifier un des tiens</small></span>';
  tQuiz.addEventListener('click', () => { grid.classList.add('hidden'); sub.classList.remove('hidden'); });
  const grid = K.h('div.k2-grid', null, tFiches, tJeux, tCartes, tQuiz);
  [...box.children].forEach(el => el.remove());
  box.append(grid, sub);
  // le lien direct /?pin=… ou « Rejoindre » depuis un QR code reste géré par la page
})();
