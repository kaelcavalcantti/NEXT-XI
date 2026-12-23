// Stylized "feature-animation" characters: sculpted heads, big expressive eyes with lids,
// volumetric hair, dynamic lip-sync mouth, fingered hands, cloth materials.
import * as THREE from 'three';
import { clamp, lerp, sm, cv, tex, rnd, R } from './lib.js';

const PI = Math.PI;
let GT = 0; export function setGT(t) { GT = t; }
const ALL = [];

// ---------- materials ----------
function skinM(c) { return new THREE.MeshPhysicalMaterial({ color: c, roughness: .48, sheen: .5, sheenColor: new THREE.Color(0xff8a60), sheenRoughness: .45, clearcoat: .06, clearcoatRoughness: .5 }); }
function fabricTex(base, weave = 4, cont = .14) {
  const [c, x] = cv(256, 256); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += weave) { x.fillStyle = `rgba(0,0,0,${cont * .6})`; x.fillRect(0, i, 256, 1); x.fillStyle = `rgba(255,255,255,${cont * .25})`; x.fillRect(i, 0, 1, 256); }
  for (let i = 0; i < 1800; i++) { x.fillStyle = rnd() < .5 ? `rgba(0,0,0,${rnd() * cont})` : `rgba(255,255,255,${rnd() * cont * .5})`; x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1); }
  const t = tex(c); t.repeat.set(3, 3); return t;
}
function clothM(c, o = {}) {
  const col = new THREE.Color(c); const css = '#' + col.getHexString();
  const t = fabricTex(css, o.weave ?? 4, o.cont ?? .14);
  return new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: t, roughness: o.r ?? .78, sheen: o.sheen ?? .6, sheenColor: new THREE.Color(o.sheenC ?? 0xffb08a), sheenRoughness: .6, bumpMap: t, bumpScale: .6 });
}
const std = (c, r = .5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const gold = () => new THREE.MeshStandardMaterial({ color: 0xE7B54A, roughness: .22, metalness: 1 });

function M(geo, mat, parent, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r);
  m.castShadow = shadow; m.receiveShadow = shadow; parent.add(m); return m;
}
function G(parent, p = [0, 0, 0], r = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); parent.add(g); return g; }

// ---------- shared geometry ----------
const SPH = new THREE.SphereGeometry(1, 40, 28);
const SPHs = new THREE.SphereGeometry(1, 20, 14);
const cap = (r, l, rs = 18) => new THREE.CapsuleGeometry(r, l, 8, rs);

function headGeo(o = {}) {
  const g = new THREE.SphereGeometry(1, 80, 60); const p = g.attributes.position; const v = new THREE.Vector3();
  const jt = o.jaw ?? 1, chk = o.cheek ?? 1, chin = o.chin ?? 1;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); let { x, y, z } = v;
    const jaw = y < 0 ? Math.pow(-y, 1.5) : 0;
    x *= 1 - .26 * jaw * jt; z *= 1 - .1 * jaw;
    if (y < -.5 && z > 0) z += .16 * (-y - .5) * z * chin;
    const ch = Math.exp(-(((Math.abs(x) - .5) / .24) ** 2 + ((y + .22) / .26) ** 2)) * Math.max(0, z);
    x += Math.sign(x) * .05 * ch * chk; z += .07 * ch * chk;
    const br = Math.exp(-(((y - .3) / .11) ** 2)) * Math.max(0, z - .55); z += .05 * br;
    // eye sockets (slight)
    for (const s of [-1, 1]) { const e = Math.exp(-(((x - s * .36) / .17) ** 2 + ((y - .1) / .14) ** 2)) * Math.max(0, z - .5); z -= .05 * e; }
    if (z < 0) z *= 1.1;
    if (y > 0) { x *= 1 + .04 * y; }
    y *= 1.13;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
}

function irisTex(col) {
  const [c, x] = cv(256, 64);
  const g = x.createLinearGradient(0, 0, 0, 64);
  const c0 = new THREE.Color(col); const light = c0.clone().lerp(new THREE.Color(0xf0c070), .45); const dark = c0.clone().multiplyScalar(.35);
  g.addColorStop(0, '#' + light.getHexString()); g.addColorStop(.55, '#' + c0.getHexString()); g.addColorStop(.86, '#' + dark.getHexString()); g.addColorStop(1, '#0c0604');
  x.fillStyle = g; x.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 160; i++) { x.strokeStyle = `rgba(${rnd() < .5 ? '255,220,160' : '20,10,4'},${rnd() * .35})`; x.lineWidth = 1; const xx = rnd() * 256; x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx + R(-3, 3), 50 + rnd() * 10); x.stroke(); }
  return tex(c);
}

