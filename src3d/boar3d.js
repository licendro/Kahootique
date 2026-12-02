/* Sanglier du P3 en vraie 3D (three.js), style low-poly. Compilé en un seul fichier : public/js/boar3d.min.js
   (npm run build:3d). Expose window.Boar3D = { hero(container), charge(rect, done) }. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry,
  ConeGeometry, BoxGeometry, TorusGeometry, HemisphereLight, DirectionalLight, Vector3, Color, SRGBColorSpace,
} from 'three';

const mat = (c, o = {}) => new MeshStandardMaterial({ color: new Color(c), flatShading: true, roughness: .85, metalness: 0, ...o });
const M = {
  fur: mat('#5a3820'), dark: mat('#2e1b0e'), belly: mat('#6e4a2c'), snout: mat('#d99a92'), nose: mat('#b7716a'),
  tusk: mat('#fff6dc', { roughness: .4 }), hoof: mat('#151515'), eyeW: mat('#ffffff', { roughness: .3 }), eyeB: mat('#111111', { roughness: .2 }),
  green: mat('#1f8a3a'), white: mat('#f4f4f4'), red: mat('#c62828'), redD: mat('#9c1e1e'),
};
const add = (parent, geo, m, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) => {
  const o = new Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = false; parent.add(o); return o;
};

/** Construit le sanglier, tourné vers +X. Renvoie { root, legs[], head, body } */
export function buildBoar() {
  const root = new Group(), body = new Group(); root.add(body);
  add(body, new SphereGeometry(1, 9, 7), M.fur, [0, 1.25, 0], [0, 0, 0], [1.55, 1.0, .92]);
  add(body, new SphereGeometry(1, 8, 6), M.dark, [.55, 1.6, 0], [0, 0, -.2], [.95, .85, .8]); // garrot puissant
  add(body, new SphereGeometry(1, 8, 6), M.belly, [0, .95, 0], [0, 0, 0], [1.25, .55, .75]);
  // crête de poils sur le dos
  for (let i = 0; i < 7; i++) add(body, new ConeGeometry(.12, .42, 4), M.dark, [1.05 - i * .33, 2.35 - Math.abs(i - 1.5) * .09, 0], [0, 0, -.35 + i * .07]);
  // queue
  add(body, new CylinderGeometry(.04, .06, .55, 5), M.dark, [-1.62, 1.45, 0], [0, 0, .9]);
  add(body, new ConeGeometry(.1, .2, 5), M.dark, [-1.85, 1.65, 0], [0, 0, .9]);

  // tête
  const head = new Group(); head.position.set(1.55, 1.45, 0); head.rotation.z = -.18; body.add(head);
  add(head, new SphereGeometry(.78, 9, 7), M.fur, [0, 0, 0], [0, 0, 0], [1.15, .95, .9]);
  add(head, new CylinderGeometry(.33, .42, .62, 8), M.snout, [.85, -.18, 0], [0, 0, Math.PI / 2]);
  add(head, new CylinderGeometry(.34, .34, .06, 10), M.nose, [1.17, -.18, 0], [0, 0, Math.PI / 2]);
  for (const z of [-.12, .12]) add(head, new SphereGeometry(.06, 6, 5), M.dark, [1.2, -.18, z]);
  for (const s of [-1, 1]) {
    // défenses, yeux, sourcils, oreilles
    add(head, new ConeGeometry(.075, .55, 6), M.tusk, [.78, -.12, s * .38], [s * .35, 0, -.55]);
    add(head, new SphereGeometry(.13, 8, 6), M.eyeW, [.5, .26, s * .42]);
    add(head, new SphereGeometry(.075, 6, 5), M.eyeB, [.6, .25, s * .45]);
    add(head, new BoxGeometry(.34, .08, .12), M.dark, [.52, .44, s * .4], [s * .35, 0, -.45]);
    add(head, new ConeGeometry(.2, .45, 4), M.dark, [-.25, .75, s * .45], [s * .5, 0, .35]);
  }
  // cicatrice sur l'œil droit
  add(head, new BoxGeometry(.05, .4, .03), mat('#c98b7a'), [.55, .3, .5], [0, 0, .5]);
  // bonnet du P3 + écharpe de Noël
  add(head, new SphereGeometry(.62, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.green, [-.05, .45, 0], [0, 0, .15], [1.05, .95, 1.05]);
  add(head, new TorusGeometry(.6, .12, 6, 14), M.white, [-.02, .5, 0], [Math.PI / 2, .15, 0], [1.05, 1.05, 1]);
  add(head, new SphereGeometry(.17, 7, 6), M.white, [-.12, 1.08, 0]);
  add(body, new TorusGeometry(.62, .16, 6, 14), M.red, [1.05, 1.35, 0], [0, Math.PI / 2, -.5]);
  add(body, new BoxGeometry(.18, .6, .3), M.redD, [1.15, .9, .45], [0, 0, .2]);

  // pattes avec pivot à l'épaule
  const legs = [];
  for (const [x, z] of [[.85, .45], [.85, -.45], [-.85, .42], [-.85, -.42]]) {
    const pivot = new Group(); pivot.position.set(x, 1.0, z); body.add(pivot);
    add(pivot, new CylinderGeometry(.17, .12, .85, 6), M.fur, [0, -.42, 0]);
    add(pivot, new BoxGeometry(.24, .16, .24), M.hoof, [.03, -.88, 0]);
    legs.push(pivot);
  }
  root.userData = { legs, head, body };
  return root;
}

function makeScene(canvas, w, h, fov = 32) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  scene.add(new HemisphereLight(0xfff4e0, 0x1b3a22, 1.6));
  const sun = new DirectionalLight(0xffffff, 2.2); sun.position.set(3, 6, 5); scene.add(sun);
  const rim = new DirectionalLight(0xffc878, 1.1); rim.position.set(-4, 3, -3); scene.add(rim);
  const camera = new PerspectiveCamera(fov, w / h, .1, 100);
  return { renderer, scene, camera };
}

