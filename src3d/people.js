/* Mode carrière : les 5 cadres. Modèles faits dans Blender (src3d/blender-cadres.py) : un corps d'un seul
   tenant articulé par un squelette, animé ici os par os. Les gestes de la main (moustache, ventre, cœur,
   poing sur la hanche, chrono, mains au sol des pompes) sont posés par cinématique inverse pour tomber
   pile au bon endroit, et le corps reste toujours posé sur le sol.
   Boar3D.person(container, kind) → { hit(), laugh(), ko(), revive() } */
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Quaternion, Euler, Vector3, Group, Mesh,
  PlaneGeometry, MeshBasicMaterial, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, PMREMGenerator,
  OctahedronGeometry } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const MODEL_VERSION = '3'; // à changer quand on régénère les .glb (sinon les téléphones gardent l'ancien en cache)
const CACHE = {};
const loader = new GLTFLoader();
export function preload(kind) {
  if (!CACHE[kind]) CACHE[kind] = new Promise((ok, ko) => loader.load(`/3d/${kind}.glb?v=${MODEL_VERSION}`, g => ok(g.scene), undefined, ko));
  return CACHE[kind];
}

// front : profondeur du ventre (où poser les mains) ; keep : main qui ne lâche jamais son accessoire ;
// ownReact : l'animation gère elle-même touché / rire / KO (Jaamour reste en position de pompes)
const SETUP = {
  dupont: { anim: 'jacks', front: 0.085 },
  tuaire: { anim: 'jog', front: 0.09 },
  jaamour: { anim: 'pushups', front: 0.085, ownReact: true },
  rascaniers: { anim: 'classy', front: 0.1, keep: 'R' },
  legay: { anim: 'boss', scale: 1.1, front: 0.125, keep: 'L' },
};

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
// fenêtre douce : 0 avant a, monte, plateau, redescend avant b
const win = (t, a, b, f = 0.35) => ease((t - a) / f) * ease((b - t) / f);
// enveloppe d'une réaction : monte en a secondes, tient h, redescend en r
const env = (x, a, h, r) => x < 0 ? 0 : x < a ? ease(x / a) : x < a + h ? 1 : 1 - ease((x - a - h) / r);
const _q = new Quaternion(), _e = new Euler(), _v = new Vector3(), _w = new Vector3();
const _qa = new Quaternion(), _qb = new Quaternion(), _qc = new Quaternion(), _qd = new Quaternion(), _qr = new Quaternion();
const _S = new Vector3(), _E = new Vector3(), _H = new Vector3(), _T = new Vector3(), _P = new Vector3();
const _u = new Vector3(), _p = new Vector3(), _d1 = new Vector3(), _d2 = new Vector3();

function rig(model) {
  model.updateMatrixWorld(true);
  const B = {}, N = {};
  const inv = new Quaternion(); model.getWorldQuaternion(inv).invert();
  model.traverse(o => {
    if (o.isMesh) {
      o.frustumCulled = false; // un maillage animé sort de sa boîte de repos : sans ça il disparaît par moments
      const m = o.material;
      if (m) { if ('envMapIntensity' in m) m.envMapIntensity = 0.9; if (m.transparent) { m.depthWrite = false; o.renderOrder = 5; } }
    }
    if (o.isBone) B[o.name] = o; else if (o.name) N[o.name] = o;
  });
  const world = o => { const q = new Quaternion(); o.getWorldQuaternion(q); return q.premultiply(inv); };
  for (const b of Object.values(B)) {
    const pw = world(b.parent);
    b.userData.r = { q: b.quaternion.clone(), p: b.position.clone(), pw, pwi: pw.clone().invert(), wq: world(b),
      inv: b.matrixWorld.clone().invert(), p0: new Vector3().setFromMatrixPosition(b.matrixWorld) };
  }
  for (const n of Object.values(N)) {
    if (!n.parent) continue;
    n.userData.r = { q: n.quaternion.clone(), p: n.position.clone(), s: n.scale.clone(), ppwi: world(n.parent).invert(), ax: new Euler().setFromQuaternion(world(n)).x };
  }
  // centre de la paume, dans le repère de l'os de la main
  for (const sd of ['L', 'R']) {
    const h = B['hand_' + sd]; if (!h) continue;
    const m = N['main_' + sd], c = new Vector3(sd === 'L' ? 0.286 : -0.286, 0.53, 0.012);
    if (m && m.isMesh) { m.geometry.computeBoundingBox(); m.geometry.boundingBox.getCenter(c).applyMatrix4(m.matrixWorld); }
    h.userData.tip = c.applyMatrix4(h.userData.r.inv);
  }
  return { B, N };
}

