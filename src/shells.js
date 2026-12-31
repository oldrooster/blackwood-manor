// Two more kinds of place to build in, beside the papered rooms of stage.js: bare masonry, and the open air.
import * as THREE from 'three';
import * as T from './textures.js';
import { createStage, archPath, std, BACK, TOP } from './stage.js';

const { rnd } = T;
export const nightHole = (w = .95, y0 = 1.2, spring = 3.3, apex = 4.75) => archPath(THREE.Path, w, y0, spring, apex);

// Stone or brick walls, a flagged floor and heavy ribs. For cellars, crypts and towers
export function createVault(HW, { tint = '#6d6a6c', brick = false, holes = [], ribs = [], scale = .32 } = {}) {
  const S = createStage(HW), { scene, k } = S, map = brick ? T.brick() : T.stone(); map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const wallM = std(tint, { map, bumpMap: map, bumpScale: 3, roughness: .95, grain: scale }), rib = std(tint, { map: T.stone(), roughness: .95, grain: .5 });
  const shape = new THREE.Shape([[-17, -.2], [17, -.2], [17, 11], [-17, 11]].map(p => new THREE.Vector2(...p)));
  for (const [x, path] of holes) shape.holes.push(new THREE.Path(path.getPoints(10).map(p => p.add(new THREE.Vector2(x, 0)))));
  k.add(wallM, new THREE.ExtrudeGeometry(shape, { depth: .5, bevelEnabled: false }), 0, 0, BACK - .5);
  for (const s of [-1, 1]) k.box(wallM, .4, TOP + 1, 9, s * (HW + .2), 0, 1, .02);
  k.box(wallM, 34, .3, 10, 0, TOP + .4, 1.2);
  for (const [i, x] of ribs.entries()) { // where the pillars stand. Arches spring between them
    k.box(rib, .5, 2.7, .42, x, 0, BACK + .2, .04); k.box(rib, .62, .18, .54, x, 2.7, BACK + .24, .04);
    for (const next of [ribs[i - 1], ribs[i + 1]]) if (next !== undefined) { const d = (next - x) / 2; k.tube(rib, [[x, 2.8, BACK + .22], [x + d * .22, 4, BACK + .22], [x + d, 5.3, BACK + .22]], .17, 14); }
  }
  const f = T.stone(); f.repeat.set(9, 4); f.wrapS = f.wrapT = THREE.RepeatWrapping; S.ground(new THREE.MeshStandardMaterial({ map: f, bumpMap: f, bumpScale: 3, color: '#8d8788', roughness: .8 }));
  // Flagstones: a few dark joints
  for (let z = -2.4; z < 5; z += 1.15) k.box(S.M.near, 26, .006, .025, 0, 0, z, .002);
  for (let z = -2.4, r = 0; z < 5; z += 1.15, r++) for (let x = -HW + (r % 2) * .7; x < HW; x += 1.4) k.box(S.M.near, .025, .006, 1.13, x + rnd(-.1, .1), 0, z + .57, .002);
  scene.fog = new THREE.FogExp2('#04060a', .03);
  return { ...S, wallM, rib };
}

