// The cellar and the crypt. Both are nearly black: her lantern does the work, and throws the shadows.
import * as THREE from 'three';
import * as T from './textures.js';
import { archPath, std, BACK } from './stage.js';
import { createVault } from './shells.js';

const { rnd } = T, BACKWARDS = Math.PI, DARK = { key: .22, lantern: 4.2, reach: 1.7, shadows: true, shine: .35 };
const eye = (scene, dot, x, y, z, s, c = '#e8f2c8') => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: c, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); e.scale.set(s, s * .8, 1); e.position.set(x, y, z); scene.add(e); return e; };
const skull = (k, M, x, y, z, ry = 0, s = 1, rz = 0) => k.at(x, y, z, ry, () => { k.ball(M.bone, .1, 0, .12, 0, 0, 0, 0, .9, .95, 1.1); k.box(M.bone, .1, .08, .1, 0, 0, .05, .03); for (const q of [-1, 1]) k.ball(M.near, .028, q * .038, .115, .087); k.ball(M.near, .012, 0, .075, .1); }, 0, rz, s);

export function buildCellar() {
  const HW = 8, UP = -6.4, WX = 2.9, S = createVault(HW, { tint: '#6b6260', brick: true, ribs: [-8, -5.35, -2.3, 1.2, 4.75, 8], holes: [[UP, archPath(THREE.Path, .78, 0, 2.43, 3.3)]] }), { scene, k, M, hotspots, block, prop, shade, lamp } = S;
  S.doorway(UP, { glow: T.glow('#d08a48', '#2a130a'), open: 1, casts: false }); hotspots.push({ id: 'upstairs', name: 'Steps up', at: [UP, 1.65, BACK], size: [1.7, 3.3, .5], stand: [UP, -1.9], face: BACKWARDS, glow: [UP - 1.3, UP + 1.3, 0, 4, -6, BACK - .02] });
  /* ---------- Wine ---------- */
  const glassM = std('#142019', { roughness: .2, metalness: .1 }); k.at(-3.9, 0, BACK + .5, 0, () => { for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { if (rnd() < .2) continue; const x = -.88 + c * .35, y = .28 + r * .4; k.cyl(glassM, .062, .062, .36, x, y, 0, Math.PI / 2); k.cyl(glassM, .062, .022, .1, x, y, .22, Math.PI / 2); k.cyl(glassM, .022, .022, .12, x, y, .32, Math.PI / 2); k.cyl(M.wax, .026, .026, .03, x, y, .385, Math.PI / 2); }
    for (let r = 0; r < 6; r++) k.box(M.dark, 2.3, .05, .5, 0, .14 + r * .4, 0, .01); for (let c = 0; c < 7; c++) k.box(M.dark, .05, 2.2, .5, -1.06 + c * .353, .08, 0, .01); }); block(-5.1, -2.7, -3, -2.2);
  hotspots.push({ id: 'wine', name: 'Wine rack', at: [-3.9, 1.2, BACK + .5], size: [2.4, 2.4, .6], stand: [-3.8, -1.3], face: BACKWARDS, glow: [-5.1, -2.7, .06, 2.35, -2.98, -2] });
  /* ---------- Counting ---------- */
  const tm = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.2), new THREE.MeshStandardMaterial({ map: T.tally(), transparent: true, roughness: 1, depthWrite: false })); tm.position.set(-.55, 1.75, BACK + .015); scene.add(tm);
  hotspots.push({ id: 'tally', name: 'Scratches on the wall', at: [-.55, 1.75, BACK], size: [2.8, 2.2, .2], stand: [-.5, -1.4], face: BACKWARDS, glow: [-2, .9, .65, 2.85, BACK - .01, BACK + .03] });
  k.at(.65, 0, -2.6, .2, () => { k.box(M.oak, .4, .05, .3, 0, .42, 0, .01); for (const x of [-.16, .16]) for (const z of [-.1, .1]) k.cyl(M.dark, .02, .025, .42, x, .21, z); k.cyl(M.wax, .03, .035, .06, .08, .5, 0); }); block(.4, .9, -3, -2.4);
  /* ---------- Well and winch ---------- */
  k.at(WX, 0, -1.55, 0, () => {
    for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { const a = i * .419 + r * .21; k.box(S.rib, .46, .2, .26, Math.sin(a) * 1.02, r * .205, Math.cos(a) * 1.02, .035, 0, a, 0); }
    k.add(M.near, new THREE.CylinderGeometry(.92, .92, .02, 30), 0, .6, 0); for (const s of [-1, 1]) { k.box(M.dark, .16, 2.3, .16, s * 1.16, 0, 0, .02); k.box(M.dark, .1, .7, .1, s * .92, 1.75, 0, .01, 0, 0, s * .75); } k.box(M.dark, 2.7, .18, .2, 0, 2.28, 0, .02);
    k.cyl(M.oak, .15, .15, 1.9, 0, 1.45, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 9; i++) k.add(M.iron, new THREE.TorusGeometry(.165, .02, 6, 20), -.36 + i * .09, 1.45, 0, 0, Math.PI / 2, 0); k.box(M.iron, .06, .34, .34, 1.3, 1.28, 0, .02); k.box(M.near, .02, .09, .09, 1.34, 1.405, 0, .004);
    for (let i = 0; i < 7; i++) k.add(M.iron, new THREE.TorusGeometry(.045, .013, 6, 12).scale(.75, 1.2, 1), .3, 1.28 - i * .1, .1, 0, i % 2 ? 1.57 : 0, 0);
  });
  block(WX - 1.35, WX + 1.55, -2.7, -.35); hotspots.push({ id: 'well', name: 'Well', at: [WX - .1, .6, -1.5], size: [2.3, 1.2, 1.6], stand: [WX - 1.8, -.6], face: 2.2, glow: [WX - 1.3, WX + 1.12, .02, .87, -2.8, -.3] });
  hotspots.push({ id: 'winch', name: 'Winch', small: true, at: [WX + .2, 1.5, -1.5], size: [2.6, .7, .7], stand: [WX + .9, -.05], face: BACKWARDS, glow: [WX - 1, WX + 1.6, 1.2, 1.75, -1.85, -1.25] });
  const crank = prop(WX + 1.34, 1.45, -1.55, 0, 0, p => { p.box(M.iron, .06, .75, .06, .04, -.05, 0, .01); p.cyl(M.iron, .026, .026, .3, .18, .66, 0, 0, 0, Math.PI / 2); });
  /* ---------- The corner ---------- */
  k.at(6.6, 0, -2.2, 0, () => { for (const [x, z, r] of [[-.5, 0, 1], [.35, -.2, 1.1], [0, .5, .85]]) { k.lathe(M.oak, [[.3 * r, 0], [.38 * r, .3 * r], [.4 * r, .5 * r], [.38 * r, .7 * r], [.3 * r, r]], x, 0, z, 18); for (const y of [.15, .8]) k.add(M.iron, new THREE.TorusGeometry(.355 * r, .02, 6, 26), x, y * r, z, Math.PI / 2); } k.box(M.near, 1, 1, .1, .2, 1.3, -.6); }); block(5.5, 7.6, -3, -1.2);
  hotspots.push({ id: 'eyes', name: 'Dark corner', at: [6.7, 1.6, -2.2], size: [1.9, 2.8, .8], stand: [4.9, -.1], face: 2.2, glow: [5.65, 7.7, .02, 1.2, -2.9, -1.2] });
  const dot = T.softDot(), eyes = []; for (let i = 0; i < 9; i++) { const x = rnd(5.8, 7.6), y = rnd(1.35, 2.9), s = rnd(.06, .12); eyes.push([eye(scene, dot, x, y, -2.65, s), eye(scene, dot, x + s * 1.5, y + rnd(-.01, .01), -2.65, s), rnd(9)]); }
  for (const [x, y] of [[-7.2, .4], [4.9, .3]]) eyes.push([eye(scene, dot, x, y, -2.5, .05, '#ff9a6a'), eye(scene, dot, x + .08, y, -2.5, .05, '#ff9a6a'), rnd(9)]);
  // What comes up with the chain, for as long as you can bear it
  const wet = std('#8fa3a6', { roughness: .32 }), hair = std('#0a0c0f', { roughness: .45, side: THREE.DoubleSide });
  const thing = prop(0, 0, 0, 0, 0, p => {
    const face = new THREE.SphereGeometry(1, 56, 44), f = face.attributes.position, dent = (x, y, cx, cy, r) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / r);
    for (let i = 0; i < f.count; i++) { let x = f.getX(i), y = f.getY(i), z = f.getZ(i), d = 0; if (z > 0) { for (const s of [-1, 1]) d += dent(x, y, s * .4, .16, .045) * .34 + dent(x, y, s * .58, -.3, .06) * .16 - dent(x, y, s * .5, -.02, .02) * .07; d -= dent(x * 2.2, y, 0, -.06, .05) * .14; d += dent(x * 1.35, y * .62, 0, -.36, .03) * .5; } f.setXYZ(i, x * (.2 - (y < 0 ? y * y * .045 : 0)), y * .29, (z - d) * .2); }
    face.computeVertexNormals(); p.add(wet, face); for (const s of [-1, 1]) { p.ball(M.near, .044, s * .078, .046, .122, 0, 0, 0, 1.1, 1, .5); p.ball(M.bone, .0065, s * .076, .044, .146); } p.ball(M.near, .06, 0, -.165, .085, 0, 0, 0, .75, 1.35, .5);
    p.lathe(wet, [[.075, -.2], [.065, -.42], [.3, -.6], [.34, -1.4]], 0, 0, -.08, 20);
    for (const s of [-1, 1]) { // hair, hanging either side like a curtain
      const g = new THREE.PlaneGeometry(1, 1, 44, 26), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) + .5, v = .5 - q.getY(i), a = s * (.42 + v * .22 - Math.max(0, .12 - v) * 3 + u * 2.6), r = .235 + Math.sin(u * 60 + v * 3) * .008 + v * .09, top = Math.sqrt(Math.min(1, v * 7 + .02)); q.setXYZ(i, Math.sin(a) * r * top, .33 - v * (1.05 + Math.sin(u * 23) * .1), Math.cos(a) * r * top); } g.computeVertexNormals(); p.add(hair, g);
      for (let i = 0; i < 4; i++) p.tube(hair, [[s * .02, .3, .05], [s * (.05 + i * .028), .17, .2], [s * (.06 + i * .035), -.1, .23], [s * (.05 + i * .045) + rnd(-.03, .03), -.5, .22]], .0045, 14);
      p.tube(wet, [[s * .34, -.7, 0], [s * .47, -.42, .2], [s * .4, -.24, .34]], .036, 12); for (let i = 0; i < 4; i++) p.tube(wet, [[s * (.36 + i * .026), -.26, .33], [s * (.36 + i * .042), -.12, .4], [s * (.345 + i * .044), -.03, .37]], .011, 8); for (let i = 0; i < 4; i++) p.ball(wet, .0112, s * (.345 + i * .044), -.03, .37); p.ball(wet, .0122, s * .28, -.11, .39); p.tube(wet, [[s * .37, -.25, .34], [s * .3, -.17, .4], [s * .28, -.11, .39]], .012, 6);
    }
  }); thing.visible = false; const chill = new THREE.PointLight('#9fe6dc', 0, 2.4, 1.6); scene.add(chill); let burst = 9;
  k.at(-6.9, 0, 5, 0, () => k.lathe(M.fore, [[.5, 0], [.62, .5], [.64, .8], [.5, 1.4]], 0, 0, 0, 22)); k.at(7, 0, 5.2, 0, () => k.lathe(M.fore, [[.5, 0], [.42, .3], [.4, 5.6]], 0, 0, 0, 18));
  k.flush(scene); shade(WX, -1.5, 3.6, 3); shade(0, BACK, 20, 1.4, .8); shade(6.6, -2, 3, 2.4, .9); S.cobwebs([[-7.95, 5.6, -2.6, 2.4, 1, .5], [7.95, 5.6, -2.6, 2.6, -1, -.5], [-2.7, 2.4, -2.5, .9, 1, .2], [1.75, 2.35, -1.6, .5, -1, 0]]);
  scene.add(new THREE.HemisphereLight('#41597c', '#1a1512', .42)); lamp(UP, 1.8, -3.5, 6, 5.5); const deep = lamp(WX, .7, -1.5, 1.6, 2.6, '#4fd0b8'); let quiet = false;
  return S.finish({
    bounds: { x0: -7.4, x1: 7.4, z0: -2.45, z1: 2.8 }, foreground: M.fore.userData.mesh, exits: { upstairs: { x: UP, to: 'hall', arrive: 'cupboard' } }, floor: 'dirt', music: 'dread', mood: DARK, sounds: [{ name: 'drip' }, { name: 'breath', x: 7, reach: 3, volume: .5, every: 7 }],
    show({ winched }) { crank.visible = winched; quiet = winched; deep.userData.i = winched ? .3 : 1.6; }, restore(s) { this.show(s); thing.visible = false; burst = 9; },
    lunge() { burst = 0; thing.visible = true; },
    update(t, dt, hero, haunt, camera) {
      if (quiet && burst > 9) crank.rotation.x = Math.sin(t * .7) * .25; else if (quiet) crank.rotation.x -= dt * 4;
      burst += dt; chill.intensity = 0;
      if (thing.visible) { // right up against the glass, for as long as you can bear it
        const u = Math.min(1, burst / .16), away = Math.max(0, burst - .95) * 4; thing.position.set(camera.position.x + Math.sin(t * 47) * .012, camera.position.y - .16 + Math.sin(t * 41) * .012 - away, 8.2 + u * 1.35); thing.rotation.z = Math.sin(t * 53) * .03 + .08;
        chill.position.set(thing.position.x + .25, thing.position.y - .45, thing.position.z + .75); chill.intensity = 1.5; if (away > 1.4) thing.visible = false;
      }
      for (const [a, b, p] of eyes) { const near = Math.abs(hero.x - a.position.x) < 2.6, open = Math.sin(t * .55 + p) > -.4 && Math.sin(t * 1.7 + p * 3) < .96; for (const e of [a, b]) e.material.opacity = THREE.MathUtils.damp(e.material.opacity, !near && open ? .75 : 0, 7, dt); }
    },
  });
}

