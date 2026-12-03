/* Les boss du mode carrière, en 3D low-poly (three.js). Boar3D.person(container, kind) → { hit(), laugh(), ko() } */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry, BoxGeometry, ConeGeometry, TorusGeometry,
  HemisphereLight, DirectionalLight, Color, SRGBColorSpace } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const mat = c => new MeshStandardMaterial({ color: new Color(c), roughness: .75 });
const box = (p, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new Mesh(new BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
const ball = (p, r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new Mesh(new SphereGeometry(r, 20, 14), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
const cyl = (p, rt, rb, h, m, x = 0, y = 0, z = 0) => { const o = new Mesh(new CylinderGeometry(rt, rb, h, 18), m); o.position.set(x, y, z); p.add(o); return o; };

const LOOKS = {
  // cadre sport (femme) : survêtement bleu, longue queue de cheval, chrono et sifflet
  dupont: { female: true, top: '#2563eb', bottom: '#1e3a8a', stripe: '#ffffff', skin: '#f6cfb0', hair: '#7a3e1d', whistle: true, shoes: '#f5f5f5', anim: 'jacks', brow: 'up' },
  // cadre sport : survêtement noir et rouge, casquette, chrono
  tuaire: { top: '#111827', bottom: '#111827', stripe: '#ef4444', skin: '#e9b48d', hair: '#2b1d12', cap: '#ef4444', whistle: true, shoes: '#f5f5f5', anim: 'jog', brow: 'flat' },
  // tenue bleue et képi, barbe, champion des pompes
  jaamour: { top: '#2b4c8c', bottom: '#1f2f55', skin: '#c48a5c', hair: '#1a1410', kepi: true, shoes: '#111', anim: 'pushups', beard: true, brow: 'focus' },
  // la classe : trois pièces, long manteau, chapeau melon, moustache en guidon, canne
  rascaniers: { top: '#3a3f47', bottom: '#2a2e35', vest: '#6b4f3a', coat: '#1f232a', skin: '#efc6a4', hair: '#cfcfcf', mustache: '#e5e5e5', curl: true, tie: '#8b1d1d', bowler: true, cane: true, shoes: '#3b2a1a', anim: 'classy', brow: 'up' },
  // le big boss : gendarme mobile, casque à visière relevée, bouclier, carrure XXL
  legay: { top: '#22345e', bottom: '#1a2747', skin: '#e3b08c', hair: '#3b2a1a', helmet: true, shield: true, shoes: '#111', big: 1.2, wide: 1.25, anim: 'boss', mustache: '#3b2a1a', brow: 'angry' },
};

// style « figurine » : grosse tête expressive, petit corps arrondi
function buildPerson(L) {
  const root = new Group(), body = new Group(); root.add(body);
  const M = { top: mat(L.top), bot: mat(L.bottom), skin: mat(L.skin), hair: mat(L.hair), shoe: mat(L.shoes), white: mat('#ffffff'), dark: mat('#1b1b1b'), cheek: new MeshStandardMaterial({ color: '#ff8a8a', transparent: true, opacity: .45 }) };
  const W = L.wide || 1, fem = !!L.female;
  const legs = [-1, 1].map(s => { const g = new Group(); g.position.set(s * .16 * W, .78, 0); body.add(g);
    cyl(g, .12, .1, .7, M.bot, 0, -.35, 0); ball(g, .14, M.shoe, 0, -.72, .06, 1, .7, 1.5); if (L.stripe) box(g, .03, .66, .03, mat(L.stripe), s * .12, -.35, 0); return g; });
  const torso = new Group(); torso.position.y = .78; body.add(torso);
  ball(torso, .36, M.top, 0, .35, 0, (fem ? .88 : 1) * W, 1.15, .8);
  if (L.stripe) { box(torso, .035, .7, .04, mat(L.stripe), 0, .38, .29); }
  if (L.vest) { ball(torso, .3, mat(L.vest), 0, .38, .07, .9, 1.05, .8); box(torso, .16, .3, .05, M.white, 0, .6, .29); box(torso, .06, .34, .06, mat(L.tie), 0, .5, .31); }
  if (L.coat) { const c = cyl(torso, .34 * W, .46, 1.1, mat(L.coat), 0, .05, -.03); c.scale.z = .8; box(torso, .05, .9, .05, mat('#c9a227'), .14, .1, .3); }
  if (L.whistle) { const t = new Mesh(new TorusGeometry(.17, .012, 6, 20, Math.PI), M.white); t.rotation.z = Math.PI; t.position.set(0, .72, .2); torso.add(t); ball(torso, .05, mat('#cfcfcf'), 0, .55, .3); }
  if (L.helmet || L.kepi) cyl(torso, .37 * W, .37 * W, .07, M.dark, 0, .05, 0);
  if (L.helmet) { box(torso, .5 * W, .36, .06, mat('#1b2a4a'), 0, .45, .27); box(torso, .2, .06, .07, mat('#c9a227'), 0, .55, .3); }
  const arms = [-1, 1].map(s => { const g = new Group(); g.position.set(s * .36 * W, .58, 0); torso.add(g);
    cyl(g, .085, .075, .5, L.coat ? mat(L.coat) : M.top, 0, -.24, 0); ball(g, .1, M.skin, 0, -.52, 0); return g; });
  if (L.cane) { const c = new Group(); arms[1].add(c); c.position.set(0, -.55, .05); cyl(c, .025, .025, .9, mat('#3b2412'), 0, -.4, 0); ball(c, .05, mat('#c9a227'), 0, .05, 0); }
  // grosse tête
  const head = new Group(); head.position.y = .75; torso.add(head);
  ball(head, .46, M.skin, 0, .38, 0, 1, (fem ? 1.02 : .98), .95);
  // yeux : blanc + pupille + reflet
  for (const s of [-1, 1]) {
    ball(head, .11, M.white, s * .16, .42, .36, 1, 1.15, .6);
    ball(head, .06, M.dark, s * .16, .41, .42);
    ball(head, .02, M.white, s * .14, .44, .47);
    const br = box(head, .16, .035, .03, mat(L.helmet ? '#2a1d10' : L.hair), s * .16, .58, .4);
    br.rotation.z = ({ up: s * .25, angry: -s * .35, focus: -s * .2, flat: 0 })[L.brow || 'flat'];
    ball(head, .07, M.cheek, s * .26, .28, .36, 1, .7, .4);
    if (fem) for (const k of [-1, 0, 1]) box(head, .015, .05, .01, M.dark, s * .16 + k * .04 * s + s * .06, .52, .41).rotation.z = s * k * .4;
  }
  ball(head, .06, mat(L.skin), 0, .32, .45, 1, .8, 1);
  // sourire (arc)
  const smile = new Mesh(new TorusGeometry(.1, .018, 6, 16, Math.PI), fem ? mat('#c2415d') : M.dark); smile.rotation.z = Math.PI; smile.position.set(0, .24, .42); head.add(smile);
  if (L.mustache) { const m = mat(L.mustache); for (const s of [-1, 1]) { ball(head, .08, m, s * .08, .22, .43, 1.5, .55, .6); if (L.curl) { const c = new Mesh(new TorusGeometry(.04, .015, 6, 12, Math.PI * 1.3), m); c.position.set(s * .2, .26, .4); c.rotation.z = s > 0 ? 0 : Math.PI; head.add(c); } } }
  if (L.beard) ball(head, .4, M.hair, 0, .2, .05, 1, .55, .95);
  // cheveux et couvre-chefs
  if (fem) { ball(head, .48, M.hair, 0, .5, -.06, 1.02, .82, 1); ball(head, .2, M.hair, 0, .66, .2, 1.6, .5, .6); ball(head, .12, mat('#ec4899'), 0, .62, -.42); const t = ball(head, .14, M.hair, 0, .35, -.5, .8, 1.8, .8); t.rotation.x = .3; ball(head, .1, M.hair, 0, .08, -.52, .7, 1.4, .7); }
  else if (!L.helmet && !L.bowler && !L.kepi && !L.cap) ball(head, .47, M.hair, 0, .52, -.05, 1, .7, 1);
  if (L.cap) { ball(head, .47, mat(L.cap), 0, .55, -.02, 1, .62, 1); box(head, .5, .04, .3, mat(L.cap), 0, .58, .4); ball(head, .05, M.white, 0, .84, 0); }
  if (L.kepi) { cyl(head, .38, .42, .32, mat('#1f2f55'), 0, .78, -.02); cyl(head, .43, .43, .05, mat('#c9a227'), 0, .64, -.02); box(head, .44, .04, .22, M.dark, 0, .6, .38); ball(head, .05, mat('#c9a227'), 0, .78, .4); }
  if (L.bowler) { ball(head, .36, mat('#1a1a1a'), 0, .8, -.02, 1, .75, 1); cyl(head, .55, .55, .04, mat('#1a1a1a'), 0, .72, -.02); cyl(head, .37, .37, .06, mat('#7f1d1d'), 0, .77, -.02); ball(head, .46, M.hair, 0, .35, -.12, 1.04, .7, .9); }
  if (L.helmet) { ball(head, .54, mat('#1d2a4a'), 0, .52, -.04, 1, .85, 1.02); box(head, .2, .05, .05, mat('#c9a227'), 0, .82, .44);
    const v = new Mesh(new SphereGeometry(.56, 20, 10, -Math.PI / 2.3, Math.PI / 1.15, .35, .55), new MeshStandardMaterial({ color: '#9fd3ff', transparent: true, opacity: .4 })); v.position.set(0, .5, 0); head.add(v); }
  if (L.shield) { const sh = new Group(); arms[0].add(sh); sh.position.set(-.1, -.4, .3); box(sh, .6, 1.1, .04, new MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: .5 })); box(sh, .44, .1, .05, mat('#fff'), 0, .32, .01); }
  if (L.big) root.scale.setScalar(L.big);
  head.scale.setScalar(1.25); root.userData = { body, legs, arms, torso, head, pupils: head.children.filter(c => c.geometry && c.geometry.parameters && c.geometry.parameters.radius === .06) };
  return root;
}

const CACHE = {};
const loader = new GLTFLoader();
export function preload(kind, v) {
  if (!CACHE[kind]) CACHE[kind] = new Promise((ok, ko) => loader.load('/3d/' + kind + '.glb' + (v ? '?v=' + v : ''), g => ok(g.scene), undefined, ko));
  return CACHE[kind];
}
// modèle Blender → même structure que la version simple (body, legs, arms, torso, head)
function fromGLB(scene) {
  const g = scene.clone(true), n = x => g.getObjectByName(x);
  g.userData = { body: n('body'), legs: [n('legL'), n('legR')], arms: [n('armL'), n('armR')], torso: n('torso'), head: n('head'),
    pupils: ['pupille-1', 'pupille1'].map(n).filter(Boolean) };
  g.traverse(o => { if (o.isMesh && o.material && o.material.transparent) o.material.depthWrite = false; });
  return g;
}

export function person(container, kind) {
  const L = LOOKS[kind] || LOOKS.dupont;
  const w = container.clientWidth || 220, h = Math.round(w * 1.05);
  const canvas = document.createElement('canvas'); canvas.style.cssText = `width:${w}px;height:${h}px;display:block;margin:0 auto`;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0x203020, 1.7));
  const sun = new DirectionalLight(0xffffff, 2); sun.position.set(2, 5, 4); scene.add(sun);
  const cam = new PerspectiveCamera(30, w / h, .1, 50);
  let p = buildPerson(L); const pivot = new Group(); pivot.add(p); scene.add(pivot);
  let U = p.userData;
  // dès que le vrai modèle Blender est chargé, il remplace la figurine provisoire
  preload(kind).then(sc => { const m = fromGLB(sc); if (!m.userData.body) return; pivot.remove(p); p = m; pivot.add(p); U = p.userData; baseHeadY = U.head.position.y; baseHeadS = U.head.scale.x; }).catch(() => {});
  const pushup = L.anim === 'pushups';
  if (pushup) { cam.position.set(4.6, 2.2, 1.2); cam.lookAt(0, .5, 0); } else { cam.position.set(0, 1.4, 5.0); cam.lookAt(0, 1.15, 0); }
  container.replaceChildren(canvas);
  let baseHeadY = .75, baseHeadS = 1;
  let hitT = 0, laughT = 0, ko = false, koT = 0, visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(container);
  const t0 = performance.now();
  const loop = now => {
    requestAnimationFrame(loop); if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;
    // remise à zéro
    U.arms.forEach(a => a.rotation.set(0, 0, 0)); U.legs.forEach(l => l.rotation.set(0, 0, 0)); U.body.position.set(0, 0, 0); U.body.rotation.set(0, 0, 0); U.head.rotation.set(0, 0, 0); U.torso.rotation.set(0, 0, 0);
    U.body.scale.set(1, 1, 1);
    if (ko) { koT = Math.min(1, koT + .03); U.body.rotation.x = -koT * 1.45; U.body.position.y = koT * .25; U.body.position.z = -koT * .6; renderer.render(scene, cam); return; }
    switch (L.anim) {
      case 'jacks': { const k = (Math.sin(t * 6) + 1) / 2; U.arms[0].rotation.z = -k * 2.6; U.arms[1].rotation.z = k * 2.6; U.legs[0].rotation.z = -k * .35; U.legs[1].rotation.z = k * .35; U.body.position.y = Math.abs(Math.sin(t * 6)) * .12; break; }
      case 'jog': { const s = Math.sin(t * 8); U.legs[0].rotation.x = s * .7; U.legs[1].rotation.x = -s * .7; U.arms[0].rotation.x = -s * .8; U.arms[1].rotation.x = s * .8; U.body.position.y = Math.abs(s) * .08; break; }
      case 'pushups': { const k = (Math.sin(t * 4) + 1) / 2; U.body.rotation.x = Math.PI / 2 - .08; U.body.position.set(0, .55 + k * .28, -1.2); U.arms.forEach(a => { a.rotation.x = -Math.PI / 2 + .15 - k * .1; }); U.head.rotation.x = -1.1; break; }
      case 'classy': { U.body.position.y = Math.sin(t * 1.5) * .02; U.arms[1].rotation.x = -.4 - Math.sin(t * 1.2) * .1; U.arms[1].rotation.z = .35; U.head.rotation.y = Math.sin(t * .7) * .3; pivot.rotation.y = Math.sin(t * .4) * .25; break; }
      case 'boss': { U.body.position.y = Math.sin(t * 2) * .03; U.arms[1].rotation.x = -.5; U.arms[1].rotation.z = .7; U.head.rotation.y = Math.sin(t * .8) * .25; pivot.rotation.y = Math.sin(t * .5) * .2; break; }
    }
    // la tête ballotte et le corps rebondit (style dessin animé)
    U.head.rotation.z = Math.sin(t * 3.1) * .08; U.head.position.y = baseHeadY + Math.abs(Math.sin(t * 3)) * .04;
    
    const sq = 1 + Math.sin(t * 6) * .025; U.body.scale.set(1 / sq, sq, 1 / sq);
    if (hitT > 0) { hitT = Math.max(0, hitT - .05); pivot.position.x = Math.sin(hitT * 30) * .2 * hitT; U.torso.rotation.x = -hitT * .5; U.body.scale.set(1 + hitT * .35, 1 - hitT * .3, 1 + hitT * .35); U.head.rotation.z = Math.sin(hitT * 40) * .6 * hitT; }
    if (laughT > 0) { laughT = Math.max(0, laughT - .025); U.head.rotation.x = -.5 * Math.abs(Math.sin(laughT * 20)); U.body.position.y += Math.abs(Math.sin(laughT * 25)) * .25; U.arms[0].rotation.z = -1.2 * laughT; U.arms[1].rotation.z = 1.2 * laughT; }
    renderer.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return { hit: () => { hitT = 1; }, laugh: () => { laughT = 1; }, ko: () => { ko = true; }, revive: () => { ko = false; koT = 0; } };
}