// Snow, sky and bare trees. dawn: the other sky
export function createGrounds(HW, { dawn = false, moonAt = [-6, 11.5], wood = true, from = dawn ? [6, 10, -13] : [-6.5, 10, -5] } = {}) {
  const S = createStage(HW), { scene, k, M } = S, night = !dawn;
  scene.background = new THREE.Color(dawn ? '#e8a880' : '#0d1a30'); scene.fog = new THREE.FogExp2(dawn ? '#d9a48c' : '#1b2f4b', dawn ? .012 : .026);
  const flat = (map, w, h, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, fog: false, transparent: true, depthWrite: false, ...o })); m.position.set(x, y, z); m.renderOrder = -10 + z * .01; scene.add(m); return m; };
  flat(T.sky(dawn), 96, 44, 0, 12, -44, { transparent: false });
  if (night) flat(T.moon(), 11, 11, ...moonAt, -42, { blending: THREE.AdditiveBlending });
  if (wood) {
    const near = T.trees(6, dawn ? '#4b3745' : '#070d18'), far = T.trees(10, dawn ? '#8d6a72' : '#12203a');
    for (const s of [-1, 0, 1]) flat(far, 24, 10, s * 23, 4, -24, { color: '#ffffff' });
    for (const s of [-1, 1]) flat(near, 15, 8.6, s * 9.5, 3.7, -11);
  }
  const st = T.snow(); st.repeat.set(12, 7);
  const g = new THREE.PlaneGeometry(56, 34, 140, 84).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 9, away = THREE.MathUtils.smoothstep(-z, 3.2, 8); p.setY(i, (Math.sin(x * .7 + z * .4) + Math.sin(x * 1.9 - z)) * (.012 + away * .22) + away * .25); }
  g.computeVertexNormals();
  const snowM = new THREE.MeshStandardMaterial({ map: st, bumpMap: st, bumpScale: 2, roughness: .95, color: dawn ? '#ffe3d2' : '#9fb0cc' }), land = new THREE.Mesh(g, snowM); land.position.z = -9; land.receiveShadow = true; scene.add(land);
  scene.add(new THREE.HemisphereLight(dawn ? '#ffd9c0' : '#6b8ac0', dawn ? '#8a7280' : '#26303f', dawn ? 1.7 : 1.15));
  const sun = new THREE.DirectionalLight(dawn ? '#ffc890' : '#a9c8ff', dawn ? 3.6 : 2.6); sun.position.set(...from); sun.target.position.set(0, 0, .5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 8, bottom: -7, near: 1, far: 32 }); Object.assign(sun.shadow, { bias: -.0008, normalBias: .04, radius: 2 }); scene.add(sun, sun.target);
  const face = new THREE.DirectionalLight(dawn ? '#ffb890' : '#8fabdc', 1.15); face.position.set(4, 5, 10); scene.add(face); // so that fronts can be read
  const capM = std(dawn ? '#ffe3d2' : '#a9b8d0', { map: st, roughness: .95, grain: .3 });
  const drift = (x, z, w, d, h = .12, y = 0) => k.ball(capM, 1, x, y, z, 0, 0, 0, w / 2, h, d / 2); // a soft heap of snow
  // Something to aim for at the edge of a scene: a post with a pointing board
  const post = (x, z, side) => {
    k.at(x, 0, z, 0, () => {
      k.box(M.dark, .13, 2.1, .13, 0, 0, 0, .03, 0, 0, side * .04); k.box(M.oak, .95, .26, .05, side * .28, 1.55, .08, .02, 0, 0, side * -.07); k.add(M.oak, new THREE.CylinderGeometry(.13, .13, .05, 3), side * .8, 1.66, .08, Math.PI / 2, side * -Math.PI / 2, 0);
      drift(0, 0, .8, .5, .16); drift(0, 0, .2, .2, .07, 2.1); drift(side * .25, .08, .8, .12, .05, 1.81);
    });
    S.block(x - .15, x + .15, z - .15, z + .15);
  };
  // One dead tree, close enough to cast a shadow
  const tree = (x, z, h, turn = 0, mat = M.dark) => k.at(x, 0, z, turn, () => {
    const limb = (a, b, r, n) => { k.tube(mat, [a, [(a[0] + b[0]) / 2 + rnd(-.1, .1), (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + rnd(-.1, .1)], b], r, 6); k.ball(mat, r, ...b); if (n) for (const s of [-1, 1]) limb(b, [b[0] + s * rnd(.25, .5) * n * h / 6, b[1] + rnd(.3, .55) * n * h / 6, b[2] + rnd(-.3, .3)], r * .7, n - 1); };
    limb([0, -.1, 0], [rnd(-.2, .2), h * .42, 0], h * .024, 4); drift(0, 0, 1.3, .9, .16);
  });
  const prints = pts => { const g = new THREE.CircleGeometry(.075, 12).scale(1, 1.75, 1).rotateX(-Math.PI / 2), m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#1d2b46', transparent: true, opacity: .6, depthWrite: false }), pts.length), o = new THREE.Object3D(); pts.forEach(([x, z, a], i) => { o.position.set(x, .035, z); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; scene.add(m); };
  return { ...S, flat, drift, post, tree, prints, land, snowM, capM, sun };
}
