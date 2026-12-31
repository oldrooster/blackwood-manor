// The investigator (walks, holds a lantern, blinks, looks around) and the ghost.
import * as THREE from 'three';
import * as T from './textures.js';
import { V, lathe } from './build.js';

const { lerp, clamp, smoothstep, damp } = THREE.MathUtils;
const gauss = (d, w) => Math.exp(-(d * d) / (w * w));

// Cool rim light so the figure always separates from the dark room.
function rim(mat, color = '#7fa6e0', power = 3, amount = .55) {
  mat.onBeforeCompile = s => {
    s.uniforms.rimC = { value: new THREE.Color(color).multiplyScalar(amount) };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimC;')
      .replace('#include <opaque_fragment>', `float rimF=pow(1.-saturate(dot(normal,normalize(vViewPosition))),${power.toFixed(1)});
        outgoingLight+=rimC*rimF*(.35+.65*saturate(normal.y+.4));\n#include <opaque_fragment>`);
  };
  return mat;
}
const std = (color, o = {}) => rim(new THREE.MeshStandardMaterial({ color, roughness: .85, ...o }));

// A tube that is re-bent every frame along a -> joint -> b, so knees and elbows stay smooth.
class Limb {
  constructor(mat, radii, seg = 14, sides = 12) {
    this.radii = radii; this.seg = seg; this.sides = sides;
    const g = this.geo = new THREE.BufferGeometry(), idx = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((seg + 1) * sides * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((seg + 1) * sides * 3), 3));
    for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + (j + 1) % sides, c = a + sides, d = b + sides;
      idx.push(a, b, c, b, d, c);
    }
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
  }
  radius(t) {
    const r = this.radii, f = t * (r.length - 1), i = Math.min(Math.floor(f), r.length - 2);
    return lerp(r[i], r[i + 1], smoothstep(f - i, 0, 1));
  }
  point(t, a, j, b, out) {
    const k = .17;
    if (t < .5 - k) return out.lerpVectors(a, j, t * 2);
    if (t > .5 + k) return out.lerpVectors(j, b, t * 2 - 1);
    const u = (t - .5 + k) / (2 * k), p = tmp1.lerpVectors(a, j, 1 - 2 * k), q = tmp2.lerpVectors(j, b, 2 * k);
    return out.set(0, 0, 0).addScaledVector(p, (1 - u) ** 2).addScaledVector(j, 2 * u * (1 - u)).addScaledVector(q, u * u);
  }
  update(a, j, b) {
    const { seg, sides } = this, P = this.geo.attributes.position, N = this.geo.attributes.normal;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      this.point(t, a, j, b, c0); this.point(Math.min(t + .02, 1), a, j, b, c1); this.point(Math.max(t - .02, 0), a, j, b, c2);
      tan.subVectors(c1, c2).normalize(); side.set(1, 0, 0).addScaledVector(tan, -tan.x).normalize(); up.crossVectors(tan, side);
      const r = this.radius(t);
      for (let s = 0; s < sides; s++) {
        const q = s / sides * Math.PI * 2, x = Math.cos(q), y = Math.sin(q), n = i * sides + s;
        const nx = side.x * x + up.x * y, ny = side.y * x + up.y * y, nz = side.z * x + up.z * y;
        N.setXYZ(n, nx, ny, nz); P.setXYZ(n, c0.x + nx * r, c0.y + ny * r, c0.z + nz * r);
      }
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}
const tmp1 = V(), tmp2 = V(), c0 = V(), c1 = V(), c2 = V(), tan = V(), side = V(), up = V(), dir = V(), pole = V();

// Two-bone IK: returns the joint position, and pulls the end in if it is out of reach.
function bend(a, b, l1, l2, poleDir, out) {
  dir.subVectors(b, a);
  let d = dir.length(); const max = (l1 + l2) * .999;
  if (d > max) { b.copy(a).addScaledVector(dir, max / d); d = max; }
  dir.normalize();
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  pole.copy(poleDir).addScaledVector(dir, -poleDir.dot(dir)).normalize();
  return out.copy(a).addScaledVector(dir, x).addScaledVector(pole, h);
}

export const WALK = 1.75; // metres per second at the usual pace

