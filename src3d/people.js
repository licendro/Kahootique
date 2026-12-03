/* Les boss du mode carrière, en 3D low-poly (three.js). Boar3D.person(container, kind) → { hit(), laugh(), ko() } */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry, BoxGeometry, ConeGeometry, TorusGeometry,
  HemisphereLight, DirectionalLight, Color, SRGBColorSpace } from 'three';

const mat = c => new MeshStandardMaterial({ color: new Color(c), roughness: .75 });
const box = (p, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new Mesh(new BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
const ball = (p, r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new Mesh(new SphereGeometry(r, 20, 14), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
const cyl = (p, rt, rb, h, m, x = 0, y = 0, z = 0) => { const o = new Mesh(new CylinderGeometry(rt, rb, h, 18), m); o.position.set(x, y, z); p.add(o); return o; };

const LOOKS = {
  // cadre sport : survêtement bleu à bandes blanches, queue de cheval, sifflet
  dupont: { top: '#1d4ed8', bottom: '#1e3a8a', stripe: '#ffffff', skin: '#f1c7a5', hair: '#6b3e1f', ponytail: true, whistle: true, shoes: '#f5f5f5', anim: 'jacks' },
  // cadre sport : survêtement noir et rouge, casquette
  tuaire: { top: '#111827', bottom: '#111827', stripe: '#dc2626', skin: '#e8b58f', hair: '#2b1d12', cap: '#dc2626', whistle: true, shoes: '#f5f5f5', anim: 'jog' },
  // tenue de service bleue, fan de pompes
  jaamour: { top: '#2b4c8c', bottom: '#1f2f55', skin: '#c98e62', hair: '#1a1410', kepi: true, shoes: '#111', anim: 'pushups', beard: true },
  // la classe : costume trois pièces, long manteau à l'ancienne, moustache
  rascaniers: { top: '#3a3f47', bottom: '#2a2e35', vest: '#5b4636', coat: '#20242b', skin: '#eac2a0', hair: '#bfbfbf', mustache: '#d9d9d9', tie: '#7f1d1d', hat: true, shoes: '#3b2a1a', anim: 'classy' },
  // le big boss : gendarme mobile, casque de maintien de l'ordre, bouclier
  legay: { top: '#22345e', bottom: '#1a2747', skin: '#e3b08c', hair: '#3b2a1a', helmet: true, shield: true, shoes: '#111', big: 1.18, anim: 'boss', mustache: '#3b2a1a' },
};

function buildPerson(L) {
  const root = new Group(), body = new Group(); root.add(body);
  const M = { top: mat(L.top), bot: mat(L.bottom), skin: mat(L.skin), hair: mat(L.hair), shoe: mat(L.shoes), white: mat('#fff'), dark: mat('#111') };
  // jambes (pivot à la hanche)
  const legs = [-1, 1].map(s => { const g = new Group(); g.position.set(s * .17, 1.0, 0); body.add(g); box(g, .24, .95, .26, M.bot, 0, -.48, 0); box(g, .26, .14, .4, M.shoe, 0, -.98, .06); if (L.stripe) box(g, .03, .9, .27, mat(L.stripe), s * .125, -.48, 0); return g; });
  // torse
  const torso = new Group(); torso.position.y = 1.0; body.add(torso);
  box(torso, .62, .82, .34, M.top, 0, .42, 0);
  if (L.stripe) { box(torso, .04, .82, .35, mat(L.stripe), -.2, .42, 0); box(torso, .04, .82, .35, mat(L.stripe), .2, .42, 0); }
  if (L.vest) { box(torso, .5, .55, .36, mat(L.vest), 0, .42, .005); box(torso, .2, .4, .37, M.white, 0, .6, .005); box(torso, .07, .42, .38, mat(L.tie), 0, .55, .01); }
  if (L.coat) { box(torso, .7, 1.45, .38, mat(L.coat), 0, .15, -.02).scale.set(1, 1, 1); box(torso, .12, 1.4, .39, mat(L.coat), -.3, .14, .02); box(torso, .12, 1.4, .39, mat(L.coat), .3, .14, .02); }
  if (L.whistle) { cyl(torso, .012, .012, .5, M.white, 0, .7, .18).rotation.x = .3; ball(torso, .05, mat('#d4d4d4'), 0, .5, .2); }
  if (L.helmet || L.kepi) { box(torso, .63, .06, .35, M.dark, 0, .05, 0); } // ceinturon
  // bras (pivot à l'épaule)
  const arms = [-1, 1].map(s => { const g = new Group(); g.position.set(s * .4, .78, 0); torso.add(g); box(g, .18, .7, .2, L.coat ? mat(L.coat) : M.top, 0, -.33, 0); ball(g, .1, M.skin, 0, -.72, 0); return g; });
  // tête
  const head = new Group(); head.position.y = .98; torso.add(head);
  cyl(head, .1, .11, .14, M.skin, 0, -.06, 0);
  ball(head, .26, M.skin, 0, .2, 0, 1, 1.1, 1);
  ball(head, .04, M.dark, -.09, .25, .23); ball(head, .04, M.dark, .09, .25, .23);
  box(head, .1, .025, .02, M.dark, -.09, .32, .24); box(head, .1, .025, .02, M.dark, .09, .32, .24);
  ball(head, .045, M.skin, 0, .17, .26);
  if (L.mustache) { const m = mat(L.mustache); ball(head, .07, m, -.06, .1, .24, 1.4, .5, .6); ball(head, .07, m, .06, .1, .24, 1.4, .5, .6); }
  if (L.beard) ball(head, .2, mat(L.hair), 0, .05, .08, 1.1, .7, 1);
  if (!L.helmet && !L.hat) ball(head, .27, M.hair, 0, .3, -.04, 1, .75, 1);
  if (L.ponytail) { ball(head, .1, M.hair, 0, .25, -.3); ball(head, .08, M.hair, 0, .08, -.34, 1, 1.6, 1); }
  if (L.cap) { cyl(head, .27, .27, .14, mat(L.cap), 0, .4, 0); box(head, .3, .03, .22, mat(L.cap), 0, .34, .25); }
  if (L.kepi) { cyl(head, .25, .27, .22, mat('#1f2f55'), 0, .45, 0); cyl(head, .28, .28, .04, mat('#c9a227'), 0, .36, 0); box(head, .3, .03, .16, M.dark, 0, .34, .25); }
  if (L.hat) { cyl(head, .2, .22, .26, mat('#1a1a1a'), 0, .5, 0); cyl(head, .36, .36, .03, mat('#1a1a1a'), 0, .38, 0); }
  if (L.helmet) { ball(head, .32, mat('#1d2a4a'), 0, .28, -.02, 1, .9, 1.05); const v = new Mesh(new SphereGeometry(.33, 20, 10, -Math.PI / 2.4, Math.PI / 1.2, 1.1, .9), new MeshStandardMaterial({ color: '#9fd3ff', transparent: true, opacity: .35 })); v.position.set(0, .26, 0); head.add(v); }
  let shield = null;
  if (L.shield) { shield = new Group(); arms[0].add(shield); shield.position.set(-.05, -.5, .25); box(shield, .55, 1.0, .04, new MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: .55 })); box(shield, .4, .08, .05, mat('#fff'), 0, .3, .01); }
  if (L.big) root.scale.setScalar(L.big);
  root.userData = { body, legs, arms, torso, head };
  return root;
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
  const p = buildPerson(L), pivot = new Group(); pivot.add(p); scene.add(pivot);
  const pushup = L.anim === 'pushups';
  if (pushup) { cam.position.set(4.6, 2.2, 1.2); cam.lookAt(0, .5, 0); } else { cam.position.set(0, 1.7, 6.2); cam.lookAt(0, 1.25, 0); }
  container.replaceChildren(canvas);
  const U = p.userData;
  let hitT = 0, laughT = 0, ko = false, koT = 0, visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(container);
  const t0 = performance.now();
  const loop = now => {
    requestAnimationFrame(loop); if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;
    // remise à zéro
    U.arms.forEach(a => a.rotation.set(0, 0, 0)); U.legs.forEach(l => l.rotation.set(0, 0, 0)); U.body.position.set(0, 0, 0); U.body.rotation.set(0, 0, 0); U.head.rotation.set(0, 0, 0); U.torso.rotation.set(0, 0, 0);
    if (ko) { koT = Math.min(1, koT + .03); U.body.rotation.x = -koT * 1.45; U.body.position.y = koT * .25; U.body.position.z = -koT * .6; renderer.render(scene, cam); return; }
    switch (L.anim) {
      case 'jacks': { const k = (Math.sin(t * 6) + 1) / 2; U.arms[0].rotation.z = -k * 2.6; U.arms[1].rotation.z = k * 2.6; U.legs[0].rotation.z = -k * .35; U.legs[1].rotation.z = k * .35; U.body.position.y = Math.abs(Math.sin(t * 6)) * .12; break; }
      case 'jog': { const s = Math.sin(t * 8); U.legs[0].rotation.x = s * .7; U.legs[1].rotation.x = -s * .7; U.arms[0].rotation.x = -s * .8; U.arms[1].rotation.x = s * .8; U.body.position.y = Math.abs(s) * .08; break; }
      case 'pushups': { const k = (Math.sin(t * 4) + 1) / 2; U.body.rotation.x = Math.PI / 2 - .08; U.body.position.set(0, .55 + k * .28, -1.2); U.arms.forEach(a => { a.rotation.x = -Math.PI / 2 + .15 - k * .1; }); U.head.rotation.x = -1.1; break; }
      case 'classy': { U.body.position.y = Math.sin(t * 1.5) * .02; U.arms[1].rotation.x = -.4 - Math.sin(t * 1.2) * .1; U.arms[1].rotation.z = .35; U.head.rotation.y = Math.sin(t * .7) * .3; pivot.rotation.y = Math.sin(t * .4) * .25; break; }
      case 'boss': { U.body.position.y = Math.sin(t * 2) * .03; U.arms[1].rotation.x = -.5; U.arms[1].rotation.z = .7; U.head.rotation.y = Math.sin(t * .8) * .25; pivot.rotation.y = Math.sin(t * .5) * .2; break; }
    }
    if (hitT > 0) { hitT = Math.max(0, hitT - .05); pivot.position.x = Math.sin(hitT * 30) * .12 * hitT; U.torso.rotation.x = -hitT * .3; }
    if (laughT > 0) { laughT = Math.max(0, laughT - .025); U.head.rotation.x = -.3 * Math.abs(Math.sin(laughT * 20)); U.body.position.y += Math.abs(Math.sin(laughT * 25)) * .08; }
    renderer.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return { hit: () => { hitT = 1; }, laugh: () => { laughT = 1; }, ko: () => { ko = true; }, revive: () => { ko = false; koT = 0; } };
}
