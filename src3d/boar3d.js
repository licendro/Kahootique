/* Sanglier du P3 en vraie 3D (three.js), style low-poly. Compilé en un seul fichier : public/js/boar3d.min.js
   (npm run build:3d). Expose window.Boar3D = { hero(container), charge(rect, done) }. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry,
  ConeGeometry, BoxGeometry, TorusGeometry, HemisphereLight, DirectionalLight, Vector3, Color, SRGBColorSpace, Box3, Sphere,
  CanvasTexture, DoubleSide, RepeatWrapping,
} from 'three';
import { person, preload } from './people.js';

const mat = (c, o = {}) => new MeshStandardMaterial({ color: new Color(c), roughness: .8, metalness: 0, ...o });
const M = {
  fur: mat('#6b4426'), furL: mat('#8a5a34'), dark: mat('#2b190c', { roughness: 1 }), belly: mat('#7d5636'),
  snout: mat('#c98a78', { roughness: .6 }), nose: mat('#8f4f48', { roughness: .4 }), tusk: mat('#fff4d8', { roughness: .25 }),
  hoof: mat('#1a1410', { roughness: .5 }), eyeW: mat('#fff8e6', { roughness: .2 }), iris: mat('#e8a21a', { roughness: .2, emissive: new Color('#3a2400') }),
  pupil: mat('#0c0c0c', { roughness: .1 }), green: mat('#1f8a3a'), greenD: mat('#176b2d'), white: mat('#f5f5f5'), red: mat('#c62828'), redD: mat('#8e1c1c'),
};
const S = (r, w = 28, h = 20) => new SphereGeometry(r, w, h);
const add = (parent, geo, m, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) => {
  const o = new Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); parent.add(o); return o;
};

function dossard() {
  const W = 1024, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffd400'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1f8a3a'; g.fillRect(0, 0, W, 22); g.fillRect(0, H - 22, W, 22); // liserés verts
  g.fillStyle = '#ffffff'; g.fillRect(0, 22, W, 10); g.fillRect(0, H - 32, W, 10); // bandes réfléchissantes
  g.font = '900 125px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const u of [.25, .75]) {
    g.save(); g.translate(u * W, H / 2); g.rotate(u < .5 ? Math.PI / 2 : -Math.PI / 2);
    g.fillStyle = '#111'; g.fillText('P3', 0, 8); g.restore();
  }
  const tex = new CanvasTexture(cv); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4; tex.wrapS = RepeatWrapping; tex.offset.x = .25;
  const m = new MeshStandardMaterial({ map: tex, roughness: .7, side: DoubleSide });
  const vest = new Mesh(new CylinderGeometry(1.13, 1.06, .9, 48, 1, true), m);
  vest.position.set(.5, 1.36, 0); vest.rotation.set(0, 0, Math.PI / 2); vest.scale.set(1, 1, 1.0);
  return vest;
}

/** Construit le sanglier, tourné vers +X. Renvoie { root, legs[], head, body } */
export function buildBoar() {
  const root = new Group(), body = new Group(); root.add(body);
  // corps : arrière plus fin, avant massif (silhouette de sanglier)
  add(body, S(1), M.fur, [-.2, 1.25, 0], [0, 0, .08], [1.35, .9, .85]);
  add(body, S(1), M.fur, [.65, 1.42, 0], [0, 0, -.15], [1.0, 1.05, .95]);
  add(body, S(1), M.belly, [.1, .95, 0], [0, 0, 0], [1.2, .5, .72]);
  // crinière : touffes le long du dos et du cou
  for (let i = 0; i < 16; i++) {
    const x = 1.25 - i * .19, y = 2.28 - Math.pow((i - 3) / 9, 2) * .55;
    add(body, new ConeGeometry(.09, .38 + (i < 8 ? .12 : 0), 6), M.dark, [x, y, (i % 2 ? .06 : -.06)], [(i % 2 ? .25 : -.25), 0, -.5 + i * .04]);
  }
  add(body, new CylinderGeometry(.035, .05, .5, 8), M.dark, [-1.5, 1.45, 0], [0, 0, 1.0]);
  add(body, new ConeGeometry(.09, .22, 8), M.dark, [-1.73, 1.62, 0], [0, 0, 1.0]);

  // tête : grosse, en coin, groin allongé
  const head = new Group(); head.position.set(1.65, 1.5, 0); head.rotation.z = -.22; body.add(head);
  add(head, S(.82), M.fur, [0, 0, 0], [0, 0, 0], [1.15, 1.0, .95]);
  add(head, S(.5), M.furL, [.15, -.35, .45], [0, 0, 0], [1, .8, .6]); // joues
  add(head, S(.5), M.furL, [.15, -.35, -.45], [0, 0, 0], [1, .8, .6]);
  add(head, new CylinderGeometry(.26, .5, 1.0, 24), M.snout, [.95, -.2, 0], [0, 0, -Math.PI / 2]);
  add(head, new CylinderGeometry(.27, .27, .1, 24), M.nose, [1.46, -.2, 0], [0, 0, Math.PI / 2]);
  for (const z of [-.1, .1]) add(head, S(.055, 10, 8), M.pupil, [1.52, -.2, z], [0, 0, 0], [.6, 1.3, 1]);
  for (const sd of [-1, 1]) {
    // défenses courbes
    const tusk = new Mesh(new TorusGeometry(.26, .055, 10, 16, Math.PI * .75), M.tusk);
    tusk.position.set(1.02, -.12, sd * .36); tusk.rotation.set(0, 0, -.3); head.add(tusk);
    add(head, new ConeGeometry(.055, .14, 10), M.tusk, [1.0, .16, sd * .36], [0, 0, -.6]);
    // yeux ambre, regard dur
    add(head, S(.15, 16, 12), M.eyeW, [.55, .24, sd * .5], [0, 0, 0], [1, .85, .7]);
    add(head, S(.1, 14, 10), M.iris, [.64, .23, sd * .55]);
    add(head, S(.055, 10, 8), M.pupil, [.7, .23, sd * .58]);
    add(head, new BoxGeometry(.42, .1, .16), M.dark, [.55, .42, sd * .48], [sd * .25, 0, -.5]);
    // oreilles
    add(head, new ConeGeometry(.22, .5, 12), M.fur, [-.3, .78, sd * .45], [sd * .55, 0, .45]);
    add(head, new ConeGeometry(.13, .3, 12), M.snout, [-.27, .76, sd * .49], [sd * .55, 0, .45]);
  }
  add(head, new BoxGeometry(.05, .42, .03), mat('#d9a08f'), [.55, .3, .64], [0, 0, .55]); // cicatrice
  // bonnet tricoté du P3, un peu penché
  const hat = new Group(); hat.position.set(-.1, .55, 0); hat.rotation.set(.12, 0, .25); head.add(hat);
  add(hat, new SphereGeometry(.62, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.green, [0, 0, 0], [0, 0, 0], [1.0, 1.05, 1.0]);
  add(hat, new TorusGeometry(.6, .13, 12, 32), M.white, [0, .02, 0], [Math.PI / 2, 0, 0]);
  add(hat, S(.18, 16, 12), M.white, [0, .72, 0]);
  // dossard du P3 : chasuble fluo autour du poitrail, « P3 » sur chaque flanc
  body.add(dossard());
  // écharpe de Noël
  add(body, new TorusGeometry(.66, .17, 12, 32), M.red, [1.2, 1.42, 0], [0, Math.PI / 2, -.45]);
  add(body, new BoxGeometry(.2, .65, .32), M.redD, [1.25, .95, .5], [0, 0, .25]);

  // pattes fuselées, pivot à l'épaule
  const legs = [];
  for (const [x, z, front] of [[.95, .42, 1], [.95, -.42, 1], [-.9, .38, 0], [-.9, -.38, 0]]) {
    const pivot = new Group(); pivot.position.set(x, 1.0, z); body.add(pivot);
    add(pivot, new CylinderGeometry(front ? .22 : .2, .11, .9, 14), front ? M.fur : M.dark, [0, -.42, 0]);
    add(pivot, new CylinderGeometry(.12, .14, .16, 12), M.hoof, [.02, -.92, 0]);
    legs.push(pivot);
  }
  // ombre douce au sol
  const sh = add(root, new CylinderGeometry(1.9, 1.9, .01, 32), new MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: .22 }), [0, .02, 0]);
  sh.scale.set(1, 1, .55);
  root.userData = { legs, head, body };
  return root;
}