// ---------- eyes ----------
function makeEye(parent, pos, r, irisCol, skin) {
  const root = G(parent, pos);
  const ball = G(root);
  M(SPH, new THREE.MeshPhysicalMaterial({ color: 0xf7f1ea, roughness: .22, clearcoat: .6 }), ball, [0, 0, 0], [r, r, r], [0, 0, 0], false);
  const irisGeo = new THREE.SphereGeometry(r * 1.004, 40, 10, 0, PI * 2, 0, .66); irisGeo.rotateX(PI / 2);
  M(irisGeo, new THREE.MeshStandardMaterial({ map: irisTex(irisCol), roughness: .35 }), ball, [0, 0, 0], [1, 1, 1], [0, 0, 0], false);
  const pupGeo = new THREE.SphereGeometry(r * 1.008, 32, 6, 0, PI * 2, 0, .3); pupGeo.rotateX(PI / 2);
  const pupil = M(pupGeo, std(0x050302, .3), ball, [0, 0, 0], [1, 1, 1], [0, 0, 0], false);
  M(SPH, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: 0, clearcoat: 1, depthWrite: false }), ball, [0, 0, r * .05], [r * 1.02, r * 1.02, r * 1.0], [0, 0, 0], false);
  const glint = M(SPHs, new THREE.MeshBasicMaterial({ color: 0xd8d2c8 }), root, [r * .3, r * .34, r * .97], [r * .085, r * .085, r * .03], [0, 0, 0], false);
  M(SPHs, new THREE.MeshBasicMaterial({ color: 0xc8beb0, transparent: true, opacity: .6 }), root, [-r * .22, -r * .28, r * .98], [r * .04, r * .04, r * .02], [0, 0, 0], false);
  // lids
  const upG = new THREE.SphereGeometry(r * 1.07, 36, 14, 0, PI * 2, 0, PI / 2);
  const loG = new THREE.SphereGeometry(r * 1.06, 36, 14, 0, PI * 2, PI / 2, PI / 2);
  const up = G(root); M(upG, skin, up, [0, 0, 0], [1, 1, 1], [0, 0, 0], false);
  const lashM = std(0x140a06, .6);
  const lash = M(new THREE.TorusGeometry(r * 1.07, r * .07, 6, 30, PI), lashM, up, [0, 0, 0], [1, 1, .9], [0, 0, 0], false); // rim on lid edge (in xz plane after rot)
  lash.rotation.x = PI / 2; lash.rotation.z = 0;
  const lo = G(root); M(loG, skin, lo, [0, 0, 0], [1, 1, 1], [0, 0, 0], false);
  return { root, ball, pupil, up, lo, glint, r };
}

// ---------- mouth (rebuilt each frame) ----------
function mouthCurves(w, open, smile) {
  const n = 14, up = [], lo = [];
  const h = .015 + .3 * open;
  for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, x = u * w / 2, c = 1 - u * u;
    const corner = smile * .085 * u * u - Math.max(0, -smile) * .02;
    up.push(new THREE.Vector2(x, h * .3 * c + corner + smile * -.015 * c));
    lo.push(new THREE.Vector2(x, -h * .7 * c - Math.max(0, smile) * .07 * c + corner));
  }
  return { up, lo };
}

// ---------- hands ----------
function makeHand(parent, side, skin, o = {}) {
  const h = G(parent, [0, -.27, 0]);
  M(new THREE.SphereGeometry(1, 20, 14), skin, h, [0, -.045, .005], [.042, .05, .022]);
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const fx = (i - 1.5) * .019 * -side; const len = [.026, .03, .029, .024][i];
    const f1 = G(h, [fx, -.088, .006]);
    M(cap(.0105, len), skin, f1, [0, -len / 2 - .006, 0]);
    const f2 = G(f1, [0, -len - .008, 0]);
    M(cap(.0098, len * .8), skin, f2, [0, -len * .4 - .006, 0]);
    fingers.push([f1, f2]);
    if (o.ring && i === 2) M(new THREE.TorusGeometry(.0125, .0035, 6, 16), gold(), f1, [0, -.008, 0], [1, 1, 1], [PI / 2, 0, 0], false);
  }
  const th = G(h, [side * -.03 * -1 * -1, -.04, .018], [0, 0, side * .5]);
  M(cap(.012, .03), skin, th, [0, -.024, 0]);
  const th2 = G(th, [0, -.045, 0]); M(cap(.0112, .02), skin, th2, [0, -.014, 0]);
  return { h, fingers, th, th2 };
}
function poseHand(hd, curl = .3, thumb = .2, spread = 0) {
  hd.fingers.forEach(([a, b], i) => { a.rotation.x = -curl * 1.5 - i * .03 * curl; b.rotation.x = -curl * 1.7; a.rotation.z = (i - 1.5) * spread * .12; });
  hd.th.rotation.x = -thumb * 1.0; hd.th2.rotation.x = -thumb * .8;
}