function animateRun(boar, t, speed = 22) {
  const { legs, body, head } = boar.userData;
  const s = Math.sin(t * speed);
  legs[0].rotation.z = s * .7; legs[3].rotation.z = s * .7;
  legs[1].rotation.z = -s * .7; legs[2].rotation.z = -s * .7;
  body.position.y = Math.abs(Math.cos(t * speed)) * .18;
  head.rotation.z = -.18 + Math.sin(t * speed) * .06;
}

/** Le sanglier d'accueil : tourne un peu, respire, saute quand on le touche */
function hero(container) {
  const size = container.clientWidth || 140;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `width:${size}px;height:${size * 1.05}px;display:block`;
  const { renderer, scene, camera } = makeScene(canvas, size, size * 1.05, 30);
  const boar = buildBoar(); scene.add(boar);
  camera.position.set(.6, 2.3, 8.6); camera.lookAt(.2, 1.3, 0);
  boar.position.x = -.1;
  let hop = 0, spin = 0, visible = true;
  container.replaceChildren(canvas);
  container.addEventListener('click', () => { hop = 1; spin = 1; });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(container);
  const t0 = performance.now();
  const loop = now => {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;
    const { body, head, legs } = boar.userData;
    boar.rotation.y = -.75 + Math.sin(t * .7) * .35 + spin * Math.PI * 2;
    body.scale.y = 1 + Math.sin(t * 2.2) * .02;
    head.rotation.z = -.18 + Math.sin(t * 1.3) * .08;
    if (hop > 0) { hop = Math.max(0, hop - .035); boar.position.y = Math.sin((1 - hop) * Math.PI) * .9; legs.forEach((l, i) => l.rotation.z = Math.sin((1 - hop) * Math.PI) * (i < 2 ? -.6 : .6)); }
    if (spin > 0) spin = Math.max(0, spin - .03);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);
}

/** Charge : le sanglier traverse l'écran en 3D et fonce dans la case. done() est appelé au moment du choc. */
let stage = null;
function getStage() {
  if (stage) return stage;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:95;pointer-events:none;display:none';
  document.body.append(canvas);
  const s = makeScene(canvas, innerWidth, innerHeight, 40);
  s.canvas = canvas; s.boar = buildBoar(); s.scene.add(s.boar);
  s.camera.position.set(0, 0, 14); s.camera.lookAt(0, 0, 0);
  addEventListener('resize', () => { s.renderer.setSize(innerWidth, innerHeight, false); s.camera.aspect = innerWidth / innerHeight; s.camera.updateProjectionMatrix(); });
  return (stage = s);
}
function screenToWorld(s, x, y) {
  const v = new Vector3((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1, .5).unproject(s.camera);
  const dir = v.sub(s.camera.position).normalize();
  return s.camera.position.clone().add(dir.multiplyScalar(-s.camera.position.z / dir.z));
}
function charge(rect, done) {
  const s = getStage(), { boar, renderer, scene, camera, canvas } = s;
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  const fromLeft = cx > innerWidth / 2;
  const target = screenToWorld(s, fromLeft ? rect.left : rect.right, cy);
  const edge = screenToWorld(s, fromLeft ? -80 : innerWidth + 80, cy);
  const dir = fromLeft ? 1 : -1;
  const scale = Math.max(.55, Math.min(1, innerWidth / 900 + .45));
  boar.scale.setScalar(scale);
  boar.rotation.set(0, fromLeft ? -.45 : Math.PI + .45, 0); // de trois quarts, face caméra
  canvas.style.display = 'block';
  const DUR = 560, BACK = 300, t0 = performance.now();
  let hit = false;
  const loop = now => {
    const e = now - t0;
    if (e < DUR) {
      const k = e / DUR, ease = k * k * (1.6 - .6 * k);
      boar.position.set(edge.x + (target.x - edge.x - dir * 1.9 * scale) * ease, target.y - 1.25 * scale, 0);
      animateRun(boar, e / 1000);
    } else {
      if (!hit) { hit = true; done(); }
      const k = Math.min(1, (e - DUR) / BACK);
      boar.position.x = target.x - dir * (1.9 + k * 1.2) * scale;
      boar.position.y = target.y - 1.25 * scale + Math.sin(k * Math.PI) * .9 * scale;
      boar.rotation.z = dir * k * .35;
      if (k >= 1) { renderer.render(scene, camera); canvas.style.display = 'none'; boar.rotation.z = 0; return; }
    }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

window.Boar3D = { hero, charge, ready: true, warm: () => getStage() };
window.dispatchEvent(new Event('boar3d'));
