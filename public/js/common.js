/* Kahootique — outils partagés */
(function () {
  const SHAPES = [
    '<svg class="shape" viewBox="0 0 32 32"><path d="M16 4 L29 27 L3 27 Z"/></svg>',
    '<svg class="shape" viewBox="0 0 32 32"><path d="M16 2 L30 16 L16 30 L2 16 Z"/></svg>',
    '<svg class="shape" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13"/></svg>',
    '<svg class="shape" viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="2"/></svg>',
  ];
  const K = {
    SHAPES,
    $: s => document.querySelector(s),
    $$: s => [...document.querySelectorAll(s)],
    /** crée un élément : K.h('div.cls#id', {attrs}, enfants...) — le texte est toujours échappé */
    h(tag, attrs, ...kids) {
      const m = tag.match(/^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i) || [];
      const el = document.createElement(m[1] || 'div');
      (m[2] || '').replace(/([.#])([\w-]+)/g, (_, t, v) => { if (t === '.') el.classList.add(v); else el.id = v; });
      if (attrs) for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
        else if (k === 'html') el.innerHTML = v;      // réservé au code interne (formes SVG)
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else el.setAttribute(k, v === true ? '' : v);
      }
      for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
      return el;
    },
    shape(i) { const t = document.createElement('template'); t.innerHTML = SHAPES[i % 4]; return t.content.firstChild; },
    toast(msg, ms = 2600) {
      let t = document.getElementById('toast');
      if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
      t.textContent = msg; t.classList.add('show');
      clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
    },
    store: {
      get(k, d) { try { const v = localStorage.getItem('kq:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
      set(k, v) { try { localStorage.setItem('kq:' + k, JSON.stringify(v)); } catch {} },
      del(k) { try { localStorage.removeItem('kq:' + k); } catch {} },
    },
    /* décalage d'horloge client/serveur pour des chronos synchronisés */
    offset: 0,
    sync(serverNow) {
      if (!serverNow) return;
      const o = serverNow - Date.now();
      // on garde le plus grand décalage observé (latence la plus faible) en lissant
      K.offset = K._synced ? (Math.abs(o - K.offset) > 2000 ? o : K.offset * 0.7 + o * 0.3) : o;
      K._synced = true;
    },
    serverNow() { return Date.now() + K.offset; },
    remainingMs(st) { return st.paused ? st.remaining : Math.max(0, st.endsAt - K.serverNow()); },
    async api(url, opts = {}) {
      const r = await fetch(url, {
        method: opts.method || 'GET',
        headers: { 'content-type': 'application/json', ...(opts.headers || {}) },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || ('Erreur ' + r.status));
      return data;
    },
    emit(socket, ev, data) {
      return new Promise(res => {
        let done = false;
        const t = setTimeout(() => { if (!done) { done = true; res({ error: 'Pas de réponse du serveur' }); } }, 8000);
        socket.emit(ev, data, r => { if (!done) { done = true; clearTimeout(t); res(r || {}); } });
      });
    },
    /* petits sons (WebAudio, sans fichier) */
    _ac: null,
    beep(freq = 660, dur = 0.08, type = 'square', vol = 0.05) {
      try {
        if (K.muted) return;
        K._ac = K._ac || new (window.AudioContext || window.webkitAudioContext)();
        if (K._ac.state === 'suspended') K._ac.resume();
        const ac = K._ac, o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = freq; g.gain.value = vol;
        o.connect(g); g.connect(ac.destination);
        o.start(); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur); o.stop(ac.currentTime + dur + 0.02);
      } catch {}
    },
    muted: false,
    vibrate(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch {} },
  };
  const unlock = () => {
    try {
      K._ac = K._ac || new (window.AudioContext || window.webkitAudioContext)();
      if (K._ac.state === 'suspended') K._ac.resume();
    } catch {}
  };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  window.K = K;
})();