// rotation d'un os exprimée dans les axes du personnage (X = sa gauche, Y = haut, Z = vers la caméra)
function setRot(b, x, y, z, order = 'XYZ') {
  const r = b.userData.r; _e.set(x, y, z, order); _q.setFromEuler(_e);
  b.quaternion.copy(r.pwi).multiply(_q).multiply(r.pw).multiply(r.q);
}
function setNode(n, rx = 0, ry = 0, rz = 0, off = null, sc = null) {
  const r = n && n.userData.r; if (!r) return;
  _e.set(rx, ry, rz); _q.setFromEuler(_e); n.quaternion.copy(r.q).multiply(_q);
  n.position.copy(r.p); if (off) n.position.add(_v.copy(off).applyQuaternion(r.ppwi));
  n.scale.copy(r.s); if (sc) n.scale.multiply(sc);
}
// fait tourner un os dans le repère du monde pour amener la direction `from` sur `to` (poids w)
function rotW(bone, from, to, w) {
  _qa.setFromUnitVectors(from, to); _qb.identity().slerp(_qa, w);
  bone.getWorldQuaternion(_qc).premultiply(_qb);
  bone.parent.getWorldQuaternion(_qd).invert();
  bone.quaternion.copy(_qd.multiply(_qc)); bone.updateMatrixWorld(true);
}

