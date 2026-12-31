// The hallway. We now look back at the wall we came through, so the drawing room door is in it, on the left.
import * as THREE from 'three';
import * as T from './textures.js';
import { V } from './build.js';
import { createStage, std, NOISE, additive, BACK, TOP } from './stage.js';

const HW = 9.5, DOOR = -7.4;
const X0 = 2.2, RUN = .38, RISE = .2, STEPS = 19, FRONT = -1.55; // the staircase climbs to the right

export function buildHall() {
  const { scene, k, M, time, hotspots, block, candle, shell, ground, wainscot, doorHole, doorway, frame, smallPicture, sconce, prop, shade, cobwebs, lamp, finish } = createStage(HW);
  const PAPER = '#5a5273', carpet = std('#64201f', { roughness: 1 }), coat = std('#27382f', { roughness: .95, side: THREE.DoubleSide }), stem = std('#3a3a26', { roughness: 1 });

  shell({ paper: T.wallpaper(HW * 2, TOP, true, PAPER), sidePaper: T.wallpaper(7, TOP, false, PAPER), holes: [[DOOR, doorHole()]], ceiling: [-12, 6] });
  const mt = T.marble(); mt.repeat.set(7, 3);
  ground(new THREE.MeshStandardMaterial({ map: mt, roughness: .4 }));
  wainscot([[-HW, DOOR - 1.05], [DOOR + 1.05, X0 + .3]]);

  /* ---------- Back to the drawing room ---------- */
  doorway(DOOR, { glow: T.glow('#e0924a', '#3d190b'), casts: false, open: 1 });
  hotspots.push({ id: 'back', name: 'Drawing room', at: [DOOR, 1.65, -3], size: [1.7, 3.3, .5], stand: [DOOR, -1.9], face: Math.PI, glow: [-8.7, -6.1, 0, 4, -6, -3.02] });

  /* ---------- The front door, in the left-hand wall ---------- */
  k.at(-HW, 0, -1.55, Math.PI / 2, () => {
    k.box(M.stone, 2.1, 3.5, .16, 0, 0, .02, .03); k.box(M.dark, 1.7, 3.2, .12, 0, 0, .08, .03);
    for (const s of [-1, 1]) { k.box(M.oak, .72, 2.9, .06, s * .39, .1, .15, .02); for (const y of [.3, 1.7]) k.box(M.dark, .5, 1.1, .05, s * .39, y, .18, .03); }
    for (const y of [.75, 2.35]) k.box(M.iron, 1.5, .09, .03, 0, y, .21, .01); k.ball(M.brass, .05, .12, 1.45, .24);
  });
  hotspots.push({ id: 'outside', name: 'Front door', at: [-9.2, 1.7, -1.55], size: [.6, 3.4, 1.8], stand: [-8.5, -1.3], face: -Math.PI / 2, glow: [-9.6, -9.1, .02, 3.5, -2.7, -.4] });

  /* ---------- Coat stand ---------- */
  k.at(-5.35, 0, -2.3, 0, () => {
    k.lathe(M.dark, [[.05, 0], [.035, .2], [.05, .5], [.028, .7], [.028, 1.7], [.045, 1.8], [.02, 1.95], [.05, 2.05], [0, 2.12]], 0, .08, 0, 12);
    for (let i = 0; i < 4; i++) {
      const c = Math.cos(i * 1.57 + .6), s = Math.sin(i * 1.57 + .6);
      k.tube(M.dark, [[0, .3, 0], [c * .16, .22, s * .16], [c * .3, .03, s * .3]], .024); k.tube(M.dark, [[0, 1.8, 0], [c * .13, 1.76, s * .13], [c * .23, 1.92, s * .23]], .017);
    }
  });
  const worn = prop(-5.35, 0, -2.3, 0, 0, p$ => {
    // An old coat, hanging as if there were still shoulders in it
    const g = new THREE.CylinderGeometry(1, 1, 1, 64, 24, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)), v = .5 - p.getY(i), sh = THREE.MathUtils.smoothstep(v, 0, .13);
      const w = .05 + sh * .19 - THREE.MathUtils.smoothstep(v, .15, .45) * .05 + v * .07, f = 1 + Math.sin(a * 9 + v * 2) * .09 * v;
      p.setXYZ(i, Math.cos(a) * w * f, 1.78 - v * 1.32 - Math.abs(Math.cos(a)) * sh * .07, Math.sin(a) * w * .62 * f + .02);
    }
    g.computeVertexNormals(); p$.add(coat, g);
    for (const s of [-1, 1]) p$.lathe(coat, [[.05, 0], [.062, .3], [.075, .62], [.03, .68]], s * .25, .98, .03, 14, 0, 0, s * .1);
    for (const y of [.95, 1.12, 1.29]) p$.ball(M.brass, .015, .03, y, .17);
    p$.lathe(M.near, [[.2, 0], [.21, .012], [.12, .02], [.125, .2], [.115, .23], [0, .235]], .01, 2.14, 0, 24, .08, 0, -.1);
  });
  block(-5.7, -5, -2.7, -1.95);
  hotspots.push({ id: 'coat', name: 'Coat stand', at: [-5.35, 1.2, -2.3], size: [.75, 2.4, .6], stand: [-4.8, -1.3], face: -2.6, glow: [-5.75, -4.95, .03, 2.6, -2.75, -1.85] });

  /* ---------- The lady of the house ---------- */
  k.at(-3.75, 3.05, BACK + .03, 0, () => frame(new THREE.MeshStandardMaterial({ map: T.picture('lady'), roughness: .5, color: '#ffffff' }), 1.14, 1.52), .03, -.015);
  hotspots.push({ id: 'lady', name: 'A portrait', at: [-3.75, 3.05, -2.9], size: [1.4, 1.8, .2], stand: [-3.6, -1.5], face: Math.PI, glow: [-4.62, -2.92, 2.05, 4.3, -2.985, -2.7] });

  /* ---------- Console table, mirror and roses ---------- */
  k.at(-1.55, 0, BACK + .36, 0, () => {
    k.box(M.dark, 1.5, .06, .48, 0, .84, 0, .02); k.box(M.oak, 1.36, .13, .4, 0, .71, 0, .02);
    k.ball(M.brass, .022, 0, .775, .21);
    for (const s of [-1, 1]) for (const z of [-.15, .15]) k.lathe(M.dark, [[.03, 0], [.045, .04], [.022, .12], [.03, .4], [.052, .62], [.045, .74]], s * .62, 0, z, 12);
    candle(-.55, .91, .02, .24, .03); candle(.56, .91, .04, .15, .03);
    k.lathe(M.china, [[.055, 0], [.1, .05], [.115, .14], [.06, .25], [.045, .31], [.065, .35]], .12, .9, .03, 20);
    for (const [x, h, z, b] of [[-.02, .3, .06, -.17], [.12, .4, .02, .02], [.24, .28, .08, .2], [.17, .22, .13, .1]]) {
      k.tube(stem, [[.12, 1.2, .03], [.12 + (x - .12) * .6, 1.24 + h * .7, z], [x + b * .5, 1.2 + h, z + .02], [x + b, 1.12 + h, z + .05]], .007, 14);
      k.ball(M.bone, .042, x + b, 1.09 + h, z + .05, 0, 0, 0, 1, 1.15, 1); k.ball(M.bone, .03, x + b + .022, 1.075 + h, z + .075); k.ball(M.bone, .028, x + b - .024, 1.08 + h, z + .07);
    }
    for (const [x, z] of [[-.12, .12], [-.2, .02], [.33, .15], [.02, .17]]) k.ball(M.bone, .022, x, .905, z, 0, x * 9, 0, 1.3, .25, .8);
  });
  k.at(-1.55, 2.28, BACK + .04, 0, () => {
    k.add(new THREE.MeshStandardMaterial({ map: T.mirror(), roughness: .2, emissive: '#ffffff', emissiveMap: T.mirror(), emissiveIntensity: .4 }), new THREE.CircleGeometry(.5, 48), 0, 0, .03, 0, 0, 0, 1, 1.42, 1);
    k.add(M.gold, new THREE.TorusGeometry(.54, .05, 10, 56), 0, 0, .04, 0, 0, 0, 1, 1.38, 1); k.add(M.gold, new THREE.TorusGeometry(.61, .02, 8, 56), 0, 0, .03, 0, 0, 0, 1, 1.34, 1);
    for (const s of [-1, 1]) k.tube(M.gold, [[0, .84, .05], [s * .12, .96, .06], [s * .24, .86, .06], [s * .2, .76, .06]], .028);
    k.ball(M.gold, .075, 0, .87, .07, 0, 0, 0, 1, 1.4, .6);
  }, .05);
  block(-2.35, -.75, -3, -2.3);
  hotspots.push({ id: 'mirror', name: 'Mirror', at: [-1.55, 2.4, -2.9], size: [1.2, 1.5, .2], stand: [-1.75, -1.6], face: Math.PI, glow: [-2.25, -.85, 1.4, 3.4, -2.985, -2.75] });
  hotspots.push({ id: 'roses', name: 'Dead roses', small: true, at: [-1.4, 1.3, -2.55], size: [.6, .75, .35], stand: [-1.2, -1.6], face: Math.PI, glow: [-1.8, -1.05, .93, 1.8, -2.9, -2.3] });

  /* ---------- A bust that has lost its head ---------- */
  k.at(.5, 0, -2.4, 0, () => {
    k.box(M.stone, .56, .12, .56, 0, 0, 0, .02); k.box(M.stone, .42, .85, .42, 0, .12, 0, .015); k.box(M.dark, .28, .2, .02, 0, .5, .21, .005); k.box(M.stone, .54, .09, .54, 0, .97, 0, .025);
    k.lathe(M.stone, [[.12, 0], [.13, .03], [.07, .07], [.08, .1]], 0, 1.06, 0, 20);
    k.lathe(M.stone, [[.07, 0], [.17, .07], [.25, .2], [.26, .28], [.15, .37], [.075, .41], [.066, .47], [.03, .48], [0, .475]], 0, 1.13, 0, 28, 0, 0, 0, 1, 1, .66);
    k.tube(M.stone, [[-.17, 1.5, .06], [-.08, 1.4, .16], [0, 1.34, .175], [.1, 1.4, .16], [.17, 1.5, .06]], .026);
  });
  block(.18, .82, -2.75, -2.05);
  hotspots.push({ id: 'bust', name: 'Headless bust', at: [.5, 1, -2.4], size: [.65, 2, .55], stand: [.2, -1.45], face: 2.9, glow: [.15, .85, .03, 1.95, -2.75, -2.02] });
  const head = prop(.5, 1.585, -2.4, 0, .15, p => {
    p.ball(M.bone, .1, 0, .12, 0, 0, 0, 0, .9, .95, 1.1); p.box(M.bone, .1, .08, .1, 0, 0, .05, .03);
    for (const s of [-1, 1]) p.ball(M.near, .028, s * .038, .115, .087); p.ball(M.near, .012, 0, .075, .1);
  });
  head.visible = false;

  /* ---------- Staircase ---------- */
  const topAt = x => Math.max(0, Math.floor((x - X0) / RUN) + 1) * RISE, end = X0 + STEPS * RUN;
  {
    const side = new THREE.Shape(); side.moveTo(X0, 0); // the stepped face below the banister
    for (let i = 0; i < STEPS; i++) { side.lineTo(X0 + i * RUN, (i + 1) * RISE); side.lineTo(X0 + (i + 1) * RUN, (i + 1) * RISE); }
    side.lineTo(end, 0); side.closePath();
    k.add(M.oak, new THREE.ExtrudeGeometry(side, { depth: .08, bevelEnabled: false }), 0, 0, FRONT - .08);
    for (let i = 0; i < STEPS; i++) {
      const x = X0 + (i + .5) * RUN, y = (i + 1) * RISE;
      k.box(M.dark, RUN + .05, .045, 1.5, x - .02, y - .04, FRONT - .7, .014); k.box(M.oak, .03, RISE, 1.4, x - RUN / 2, y - RISE, FRONT - .7, .004);
      k.box(carpet, RUN + .03, .02, .8, x - .03, y, FRONT - .75, .008); k.box(carpet, .02, RISE, .8, x - RUN / 2 - .025, y - RISE + .01, FRONT - .75, .006);
      k.cyl(M.brass, .009, .009, .86, x - RUN / 2 - .02, y - RISE + .025, FRONT - .75, Math.PI / 2, 0, 0);
      for (const dx of [-.1, .09]) k.lathe(M.dark, [[.022, 0], [.022, .08], [.012, .13], [.03, .28], [.014, .5], [.02, .7], [.02, .86 + (dx + .1) * RISE / RUN]], x + dx, y, FRONT - .06, 8);
      k.tube(M.dark, [[x - .17, y - .03, FRONT + .005], [x - .05, y - .1, FRONT + .01], [x + .09, y - .07, FRONT + .01]], .012, 8); // scrollwork
    }
    k.tube(M.oak, [[X0 - .12, 1.12, FRONT - .06], [X0 + .1, 1.13, FRONT - .06], [X0 + 1, 1.13 + .92 * RISE / RUN, FRONT - .06], [end, 1.13 + (end - X0 - .08) * RISE / RUN, FRONT - .06]], .045, 60);
    k.at(X0 - .16, 0, FRONT - .04, 0, () => {
      k.box(M.dark, .3, .16, .3, 0, 0, 0, .02); k.box(M.oak, .22, 1.06, .22, 0, .16, 0, .02); k.box(M.dark, .3, .08, .3, 0, 1.22, 0, .02);
      k.lathe(M.brass, [[.1, 0], [.05, .03], [.03, .12], [.045, .2], [.09, .24], [.1, .28]], 0, 1.3, 0, 18); candle(0, 1.55, 0, .2, .036);
    });
    // Panels beneath, and a cupboard where the stairs are high enough
    for (let x = X0 + 1.5; x < end - .4; x += .92) {
      if (Math.abs(x - 6.45) < .6) continue;
      const h = topAt(x - .4) - .42; if (h > .15) { k.box(M.dark, .74, h, .05, x, .22, FRONT + .01, .022); k.box(M.oak, .6, Math.max(.08, h - .14), .05, x, .29, FRONT + .03, .022); }
    }
    k.box(M.dark, end - X0, .16, .06, (X0 + end) / 2, 0, FRONT + .02, .012);
    k.at(6.45, 0, FRONT, 0, () => {
      k.box(M.dark, .96, 1.72, .07, 0, 0, .01, .02); k.box(M.near, .8, 1.6, .03, 0, .03, .04, .004); k.box(M.oak, .77, 1.57, .05, 0, .045, .05, .012);
      for (const y of [.18, .92]) { k.box(M.dark, .56, .52, .03, 0, y, .075, .014); k.box(M.oak, .44, .4, .03, 0, y + .06, .09, .014); }
      k.ball(M.brass, .03, .3, .84, .11); for (const y of [.3, 1.3]) k.box(M.iron, .05, .12, .03, -.37, y, .08, .006);
    });
  }
  block(X0 - .35, HW + 1, -3, FRONT + .08);
  hotspots.push({ id: 'stairs', name: 'Staircase', at: [5.1, 2.1, -2.2], size: [5.2, 2.7, 1.2], stand: [1.45, -1.15], face: 1.9, glow: [1.8, 9.35, .03, 5.08, -2.78, -1.25] });
  hotspots.push({ id: 'cupboard', name: 'Cupboard under the stairs', small: true, at: [6.45, .85, -1.45], size: [.96, 1.7, .2], stand: [6.3, -.75], face: Math.PI, glow: [5.96, 6.94, .03, 1.74, -1.545, -1.3] });

  sconce(-2.65); sconce(.5, 2.75);
  smallPicture(3.3, 3.05, 0, .04); smallPicture(5, 3.95, 1, -.08); smallPicture(-5.35, 3.55, 1, .05);

  /* ---------- Foreground silhouettes ---------- */
  k.at(6.9, 0, 5.2, .25, () => { // a candelabrum nobody has lit
    k.lathe(M.fore, [[.26, 0], [.2, .05], [.05, .1], [.035, .5], [.06, .6], [.03, .7], [.03, 1.35], [.06, 1.42], [.025, 1.5], [.025, 1.75]], 0, 0, 0, 16); k.cyl(M.fore, .03, .034, .26, 0, 1.88, 0);
    for (const q of [-1, 1]) for (const r of [.24, .44]) { k.tube(M.fore, [[0, 1.4, 0], [q * r * .6, 1.28, 0], [q * r, 1.42, 0], [q * r, 1.6 - r * .2, 0]], .017); k.cyl(M.fore, .05, .02, .03, q * r, 1.61 - r * .2, 0); k.cyl(M.fore, .026, .03, .2, q * r, 1.72 - r * .2, 0); }
  });
  k.at(-7.1, 0, 5.2, 0, () => { k.lathe(M.fore, [[.42, 0], [.42, .3], [.3, .4], [.26, .6], [.25, 3], [.24, 5.5]], 0, 0, 0, 24); });

  k.flush(scene);

  /* ---------- Carpet, contact shadows, cobwebs ---------- */
  const rg = new THREE.PlaneGeometry(14.6, 1.7, 160, 6), rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i); rp.setZ(i, .012 + .02 * Math.exp(-(((x - 3.2 + rp.getY(i) * .4) / .07) ** 2)) + .015 * Math.exp(-(((x - 3.5 + rp.getY(i) * .3) / .06) ** 2))); }
  rg.computeVertexNormals();
  const run = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: T.runner(), roughness: 1 }));
  run.rotation.x = -Math.PI / 2; run.position.set(.6, .006, .55); run.receiveShadow = true; scene.add(run);
  shade(0, -3, 24, 1.4, .85); shade(-5.35, -2.3, 1.3, 1.1); shade(-1.55, -2.6, 2.3, 1.2); shade(.5, -2.35, 1.2, 1.1); shade(5.9, FRONT, 9, .9, .8); shade(-HW, .6, 1.4, 9); shade(HW, .6, 1.4, 9);
  cobwebs([[-9.45, 5.25, -2.6, 1.9, 1, .5], [2.1, 1.3, -1.65, .55, 1, 0], [.05, 2.1, -2.4, .5, 1, .3]]);

  /* ---------- Lights ---------- */
  scene.add(new THREE.HemisphereLight('#7084a8', '#33231f', .8));
  // Moonlight falling down the stairwell, throwing the banisters across the floor
  const sky = new THREE.SpotLight('#a4c4ff', 420, 26, .34, .5, 1.6);
  sky.position.set(9.3, 11, -2.7); sky.target.position.set(4.1, 0, .1); sky.castShadow = true; sky.shadow.mapSize.set(2048, 2048);
  Object.assign(sky.shadow, { bias: -.0008, normalBias: .02, radius: 1.5 }); sky.shadow.camera.near = 4; scene.add(sky, sky.target);
  // Firelight from the drawing room
  const spill = new THREE.SpotLight('#ff9440', 48, 12, .5, .7, 1.5);
  spill.position.set(DOOR - .5, 3, -6.3); spill.target.position.set(DOOR + .7, 0, -.4); spill.castShadow = true; spill.shadow.mapSize.set(1024, 1024);
  Object.assign(spill.shadow, { bias: -.001, normalBias: .03, radius: 3 }); scene.add(spill, spill.target);
  lamp(DOOR, 1.7, -3.7, 7, 6, '#ff8a3c').userData.fire = true;
  lamp(-2.7, 2.75, -2.3, 7, 6); lamp(.5, 2.8, -2.3, 5, 5); lamp(-1.55, 1.4, -2, 3.5, 4); lamp(X0 - .16, 1.95, -1.3, 5, 5.5); lamp(-4.6, 3.6, -.4, 6, 6, '#8d9fd0'); lamp(7, 2.4, .6, 5, 6, '#8fa8e0');

  // The shaft itself: slices across the beam, soft at the edges
  const from = sky.position, dir = sky.target.position.clone().sub(from), N = 30, bp = [], bq = [], bd = [];
  for (let i = 0; i < N; i++) {
    const d = .4 + (i + .5) / N * .6, c = from.clone().addScaledVector(dir, d), r = d * 3.4;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { bp.push(c.x + x * r, c.y + y * r, c.z); bq.push(x, y); bd.push(d); }
  }
  const beam = new THREE.BufferGeometry();
  beam.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); beam.setAttribute('w', new THREE.Float32BufferAttribute(bq, 2)); beam.setAttribute('d', new THREE.Float32BufferAttribute(bd, 1));
  scene.add(new THREE.Mesh(beam, new THREE.ShaderMaterial({
    ...additive, uniforms: { t: time },
    vertexShader: 'attribute vec2 w;attribute float d;varying vec2 q;varying float k;varying vec3 p;void main(){q=w;k=d;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;varying float k;varying vec3 p;uniform float t;${NOISE}
      void main(){float r=length(q*vec2(1.25,1.));float m=smoothstep(1.,.25,r)*smoothstep(0.,.4,p.y)*(1.15-k)*step(5.9,p.x+max(0.,5.9-p.y)*2.);
      m*=.45+.9*fbm(p.xy*1.1+vec2(t*.05,p.z*.6-t*.04));gl_FragColor=vec4(vec3(.3,.48,.85)*.045*m,1.);}`,
  })));

  return finish({
    bounds: { x0: -8.9, x1: 8.9, z0: -2.45, z1: 2.9 }, exits: {
      back: { x: DOOR, to: 'drawing', arrive: 'door' }, outside: { side: -1, z: -1.3, to: 'front', arrive: 'frontDoor' },
      stairs: { x: 1.5, to: 'landing', arrive: 'downstairs', dark: .3, path: [[2.7, -1.9]], from: [2.3, -1.6], into: [1.3, -.7] },
      cupboard: { x: 6.45, to: 'cellar', arrive: 'upstairs', dark: .3, path: [[6.45, -1.5]], from: [6.45, -1.5], into: [6.45, -.5] },
    },
    mood: { haunted: true },
    floor: 'marble', carpets: [[-6.7, 7.9, -.3, 1.4]],
    sounds: [{ name: 'wind', x: 7, reach: 9, volume: 1.3 }, { name: 'fire', x: DOOR, reach: 1.6, volume: .45 }], foreground: M.fore.userData.mesh,
    lit: `vec3 e=vec3(${from.toArray().map(v => v.toFixed(3))}),f=vec3(${dir.toArray().map(v => v.toFixed(3))});float s=dot(q-e,f)/dot(f,f);float lit=smoothstep(3.*s,1.2*s,length(q-e-f*s));`,
    crown(on) { head.visible = on; },
    restore({ crowned, risen }) { head.visible = crowned; worn.visible = !risen; },
  });
}
