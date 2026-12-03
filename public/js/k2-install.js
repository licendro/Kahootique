/* Aide « Ajouter en application » (iPhone / Samsung-Android). Sur Android, utilise l'invite native quand elle existe. */
(function () {
  if (!window.K) return;
  const { h } = K;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return;
  let prompt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function open() {
    const step = (n, t) => h('li', null, t);
    const iosB = h('div', null, h('h3', null, '🍏 iPhone (Safari)'), h('ol', { style: { textAlign: 'left', paddingLeft: '1rem', margin: 0 } },
      step(1, 'Ouvre le site dans Safari (pas dans WhatsApp ni Instagram).'),
      step(2, 'Touche le bouton Partager ⬆️ (en bas de l’écran, ou en haut à droite sur iPad).'),
      step(3, 'Descends et choisis « Sur l’écran d’accueil » ➕.'),
      step(4, 'Touche « Ajouter » : l’icône Kahootique apparaît comme une appli.')));
    const andB = h('div', null, h('h3', null, '🤖 Samsung / Android'), h('ol', { style: { textAlign: 'left', paddingLeft: '1rem', margin: 0 } },
      step(1, 'Ouvre le site dans Chrome ou Samsung Internet.'),
      step(2, 'Chrome : menu ⋮ en haut à droite → « Ajouter à l’écran d’accueil » ou « Installer l’application ».'),
      step(3, 'Samsung Internet : menu ☰ en bas → « Ajouter la page à » → « Écran d’accueil ».'),
      step(4, 'Valide : l’icône apparaît avec tes applis.')));
    const auto = prompt ? h('button.btn.green', { type: 'button', onclick: async () => { prompt.prompt(); await prompt.userChoice.catch(() => {}); prompt = null; m.remove(); } }, '📲 Installer maintenant') : null;
    const m = h('div.k2-modal', null, h('div.card.stack', { style: { textAlign: 'left', maxHeight: '88vh', overflowY: 'auto', fontSize: '.92rem' } },
      h('h2', { style: { margin: 0, textAlign: 'center' } }, '📲 Mettre Kahootique en appli'), auto,
      ...(ios ? [iosB, andB] : [andB, iosB]),
      h('button.btn.ghost', { type: 'button', onclick: () => m.remove() }, 'Fermer')));
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    document.body.append(m);
  }
  K.installHelp = open;
  const add = () => {
    const box = document.querySelector('.disclaimer') || document.querySelector('main');
    if (!box || document.querySelector('.k2-install')) return;
    const b = h('button.btn.ghost.small.k2-install', { type: 'button', onclick: open, style: { margin: '.6rem auto 0', display: 'block' } }, '📲 Ajouter en application (iPhone / Samsung)');
    box.parentNode.insertBefore(b, box);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  // proposé automatiquement une seule fois par appareil (après le choix du pseudo)
  const once = () => {
    try { if (localStorage.getItem('kq:installAsked')) return; } catch { return; }
    const t = setInterval(() => {
      if (document.querySelector('.k2-modal')) return; // on attend que la fenêtre du pseudo soit fermée
      clearInterval(t);
      try { localStorage.setItem('kq:installAsked', '1'); } catch {}
      open();
    }, 1500);
  };
  setTimeout(once, 2500);
})();