function makeScene(canvas, w, h, fov = 32, big = false) {
  const renderer = new WebGLRenderer({ canvas, antialias: !big, alpha: true, powerPreference: big ? 'high-performance' : 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, big ? 1.5 : 2));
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
  const w = container.clientWidth || 180, h = Math.round(w * .9);
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `width:${w}px;height:${h}px;display:block`;
  const { renderer, scene, camera } = makeScene(canvas, w, h, 30);
  // le sanglier tourne autour de son propre centre, et la caméra est reculée pour qu'il tienne
  // entièrement dans le cadre quel que soit l'angle (sphère englobante + marge pour le saut)
  const boar = buildBoar(), pivot = new Group();
  const sphere = new Box3().setFromObject(boar).getBoundingSphere(new Sphere());
  boar.position.set(-sphere.center.x, -sphere.center.y, -sphere.center.z);
  pivot.add(boar); scene.add(pivot);
  const r = sphere.radius + .1, fov = camera.fov * Math.PI / 180;
  const fit = Math.max(r / Math.sin(fov / 2), r / Math.sin(Math.atan(Math.tan(fov / 2) * camera.aspect)));
  camera.position.set(0, fit * .27, fit * .93); camera.lookAt(0, .15, 0);
  let hop = 0, spin = 0, visible = true;
  container.replaceChildren(canvas);
  container.addEventListener('click', () => { hop = 1; spin = 1; });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(container);
  const t0 = performance.now();
  const loop = now => {
    requestAnimationFrame(loop);
    if (!visible || document.hidden || charging) return;
    const t = (now - t0) / 1000;
    const { body, head, legs } = boar.userData;
    pivot.rotation.y = -1.0 + Math.sin(t * .6) * .3 + spin * Math.PI * 2;
    body.scale.y = 1 + Math.sin(t * 2.2) * .02;
    head.rotation.z = -.22 + Math.sin(t * 1.3) * .08;
    if (hop > 0) { hop = Math.max(0, hop - .035); pivot.position.y = Math.sin((1 - hop) * Math.PI) * .7; legs.forEach((l, i) => l.rotation.z = Math.sin((1 - hop) * Math.PI) * (i < 2 ? -.6 : .6)); }
    if (spin > 0) spin = Math.max(0, spin - .03);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);
}