export function buildCrypt() {
  const HW = 7, OUT = -5.3, S = createVault(HW, { tint: '#767c82', holes: [[OUT, archPath(THREE.Path, .78, 0, 2.43, 3.3)]], scale: .5, ribs: [-7, -4.15, -1.35, 2.25, 4.4, 7] }), { scene, k, M, hotspots, block, prop, shade, lamp, candle } = S;
  S.doorway(OUT, { glow: T.glow('#4a6a94', '#0b1524'), open: 1, casts: false }); hotspots.push({ id: 'cryptOut', name: 'Steps up', at: [OUT, 1.65, BACK], size: [1.7, 3.3, .5], stand: [OUT, -1.9], face: BACKWARDS, glow: [OUT - 1.3, OUT + 1.3, 0, 4, -6, BACK - .02] });
  /* ---------- Bones ---------- */
  k.at(-2.75, 0, BACK + .3, 0, () => { for (let r = 0; r < 4; r++) { k.box(S.rib, 2, .1, .55, 0, .35 + r * .66, 0, .02); for (let c = 0; c < 7; c++) if (rnd() < .86) skull(k, M, -.8 + c * .27, .45 + r * .66, rnd(-.03, .1), rnd(-.45, .45), rnd(.95, 1.15), rnd() < .15 ? 1.2 : 0); } for (const s of [-1, 1]) k.box(S.rib, .14, 2.6, .55, s * 1, 0, 0, .03); for (let i = 0; i < 9; i++) { const y = .06 + (i % 3) * .08; k.cyl(M.bone, .025, .025, 1.4, rnd(-.15, .15), y, rnd(-.1, .15), 0, rnd(-.1, .1), Math.PI / 2); } }); block(-3.85, -1.65, -3, -2.3);
  hotspots.push({ id: 'bones', name: 'Shelves of bones', at: [-2.75, 1.4, BACK + .3], size: [2.1, 2.7, .5], stand: [-2.7, -1.4], face: BACKWARDS, glow: [-3.85, -1.65, .03, 2.7, -2.98, -2.2] });
  /* ---------- His tomb ---------- */
  const X = .7, Z = -1.5, cloth = std('#454c5c', { roughness: 1 });
  k.at(X, 0, Z, 0, () => {
    k.box(M.stone, 2.9, .14, 1.3, 0, 0, 0, .03); k.box(S.rib, 2.6, .1, 1.05, 0, .14, 0, .02); for (const s of [-1, 1]) { k.box(S.rib, 2.6, .5, .1, 0, .24, s * .48, .02); k.box(S.rib, .1, .5, 1.05, s * 1.25, .24, 0, .02); for (let i = 0; i < 4; i++) k.box(M.stone, .5, .32, .04, -.95 + i * .63, .32, s * .535, .02); }
    k.box(M.near, 2.4, .24, .86, 0, .42, 0, .01); k.box(M.stone, 2.75, .16, .62, .25, .72, -.62, .04, .42, .06, 0); k.box(M.velvet, .42, .1, .6, -1, .66, 0, .05); // the lid, pushed back; the empty pillow
  });
  const lying = prop(X, .71, Z + .06, 0, 0, p => p.at(0, 0, 0, 0, () => { // a body with nothing above the collar
    p.ball(cloth, .3, -.45, .1, 0, 0, 0, 0, 1.15, .72, 1.05); p.ball(cloth, .26, .1, .07, 0, 0, 0, 0, 1.6, .6, .95); for (const s of [-1, 1]) { p.tube(cloth, [[.3, .1, s * .12], [.7, .1, s * .13], [1.1, .08, s * .13]], .085, 8); p.box(M.near, .1, .24, .1, 1.13, 0, s * .13, .03); p.tube(cloth, [[-.62, .16, s * .28], [-.32, .24, s * .36], [-.2, .34, s * .1]], .065, 10); for (let i = 0; i < 4; i++) p.tube(M.bone, [[-.2 + i * .035, .33, s * .11], [-.2 + i * .035, .39, s * .04], [-.2 + i * .035, .35, s * -.02]], .012, 5); }
    p.lathe(M.sheet, [[.1, 0], [.12, .06], [.1, .1]], -.74, .14, 0, 14, 0, 0, Math.PI / 2 - .2); p.ball(M.bone, .04, -.83, .15, 0); p.box(M.sheet, .2, .03, .16, -.6, .29, 0, .01);
  }));
  const minute = prop(X - .15, 1.12, Z + .08, 0, 0, p => { p.box(M.iron, 1.35, .05, .06, 0, 0, 0, .01); p.add(M.iron, new THREE.ConeGeometry(.1, .3, 4).scale(1, 1, .4), .8, .025, 0, 0, 0, -Math.PI / 2); p.ball(M.iron, .09, .5, .025, 0, 0, 0, 0, 1, .4, 1); p.add(M.iron, new THREE.TorusGeometry(.08, .025, 6, 18), -.75, .025, 0, Math.PI / 2); });
  block(X - 1.5, X + 1.5, Z - .95, Z + .7); hotspots.push({ id: 'tomb', name: 'Open tomb', at: [X, .6, Z], size: [2.9, 1.3, 1.3], stand: [X - 1.8, -.75], face: 2, glow: [X - 1.5, X + 1.7, .02, 1.6, Z - .98, Z + .7] });
  /* ---------- A place kept free ---------- */
  k.at(3.35, 0, BACK, 0, () => { const a = archPath(THREE.Shape, .72, 1, 1.9, 2.5); k.add(M.near, new THREE.ShapeGeometry(a), 0, 0, .02); k.tube(S.rib, archPath(THREE.Path, .76, .97, 1.9, 2.56).getPoints(8).slice(0, -1).map(p => [p.x, p.y, .05]), .08, 60, true); k.box(S.rib, 1.8, .14, .45, 0, .86, .15, .03); k.box(M.velvet, .5, .12, .3, -.3, 1, .15, .06); k.box(M.brass, .6, .16, .03, 0, .66, .05, .01); k.box(M.stone, .5, .7, .3, 0, 0, .1, .03); });
  hotspots.push({ id: 'niche', name: 'Empty niche', at: [3.35, 1.7, BACK + .1], size: [1.6, 1.9, .3], stand: [3.1, -1.4], face: BACKWARDS, glow: [2.5, 4.1, .6, 2.7, BACK + .005, BACK + .45] }); block(2.6, 4.1, -3, -2.45);
  /* ---------- Hers ---------- */
  k.at(5.55, 0, -1.9, 0, () => {
    k.box(M.stone, 1.9, .14, 1.15, 0, 0, 0, .03); k.box(S.rib, 1.7, .66, .95, 0, .14, 0, .03); k.box(M.stone, 1.85, .12, 1.1, 0, .8, 0, .04); for (let i = 0; i < 3; i++) k.box(M.stone, .42, .44, .04, -.54 + i * .54, .24, .48, .02);
    const m = std('#b4b6b6', { roughness: .8 }); k.ball(m, .11, -.62, 1.03, 0, 0, 0, 0, 1.1, .85, .85); k.box(m, .4, .08, .5, -.62, .9, 0, .04); k.ball(m, .2, -.25, .98, 0, 0, 0, 0, 1.4, .6, 1); k.lathe(m, [[.17, 0], [.2, .4], [.25, .95], [.1, 1]], -.15, .98, 0, 18, 0, 0, -Math.PI / 2, .55, 1, 1); for (const s of [-1, 1]) k.tube(m, [[-.42, 1.06, s * .17], [-.2, 1.12, s * .16], [-.12, 1.14, s * .02]], .035, 8);
    for (let i = 0; i < 4; i++) k.ball(M.bone, .03, -.08 + i * .035, 1.15 + (i % 2) * .02, .02 - i * .02); candle(.7, .92, .35, .16, .03);
  }); block(4.55, 6.55, -2.6, -1.25); hotspots.push({ id: 'ladyTomb', name: 'Lady Blackwood’s tomb', at: [5.55, .75, -1.9], size: [1.9, 1.4, 1.1], stand: [4.9, -.7], face: 2.7, glow: [4.66, 6.55, .02, 1.45, -2.6, -1.25] });
  k.at(-6.2, 0, 5.1, 0, () => { k.box(M.fore, .9, 1.2, .5, 0, 0, 0, .04); k.lathe(M.fore, [[.2, 0], [.1, .1], [.25, .4], [.28, .6], [.1, .75], [0, .8]], 0, 1.2, 0, 18); }); k.at(6.4, 0, 5.2, 0, () => k.lathe(M.fore, [[.4, 0], [.3, .3], [.28, 5.6]], 0, 0, 0, 16));
  k.flush(scene); shade(X, Z, 4, 2.4); shade(0, BACK, 18, 1.4, .8); shade(5.55, -1.9, 2.8, 2); S.cobwebs([[-6.95, 5.6, -2.6, 2.2, 1, .5], [6.95, 5.6, -2.6, 2, -1, -.5], [-1.75, 2.65, -2.6, .7, 1, 0], [4.1, 2.5, -2.8, .5, 1, 0]]);
  scene.add(new THREE.HemisphereLight('#4b6a94', '#15161c', .5)); lamp(OUT, 1.8, -3.5, 6, 5.5, '#7fa6e0'); lamp(6.2, 1.3, -1.2, 3.2, 4.5); lamp(X, 2.6, -.9, 3.4, 4, '#8fb4e6');
  return S.finish({
    bounds: { x0: -6.4, x1: 6.4, z0: -2.45, z1: 2.8 }, foreground: M.fore.userData.mesh, exits: { cryptOut: { x: OUT, to: 'graves', arrive: 'cryptDoor' } }, floor: 'dirt', music: 'dread', mood: DARK, sounds: [{ name: 'drip', volume: .7 }, { name: 'wind', x: OUT, reach: 3 }],
    show({ risen }) { minute.visible = !risen; }, restore({ risen }) { minute.visible = lying.visible = !risen; },
    vanish() { lying.visible = false; },
  });
}