export class Investigator {
  constructor(scene, px) {
    const C = {
      coat: std('#651c1e'), coatDark: std('#541619'), trousers: std('#2c2a33'), boot: std('#33211a', { roughness: .5 }),
      skin: std('#ffffff', { vertexColors: true, roughness: .62 }), lid: std('#cf9c80', { roughness: .65 }), hair: std('#30190f', { roughness: .5, side: THREE.DoubleSide }),
      scarf: std('#cfa648', { side: THREE.DoubleSide }), hat: std('#3a2b33', { side: THREE.DoubleSide }), glove: std('#3d2a20', { roughness: .6 }),
      lip: std('#93403a', { roughness: .5 }), brass: new THREE.MeshStandardMaterial({ color: '#b08a45', metalness: .85, roughness: .35 }),
    };
    this.root = new THREE.Group(); scene.add(this.root);
    const mesh = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
    };
    const sph = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 24, 18).scale(sx, sy, sz);

    /* Legs and boots */
    this.legs = [-1, 1].map(s => {
      const limb = new Limb(C.trousers, [.085, .08, .066, .062, .05]); this.root.add(limb.mesh);
      const foot = new THREE.Group(); this.root.add(foot);
      mesh(foot, lathe([[.052, -.02], [.06, .06], [.068, .15], [.076, .22], [.07, .235], [.05, .225]], 18), C.boot);
      const toe = sph(.072, .8, .72, 1.75), p = toe.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < -.03) p.setY(i, -.03);
      toe.computeVertexNormals(); mesh(foot, toe, C.boot, 0, -.03, .055);
      mesh(foot, new THREE.BoxGeometry(.075, .035, .07), C.boot, 0, -.065, -.03);
      return { s, limb, foot, hip: V(s * .075, .9, 0), ankle: V(), knee: V() };
    });

    /* Torso, moved as one piece from the hips up */
    const torso = this.torso = new THREE.Group(); torso.position.y = .9; this.root.add(torso);
    const body = lathe([[.15, -.06], [.138, .04], [.135, .1], [.158, .24], [.165, .34], [.13, .43], [.062, .49], [.05, .53]], 28).scale(1, 1, .8);
    mesh(torso, body, C.coat);
    mesh(torso, new THREE.TorusGeometry(.143, .017, 8, 32).rotateX(Math.PI / 2).scale(1, 1.5, .82), C.glove, 0, .065);
    mesh(torso, new THREE.BoxGeometry(.05, .046, .015), C.brass, 0, .065, .125);
    for (const [y, z] of [[.17, .121], [.25, .13]]) mesh(torso, sph(.012, 1, 1, .5), C.brass, .035, y, z);
    // Shoulder cape with soft folds
    const cape = lathe([[.055, .515], [.1, .49], [.175, .42], [.222, .32], [.25, .22], [.262, .15], [.25, .152], [.21, .3]], 64).scale(1, 1, .84), cp = cape.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), a = Math.atan2(z, x), k = smoothstep(.45 - y, 0, .3);
      const f = 1 + Math.sin(a * 11) * .04 * k; cp.setXYZ(i, x * f, y + Math.sin(a * 11 + 1) * .006 * k, z * f);
    }
    cape.computeVertexNormals(); C.coat2 = std('#742122', { side: THREE.DoubleSide }); this.cape = mesh(torso, cape, C.coat2);
    // Scarf: two uneven wraps and a trailing tail
    mesh(torso, new THREE.TorusGeometry(.076, .034, 12, 32).rotateX(Math.PI / 2).scale(1.05, 1.15, 1), C.scarf, 0, .515, .006, .14, 0, .05);
    mesh(torso, new THREE.TorusGeometry(.068, .029, 12, 32).rotateX(Math.PI / 2).scale(1.05, 1.1, 1), C.scarf, 0, .558, .01, -.05, 0, -.09);
    this.tail = new THREE.PlaneGeometry(.09, .44, 5, 16).translate(0, -.22, 0); this.tailBase = this.tail.attributes.position.array.slice();
    mesh(torso, this.tail, C.scarf, -.055, .525, -.085, 0, .5);

    /* Coat skirt: bent by the legs each frame */
    const S = this.S = 48, R = this.R = 12, idx = [];
    this.skirt = new THREE.BufferGeometry();
    this.skirt.setAttribute('position', new THREE.BufferAttribute(new Float32Array(S * (R + 1) * 3), 3));
    for (let r = 0; r < R; r++) for (let s = 0; s < S; s++) { const a = r * S + s, b = r * S + (s + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
    this.skirt.setIndex(idx);
    C.coat3 = std('#651c1e', { side: THREE.DoubleSide });
    const sk = mesh(this.root, this.skirt, C.coat3); sk.frustumCulled = false;

    /* Arms */
    this.arms = [-1, 1].map(s => {
      const limb = new Limb(C.coat, [.04, .058, .052, .05, .058]); torso.add(limb.mesh);
      const hand = new THREE.Group(); torso.add(hand);
      mesh(hand, lathe([[.05, .03], [.064, .02], [.064, -.03], [.05, -.034]], 18), C.coatDark);
      mesh(hand, sph(.056, 1, .3, 1), C.coatDark, 0, -.012);
      mesh(hand, sph(.045, .75, 1.2, 1), C.glove, 0, -.075, 0);
      mesh(hand, sph(.017, 1, 1.9, 1), C.glove, 0, -.075, .042, -.45);
      for (let i = 0; i < 3; i++) mesh(hand, sph(.017, 1, 1.8, 1), C.glove, 0, -.115, -.022 + i * .02, .1 - i * .1);
      return { s, limb, hand, sh: V(s * .135, .365, 0), wrist: V(), elbow: V() };
    });

    /* Head */
    const head = this.head = new THREE.Group(); head.position.set(0, .565, .012); torso.add(head);
    mesh(head, new THREE.CylinderGeometry(.043, .05, .1, 14), C.lid, 0, -.01, -.012);
    const g = new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position, col = new Float32Array(p.count * 3), n = V();
    const base = new THREE.Color('#efc3a3'), blush = new THREE.Color('#d9775f'), shade = new THREE.Color('#a8705c'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      n.fromBufferAttribute(p, i); const { x, y, z } = n, ax = Math.abs(x), front = smoothstep(z, 0, .6);
      const low = smoothstep(-y, .05, 1);
      let rx = .148 * (1 - low * .34), ry = .172, rz = .15 * (1 - low * .12);
      let d = 1;
      d += front * .07 * gauss(Math.hypot(ax - .52, y + .22), .27);          // cheeks
      d -= front * .1 * gauss(Math.hypot((ax - .39) * .9, y - .1), .2);      // eye sockets
      d += front * .05 * gauss(Math.hypot(ax - .38, (y - .36) * 1.7), .24);  // brow
      d += front * .1 * gauss(Math.hypot(ax, y + .82), .22);                 // chin
      let zz = z * rz * d;
      zz += front * (.052 * gauss(Math.hypot(ax * 1.5, y + .22), .15) + .02 * gauss(ax, .1) * smoothstep(y, -.25, .0) * (1 - smoothstep(y, .1, .4))); // nose
      p.setXYZ(i, x * rx * d, y * ry * d, zz);
      const b = front * Math.min(1, .55 * gauss(Math.hypot(ax - .5, y + .27), .22) + .6 * gauss(Math.hypot(ax, y + .23), .13));
      c.copy(base).lerp(blush, b * .75).lerp(shade, front * .5 * gauss(Math.hypot(ax - .37, y - .1), .26)); c.toArray(col, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const H = new THREE.Group(); H.position.y = .165; head.add(H); this.H = H;
    mesh(H, g, C.skin);
    const eyeM = new THREE.MeshStandardMaterial({ map: T.eye('#4d7a62'), roughness: .15 });
    this.eyes = [-1, 1].map(s => {
      const e = new THREE.Group(); e.position.set(s * .054, .01, .107); H.add(e);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(.039, 28, 20), eyeM); e.add(ball);
      const lid = mesh(e, new THREE.SphereGeometry(.0422, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), C.lid);
      const lash = new THREE.TorusGeometry(.0424, .0042, 6, 24, Math.PI).rotateX(Math.PI / 2); const l = new THREE.Mesh(lash, C.hair); lid.add(l);
      const low = mesh(e, new THREE.SphereGeometry(.0412, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), C.lid, 0, 0, 0, Math.PI + .56);
      low.castShadow = false;
      const brow = mesh(H, new THREE.CapsuleGeometry(.0085, .044, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, .7), C.hair, s * .056, .068, .138, 0, s * .4, s * -.12);
      return { s, ball, lid, brow };
    });
    mesh(H, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.027, -.083, .121), V(0, -.089, .141), V(.03, -.078, .12)), 14, .0065, 8), C.lip);
    for (const s of [-1, 1]) mesh(H, sph(.03, .45, 1, .8), C.lid, s * .142, -.02, -.005);
    // Bobbed hair, open at the face
    const open = .92, hg = new THREE.SphereGeometry(1, 64, 30, Math.PI / 2 + open, Math.PI * 2 - open * 2, 0, Math.PI * .72), hp = hg.attributes.position;
    for (let i = 0; i < hp.count; i++) {
      const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), a = Math.atan2(z, x), l = smoothstep(-y, -.1, .65), h = Math.hypot(x, z) || 1;
      const strand = 1 + Math.sin(a * 23) * .018 + Math.sin(a * 9 + 1) * .02, r = lerp(h * .178, .176 - .035 * smoothstep(-y, .4, .66), l) * strand;
      hp.setXYZ(i, x / h * r, y * .2 - (l > .5 ? .008 * Math.sin(a * 7) : 0), z / h * r - .012);
    }
    hg.computeVertexNormals(); mesh(H, hg, C.hair);
    for (const s of [-1, 1]) mesh(H, sph(.03, .75, 3.4, 1), C.hair, s * .134, -.012, .066, .05, 0, s * .1);
    for (const [x, r, l] of [[-.085, .75, 1.7], [-.045, .55, 1.75], [.005, .8, 1.7], [.06, 1.05, 1.8], [.1, .7, 1.7]]) mesh(H, sph(.034, 1, l, .55), C.hair, x, .108, .115 - Math.abs(x) * .32, -.35, x * 3, r * .5);
    // Hat
    const hat = new THREE.Group(); hat.position.set(0, .098, -.012); hat.rotation.set(-.12, 0, -.09); H.add(hat);
    const brim = lathe([[.15, .012], [.2, 0], [.27, -.012], [.3, 0], [.3, .008], [.27, 0], [.19, .016], [.15, .03]], 60), bp = brim.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), q = smoothstep(r, .16, .3); bp.setY(i, bp.getY(i) + q * (Math.cos(a * 2) * .022 + Math.sin(a * 3 + .6) * .008)); }
    brim.computeVertexNormals(); mesh(hat, brim, C.hat);
    const crown = lathe([[.166, 0], [.17, .03], [.16, .1], [.146, .15], [.11, .175], [.05, .164], [0, .158]], 36); mesh(hat, crown, C.hat);
    mesh(hat, lathe([[.169, .008], [.174, .014], [.172, .046], [.166, .052]], 36), C.scarf);
    const fe = new THREE.PlaneGeometry(.05, .21, 6, 14), fp = fe.attributes.position;
    for (let i = 0; i < fp.count; i++) { const v = (fp.getY(i) + .105) / .21; fp.setXYZ(i, fp.getX(i) * Math.sin(Math.PI * (v * .86 + .1)) * 1.2 + v * v * .04, fp.getY(i) + .105, -v * v * .1 + Math.abs(fp.getX(i)) * .4); }
    fe.computeVertexNormals(); mesh(hat, fe, std('#3f6b70', { side: THREE.DoubleSide }), -.172, .02, .02, -.35, -1.2, .25);

    /* Lantern */
    const L = this.lantern = new THREE.Group(); torso.add(L);
    const lm = (geo, mat, y, ...r) => { const m = mesh(L, geo, mat, 0, y, 0, ...r); m.receiveShadow = false; return m; };
    lm(new THREE.TorusGeometry(.052, .0055, 8, 24), C.brass, -.045);
    lm(lathe([[0, -.09], [.02, -.095], [.03, -.115], [.07, -.135], [.074, -.145], [.05, -.15]], 20), C.brass, 0);
    lm(lathe([[.05, -.29], [.07, -.292], [.072, -.315], [.082, -.33], [.082, -.34], [0, -.342]], 20), C.brass, 0);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, b = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .16, 6), C.brass); b.position.set(Math.cos(a) * .062, -.22, Math.sin(a) * .062); L.add(b); }
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(.054, .054, .145, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ff9c3c', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    glass.position.y = -.22; L.add(glass);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.02, 12, 10).scale(1, 1.9, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.1, .8) })); fl.position.y = -.225; L.add(fl);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.softDot(), color: '#ff9440', opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(.75); halo.position.y = -.22; L.add(halo);
    this.light = new THREE.PointLight('#ffa050', 3.6, 6.5, 1.6); this.light.position.y = -.22; L.add(this.light); this.halo = halo;

    this.lit = false; this.glow = 1; // lit: does she have the lantern yet?  glow: how much it lights up (more in dark rooms)
    this.pos = this.root.position; this.heading = .5; this.phase = 0; this.walk = 0; this.speed = 0; this.swing = 0; this.swingV = 0;
    this.blink = 2; this.look = V(0, 1.5, 9); this.lookYaw = 0; this.lookPitch = 0; this.talk = 0; this.reach = 0; // reach counts down from 1
  }

  // speed: metres per second actually travelled this frame
  update(t, dt, speed, wantHeading) {
    const turn = Math.atan2(Math.sin(wantHeading - this.heading), Math.cos(wantHeading - this.heading));
    const step = turn * (1 - Math.exp(-dt * 9 * Math.max(1, speed / WALK))); this.heading += step;
    this.root.rotation.y = this.heading;
    this.speed = damp(this.speed, speed, 12, dt);
    const w = this.walk = damp(this.walk, speed > .15 ? 1 : 0, 9, dt), k = clamp(this.speed / WALK, 0, 1.1);
    const S = .7 + .22 * clamp((this.speed / WALK - 1) / 2, 0, 1), ph = this.phase = (this.phase + this.speed * dt / (S / .6)) % 1, TAU = Math.PI * 2;
    const foot = Math.floor(ph * 2); if (foot !== this.foot) { this.foot = foot; if (w > .35) this.onStep?.(); } // a heel comes down
    const breathe = Math.sin(t * 1.7);
    const bob = -w * (.03 + .02 * Math.cos(ph * TAU * 2 - .6)) - (1 - w) * .004 * breathe;
    const sway = Math.sin(ph * TAU + .9) * .014 * w + (1 - w) * Math.sin(t * .6) * .006;

    /* Legs */
    for (const L of this.legs) {
      const p = (ph + (L.s > 0 ? .5 : 0)) % 1; let z, y = .1, pitch;
      if (p < .6) { const q = p / .6; z = lerp(S / 2, -S / 2, q); const h = smoothstep(q, .62, 1); y += h * .075; pitch = lerp(-.28, 0, smoothstep(q, 0, .18)) + h * .62; }
      else { const q = (p - .6) / .4; z = lerp(-S / 2, S / 2, q * q * (3 - 2 * q)); y += .075 * (1 - q) + Math.sin(q * Math.PI) * .1; pitch = lerp(.62, -.28, smoothstep(q, .1, 1)); }
      const idleZ = L.s > 0 ? .055 : -.035;
      L.ankle.set(L.s * lerp(.1, .062, w), lerp(.1, y, w), lerp(idleZ, z, w));
      const a = tmpHip.copy(L.hip); a.y += bob; a.x += sway;
      bend(a, L.ankle, .42, .41, FWD, L.knee);
      L.limb.update(a, L.knee, L.ankle);
      L.foot.position.copy(L.ankle); L.foot.rotation.set(pitch * w, L.s * lerp(.28, .06, w), 0);
    }

    /* Torso and head */
    const twist = Math.sin(ph * TAU) * .11 * w;
    this.torso.position.set(sway, .9 + bob, 0);
    this.torso.rotation.set(.035 + w * .07, twist, -Math.sin(ph * TAU + .9) * .03 * w + (1 - w) * .012 * Math.sin(t * .6));
    this.cape.scale.set(1 + breathe * .006, 1, 1 + breathe * .01);

    // Head turns towards whatever is interesting, within reason
    const dx = this.look.x - this.pos.x, dz = this.look.z - this.pos.z, dy = this.look.y - 1.62;
    let yaw = Math.atan2(dx, dz) - this.heading; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    if (Math.abs(yaw) > 2.2) yaw = 0;
    this.lookYaw = damp(this.lookYaw, clamp(yaw, -.95, .95), 5, dt); this.lookPitch = damp(this.lookPitch, clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -.45, .4), 5, dt);
    this.talk = Math.max(0, this.talk - dt);
    const nod = this.talk > 0 ? Math.sin(t * 7) * .025 + Math.sin(t * 3.1) * .03 : 0;
    this.head.rotation.set(this.lookPitch * .8 - .05 * w + nod, this.lookYaw * .85 - twist, Math.sin(t * .5) * .03 - this.lookYaw * .06, 'YXZ');
    this.blink -= dt; if (this.blink < -.16) this.blink = 1.6 + Math.random() * 3.6;
    const shut = this.blink < 0 ? Math.sin(-this.blink / .16 * Math.PI) : 0;
    for (const e of this.eyes) {
      e.ball.rotation.set(this.lookPitch * .25, clamp(yaw - this.lookYaw, -.4, .4) + Math.sin(t * .37) * .06, 0);
      e.lid.rotation.x = lerp(-.44, .8, shut); e.brow.position.y = .068 + (this.talk > 0 ? .005 * Math.sin(t * 4 + e.s) : 0) - shut * .003;
    }

    this.reach = Math.max(0, this.reach - dt * 1.1);
    /* Arms: left swings, right carries the lantern */
    for (const A of this.arms) {
      const sw = Math.sin(ph * TAU) * w * (A.s > 0 ? -1 : 1);
      if (A.s < 0 || !this.lit) A.wrist.set(A.s * (.215 + .015 * w), -.05 + Math.abs(sw) * .035 + breathe * .003, .04 + sw * .21 * k);
      else A.wrist.set(.2, .2 + breathe * .005 + sw * .012, .27 + sw * .035);
      if (A.s < 0) A.wrist.lerp(REACH, smoothstep(Math.sin(this.reach * Math.PI), 0, .8));
      bend(A.sh, A.wrist, .26, .25, A.s < 0 ? ELBOW_L : this.lit ? ELBOW_R : ELBOW_R2, A.elbow);
      A.limb.update(A.sh, A.elbow, A.wrist);
      A.hand.position.copy(A.wrist);
      A.hand.quaternion.setFromUnitVectors(DOWN, tmpV.subVectors(A.wrist, A.elbow).normalize());
      if (A.s > 0) this.lantern.position.copy(A.wrist).add(tmpV.set(0, -.045, .085));
    }
    // Lantern hangs as a damped pendulum
    const push = -(speed - (this.last || 0)) * 1.4 + Math.sin(ph * TAU * 2) * w * 3.2 * dt + step * .5; this.last = speed;
    this.swingV += push; this.swingV += (-this.swing * 46 - this.swingV * 2.4) * dt; this.swing = clamp(this.swing + this.swingV * dt, -.6, .6);
    this.lantern.rotation.set(-this.torso.rotation.x + this.swing, .5, 0);
    for (const m of this.lantern.children) if (m !== this.light) m.visible = this.lit;
    this.light.intensity = (this.lit ? 3.6 : 0) * this.glow * (.94 + .06 * Math.sin(t * 13) * Math.sin(t * 7.1)); this.halo.material.opacity = .3 + .04 * Math.sin(t * 13);

    this.cloth(t, w, bob, sway);
  }

  cloth(t, w, bob, sway) {
    const { S, R, legs } = this, P = this.skirt.attributes.position;
    for (let r = 0; r <= R; r++) {
      const h = r / R, y = .985 - h * .57 + bob * (1 - h * .4);
      for (let s = 0; s < S; s++) {
        const a = s / S * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a); // a = 0 faces forward
        const rad = lerp(.142, .262, h ** .8) + Math.sin(a * 8 + .5) * .015 * h + (cs > .97 ? .008 : 0);
        const sd = smoothstep(sn, -.35, .35);
        const reach = lerp(legs[0].knee.z, legs[1].knee.z, sd) * h * .95, ank = lerp(legs[0].ankle.z, legs[1].ankle.z, sd);
        let z = cs * rad * .86;
        z += cs > 0 ? Math.max(0, reach - .03) * Math.sqrt(cs) : Math.min(0, ank * .55) * h * Math.sqrt(-cs);
        z -= w * h * h * .055 + Math.sin(t * 5 + a * 2) * .008 * h * w;
        P.setXYZ(r * S + s, sn * rad + sway * (1 - h) + Math.sin(t * 1.3 + h * 2) * .004 * h, y + (cs < 0 ? -.03 * h * -cs : 0) + Math.sin(a * 8 + .5) * .006 * h, z);
      }
    }
    P.needsUpdate = true; this.skirt.computeVertexNormals();
    const p = this.tail.attributes.position, b = this.tailBase;
    for (let i = 0; i < p.count; i++) {
      const h = -b[i * 3 + 1] / .44, f = Math.sin(t * (2 + w * 5) - h * 4) * h;
      p.setXYZ(i, b[i * 3] * (1 + h * .3) + f * .015, b[i * 3 + 1] * (1 - w * .14 * h) - .02 * Math.sin(h * 3), -.125 * Math.min(1, h * 2.6) - h * h * w * .2 + f * (.01 + .03 * w) + Math.abs(b[i * 3]) * .1);
    }
    p.needsUpdate = true; this.tail.computeVertexNormals();
  }
}
const FWD = V(0, 0, 1), DOWN = V(0, -1, 0), ELBOW_L = V(-.35, 0, -1), ELBOW_R = V(.45, -.5, -.6), ELBOW_R2 = V(.35, 0, -1), REACH = V(-.1, .27, .42), tmpHip = V(), tmpV = V();