/** Charge : le sanglier traverse l'écran en 3D et fonce dans la case. done() est appelé au moment du choc. */
let stage = null, charging = false;
function getStage() {
  if (stage) return stage;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:95;pointer-events:none;visibility:hidden';
  document.body.append(canvas);
  const s = makeScene(canvas, innerWidth, innerHeight, 40, true);
  s.canvas = canvas; s.boar = buildBoar(); s.scene.add(s.boar);
  s.camera.position.set(0, 0, 14); s.camera.lookAt(0, 0, 0);
  // longueur du sanglier de trois quarts : le groin touchera pile le bord de la case
  s.boar.rotation.set(0, -.45, 0); s.boar.updateMatrixWorld(true);
  const bb = new Box3().setFromObject(s.boar); s.nose = bb.max.x; s.tail = -bb.min.x;
  // shaders compilés et première image dessinée à l'avance : plus de saccade au premier clic
  s.renderer.compile(s.scene, s.camera); s.renderer.render(s.scene, s.camera);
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
  const cy = rect.top + rect.height / 2;
  const fromLeft = rect.left + rect.width / 2 > innerWidth / 2; // il arrive du côté où il y a le plus de place
  const dir = fromLeft ? 1 : -1;
  const edge = screenToWorld(s, fromLeft ? rect.left : rect.right, cy); // bord de la case visé
  const scale = Math.max(.55, Math.min(.95, innerWidth / 900 + .4));
  boar.scale.setScalar(scale);
  boar.rotation.set(0, fromLeft ? -.45 : Math.PI + .45, 0);
  const nose = s.nose * scale, tail = s.tail * scale;
  const yBase = edge.y - 1.3 * scale;
  const xHit = edge.x - dir * (nose - .12 * scale); // le groin s'enfonce un peu dans la case
  const xStart = screenToWorld(s, fromLeft ? 0 : innerWidth, cy).x - dir * (nose + .4);
  charging = true; canvas.style.opacity = '1'; canvas.style.visibility = 'visible';
  const RUN = 460, HIT = 90, BACK = 380;
  let t0 = 0, hit = false;
  const loop = now => {
    if (!t0) t0 = now; // le temps part de la première image affichée : pas de saut au départ
    const e = now - t0;
    if (e < RUN) {
      const k = e / RUN, ease = k * k * (.4 + .6 * k); // il accélère jusqu'au choc
      boar.position.set(xStart + (xHit - xStart) * ease, yBase, 0);
      animateRun(boar, e / 1000, 26);
    } else if (e < RUN + HIT) {
      if (!hit) { hit = true; done(); }
      // impact : il s'écrase contre la case
      const k = Math.sin((e - RUN) / HIT * Math.PI);
      boar.position.set(xHit, yBase, 0);
      boar.scale.set(scale * (1 - k * .12), scale * (1 + k * .07), scale);
    } else {
      // rebond en arrière, sonné, puis il s'efface
      const k = Math.min(1, (e - RUN - HIT) / BACK);
      boar.scale.setScalar(scale);
      boar.position.set(xHit - dir * k * 1.6 * scale, yBase + Math.sin(k * Math.PI) * .8 * scale, 0);
      boar.rotation.z = dir * Math.sin(k * Math.PI) * .3;
      if (k > .6) canvas.style.opacity = String(1 - (k - .6) / .4);
      if (k >= 1) { canvas.style.visibility = 'hidden'; boar.rotation.z = 0; charging = false; return; }
    }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

window.Boar3D = { hero, charge, person, preload, ready: true, warm: () => getStage() };
window.dispatchEvent(new Event('boar3d'));