function radial(a, b) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export function person(container, kind) {
  const S = SETUP[kind] || SETUP.dupont, SC = S.scale || 1;
  const st = { hitT: 99, laughT: 99, ko: 0, koT: 0 };
  const api = { hit() { st.hitT = 0; }, laugh() { st.laughT = 0; }, ko() { st.koT = 1; }, revive() { st.koT = 0; } };
  container.innerHTML = '<div style="height:100%;min-height:200px;display:grid;place-items:center;font-weight:800;opacity:.8">Chargement du cadre…</div>';
  preload(kind).then(src => start(src)).catch(() => { container.innerHTML = '<div style="font-size:5rem;text-align:center">🎖️</div>'; });

  function start(src) {
    const w = container.clientWidth || 280, h = Math.round(w * 1.12);
    const canvas = document.createElement('canvas'); canvas.style.cssText = `width:${w}px;height:${h}px;display:block;margin:0 auto;touch-action:pan-y`;
    let renderer;
    try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' }); }
    catch { container.innerHTML = '<div style="font-size:5rem;text-align:center">🎖️</div>'; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
    renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const scene = new Scene();
    const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    scene.add(new HemisphereLight(0xeaf4ff, 0x2c5a3a, 0.55));
    const key = new DirectionalLight(0xfff1de, 2.2); key.position.set(2.2, 3.5, 3.2); scene.add(key);
    const rim = new DirectionalLight(0xbfe0ff, 1.6); rim.position.set(-2.5, 2.4, -2.8); scene.add(rim);
    const cam = new PerspectiveCamera(30, w / h, 0.1, 50);
    const look = new Vector3(0, 0.9, 0), lookGoal = new Vector3();
    let camK = 1, camGoal = 1;

    const model = cloneSkinned(src); const { B, N } = rig(model);
    const holder = new Group(); holder.add(model); if (S.scale) holder.scale.setScalar(S.scale); scene.add(holder);
    const shadow = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: radial('rgba(0,0,0,.42)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.003; shadow.renderOrder = 1; scene.add(shadow);
    const ground = new Mesh(new PlaneGeometry(3.6, 2.4), new MeshBasicMaterial({ map: radial('rgba(120,200,140,.36)', 'rgba(120,200,140,0)'), transparent: true, depthWrite: false }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = 0.001; scene.add(ground);
    // étoiles du KO
    const stars = new Group(); const starMat = new MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffb300, emissiveIntensity: 0.6, roughness: 0.4 });
    for (let i = 0; i < 4; i++) { const s = new Mesh(new OctahedronGeometry(0.06), starMat); s.userData.a = i * TAU / 4; stars.add(s); }
    stars.visible = false; scene.add(stars);
    container.replaceChildren(canvas);

    // ------------------------------------------------------------ points d'appui (repère du modèle au repos)
    const pt = (bone, x, y, z) => B[bone] ? { b: B[bone], l: new Vector3(x, y, z).applyMatrix4(B[bone].userData.r.inv) } : null;
    const WS = B.thigh_L ? Math.abs(B.thigh_L.userData.r.p0.x) / 0.098 : 1; // corpulence
    const F = S.front || 0.09;
    const A = {
      belly_L: pt('spine', 0.07 * WS, 0.74, F + 0.045), belly_R: pt('spine', -0.07 * WS, 0.74, F + 0.045),
      heart_L: pt('chest', 0.065, 0.9, F + 0.04),
      stache_L: pt('head', 0.168, 1.212, 0.285),
      chrono_R: pt('head', -0.06, 1.09, 0.4),
      hip_R: pt('hips', -(0.146 * WS + 0.065), 0.7, 0.0),
    };
    // appuis au sol : le point le plus bas touche toujours le sol
    const G = [], TOES = [], HEADC = pt('head', 0, 1.35, 0);
    const gp = (bone, x, y, z, r, list = G) => { const a = pt(bone, x, y, z); if (a) { a.r = r; list.push(a); } return a; };
    gp('head', 0, 1.35, 0, 0.29); gp('chest', 0, 0.9, 0, 0.16 * WS); gp('hips', 0, 0.62, 0, 0.15 * WS);
    for (const s of [1, -1]) {
      const sd = s > 0 ? 'L' : 'R';
      gp('shin_' + sd, s * 0.108 * WS, 0.32, 0, 0.08 * WS);
      TOES.push(gp('foot_' + sd, s * 0.11 * WS, 0.02, 0.17, 0.02)); gp('foot_' + sd, s * 0.11 * WS, 0.02, -0.08, 0.02);
    }
    const lowest = list => { let m = Infinity; for (const a of list) { a.b.localToWorld(_v.copy(a.l)); m = Math.min(m, _v.y - a.r * SC); } return m; };

    let visible = true; new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(container);
    const t0 = performance.now(); let last = t0, blinkAt = 1.5, blinkEnd = 0;
    const P = {}; const rp = new Vector3(); const rr = [0, 0, 0]; let air = 0;
    const add = (n, x = 0, y = 0, z = 0, k = 1) => { if (!k) return; const a = P[n] || (P[n] = [0, 0, 0]); a[0] += x * k; a[1] += y * k; a[2] += z * k; };
    const sym = (n, x, y, z, k = 1) => { add(n + '_L', x, y, z, k); add(n + '_R', x, -y, -z, k); }; // même geste des deux côtés
    // demandes de cinématique inverse : { sd, a (point d'appui) | f (fonction qui place la cible), w, pole, off, wrist, hand }
    const IK = [];
    const reach = (sd, a, w, pole, opt) => { if (a && w > 0.001) IK.push(Object.assign({ sd, a, w, pole }, opt)); };
    const rootQ = new Quaternion();

    const applyRoot = () => {
      if (!B.root) return;
      setRot(B.root, rr[0], rr[1], rr[2], 'YXZ');
      B.root.position.copy(B.root.userData.r.p).add(_v.copy(rp).applyQuaternion(B.root.userData.r.pwi));
      B.root.updateMatrixWorld(true);
    };
    const applyFK = () => {
      for (const n in B) { if (n === 'root') continue; const a = P[n]; if (a) setRot(B[n], a[0], a[1], a[2]); else B[n].quaternion.copy(B[n].userData.r.q); }
      model.updateMatrixWorld(true); applyRoot();
    };

    // bras à deux os : la paume (ou le poignet) va sur la cible T, le coude part du côté de `pole`
    function armIK(sd, T, pole, wgt, wrist) {
      const U = B['upperarm_' + sd], Fo = B['forearm_' + sd], H = B['hand_' + sd]; if (!U || !Fo || !H) return;
      const end = o => wrist ? H.getWorldPosition(o) : H.localToWorld(o.copy(H.userData.tip));
      U.getWorldPosition(_S); Fo.getWorldPosition(_E); end(_H);
      const la = _S.distanceTo(_E), lb = _E.distanceTo(_H);
      _u.subVectors(T, _S); let d = _u.length(); if (d < 1e-5) return; _u.divideScalar(d);
      d = clamp(d, Math.abs(la - lb) + 1e-4, (la + lb) * 0.9995);
      _p.copy(pole).addScaledVector(_u, -pole.dot(_u)); if (_p.lengthSq() < 1e-8) _p.set(-_u.y, _u.x, 0); _p.normalize();
      const ca = clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
      _d2.copy(_u).multiplyScalar(ca).addScaledVector(_p, sa);
      _d1.subVectors(_E, _S).normalize(); rotW(U, _d1, _d2, wgt);
      Fo.getWorldPosition(_E); end(_H);
      _d1.subVectors(_H, _E).normalize();
      _d2.copy(_S).addScaledVector(_u, d).sub(_E).normalize(); rotW(Fo, _d1, _d2, wgt);
    }
    function handDir(sd, dir, wgt) {
      const H = B['hand_' + sd]; if (!H) return;
      H.getWorldPosition(_S); H.localToWorld(_H.copy(H.userData.tip)); _d1.subVectors(_H, _S).normalize(); rotW(H, _d1, dir, wgt);
    }

    // ------------------------------------------------------------ pompes : réglage (hauteur d'épaule visée → inclinaison)
    const PIN_X = -0.5, LEAN = 1.0; // pointe des pieds fixée au sol ; vu de trois quarts
    let CAL = null;
    const pinToes = () => {
      let m = Infinity, x = 0;
      for (const a of TOES) { a.b.localToWorld(_w.copy(a.l)); m = Math.min(m, _w.y - a.r * SC); x += _w.x / TOES.length; }
      rp.y -= m / SC; rp.x += (PIN_X - x) / SC; applyRoot();
    };
    function pushCal() {
      if (CAL) return CAL;
      for (const n in B) if (n !== 'root') B[n].quaternion.copy(B[n].userData.r.q);
      model.updateMatrixWorld(true);
      const pose = beta => { rr[0] = beta; rr[1] = LEAN; rr[2] = 0; rp.set(0, 0, 0); applyRoot(); pinToes(); };
      const shoulder = beta => { pose(beta); return B.upperarm_R.getWorldPosition(_v).y; };
      const belly = beta => { pose(beta); return lowest(G.slice(1, 3)); }; // torse et bassin
      const at = (f, y) => { let lo = 0.3, hi = 1.75; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (f(m) > y) lo = m; else hi = m; } return (lo + hi) / 2; };
      CAL = { top: at(shoulder, 0.4), bot: at(shoulder, 0.2), drop: at(shoulder, 0.13), flat: at(belly, 0.0) };
      rr[0] = rr[1] = rr[2] = 0; rp.set(0, 0, 0);
      return CAL;
    }

    const ANIM = {
      jacks(t, k) { // jumping jacks, queue de cheval qui balance
        const ph = t / 0.85 * TAU, a = (1 - Math.cos(ph)) / 2;
        sym('upperarm', 0, 0, 2.5 * a, k); sym('forearm', 0, 0, 0.35 * a, k);
        sym('thigh', 0, 0, 0.26 * a, k); sym('shin', 0, 0, -0.12 * a, k); sym('foot', 0, 0, -0.12 * a, k);
        air += 0.07 * Math.abs(Math.sin(ph)) * k;
        add('head', 0, 0, 0.05 * Math.sin(ph), k); add('spine', 0.04 * Math.sin(ph * 2), 0, 0, k);
        setNode(N.queue, -0.35 * Math.sin(ph + 1.2) * k);
      },
      jog(t, k) { // footing sur place, coup d'œil au chrono
        const g = win(t % 6, 3.4, 5.3, 0.45);
        const ph = t / 0.55 * TAU, s = Math.sin(ph), run = k * (1 - 0.75 * g);
        add('thigh_L', -0.85 * Math.max(0, s), 0, 0, run); add('thigh_R', -0.85 * Math.max(0, -s), 0, 0, run);
        add('shin_L', 1.25 * Math.max(0, s), 0, 0, run); add('shin_R', 1.25 * Math.max(0, -s), 0, 0, run);
        add('upperarm_L', 0.55 * s, 0, 0.1, run); add('upperarm_R', -0.55 * s, 0, -0.1, run);
        sym('forearm', -1.35, 0, 0, run);
        air += 0.03 * Math.abs(s) * run; add('spine', 0.08, 0, 0, k);
        add('head', 0.3, -0.15, 0, k * g); add('chest', 0.06, -0.1, 0, k * g);
        reach('R', A.chrono_R, k * g, [-0.8, -1, 0.1]);
      },
      pushups(t, k, X) { // pompes vues de trois quarts ; touché = s'écrase, rire = tape le sol, KO = à plat ventre
        const cal = pushCal();
        const ph = t / 1.3 * TAU, d = (1 - Math.cos(ph)) / 2 * (1 - X.l);
        let beta = cal.top + (cal.bot - cal.top) * d;
        beta += (cal.drop - beta) * X.h; beta += (cal.flat - beta) * X.ko;
        rr[0] = beta; rr[1] = LEAN;
        add('neck', -0.28 - 0.2 * X.l, -0.25, 0); add('head', -0.3 - 0.2 * X.l + 0.15 * X.ko, -0.4 - 0.5 * X.ko, 0.08 * Math.sin(t * 20) * X.l);
        add('neck', -0.2 * X.h, 0, 0); add('head', -0.1 * X.h, 0, 0.3 * Math.sin(t * 38) * X.h);
        sym('upperarm', -1.2, 0, 0.12, 1 - X.ko); sym('upperarm', 0, 0, 0.2, X.ko);
        sym('thigh', 0, 0, 0.04); sym('foot', 0.12, 0, 0);
        camGoal = 1.05; // cadrage : milieu entre la pointe des pieds et la tête (calculé après la pose)
        const top = cal.top;
        const place = (sd, T) => { // main posée sous l'épaule, à l'endroit où elle était en haut de la pompe
          B['upperarm_' + sd].getWorldPosition(_P);
          _v.set(0, 0, 0); for (const a of TOES) _v.add(a.b.localToWorld(_w.copy(a.l))); _w.copy(_v).divideScalar(TOES.length).setY(0); // pivot = pointe des pieds au sol
          const axis = _d1.set(Math.cos(rr[1]), 0, -Math.sin(rr[1]));
          _qr.setFromAxisAngle(axis, top - rr[0]);
          T.copy(_P).sub(_w).applyQuaternion(_qr).add(_w);
          T.y = 0.045;
          if (sd === 'R') T.y += 0.13 * Math.abs(Math.sin(t * 9)) * X.l; // tape le sol en rigolant
        };
        const hold = 1 - X.ko;
        for (const sd of ['L', 'R']) reach(sd, place, hold, [sd === 'L' ? 0.35 : -0.35, -1, -0.25], { fn: true, wrist: true, hand: true });
      },
      classy(t, k) { // frise sa moustache, révérence la main sur le cœur
        const c = t % 8, tw = win(c, 0.6, 3.4, 0.45), bow = win(c, 4.6, 6.9, 0.55);
        add('spine', 0.02 * Math.sin(t * 1.5), 0, 0, k); add('chest', -0.06, 0, 0, k);
        add('head', -0.04, 0.15 * Math.sin(t * 0.6) * (1 - tw) * (1 - bow), 0, k);
        add('head', 0.05, 0.12, -0.1, k * tw); add('chest', 0, 0.06, 0, k * tw);
        reach('L', A.stache_L, k * tw, [1, -0.7, 0.05], { off: [0.012 * Math.cos(t * 9), 0.012 * Math.sin(t * 9), 0] });
        add('spine', 0.22, 0, 0, k * bow); add('chest', 0.2, 0, 0, k * bow); add('head', 0.16, 0, 0, k * bow);
        reach('L', A.heart_L, k * bow, [1, -0.6, 0.2]);
        add('upperarm_R', 0.12, 0, -0.18, k * bow); add('forearm_R', -0.1, 0, 0, k * bow);
        add('thigh_R', 0.32, 0, 0, k * bow); add('shin_R', 0.3, 0, 0, k * bow); add('thigh_L', -0.1, 0, 0, k * bow); add('shin_L', 0.14, 0, 0, k * bow);
        setNode(N.chapeau, 0.12 * bow * k);
      },
      boss(t, k) { // le Major : poing sur la hanche, torse bombé, pointe du doigt, tape du pied
        const c = t % 6, pt_ = win(c, 1.2, 2.8), stomp = clamp((c - 3.9) / 0.7);
        sym('thigh', 0, 0, 0.09, k); sym('shin', 0, 0, -0.09, k); add('chest', -0.1 + 0.03 * Math.sin(t * 1.8), 0, 0, k); add('head', -0.07, 0, 0, k);
        sym('upperarm', 0, 0, 0.12, k);
        reach('R', A.hip_R, k * (1 - pt_), [-1, 0.1, -0.55]);
        add('upperarm_R', -1.45, 0, 0.12, k * pt_); add('forearm_R', -0.2, 0, 0, k * pt_); add('chest', 0, -0.18, 0, k * pt_); add('head', 0.08, -0.1, 0, k * pt_);
        const lift = Math.sin(Math.PI * stomp) * (stomp > 0 && stomp < 1 ? 1 : 0);
        add('thigh_R', -0.85 * lift, 0, 0, k); add('shin_R', 1.0 * lift, 0, 0, k);
        if (stomp >= 1 && c < 4.75) rp.x += (Math.random() - 0.5) * 0.02 * k; // le sol tremble
      },
    };

    const loop = now => {
      // combat quitté (la page remplace la scène) : on arrête et on libère le contexte WebGL,
      // sinon les téléphones finissent par en manquer après plusieurs combats
      if (!canvas.isConnected) { renderer.dispose(); try { renderer.forceContextLoss(); } catch {} return; }
      requestAnimationFrame(loop);
      if (!visible || document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;
      st.hitT += dt; st.laughT += dt; st.ko += (st.koT - st.ko) * Math.min(1, dt * 3.2);
      const h = env(st.hitT, 0.05, 0.1, 0.55), l = env(st.laughT, 0.2, 1.0, 0.45), ko = ease(st.ko), base = 1 - ko;
      for (const n in P) delete P[n];
      rp.set(0, 0, 0); rr[0] = rr[1] = rr[2] = 0; air = 0; IK.length = 0; lookGoal.set(0, 0.9, 0); camGoal = 1;

      ANIM[S.anim](t, S.ownReact ? 1 : base * (1 - 0.75 * l) * (1 - 0.6 * h), { h, l, ko }); // le geste de fond se calme pendant une réaction
      if (!S.ownReact) {
        // touché : recule, bras en l'air, tête qui vrille (le visage reste visible)
        if (h) {
          rr[0] -= 0.1 * h; rp.z -= 0.1 * h;
          add('spine', -0.16, 0, 0, h); add('chest', -0.1, 0, 0, h); add('head', -0.08, 0, 0.3 * Math.sin(t * 38), h);
          sym('upperarm', 0, 0, 1.1, h); sym('forearm', 0, 0, 0.5, h);
          for (const r of IK) r.w *= 1 - h;
        }
        // fou rire : penché en arrière, mains sur le ventre, ça secoue
        if (l) {
          add('spine', -0.12, 0, 0, l); add('chest', -0.08, 0.05 * Math.sin(t * 22), 0, l); add('head', -0.14, 0, 0.08 * Math.sin(t * 20), l);
          for (const r of IK) if (r.sd !== S.keep) r.w *= 1 - l;
          for (const sd of ['L', 'R']) {
            if (sd === S.keep) continue;
            add('upperarm_' + sd, -0.25, 0, sd === 'L' ? 0.25 : -0.25, l);
            reach(sd, A['belly_' + sd], l, [sd === 'L' ? 1 : -1, -0.35, -0.5], { off: [0, 0.012 * Math.sin(t * 22), 0] });
          }
          if (S.keep === 'R') add('upperarm_R', -0.2 * Math.abs(Math.sin(t * 11)), 0, 0, l); // tapote sa canne
          air += 0.035 * Math.abs(Math.sin(t * 22)) * l;
        }
        // KO : tombe sur le côté, bras du dessous au-dessus de la tête, étoiles
        if (ko) {
          rr[2] += 1.5 * ko; rp.x += 0.72 * ko;
          add('upperarm_R', 0, 0, -2.5, ko); add('upperarm_L', -0.5, 0, 0.45, ko); add('forearm_L', -0.4, 0, 0, ko);
          add('thigh_L', -0.5, 0, 0.08, ko); add('shin_L', 0.85, 0, 0, ko); add('thigh_R', 0, 0, -0.05, ko);
          add('head', 0, 0, 0.22, ko);
          for (const r of IK) r.w *= 1 - ko;
          camGoal = 1 + 0.3 * ko;
        }
      }

      // squelette : gestes, puis appui au sol, puis mains
      model.scale.set(1, 1, 1);
      applyFK();
      if (S.anim === 'pushups') pinToes();
      else { const m = lowest(G); rp.y -= m / SC; }
      rp.y += air; applyRoot();
      if (B.root) B.root.getWorldQuaternion(rootQ).multiply(_qr.copy(B.root.userData.r.wq).invert());
      for (const r of IK) {
        if (r.fn) r.a(r.sd, _T); else { r.a.b.localToWorld(_T.copy(r.a.l)); if (r.off) _T.add(_v.fromArray(r.off).multiplyScalar(SC).applyQuaternion(rootQ)); }
        armIK(r.sd, _T, _P.fromArray(r.pole).applyQuaternion(rootQ), r.w, r.wrist);
        if (r.hand) handDir(r.sd, _d2.set(0, 1, 0).applyQuaternion(rootQ).setY(0).normalize().setY(-0.12).normalize(), r.w);
      }
      // écrasement au choc
      const sq = 1 + 0.1 * h; model.scale.set(sq, 1 / sq, sq);
      // paupières : clignement, plissés quand il rit, fermés au KO ou sous le choc
      if (t > blinkAt) { blinkEnd = t + 0.14; blinkAt = t + 2.2 + Math.random() * 3; }
      const close = Math.max(t < blinkEnd ? 1 : 0, h > 0.3 ? 1 : 0, ko, 0.75 * l);
      for (const n of ['paupiere_L', 'paupiere_R']) { const lid = N[n]; if (lid && lid.userData.r) setNode(lid, (1.45 - lid.userData.r.ax) * close); }
      if (N.bouche) setNode(N.bouche, 0, 0, 0, null, _w.set(1 + 0.12 * l, 1 + 0.75 * l + 0.4 * h, 1));
      if (S.anim !== 'jacks' && N.queue) setNode(N.queue);
      if (S.anim !== 'classy' && N.chapeau) setNode(N.chapeau);
      model.updateMatrixWorld(true);
      // ombre au sol sous le bassin, étoiles au-dessus de la tête
      if (B.hips) { B.hips.getWorldPosition(_v); shadow.position.x = _v.x; shadow.position.z = _v.z; }
      const flat = Math.max(S.anim === 'pushups' ? 1 : 0, ko);
      shadow.scale.set((0.75 + 1.2 * flat) * SC, (0.55 + 0.25 * flat) * SC, 1);
      shadow.material.opacity = 1 - 0.5 * clamp(air * 8);
      stars.visible = ko > 0.6;
      if (B.head) {
        B.head.getWorldPosition(_v);
        if (stars.visible) stars.children.forEach((s, i) => { const a = s.userData.a + t * 3; s.position.set(_v.x + Math.cos(a) * 0.32, _v.y + 0.25 + Math.sin(t * 4 + i) * 0.03, _v.z + Math.sin(a) * 0.32); s.rotation.y = t * 4; });
        // KO : la caméra recule et vise le milieu du corps allongé
        if (S.anim === 'pushups' && TOES[0]) { // de la pointe des pieds au haut du képi
          TOES[0].b.localToWorld(_w.copy(TOES[0].l)); HEADC.b.localToWorld(_P.copy(HEADC.l));
          lookGoal.set((_w.x + _P.x + 0.3) / 2, 0.36, (_w.z + _P.z) / 2);
        }
        else if (ko && B.foot_L) { B.foot_L.getWorldPosition(_w); lookGoal.lerp(_w.add(_v).multiplyScalar(0.5).setY(0.42 * SC), ko); }
      }
      // caméra
      look.lerp(lookGoal, Math.min(1, dt * 4)); camK += (camGoal - camK) * Math.min(1, dt * 4);
      cam.position.set(look.x, look.y + 0.34 * SC, 3.7 * SC * camK); cam.lookAt(look);
      renderer.render(scene, cam);
    };
    requestAnimationFrame(loop);
  }
  return api;
}