// ---------- character ----------
export function figure(o) {
  const root = new THREE.Group(); const J = {};
  const skin = skinM(o.skin ?? 0xc98a62);
  const top = o.topM ?? clothM(o.top, { r: .75 }); const legs = o.legsM ?? (o.legs === o.top ? top : clothM(o.legs ?? o.top));
  const sleeve = o.sleeveM ?? top;
  const shoe = new THREE.MeshPhysicalMaterial({ color: o.shoe ?? 0x16100c, roughness: .35, clearcoat: o.glossyShoes ? .8 : .2 });
  const hairM = new THREE.MeshPhysicalMaterial({ color: o.hair ?? 0x3a2416, roughness: .42, sheen: 1, sheenColor: new THREE.Color(0xffc090), sheenRoughness: .35 });
  const bw = o.bulk ?? 1;
  J.hips = G(root, [0, .95, 0]);
  M(SPH, legs, J.hips, [0, -.01, 0], [.175 * bw, .13, .125]);
  J.spine = G(J.hips, [0, .05, 0]);
  // torso via lathe
  const prof = [[0, -.04], [.16, -.02], [.168, .1], [.165, .22], [.185, .34], [.198, .42], [.18, .48], [.12, .52], [.05, .545], [0, .55]].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = new THREE.LatheGeometry(prof, 40);
  M(torso, top, J.spine, [0, 0, 0], [bw, 1, .66 * (o.belly ?? 1)]);
  if (o.dress) o.dress(J.spine, { M, G, top, bw });
  J.neck = G(J.spine, [0, .52, 0]);
  M(cap(.055, .07), skin, J.neck, [0, .04, 0]);
  J.head = G(J.neck, [0, .13, .01]);
  const hs = o.headScale ?? .135;
  const head = G(J.head, [0, .02, 0]); head.scale.setScalar(hs); J.headMesh = head;
  M(headGeo(o.headShape), skin, head, [0, 0, 0], [1, 1, .95]);
  // ears
  for (const s of [-1, 1]) { M(SPH, skin, head, [s * .97, -.02, -.05], [.12, .22, .09], [0, s * .3, 0]); M(SPHs, skinM(0xa86848), head, [s * 1.0, -.02, -.02], [.06, .12, .05], [0, s * .3, 0], false); }
  // nose
  M(SPH, skin, head, [0, -.17, .93], [.15, .12, .11]);
  M(SPH, skin, head, [0, -.03, .9], [.07, .15, .06], [-.15, 0, 0]);
  for (const s of [-1, 1]) M(SPHs, skin, head, [s * .11, -.21, .88], [.07, .055, .06]);
  // eyes
  const er = o.eyeR ?? .225; const irisC = o.iris ?? 0x6a3c1c;
  const eyes = [makeEye(head, [-.36, .1, .76], er, irisC, skin), makeEye(head, [.36, .1, .76], er, irisC, skin)];
  // brows
  const browM = new THREE.MeshStandardMaterial({ color: o.brow ?? o.hair ?? 0x2a1810, roughness: .7 });
  const brows = [-1, 1].map(s => {
    const g = G(head, [s * .36, .4, .9]);
    const pts = [new THREE.Vector3(-.2, -.01, -.03), new THREE.Vector3(-.05, .035, 0), new THREE.Vector3(.1, .02, -.01), new THREE.Vector3(.2, -.03, -.05)].map(p => { p.x *= s; return p; });
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, o.browT ?? .045, 8, false), browM, g, [0, 0, 0], [1, 1, 1], [0, 0, 0], false);
    return g;
  });
  // mouth
  const mouthG = G(head, [0, -.47, .88], [-.28, 0, 0]);
  const mouth = { g: mouthG, w: o.mouthW ?? .42, inner: null, lipU: null, lipL: null, teeth: null, tongue: null,
    innerM: std(0x3a0c0c, .7), lipM: skinM(o.lip ?? 0x9a4c3c), teethM: std(0xf6efe4, .3), tongueM: std(0xc0505a, .6) };
  // facial hair
  if (o.mustache) { const mm = std(o.hair ?? 0x120c08, .8); for (const s of [-1, 1]) M(SPH, mm, head, [s * .16, -.33, .95], [.2, .075, .09], [0, s * .2, s * .28]); M(SPH, mm, head, [0, -.31, .99], [.09, .07, .07]); }
  if (o.hairFn) o.hairFn(head, hairM, { M, G });
  if (o.glasses) {
    const fr = gold(); const lensM = new THREE.MeshPhysicalMaterial({ color: 0x040302, roughness: .25, metalness: 0, clearcoat: .5, envMapIntensity: .3, side: THREE.DoubleSide });
    const gl = G(head, [0, .08, 1.13]);
    for (const s of [-1, 1]) {
      const lg = G(gl, [s * .37, 0, 0]);
      const shape = new THREE.Shape(); shape.moveTo(-.25, .14); shape.bezierCurveTo(-.05, .2, .2, .2, .27, .1); shape.bezierCurveTo(.3, -.08, .15, -.27, 0, -.25); shape.bezierCurveTo(-.2, -.24, -.3, -.05, -.25, .14);
      const lens = new THREE.ShapeGeometry(shape, 16); if (s < 0) lens.scale(-1, 1, 1);
      M(lens, lensM, lg, [0, 0, 0], [1, 1, 1], [0, s * -.18, 0], false);
      const pts = shape.getPoints(30).map(p => new THREE.Vector3(p.x * (s < 0 ? -1 : 1), p.y, 0));
      M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, .02, 6, true), fr, lg, [0, 0, 0], [1, 1, 1], [0, s * -.18, 0], false);
      M(cap(.015, .7), fr, gl, [s * .7, .06, -.45], [1, 1, 1], [PI / 2, 0, 0], false);
    }
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.12, .12, 0), new THREE.Vector3(0, .17, .02), new THREE.Vector3(.12, .12, 0)]), 10, .018, 6), fr, gl, [0, 0, 0], [1, 1, 1], [0, 0, 0], false);
    M(cap(.012, .2), fr, gl, [0, .16, 0], [1, 1, 1], [0, 0, PI / 2], false);
  }
  // sweat drops
  J.sweat = [];
  for (let i = 0; i < 3; i++) { const d = M(SPHs, new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, roughness: .02, transmission: 0, transparent: true, opacity: .8, clearcoat: 1 }), head, [.9 - i * .05, .55 - i * .2, .35 + i * .05], [.05, .08, .05], [0, 0, 0], false); d.visible = false; d.userData.base = d.position.clone(); J.sweat.push(d); }
  // arms
  const hands = {};
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    const sh = J['sh' + k] = G(J.spine, [s * .215 * bw, .43, 0]);
    M(SPH, sleeve, sh, [0, -.02, 0], [.07 * bw, .072, .07 * bw]);
    M(cap(.062, .2), sleeve, sh, [0, -.15, 0], [bw, 1, bw]);
    const el = J['el' + k] = G(sh, [0, -.3, 0]);
    M(SPH, o.foreM ?? sleeve, el, [0, 0, 0], [.054 * bw, .054, .054 * bw]);
    M(cap(.053, .17), o.foreM ?? sleeve, el, [0, -.12, 0], [bw, 1, bw]);
    if (o.cuff) M(new THREE.CylinderGeometry(.056, .058, .045, 20), o.cuff, el, [0, -.225, 0], [bw, 1, bw]);
    if (o.watch && s > 0) { M(new THREE.CylinderGeometry(.05, .05, .025, 24), gold(), el, [0, -.235, 0], [bw * 1.02, 1, bw * 1.02]); M(new THREE.CylinderGeometry(.022, .022, .01, 20), std(0x101010, .2, .5), el, [0, -.235, .05], [1, 1, 1], [PI / 2, 0, 0]); }
    const hd = makeHand(el, s, skin, { ring: o.ring && s < 0 });
    J['hand' + k] = hd.h; hands[k] = hd;
    // legs
    const hp = J['hip' + k] = G(J.hips, [s * .1, -.03, 0]);
    M(cap(.088, .27), legs, hp, [0, -.21, 0], [bw, 1, bw]);
    const kn = J['knee' + k] = G(hp, [0, -.43, 0]);
    M(SPH, legs, kn, [0, 0, 0], [.075 * bw, .075, .075 * bw]);
    M(cap(.072, .27), legs, kn, [0, -.21, 0], [bw * .98, 1, bw * .98]);
    const ft = J['foot' + k] = G(kn, [0, -.44, 0]);
    M(new THREE.SphereGeometry(1, 24, 16), shoe, ft, [0, -.035, .055], [.068, .05, .15]);
    M(new THREE.BoxGeometry(.13, .02, .29), std(0x0a0806, .8), ft, [0, -.075, .05]);
  }
  const fig = { root, J, eyes, brows, mouth, hands, head, o, fs: {}, seed: rnd() * 100, mats: { skin } };
  fig.reset = () => {
    for (const k of ['hips', 'spine', 'neck', 'head', 'shL', 'shR', 'elL', 'elR', 'handL', 'handR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'footL', 'footR']) J[k].rotation.set(0, 0, 0);
    J.hips.position.set(0, .95, 0);
    J.shL.rotation.z = .1; J.shR.rotation.z = -.1; J.elL.rotation.x = -.15; J.elR.rotation.x = -.15;
    fig.curl = { L: .35, R: .35 }; fig.thumb = { L: .25, R: .25 };
    face(fig, {});
  };
  fig.reset();
  ALL.push(fig);
  return fig;
}

// expression state; final application happens in life()
export function face(f, e) { f.fs = e; }

function smooth(x) { return x * x * (3 - 2 * x); }
function noise1(t) { return Math.sin(t) * .6 + Math.sin(t * 2.31 + 1.3) * .3 + Math.sin(t * 5.17 + .7) * .1; }

// apply blink, saccades, breathing, lip-sync, hands — called once per frame after scene update
export function life() {
  for (const f of ALL) {
    if (!f.root.visible) continue;
    let vis = true; let p = f.root; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis) continue;
    const e = f.fs || {}; const t = GT + f.seed;
    // breathing + micro head motion
    f.J.spine.rotation.x += Math.sin(t * 1.7) * .012;
    f.J.spine.scale.set(1, 1 + Math.sin(t * 1.7) * .006, 1 + Math.sin(t * 1.7) * .012);
    f.J.head.rotation.y += noise1(t * .7) * .03; f.J.head.rotation.x += noise1(t * .6 + 4) * .02; f.J.head.rotation.z += noise1(t * .5 + 9) * .015;
    // eyes
    const sacc = Math.floor(t * 1.3); const sx = (Math.sin(sacc * 12.9898) * 43758.5453 % 1) * .12, sy = (Math.sin(sacc * 78.233) * 12543.53 % 1) * .06;
    const lookX = (e.look ?? 0) * .35 + sx * (e.still ? 0 : 1), lookY = (e.lookY ?? 0) * .3 + sy * (e.still ? 0 : 1);
    const eye = e.eye ?? 1, squint = e.squint ?? 0, pu = e.pupil ?? 1;
    // blink
    const bp = (t * .9) % 3.7; let blink = bp < .16 ? Math.sin(bp / .16 * PI) : 0; if (e.blink !== undefined) blink = Math.max(blink, e.blink);
    const angry = e.angry ?? 0, worry = e.worry ?? 0, brow = e.brow ?? 0;
    for (const [i, E] of f.eyes.entries()) {
      E.ball.rotation.y = lookX; E.ball.rotation.x = -lookY;
      E.root.scale.setScalar(1 + (eye - 1) * .55);
      E.pupil.scale.set(pu, pu, 1);
      // upper lid: 0 = half closed, -1.1 = open; more open when surprised
      let upA = -1.0 - (eye - 1) * .9 + squint * .65 + angry * .35 + (e.sleepy ?? 0) * .5;
      upA = lerp(upA, .55, blink);
      E.up.rotation.x = upA; E.up.rotation.z = (i === 0 ? 1 : -1) * (angry * .25 - worry * .3);
      E.lo.rotation.x = 1.15 - squint * .45 - (e.smile ?? 0) * .2 + blink * -.4;
    }
    f.brows.forEach((b, i) => { const s = i === 0 ? -1 : 1; b.position.y = .4 + brow * .1 - angry * .05 + worry * .03 + (eye - 1) * .1; b.rotation.z = s * (angry * -.3 + worry * .35); b.position.x = s * (.36 - angry * .03); });
    // sweat
    const sw = e.sweat ?? 0; f.J.sweat.forEach((d, i) => { d.visible = sw > i * .33; const ph = ((e.t ?? GT) * .6 + i * .37) % 1; d.position.copy(d.userData.base); d.position.y -= ph * .45; });
    // mouth geometry
    const mo = f.mouth; const open = clamp(e.mouth ?? 0, 0, 1); const smile = clamp((e.smile ?? 0) - angry * .25 - worry * .35, -1, 1);
    const { up, lo } = mouthCurves(mo.w * (1 - open * .15 + Math.max(0, smile) * .12), open, smile);
    for (const k of ['inner', 'lipU', 'lipL', 'teeth', 'tongue']) if (mo[k]) { mo.g.remove(mo[k]); mo[k].geometry.dispose(); mo[k] = null; }
    if (open > .03 || smile > .25) {
      const sh = new THREE.Shape(); sh.moveTo(up[0].x, up[0].y); for (let i = 1; i < up.length; i++) sh.lineTo(up[i].x, up[i].y); for (let i = lo.length - 1; i >= 0; i--) sh.lineTo(lo[i].x, lo[i].y);
      mo.inner = new THREE.Mesh(new THREE.ShapeGeometry(sh), mo.innerM); mo.inner.position.z = .005; mo.g.add(mo.inner);
      if (open > .08 || smile > .35) {
        const ts = new THREE.Shape(); const tw = up.slice(2, -2); ts.moveTo(tw[0].x, tw[0].y); for (const q of tw) ts.lineTo(q.x, q.y - .002); for (let i = tw.length - 1; i >= 0; i--) ts.lineTo(tw[i].x, tw[i].y - .055 - open * .02);
        mo.teeth = new THREE.Mesh(new THREE.ShapeGeometry(ts), mo.teethM); mo.teeth.position.z = .012; mo.g.add(mo.teeth);
        if (open > .2) { mo.tongue = new THREE.Mesh(SPHs, mo.tongueM); const ly = Math.min(...lo.map(q => q.y)); mo.tongue.position.set(0, ly + .06, .008); mo.tongue.scale.set(mo.w * .3, .06, .01); mo.g.add(mo.tongue); }
      }
    }
    const tube = pts => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q.x, q.y, .015 - Math.abs(q.x) * .08))), 28, .022, 8, false);
    mo.lipU = new THREE.Mesh(tube(up), mo.lipM); mo.lipL = new THREE.Mesh(tube(lo.map(q => new THREE.Vector2(q.x, q.y - .008))), mo.lipM); mo.lipL.scale.set(1, 1, 1.15);
    mo.g.add(mo.lipU); mo.g.add(mo.lipL);
    // jaw drop: move chin area via mouth group offset
    mo.g.position.y = -.47 - open * .04;
    // hands
    poseHand(f.hands.L, f.curl.L, f.thumb.L); poseHand(f.hands.R, f.curl.R, f.thumb.R);
  }
}