/* The lady of the house: drifts in at the far end of the room and dissolves if you get close. */
export class Ghost {
  constructor(scene) {
    const g = this.group = new THREE.Group(); scene.add(g);
    this.u = { t: { value: 0 }, a: { value: 0 } }; this.random = true; // random: does she turn up uninvited?
    const mat = (color, solid = .1) => new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, side: THREE.FrontSide,
      uniforms: { ...this.u, c: { value: new THREE.Color(color) }, solid: { value: solid } },
      vertexShader: `uniform float t;varying vec3 n,v,o;void main(){vec3 p=position;float k=smoothstep(1.1,0.,p.y);
        p.x+=sin(p.y*5.+t*1.3)*.07*k;p.z+=cos(p.y*4.+t)*.09*k;o=p;vec4 m=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform float t,a,solid;uniform vec3 c;varying vec3 n,v,o;
        float h(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
        void main(){float f=pow(1.-abs(dot(normalize(n),v)),1.6);float w=.5+.5*sin(o.x*22.+sin(o.y*3.+t)*2.);
        float al=(solid+f*.8+w*.08)*smoothstep(-.05,.75,o.y);float d=.5+.5*sin(o.y*9.+o.x*13.+t*.8);al*=smoothstep(d*.7,d*.7+.3,a);
        if(al<.01)discard;gl_FragColor=vec4(c*(.55+f*1.25),al*.82);}`,
    });
    const pale = mat('#9fe3da', .2), skin = mat('#c8f2ea', .62), dark = mat('#0b2226', .9), hair = mat('#4c8f8e', .4);
    const add = (geo, m, x = 0, y = 0, z = 0, ...r) => { const e = new THREE.Mesh(geo.translate(0, 0, 0), m); if (x || y || z || r.length) { geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r))); geo.translate(x, y, z); } g.add(e); return e; };
    const dress = lathe([[.5, 0], [.42, .22], [.3, .6], [.2, .92], [.125, 1.1], [.15, 1.28], [.165, 1.38], [.12, 1.47], [.05, 1.52], [.045, 1.6]], 64), p = dress.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 10) * .1 * smoothstep(1.1 - p.getY(i), 0, 1); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k * .85); }
    dress.computeVertexNormals(); add(dress, pale);
    add(new THREE.SphereGeometry(1, 32, 24).scale(.108, .15, .115), skin, 0, 1.71, .015);
    for (const s of [-1, 1]) {
      add(new THREE.SphereGeometry(1, 16, 12).scale(.027, .034, .014), dark, s * .042, 1.725, .114);
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * .15, 1.4, 0), V(s * .22, 1.2, .04), V(s * .13, 1.07, .17), V(s * .02, 1.1, .2)]), 20, .036, 8), pale);
      add(new THREE.SphereGeometry(1, 14, 10).scale(.03, .045, .03), skin, s * .02, 1.1, .21);
    }
    add(new THREE.SphereGeometry(1, 14, 10).scale(.016, .024, .01), dark, 0, 1.635, .115);
    const hg = new THREE.SphereGeometry(1, 48, 30, Math.PI / 2 + .75, Math.PI * 2 - 1.5), q = hg.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), k = 1 + Math.sin(a * 14) * .05; q.setXYZ(i, x * .14 * k * (y < 0 ? 1 - y * .25 : 1), y > 0 ? y * .19 : y * .62, z * .145 * k); }
    hg.computeVertexNormals(); add(hg, hair, 0, 1.72, -.02);
    this.light = new THREE.PointLight('#7ff0de', 0, 5, 1.5); this.light.position.set(0, 1.4, .8); g.add(this.light);
    this.a = 0; this.next = 12; this.life = 0; this.base = 0; g.visible = false;
  }
  // Appear at one spot, whatever else she was doing
  summon(x, y, z) { this.group.position.set(x, y, z); this.base = y; this.life = 7; this.dir = .5; this.a = 0; }
  dismiss() { this.life = 0; this.a = 0; this.base = 0; this.next = 14; }
  update(t, dt, hero, camX) {
    const g = this.group;
    if (this.life <= 0) {
      if (this.random) this.next -= dt;
      if (this.next < 0) { this.life = 13; this.base = 0; const s = hero.x > camX ? -1 : 1; g.position.set(camX + s * 4.3, .12, -.9); this.dir = -s; }
    } else {
      this.life -= dt; g.position.x += this.dir * dt * .16;
      if (Math.abs(hero.x - g.position.x) < 2.6) this.life = Math.min(this.life, 1.2);
      if (this.life <= 0) this.next = 14 + Math.random() * 10;
    }
    this.a = damp(this.a, this.life > 1.3 ? 1 : 0, this.life > 1.3 ? .9 : 2.2, dt);
    g.visible = this.a > .01; g.position.y = this.base + .14 + Math.sin(t * 1.1) * .05;
    g.rotation.y = Math.atan2(hero.x - g.position.x, hero.z - g.position.z + 2);
    this.u.t.value = t; this.u.a.value = this.a; this.light.intensity = this.a * 3;
    return this.a;
  }
}

