/* Profil de l'appareil : pseudo obligatoire (demandé à la première visite) + photo facultative, réutilisés partout
   (Kahoot, duels, mini-jeux). La photo est gardée dans le téléphone et envoyée quand on rejoint une partie. */
(function () {
  if (!document.documentElement.classList.contains('k2') || !window.K) return;
  const { h, store } = K;
  const clean = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16);

  function face(name, av, size) {
    return av ? h('span.avatar', { style: { width: size + 'px', height: size + 'px' } }, h('img', { src: av, alt: '' })) : K.avatar(null, { name: name || '?' }, size);
  }

  function open(first) {
    if (document.querySelector('.k2-profile')) return;
    let av = store.get('lastAvatar', null);
    const inp = h('input.input', { maxlength: 16, placeholder: 'Ton pseudo', value: store.get('lastName', ''), autocomplete: 'nickname', enterkeyhint: 'done', 'aria-label': 'Pseudo' });
    const err = h('p.k2-small', { style: { color: '#c62828', minHeight: '1.1em', margin: 0 } });
    const pic = h('div.k2-pfp');
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true });
    const del = h('button.btn.ghost.small', { type: 'button' }, 'Retirer');
    const draw = () => { pic.replaceChildren(face(clean(inp.value), av, 96)); del.classList.toggle('hidden', !av); };
    file.onchange = async e => {
      try { av = await K.photoToDataUrl(e.target.files[0]); draw(); } catch (x) { err.textContent = x.message || 'Photo illisible'; }
      file.value = '';
    };
    del.onclick = () => { av = null; draw(); };
    inp.oninput = () => { err.textContent = ''; if (!av) draw(); };
    const form = h('form.card.stack', null,
      h('h3', { style: { margin: 0 } }, first ? '🐗 Bienvenue au P3 !' : '👤 Ton profil'),
      first ? h('p.k2-small', { style: { margin: 0 } }, 'Choisis ton pseudo (et une photo si tu veux). Il servira pour les Kahoot, les duels et les mini-jeux.') : null,
      h('label', { style: { cursor: 'pointer', alignSelf: 'center' } }, pic, file),
      h('div.k2-row', { style: { justifyContent: 'center' } }, h('label.btn.ghost.small', null, '📷 Photo', h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: file.onchange })), del),
      inp, err,
      h('div.k2-row', { style: { justifyContent: 'center' } },
        first ? null : h('button.btn.ghost', { type: 'button', onclick: () => m.remove() }, 'Annuler'),
        h('button.btn.green', { type: 'submit' }, first ? 'C\'est parti' : 'Enregistrer')));
    form.onsubmit = e => {
      e.preventDefault();
      const name = clean(inp.value);
      if (name.length < 2) { err.textContent = 'Il faut un pseudo d\'au moins 2 caractères.'; inp.focus(); return; }
      store.set('lastName', name);
      if (av) store.set('lastAvatar', av); else store.del('lastAvatar');
      m.remove(); chip();
      dispatchEvent(new CustomEvent('kq:profile', { detail: { name, avatar: av } }));
    };
    const m = h('div.k2-modal.k2-profile', null, form);
    if (!first) m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    document.body.append(m); draw();
    if (!first || !inp.value) setTimeout(() => inp.focus(), 60);
  }

  // pastille en haut de l'accueil : on touche pour changer de pseudo ou de photo
  function chip() {
    const name = store.get('lastName', '');
    let c = document.querySelector('.k2-me');
    if (!name) { c && c.remove(); return; }
    if (!c) { c = h('button.k2-me', { type: 'button', onclick: () => open(false), title: 'Changer de pseudo ou de photo' }); document.body.append(c); }
    c.replaceChildren(face(name, store.get('lastAvatar', null), 30), h('span', null, name), h('small', null, '✏️'));
  }

  K.profile = { open: () => open(false) };
  const start = () => { chip(); if (!clean(store.get('lastName', ''))) open(true); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
