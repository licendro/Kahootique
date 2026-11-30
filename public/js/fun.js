/* Petites blagues du P3 : screamer (1re partie solo sur téléphone) et araignée de l'accueil */
(function () {
  const K = window.K;
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => window.matchMedia && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;

  function scream() {
    try {
      if (K.muted) return;
      const ac = K._ac || (K._ac = new (window.AudioContext || window.webkitAudioContext)());
      if (ac.state !== 'running') ac.resume();
      const t = ac.currentTime, dur = 1.3;
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(ac.destination);
      // cri : deux oscillateurs dissonants qui descendent + bruit
      [[880, 'sawtooth'], [933, 'square']].forEach(([f, type]) => {
        const o = ac.createOscillator(); o.type = type;
        o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + dur);
        const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 18; lg.gain.value = 60; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + dur);
        o.connect(g); o.start(t); o.stop(t + dur);
      });
      const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
      const n = ac.createBufferSource(); n.buffer = buf; n.connect(g); n.start(t);
    } catch {}
  }

  const FACE = `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" style="width:min(92vw,520px);height:auto">
    <defs><radialGradient id="sk" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#e8e6dc"/><stop offset="1" stop-color="#8d8a7c"/></radialGradient>
    <radialGradient id="ey" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff1a1a"/><stop offset=".35" stop-color="#600"/><stop offset="1" stop-color="#000"/></radialGradient></defs>
    <path d="M100 8C45 8 22 55 24 105c2 40 14 62 26 82 10 17 26 45 50 45s40-28 50-45c12-20 24-42 26-82C178 55 155 8 100 8z" fill="url(#sk)"/>
    <path d="M40 92c10-22 42-26 52-6 6 14-6 36-26 38-20 2-32-14-26-32zM160 92c-10-22-42-26-52-6-6 14 6 36 26 38 20 2 32-14 26-32z" fill="#000"/>
    <circle cx="66" cy="102" r="11" fill="url(#ey)"/><circle cx="134" cy="102" r="11" fill="url(#ey)"/>
    <circle cx="66" cy="102" r="2.5" fill="#fff"/><circle cx="134" cy="102" r="2.5" fill="#fff"/>
    <path d="M100 118l-9 26h18z" fill="#2a2620"/>
    <path d="M52 160c14 42 82 42 96 0-10 6-30 30-48 30s-38-24-48-30z" fill="#120000"/>
    <path d="M56 162l8 12 6-11 7 13 6-12 7 13 7-13 7 13 6-12 7 13 6-11 8 12-6 6-7-9-6 10-7-11-7 11-6-11-7 11-6-11-7 10-6-10-7 9z" fill="#f2efe0"/>
    <path d="M70 196l6-10 6 12 6-11 6 12 6-12 6 12 6-11 6 10" fill="none" stroke="#f2efe0" stroke-width="5" stroke-linejoin="round"/>
    <path d="M30 70c20-10 30-4 40 6M170 70c-20-10-30-4-40 6" stroke="#3b362c" stroke-width="4" fill="none"/>
  </svg>`;

  /* Screamer : une seule fois par téléphone, à la 3e question de la toute première partie solo */
  K.maybeScare = (qIndex, then) => {
    let done = false;
    try { done = localStorage.getItem('kq:scared') === '1'; } catch {}
    if (done || qIndex !== 2 || !isPhone() || reduced()) return false;
    try { localStorage.setItem('kq:scared', '1'); } catch {}
    const ov = document.createElement('div');
    ov.className = 'scare';
    ov.innerHTML = `<div class="scare-face">${FACE}</div>`;
    document.body.append(ov);
    scream(); K.vibrate && K.vibrate([300, 80, 300, 80, 500]);
    setTimeout(() => {
      ov.innerHTML = `<div class="scare-msg"><div style="font-size:4rem">😂</div><h2>Bizutage du P3 réussi !</h2><p>Bienvenue dans Kahootique. Promis, ça n'arrivera plus jamais sur ce téléphone.</p><button class="btn green big">Je reprends mes esprits 🫡</button></div>`;
      ov.classList.add('calm');
      ov.querySelector('button').onclick = () => { ov.remove(); then(); };
    }, 1600);
    return true;
  };

  /* Araignée de l'accueil : apparaît parfois, descend au bout de son fil ; on peut l'écraser */
  K.spider = () => {
    if (reduced() || Math.random() > 0.45) return;
    setTimeout(() => {
      const sp = document.createElement('div');
      sp.className = 'spider';
      sp.style.left = (10 + Math.random() * 75) + 'vw';
      sp.innerHTML = `<div class="thread"></div><svg viewBox="0 0 100 80" class="body"><g stroke="#111" stroke-width="4" fill="none" stroke-linecap="round" class="legs">
        <path class="l1" d="M38 38 18 22 6 30"/><path class="l2" d="M36 44 14 42 4 52"/><path class="l3" d="M38 50 18 60 10 74"/><path class="l4" d="M42 54 30 72 26 79"/>
        <path class="l1" d="M62 38 82 22 94 30"/><path class="l2" d="M64 44 86 42 96 52"/><path class="l3" d="M62 50 82 60 90 74"/><path class="l4" d="M58 54 70 72 74 79"/></g>
        <ellipse cx="50" cy="48" rx="15" ry="17" fill="#1b1b1b"/><circle cx="50" cy="28" r="10" fill="#222"/>
        <circle cx="46" cy="26" r="2.6" fill="#ff3030"/><circle cx="54" cy="26" r="2.6" fill="#ff3030"/><circle cx="47" cy="25.3" r=".9" fill="#fff"/><circle cx="55" cy="25.3" r=".9" fill="#fff"/></svg>`;
      document.body.append(sp);
      requestAnimationFrame(() => sp.classList.add('down'));
      const leave = setTimeout(() => { sp.classList.remove('down'); setTimeout(() => sp.remove(), 2600); }, 9000);
      sp.addEventListener('click', () => {
        clearTimeout(leave);
        sp.classList.add('squash');
        K.beep && K.beep(140, .15, 'square', .06);
        K.toast && K.toast('🕷️ Écrasée ! Bonne vigilance, sentinelle.', 2500);
        setTimeout(() => sp.remove(), 900);
      }, { once: true });
    }, 6000 + Math.random() * 14000);
  };
})();