export function walk(f, ph, amt = 1) {
  const J = f.J; const s = Math.sin(ph), c = Math.cos(ph);
  J.hipL.rotation.x = -s * .42 * amt; J.hipR.rotation.x = s * .42 * amt;
  J.kneeL.rotation.x = Math.max(0, Math.sin(ph + 1.4)) * .75 * amt + .06;
  J.kneeR.rotation.x = Math.max(0, Math.sin(ph + 1.4 + PI)) * .75 * amt + .06;
  J.footL.rotation.x = (-.15 * s + Math.max(0, -Math.sin(ph + .3)) * .2) * amt; J.footR.rotation.x = (.15 * s + Math.max(0, Math.sin(ph + .3)) * .2) * amt;
  J.shL.rotation.x = s * .32 * amt; J.shR.rotation.x = -s * .32 * amt;
  J.elL.rotation.x = -.3 - Math.max(0, s) * .3 * amt; J.elR.rotation.x = -.3 - Math.max(0, -s) * .3 * amt;
  J.hips.position.y = .95 - .03 * amt + Math.abs(c) * .03 * amt;
  J.hips.rotation.z = s * .03 * amt; J.spine.rotation.z = -s * .03 * amt;
  J.spine.rotation.y = s * .07 * amt; J.hips.rotation.y = -s * .07 * amt;
  J.spine.rotation.x += .04 * amt; J.head.rotation.x -= .03 * amt;
}
export function sit(f) { const J = f.J; J.hipL.rotation.x = J.hipR.rotation.x = -1.5; J.kneeL.rotation.x = J.kneeR.rotation.x = 1.45; J.hips.position.y = .5; }