/* The master of the house. Tall, black, and patient: he stands where he is put until someone comes near. */
export class Master {
  constructor(scene) {
    const g = this.group = new THREE.Group(); scene.add(g); g.visible = false;
    this.u = { t: { value: 0 }, a: { value: 0 } };
    const mat = (color, edge, light = .16) => new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, uniforms: { ...this.u, c: { value: new THREE.Color(color) }, e: { value: new THREE.Color(edge) }, l: { value: light } },
      vertexShader: `uniform float t;varying vec3 n,v,o;void main(){vec3 p=position;float k=smoothstep(.9,0.,p.y);
        p.x+=sin(p.y*6.+t*.9+p.z*4.)*.06*k;p.z+=cos(p.y*5.+t*.7)*.06*k;o=p;vec4 m=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform float t,a,l;uniform vec3 c,e;varying vec3 n,v,o;
        void main(){float f=pow(clamp(1.-abs(dot(normalize(n),v)),0.,1.),2.2);float d=.5+.5*sin(o.y*7.+o.x*11.+t*.6);
        float al=smoothstep(d*.7,d*.7+.3,a)*smoothstep(-.02,.5,o.y);if(al<.01)discard;
        gl_FragColor=vec4(c*(l+.9*max(0.,normalize(n).y*.5+normalize(n).x*-.3+.35))+e*f*.5,al*.97);}`,
    });
    const coat = mat('#0c0e14', '#3a5a78'), skin = mat('#8d978f', '#7fb0c0', .3), dark = mat('#030405', '#101820'), white = mat('#5d6468', '#6f8c98'), grey = mat('#565a5c', '#8fa8b4');
    const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); geo.translate(x, y, z); const o = new THREE.Mesh(geo, m); g.add(o); return o; };
    const coatG = lathe([[.42, 0], [.36, .3], [.27, .8], [.19, 1.15], [.2, 1.4], [.27, 1.66], [.24, 1.76], [.1, 1.84], [.07, 1.92]], 56), p = coatG.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 9) * .09 * smoothstep(1.2 - p.getY(i), 0, 1); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k * .66); }
    coatG.computeVertexNormals(); add(coatG, coat);
    for (const s of [-1, 1]) { // long arms, folded on a cane
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * .24, 1.68, 0), V(s * .34, 1.36, .05), V(s * .2, 1.12, .24), V(s * .03, 1.06, .33)]), 20, .05, 8), coat);
      add(new THREE.SphereGeometry(1, 14, 10).scale(.045, .035, .05), skin, s * .03, 1.05, .34);
      add(new THREE.ConeGeometry(.09, .2, 4), coat, s * .1, 1.86, .05, .2, 0, s * -.5); // turned-up collar
      add(new THREE.SphereGeometry(1, 12, 10).scale(.055, .1, .05), grey, s * .118, 2.05, .02);
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 1.995, .15), V(s * .05, 1.985, .148), V(s * .1, 1.955, .12), V(s * .125, 1.985, .1)]), 12, .017, 6), grey);
      add(new THREE.SphereGeometry(1, 14, 10).scale(.034, .03, .02), dark, s * .048, 2.09, .112);
      add(new THREE.BoxGeometry(.075, .014, .03), grey, s * .052, 2.132, .125, 0, 0, s * .3);
    }
    add(new THREE.CylinderGeometry(.014, .01, 1.04, 8), dark, 0, .52, .36); add(new THREE.SphereGeometry(.036, 14, 10), white, 0, 1.06, .36);
    add(new THREE.SphereGeometry(1, 28, 20).scale(.112, .175, .125), skin, 0, 2.06, .01); add(new THREE.ConeGeometry(.026, .11, 8), skin, 0, 2.05, .15, -.35);
    add(new THREE.BoxGeometry(.1, .24, .02), white, 0, 1.68, .165, -.12);
    this.hat = [add(new THREE.CylinderGeometry(.13, .122, .3, 28), dark, 0, 2.33, -.01, -.05), add(new THREE.CylinderGeometry(.22, .22, .018, 32), dark, 0, 2.185, 0, -.05)];
    this.eyes = [-1, 1].map(s => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.softDot(), color: '#cfe8ff', blending: THREE.AdditiveBlending, depthWrite: false })); e.scale.setScalar(.075); e.position.set(s * .046, 2.09, .16); g.add(e); return e; });
    this.a = 0; this.want = 0; this.shy = 2.4; this.time = 0;
  }
  // shy: he is gone if you come this close. for: seconds he stays (0: until told otherwise)
  appear(x, z, { stay = 0, shy = 2.4, y = 0, at = 0, hat = true } = {}) { for (const h of this.hat) h.visible = hat; this.group.position.set(x, y, z); this.want = 1; this.time = stay; this.shy = shy; this.a = at; }
  dismiss(now = true) { this.want = 0; if (now) this.a = 0; }
  update(t, dt, hero) {
    const g = this.group; if (this.want && this.time > 0 && (this.time -= dt) <= 0) this.want = 0;
    if (this.want && this.shy && Math.hypot(hero.x - g.position.x, hero.z - g.position.z) < this.shy) this.want = 0;
    this.a = damp(this.a, this.want, this.want ? 1.6 : 4, dt); if (this.a < .01) this.a = 0; g.visible = this.a > 0;
    g.rotation.y = Math.atan2(hero.x - g.position.x, hero.z - g.position.z + 1.2);
    this.u.t.value = t; this.u.a.value = this.a; for (const e of this.eyes) e.material.opacity = this.a * (.65 + .2 * Math.sin(t * 2.3));
    return this.a;
  }
}