// ---------- hair styles ----------
export function hairVoluminous(head, hm, { M, G }) {
  // base cap
  const capG = new THREE.SphereGeometry(1.05, 48, 32, 0, PI * 2, 0, 1.85); capG.rotateX(-.42);
  M(capG, hm, head, [0, .06, -.04], [1.02, 1.04, 1.02]);
  const shades = [hm, hm.clone(), hm.clone()]; shades[1].color = hm.color.clone().multiplyScalar(1.25); shades[2].color = hm.color.clone().multiplyScalar(.8);
  const q = new THREE.Quaternion(); const up = new THREE.Vector3(0, 1, 0);
  let n = 0;
  for (let i = 0; i < 900 && n < 150; i++) {
    const th = Math.acos(1 - 2 * rnd()), phi = rnd() * PI * 2;
    const d = new THREE.Vector3(Math.sin(th) * Math.cos(phi), Math.cos(th), Math.sin(th) * Math.sin(phi));
    if (d.y < -.15) continue; if (d.z > .45 && d.y < .5) continue; if (d.y < .1 && d.z > .1) continue;
    n++;
    const pos = d.clone().multiplyScalar(1.0 + rnd() * .07);
    // flow: away from crown point (top-back), front locks sweep forward-up then to the side
    const crown = new THREE.Vector3(.15, .9, -.35).normalize();
    let flow = d.clone().sub(crown); if (d.z > .3 && d.y > .4) flow = new THREE.Vector3(-.5, .45, .7);
    flow.addScaledVector(d, -flow.dot(d)).normalize();
    q.setFromUnitVectors(up, flow);
    const m = new THREE.Mesh(SPH, shades[n % 3]); m.position.copy(pos); m.quaternion.copy(q);
    const big = d.z > .3 && d.y > .4 ? 1.35 : 1;
    m.scale.set(.15 * big + rnd() * .04, .33 * big + rnd() * .1, .11 * big); m.castShadow = true; m.receiveShadow = true; head.add(m);
  }
  // fringe curl on forehead
  for (const [x, y, z, rz] of [[-.25, .78, .72, .5], [.05, .86, .74, -.2], [.32, .74, .68, -.6]]) M(SPH, hm, head, [x, y, z], [.2, .3, .16], [.6, 0, rz]);
  // sideburns
  for (const s of [-1, 1]) M(SPH, hm, head, [s * .9, .2, .05], [.12, .3, .2]);
}
export function hairSlick(head, hm, { M, G }) {
  const [c, x] = cv(512, 128); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 128); for (let i = 0; i < 512; i += 5) { x.fillStyle = `rgba(${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},.25)`; x.fillRect(i, 0, 2, 128); }
  const bump = tex(c, false);
  const m2 = hm.clone(); m2.bumpMap = bump; m2.bumpScale = 2; m2.roughness = .3; m2.clearcoat = .6;
  const capG = new THREE.SphereGeometry(1.06, 64, 40, 0, PI * 2, 0, 1.9); capG.rotateX(-.55);
  M(capG, m2, head, [0, .05, -.05], [1.03, 1.06, 1.05]);
  M(SPH, m2, head, [0, .8, .15], [.75, .32, .72], [-.3, 0, 0]); // volume on top
  for (const s of [-1, 1]) { M(SPH, m2, head, [s * .88, .25, .0], [.16, .38, .38]); M(SPH, m2, head, [s * .93, -.08, .12], [.06, .22, .1]); }
  // grey temples
  const grey = hm.clone(); grey.color = new THREE.Color(0x6a6a6a);
  for (const s of [-1, 1]) M(SPH, grey, head, [s * .92, .28, .08], [.08, .2, .2]);
}
export function hairBuzz(head, hm, { M }) {
  const capG = new THREE.SphereGeometry(1.015, 48, 32, 0, PI * 2, 0, 1.75); capG.rotateX(-.5);
  const m2 = hm.clone(); m2.roughness = .9; m2.sheen = 0; M(capG, m2, head, [0, .04, -.03]);
}
