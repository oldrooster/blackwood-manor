// Outside: the gates, the front of the house, the graveyard and the lake. It is always the same snowy minute out here.
import * as THREE from 'three';
import * as T from './textures.js';
import { archPath, std, additive, BACK } from './stage.js';
import { createGrounds } from './shells.js';
import { SIGNS } from './story.js';

const { rnd } = T, BACKWARDS = Math.PI;
const OUTDOORS = { key: .75, shine: .7 };
const railing = (k, M, x0, x1, z, h = 2.1) => { // iron spikes
  for (const y of [.35, h - .25]) k.box(M.iron, x1 - x0, .05, .04, (x0 + x1) / 2, y, z, .01);
  for (let x = x0 + .1; x < x1; x += .2) { k.cyl(M.iron, .014, .014, h, x, h / 2, z); k.add(M.iron, new THREE.ConeGeometry(.035, .14, 4), x, h + .06, z); }
};

export function buildDrive() {
  const HW = 8, S = createGrounds(HW, { moonAt: [-9, 12.5] }), { k, M, hotspots, block, prop, shade, lamp, drift, capM } = S;
  // Walls and gates. The road beyond is only fog
  for (const s of [-1, 1]) {
    k.box(M.stone, 9.4, 1.5, .5, s * 6.9, 0, BACK, .04); k.box(capM, 9.5, .14, .62, s * 6.9, 1.48, BACK, .07); railing(k, M, s < 0 ? -11.5 : 2.3, s < 0 ? -2.3 : 11.5, BACK, 2.7);
    k.at(s * 1.75, 0, BACK + .1, 0, () => {
      k.box(M.stone, .95, .3, .95, 0, 0, 0, .04); k.box(M.stone, .74, 3, .74, 0, .3, 0, .03); k.box(M.stone, 1, .2, 1, 0, 3.3, 0, .05); k.box(M.stone, .8, .14, .8, 0, 3.5, 0, .04); drift(0, 0, .95, .95, .12, 3.62);
      k.box(M.dark, .42, .42, .05, 0, 2.1, .38, .02);
    });
    // Each gate: bars that rise towards the hinge
    for (let i = 0; i < 7; i++) { const x = s * (.1 + i * .19), h = 2.35 + i * .07 + (i % 2) * .16; k.cyl(M.iron, .017, .017, h, x, h / 2 + .1, BACK + .1); k.add(M.iron, new THREE.ConeGeometry(.045, .2, 4), x, h + .18, BACK + .1); }
    for (const y of [.3, 1.2, 2.1]) k.box(M.iron, 1.28, .055, .045, s * .68, y, BACK + .1, .01);
    for (const y of [.75, 1.65]) for (let i = 0; i < 3; i++) k.add(M.iron, new THREE.TorusGeometry(.13, .014, 6, 18, 4.6), s * (.3 + i * .4), y, BACK + .12, 0, 0, i);
  }
  for (let i = 0; i < 9; i++) k.add(M.iron, new THREE.TorusGeometry(.07, .02, 6, 12).scale(1, .7, 1), -.32 + i * .08, 1.28 + Math.sin(i / 8 * Math.PI) * -.13, BACK + .16, i % 2 ? 1.2 : 0, 0, .3);
  k.box(M.iron, .17, .2, .07, 0, 1, BACK + .2, .02);
  block(-12, 12, -3.4, -2.45);
  hotspots.push({ id: 'gates', name: 'Iron gates', at: [0, 1.4, BACK + .1], size: [2.6, 2.8, .4], stand: [.1, -1.6], face: BACKWARDS, glow: [-.42, .42, .9, 1.45, BACK + .135, BACK + .4] });
  // The owl on the right-hand pier
  const owl = prop(1.75, 3.72, BACK + .1, 0, .2, p => {
    p.ball(M.stone, .17, 0, .22, 0, 0, 0, 0, .9, 1.3, .85); p.ball(M.stone, .14, 0, .47, .02, 0, 0, 0, 1.05, .9, .95);
    for (const s of [-1, 1]) { p.add(M.stone, new THREE.ConeGeometry(.045, .12, 5), s * .09, .6, .02, 0, 0, s * -.3); p.ball(M.near, .038, s * .055, .49, .125); p.ball(M.stone, .1, s * .14, .2, -.02, 0, 0, s * .2, .5, 1.6, 1); } p.add(M.stone, new THREE.ConeGeometry(.025, .07, 4), 0, .44, .16, 1.9);
  });
  hotspots.push({ id: 'owl', name: 'Stone owl', small: true, at: [1.75, 4, BACK + .1], size: [.6, .85, .6], stand: [1.8, -1.6], face: BACKWARDS, glow: [1.4, 2.1, 3.66, 4.5, -3.3, -2.5] });

  /* ---------- The carriage, on its side ---------- */
  const lacquer = std('#23191d', { roughness: .4 }), wheel = (x, y, z, rx, ry, rz) => k.at(x, y, z, ry, () => {
    k.add(M.dark, new THREE.TorusGeometry(.52, .045, 8, 32)); k.add(M.iron, new THREE.TorusGeometry(.565, .015, 6, 32)); k.ball(M.dark, .09, 0, 0, 0); for (let i = 0; i < 10; i++) k.box(M.dark, .035, .5, .035, 0, 0, 0, .01, 0, 0, i * .628, 1, 1, 1);
  }, rx, rz);
  k.at(-5.3, .72, -1.45, .22, () => {
    k.box(lacquer, 1.9, 1.35, 1.15, 0, -.62, 0, .16); k.box(M.near, .62, .8, .06, .2, -.36, .57, .05); k.box(M.gold, .75, .03, .03, .2, .5, .6); k.box(M.gold, .75, .03, .03, .2, -.42, .6);
    k.box(M.dark, 2.5, .09, .1, .2, -.62, .62, .02, 0, 0, .1); k.box(M.dark, .8, .3, .7, -1.25, -.4, 0, .08); drift(.1, -.1, 1.9, 1.1, .16, .72); drift(-1.3, 0, .8, .6, .1, -.08);
    k.tube(M.dark, [[1, -.4, .3], [1.7, -.55, .5], [2.5, -.66, .75]], .035);
  }, 0, -.2);
  wheel(-4.35, .62, -.8, 0, .25, .3); wheel(-6.3, .58, -.75, -.25, .1, 0); drift(-5.3, -1.3, 3.8, 1.9, .2);
  block(-6.9, -3.6, -2.6, -.55);
  const iron = prop(-4.35, .62, -.7, 0, .3, p => p.at(0, 0, 0, 0, () => { p.cyl(M.iron, .024, .024, 1.25, 0, 0, 0); p.box(M.iron, .06, .16, .06, 0, -.75, 0, .005); p.tube(M.iron, [[0, .62, 0], [.03, .74, 0], [.13, .76, .02], [.17, .66, .03]], .024, 10); }, 0, .75));
  hotspots.push({ id: 'carriage', name: 'Wrecked carriage', at: [-5.1, .9, -1.2], size: [3, 1.8, 1.3], stand: [-3.9, .05], face: 3.7, glow: [-7, -3.3, .1, 2, -2.35, -.45] });

  // Footprints that begin in the middle of nowhere
  const steps = []; for (let i = 0; i < 21; i++) steps.push([-1.2 + i * .42, 1.2 + Math.sin(i * .35) * .16 + (i % 2 ? .1 : -.1), 1.57 + Math.cos(i * .35) * .1]); S.prints(steps);
  hotspots.push({ id: 'prints', name: 'Footprints', at: [.9, .1, 1.25], size: [2.4, .3, .7], stand: [.3, .6], face: .6, glow: [0, 0, 0, 0, 0, 0] });

  S.post(7, -.6, 1); hotspots.push({ id: 'toFront', name: 'Up the drive', at: [7.25, 1.2, -.5], size: [1.6, 2.5, .8], stand: [6.7, .3], face: Math.PI / 2, glow: [6.4, 8.2, .1, 2.3, -.9, -.2] });
  S.tree(-8.6, -4.6, 5.6); S.tree(5.4, -5, 6.2, 1); S.tree(9.6, -3.9, 5, 2); k.at(-8.6, 0, 4.6, 0, () => { k.lathe(M.fore, [[.5, 0], [.32, .5], [.28, 2], [.3, 6]], 0, 0, 0, 16); k.tube(M.fore, [[0, 3.2, 0], [1.2, 4, 0], [2.4, 4.3, 0]], .09); });
  k.flush(S.scene); shade(-5.2, -1.3, 4.2, 2.6); shade(0, BACK + .2, 24, 1.3, .6);
  lamp(0, 2.6, -4.6, 9, 9, '#8fb4e8'); lamp(-4.8, 1.8, .6, 3, 5, '#9db8e8');
  return S.finish({
    bounds: { x0: -7.4, x1: 7.5, z0: -2.2, z1: 2.7 }, exits: { toFront: { side: 1, z: .9, to: 'front', arrive: 'toDrive' } }, foreground: M.fore.userData.mesh,
    floor: 'snow', music: 'dread', mood: OUTDOORS, snow: 1, sounds: [{ name: 'wind', volume: 1.3 }],
    show({ taken }) { iron.visible = !taken.includes('iron'); }, restore(s) { this.show(s); owl.rotation.y = rnd(-1, 1); },
    update(t, dt, hero) { if (Math.abs(hero.x - 1.75) > 6) owl.rotation.y = Math.atan2(hero.x - 1.75, hero.z + 2.9); }, // it only turns when you aren't close
  });
}

export function buildFront() {
  const HW = 9, S = createGrounds(HW, { wood: false, from: [-7, 8.5, 8] }), { scene, k, M, hotspots, block, prop, shade, lamp, drift, capM } = S, DOOR = 1.2;
  /* ---------- The face of the house ---------- */
  const st = T.brick(); st.wrapS = st.wrapT = THREE.RepeatWrapping; const wallM = std('#7d869c', { map: st, bumpMap: st, bumpScale: 3, roughness: .95, grain: .34 }), trim = std('#97a0b4', { map: T.stone(), roughness: .95, grain: .5 });
  const glassM = new THREE.MeshStandardMaterial({ color: '#0a1220', roughness: .12, metalness: .4 }), litM = new THREE.MeshBasicMaterial({ color: '#e0913f' });
  const shape = new THREE.Shape([[-17, -.2], [17, -.2], [17, 12], [-17, 12]].map(p => new THREE.Vector2(...p))), cut = (x, y, w, h) => { const q = archPath(THREE.Path, w, y, y + h * .66, y + h); shape.holes.push(new THREE.Path(q.getPoints(8).map(p => p.add(new THREE.Vector2(x, 0))))); };
  shape.holes.push(new THREE.Path(archPath(THREE.Path, .78, 0, 2.43, 3.3).getPoints(10).map(p => p.add(new THREE.Vector2(DOOR, 0)))));
  const low = [-7.4, -4.6, -1.8, 4.2, 7], high = [-7.4, -4.6, -1.8, 1.2, 4.2, 7], LIT = 4.2;
  for (const x of low) cut(x, 1.15, .5, 1.95); for (const x of high) cut(x, 4.02, .46, 1.55);
  k.add(wallM, new THREE.ExtrudeGeometry(shape, { depth: .5, bevelEnabled: false }), 0, 0, BACK - .5);
  const windowAt = (x, y, w, h, lit) => {
    k.add(lit ? litM : glassM, new THREE.PlaneGeometry(w * 2.2, h * 1.05), x, y + h / 2, BACK - .34);
    k.box(M.dark, .05, h, .05, x, y, BACK - .28, .01); for (let i = 1; i < 4; i++) k.box(M.dark, w * 2, .04, .05, x, y + h * i * .23, BACK - .28, .01);
    k.box(trim, w * 2 + .4, .13, .34, x, y - .13, BACK + .08, .03); k.box(capM, w * 2 + .36, .07, .3, x, y - .01, BACK + .1, .03);
    k.tube(trim, archPath(THREE.Path, w + .07, y, y + h * .66, y + h + .07).getPoints(8).slice(1, -1).map(p => [x + p.x, p.y, BACK + .04]), .075, 40);
  };
  for (const x of low) windowAt(x, 1.15, .5, 1.95); for (const x of high) windowAt(x, 4.02, .46, 1.55, x === LIT);
  k.box(trim, 34, .2, .3, 0, 3.6, BACK + .1, .04); k.box(capM, 34, .07, .28, 0, 3.79, BACK + .12, .03); k.box(trim, 34, .35, .22, 0, 0, BACK + .1, .03);
  for (const x of [-9.2, -.3, 2.75, 9.2]) { for (let i = 0; i < 9; i++) k.box(trim, i % 2 ? .5 : .66, .43, .2, x, i * .43, BACK + .08, .03); for (let i = 0; i < 7; i++) k.box(trim, i % 2 ? .42 : .56, .43, .16, x, 4.05 + i * .43, BACK + .06, .03); }
  // Shutters, some hanging on by one hinge
  for (const [x, y, h, s, tilt] of [[-7.4, 1.2, 1.4, -1, 0], [-7.4, 1.2, 1.4, 1, .12], [-4.6, 4.4, 1.2, 1, -.2], [7, 1.2, 1.4, 1, 0], [7, 4.4, 1.2, -1, .16], [-1.8, 1.2, 1.4, -1, 0]]) k.at(x + s * .78, y, BACK + .1, 0, () => { k.box(M.dark, .46, h, .05, 0, 0, 0, .02); for (let i = 0; i < 7; i++) k.box(M.oak, .36, .05, .05, 0, .12 + i * (h - .2) / 7, .02, .01, .4); }, 0, tilt);
  const vine = std('#1b2118', { roughness: 1 }), leaf = []; for (const [x, up] of [[-6, 5], [-3.2, 4.2], [5.6, 5.4], [8.6, 4]]) for (let j = 0; j < 4; j++) { const pts = []; let a = x + rnd(-.3, .3); for (let y = 0; y < up; y += .45) { pts.push([a, y, BACK + .05]); a += rnd(-.24, .24); leaf.push([a, y + rnd(.3)], [a + rnd(-.2, .2), y + rnd(.4)]); } k.tube(vine, pts, .022, 30); }
  for (const [x, y] of leaf) k.ball(vine, .075, x, y, BACK + .08, rnd(3), 0, rnd(3), 1, .3, 1.3);

  /* ---------- The door. The leaf swings by itself, once it has been knocked ---------- */
  const door = S.doorway(DOOR, { glow: T.glow('#241a14', '#060505') });
  k.box(trim, 3.1, .16, 1.3, DOOR, 0, BACK + .75, .03); k.box(trim, 2.5, .14, .8, DOOR, .16, BACK + .5, .03); k.box(capM, 3, .05, .3, DOOR, .15, BACK + 1.25, .03);
  for (const s of [-1, 1]) { k.box(trim, .5, .9, .5, DOOR + s * 1.6, 0, BACK + 1.05, .04); k.lathe(M.stone, [[.05, 0], [.17, .1], [.2, .24], [.12, .4], [.16, .44], [0, .5]], DOOR + s * 1.6, .9, BACK + 1.05, 16); drift(DOOR + s * 1.6, BACK + 1.05, .4, .4, .09, 1.36); }
  const face = prop(DOOR, 1.72, BACK - .06, 0, 0, p => { // a hungry brass face
    p.ball(M.brass, .2, 0, 0, 0, 0, 0, 0, .92, 1.2, .5); for (const s of [-1, 1]) { p.ball(M.near, .042, s * .075, .06, .085); p.box(M.brass, .11, .035, .06, s * .075, .1, .08, .015, 0, 0, s * .4); p.ball(M.brass, .045, s * .12, -.03, .07); }
    p.ball(M.brass, .035, 0, .01, .11, 0, 0, 0, .8, 1.4, 1); p.ball(M.near, .068, 0, -.115, .06, 0, 0, 0, 1.2, .8, .8); for (let i = 0; i < 9; i++) p.ball(M.brass, .06, Math.cos(i * .7 + .15) * .2, Math.sin(i * .7 + .15) * .25, -.02);
  });
  const ring = prop(DOOR, 1.5, BACK + .05, 0, 0, p => p.add(M.brass, new THREE.TorusGeometry(.13, .024, 10, 28), 0, 0, 0, -.2));
  hotspots.push({ id: 'frontDoor', name: 'Front door', at: [DOOR, 1.65, -2.9], size: [1.8, 3.3, .5], stand: [DOOR, -1.15], face: BACKWARDS, glow: [DOOR - .8, DOOR + .8, .3, 3.35, -6, BACK - .02] });
  block(DOOR - 1.9, DOOR - 1.3, -3, -1.6); block(DOOR + 1.3, DOOR + 1.9, -3, -1.6);
  // Someone at the window
  const watcher = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.5), new THREE.MeshBasicMaterial({ map: T.canvasTex(128, 256, g => { g.fillStyle = '#120a06'; g.beginPath(); g.ellipse(64, 82, 24, 32, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(8, 256); g.quadraticCurveTo(14, 124, 64, 116); g.quadraticCurveTo(114, 124, 120, 256); g.fill(); }), transparent: true, fog: false }));
  watcher.position.set(LIT, 4.72, BACK - .31); scene.add(watcher);
  hotspots.push({ id: 'litWindow', name: 'Lit window', at: [LIT, 4.8, BACK], size: [1.2, 1.7, .4], stand: [4, .2], face: BACKWARDS, glow: [LIT - .6, LIT + .6, 3.9, 5.7, -3.4, BACK + .3] });

  /* ---------- Fountain ---------- */
  const FX = -4.4, FZ = -.5;
  k.at(FX, 0, FZ, 0, () => {
    k.lathe(M.stone, [[1.22, 0], [1.3, .08], [1.18, .16], [1.2, .5], [1.32, .58], [1.3, .68], [1.1, .68], [1.08, .5], [1.05, .2]], 0, 0, 0, 40); for (let i = 0; i < 12; i++) k.box(M.stone, .1, .36, .05, Math.sin(i * .524) * 1.21, .14, Math.cos(i * .524) * 1.21, .02, 0, i * .524);
    k.lathe(M.stone, [[.3, 0], [.16, .3], [.13, .7], [.24, .9], [.55, 1.05], [.6, 1.16], [.5, 1.14], [.1, 1.06], [.09, 1.3], [.16, 1.42], [.05, 1.6], [0, 1.62]], 0, .3, 0, 26); drift(0, 0, 1, 1, .1, 1.42);
    for (let i = 0; i < 16; i++) { const a = i * .393, h = rnd(.25, .75); k.add(capM, new THREE.ConeGeometry(.035, h, 6), Math.sin(a) * .57, 1.36 - h / 2, Math.cos(a) * .57, Math.PI); }
  });
  const iceM = new THREE.MeshStandardMaterial({ map: T.blackIce(), roughness: .15, metalness: .1, color: '#cfe0ff' }), pool = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), iceM); pool.rotation.x = -Math.PI / 2; pool.position.set(FX, .58, FZ); scene.add(pool);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.36, 9), new THREE.MeshStandardMaterial({ color: '#020408', roughness: .05 })); hole.rotation.x = -Math.PI / 2; hole.position.set(FX + .35, .588, FZ + .55); hole.visible = false; scene.add(hole);
  const pale = std('#b9c8d2', { roughness: .5 }), hand = prop(FX + .35, 0, FZ + .5, 0, .3, p => { // reaching up out of the water
    p.lathe(pale, [[.055, -.5], [.048, -.1], [.04, .02], [.05, .1], [.055, .18], [.03, .22]], 0, 0, 0, 12, 0, 0, 0, 1, 1, .7); p.tube(pale, [[.045, .08, 0], [.1, .16, .02], [.12, .24, .05]], .017, 8);
    for (let i = 0; i < 4; i++) p.tube(pale, [[-.045 + i * .028, .18, 0], [-.06 + i * .036, .3, .01], [-.055 + i * .034, .38 - Math.abs(i - 1.5) * .03, .07]], .014, 8);
  }); hand.visible = false; let grab = 9;
  block(FX - 1.4, FX + 1.4, FZ - 1.35, FZ + 1.35); hotspots.push({ id: 'fountain', name: 'Frozen fountain', at: [FX, .9, FZ], size: [2.7, 1.9, 2.4], stand: [FX + 1.35, 1.35], face: -2.4, glow: [FX - 1.4, FX + 1.4, .05, 2.1, FZ - 1.4, FZ + 1.4] });

  /* ---------- Snowman ---------- */
  k.at(6.3, 0, -.9, -.3, () => {
    k.ball(capM, .46, 0, .36, 0, 0, 0, 0, 1, .9, 1); k.ball(capM, .34, 0, .95, 0); k.ball(capM, .24, 0, 1.42, .02); k.lathe(M.near, [[.27, 0], [.28, .015], [.17, .025], [.18, .3], [.165, .33], [0, .335]], .01, 1.6, 0, 22, -.1, 0, .12); k.lathe(std('#7a2320'), [[.176, .03], [.185, .035], [.186, .09], [.18, .095]], .01, 1.6, 0, 22, -.1, 0, .12); k.ball(capM, .17, -.03, 1.94, -.03, 0, 0, .12, 1, .25, 1);
    for (const s of [-1, 1]) { k.ball(M.near, .03, s * .085, 1.47, .225); k.tube(M.dark, [[s * .3, 1.05, 0], [s * .55, 1.2, .05], [s * .8, 1.12, .1]], .016, 8); for (const d of [-.05, .06]) k.tube(M.dark, [[s * .72, 1.15, .08], [s * .82, 1.22 + d, .1], [s * .9, 1.2 + d * 2, .1]], .009, 5); }
    for (let i = -3; i < 4; i++) k.ball(M.near, .017, i * .035, 1.31 + i * i * .004, .215); k.add(std('#8d4a22'), new THREE.ConeGeometry(.03, .22, 8), 0, 1.41, .33, Math.PI / 2); for (const y of [.85, 1, 1.12]) k.ball(M.near, .025, 0, y, .33 - Math.abs(y - .97) * .2);
    k.add(M.brass, new THREE.CylinderGeometry(.05, .05, .02, 20), .16, .86, .31, 1.3, 0, 0); k.tube(M.brass, [[.16, .9, .32], [.08, .98, .35], [0, 1, .34]], .006, 8);
  });
  block(5.8, 6.8, -1.4, -.4); hotspots.push({ id: 'snowman', name: 'Snowman', at: [6.3, 1, -.9], size: [1.5, 2, 1], stand: [5.5, .1], face: 2.6, glow: [5.4, 7.3, .06, 2, -1.45, -.35] });

  S.post(-8.1, .1, -1); hotspots.push({ id: 'toDrive', name: 'Down the drive', at: [-8.4, 1.2, .2], size: [1.5, 2.5, .8], stand: [-7.7, .9], face: -Math.PI / 2, glow: [-9.3, -7.5, .1, 2.3, -.25, .5] });
  S.post(8.1, .1, 1); hotspots.push({ id: 'toGraves', name: 'Path round the house', at: [8.4, 1.2, .2], size: [1.5, 2.5, .8], stand: [7.7, .9], face: Math.PI / 2, glow: [7.5, 9.3, .1, 2.3, -.25, .5] });
  k.at(9.4, 0, 4.7, 0, () => { k.lathe(M.fore, [[.4, 0], [.26, .4], [.22, 2], [.25, 6]], 0, 0, 0, 14); k.tube(M.fore, [[0, 3, 0], [-1, 3.9, 0], [-2.2, 4.1, 0]], .07); });
  k.flush(scene); shade(FX, FZ, 3.6, 3.4); shade(6.3, -.9, 1.7, 1.5); shade(0, BACK + .2, 26, 1.4, .75);
  const spill = new THREE.PointLight('#ff9a4a', 5, 5, 1.7); spill.position.set(LIT, 5, BACK + .9); scene.add(spill); lamp(DOOR, 2.7, -1.4, 5, 5, '#9db8e8'); const warm = lamp(DOOR, 1.6, -3.6, 0, 5, '#ff9a4a');
  let near = false, gone = false;
  return S.finish({
    bounds: { x0: -8.4, x1: 8.4, z0: -2.45, z1: 2.8 }, foreground: M.fore.userData.mesh, exits: { toDrive: { side: -1, z: .9, to: 'drive', arrive: 'toFront' }, toGraves: { side: 1, z: .9, to: 'graves', arrive: 'toFront2' }, frontDoor: { x: DOOR, to: 'hall', arrive: 'outside' } },
    floor: 'snow', music: 'dread', mood: OUTDOORS, snow: 1, sounds: [{ name: 'wind', volume: 1.1 }],
    hand() { grab = 0; hand.visible = true; },
    show({ broken, knocked }) { hole.visible = broken; ring.visible = knocked; door.want = knocked ? 1 : 0; warm.userData.i = knocked ? 6 : 0; face.visible = !knocked; ring.visible = false; },
    restore(s) { this.show(s); door.now = door.want; hand.visible = false; grab = 9; gone = false; watcher.visible = true; near = s.risen; },
    update(t, dt, hero) {
      grab += dt; if (hand.visible) { const u = grab < .16 ? grab / .16 : grab < 1.5 ? 1 : Math.max(0, 1 - (grab - 1.5) / .9); hand.position.y = .2 + u * .62 + Math.sin(t * 24) * .008 * u; hand.rotation.z = Math.sin(t * 5) * .1; if (grab > 2.5) hand.visible = false; }
      if (!near && Math.abs(hero.x - LIT) < 3) gone = true; watcher.visible = !gone; // not there once you come close, unless he has nothing left to hide
      watcher.position.x = LIT + Math.sin(t * .4) * .02;
    },
  });
}

export function buildGraves() {
  const HW = 9, S = createGrounds(HW, { moonAt: [-3, 12.5] }), { scene, k, M, hotspots, block, prop, shade, lamp, drift, capM } = S;
  const CX = 4.6, mossy = std('#747a78', { map: T.stone(), roughness: 1, grain: .8 }), earth = std('#2b221d', { roughness: 1 }), moss = std('#39452c', { roughness: 1 });
  const stone = (x, z, w, h, tilt, ry, kind) => k.at(x, 0, z, ry, () => {
    const s = kind === 1 ? archPath(THREE.Shape, w, -.1, h * .62, h) : kind === 2 ? new THREE.Shape([[-.09, -.1], [.09, -.1], [.09, h * .58], [w, h * .58], [w, h * .74], [.09, h * .74], [.09, h], [-.09, h], [-.09, h * .74], [-w, h * .74], [-w, h * .58], [-.09, h * .58]].map(p => new THREE.Vector2(...p))) : (() => { const q = new THREE.Shape(); q.moveTo(-w, -.1); q.lineTo(w, -.1); q.lineTo(w, h * .75); q.absarc(0, h * .75, w, 0, Math.PI); return q; })();
    k.add(mossy, new THREE.ExtrudeGeometry(s, { depth: .13, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), 0, 0, -.06); k.box(M.stone, w * 2 + .3, .14, .4, 0, 0, 0, .03); drift(0, .12, w * 2.6, .7, .13);
    if (kind !== 2) for (let i = 0; i < 3; i++) k.box(M.near, w * rnd(.7, 1.3), .022, .01, 0, h * .62 - i * .12, .085, .003);
  }, tilt * .4, tilt);
  // Family, in rows
  for (const [x, z, w, h, t, r, q] of [[-7.6, -2.5, .3, .8, .1, .1, 0], [-6.7, -2.6, .3, 1.15, -.07, 0, 1], [-5.7, -2.45, .32, 1.2, .12, -.1, 2], [-4.75, -2.6, .3, .85, -.12, .1, 0], [-3.9, -2.5, .26, .75, .05, 0, 1]]) stone(x, z, w, h, t, r, q);
  for (let i = 0; i < 15; i++) stone(-11 + i * 1.6 + rnd(-.3, .3), rnd(-7.5, -4.6), rnd(.22, .34), rnd(.7, 1.5), rnd(-.16, .16), rnd(-.3, .3), i % 3);
  block(-8.1, -3.5, -3, -2.15); hotspots.push({ id: 'stones', name: 'Old headstones', at: [-5.75, .7, -2.45], size: [4.4, 1.5, .8], stand: [-5.8, -1.4], face: BACKWARDS, glow: [-8.1, -3.55, .16, 1.4, -2.95, -2.05] });
  // The open one
  k.at(-1.9, 0, -1.5, 0, () => {
    k.add(mossy, new THREE.ExtrudeGeometry(archPath(THREE.Shape, .42, -.1, 1, 1.45), { depth: .16, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), 0, 0, -.95); k.box(M.stone, 1.15, .18, .45, 0, 0, -.85, .03); drift(0, -.8, 1.1, .4, .08, 1.36);
    for (const [x, y, r] of [[-.24, .3, .13], [.1, .24, .1], [.28, .4, .12], [.3, .95, .09], [-.02, .62, .08], [.2, .7, .11]]) k.ball(moss, r, x, y, -.75, 0, 0, 0, 1.5, 1, .3);
    k.box(M.near, .88, .03, 1.5, 0, .012, .1, .01); for (const [x, z, w, d, h] of [[-.62, .1, .3, 1.7, .13], [.72, .15, .6, 1.6, .28], [0, 1, 1.2, .3, .12], [1, -.1, .5, .8, .2]]) k.ball(earth, 1, x, .02, z, 0, 0, 0, w / 1.6, h, d / 1.8);
    k.tube(moss, [[-.5, .2, -.68], [-.4, .27, -.62], [-.24, .3, -.58]], .008, 6); for (let i = 0; i < 5; i++) k.ball(M.bone, .045, -.42 + (i % 3) * .09, .24 + (i % 2) * .06, -.62 + i * .015); drift(.8, .3, .7, .8, .1, .22);
  });
  block(-2.6, -1, -2.7, -.35); hotspots.push({ id: 'grave', name: 'Open grave', at: [-1.8, .75, -1.7], size: [1.7, 1.6, 1.9], stand: [-.75, .1], face: -2.3, glow: [-2.65, -.75, .02, 1.55, -2.7, -.4] });
  // The angel, who is never quite where she was
  const angelM = std('#a3a8ab', { map: T.stone(), roughness: .95, grain: .6 }), angel = prop(1.1, 0, -2, 0, 0, p => {
    p.box(angelM, .72, .5, .72, 0, 0, 0, .04); p.box(angelM, .58, .14, .58, 0, .5, 0, .03); p.lathe(angelM, [[.27, 0], [.24, .1], [.17, .5], [.13, .78], [.17, 1], [.15, 1.12], [.05, 1.18], [.05, 1.24]], 0, .62, 0, 24, 0, 0, 0, 1, 1, .8);
    p.ball(angelM, .115, 0, 1.94, .03, .25, 0, 0, .9, 1.15, 1); p.ball(angelM, .125, 0, 1.97, -.01, 0, 0, 0, 1, 1.05, 1);
    for (const s of [-1, 1]) { p.tube(angelM, [[s * .15, 1.7, .02], [s * .2, 1.6, .14], [s * .09, 1.78, .2], [s * .045, 1.94, .16]], .042, 14); for (let i = 0; i < 3; i++) p.tube(angelM, [[s * (.02 + i * .025), 1.9, .165], [s * (.02 + i * .028), 1.99, .15]], .013, 4);
      for (let i = 0; i < 6; i++) p.ball(angelM, .1, s * (.16 + i * .065), 1.72 + .24 * Math.sin(i * .6) - i * .06, -.14 - i * .02, 0, 0, s * (-.5 - i * .1), .8, 2.7 - i * .2, .35); }
    p.ball(capM, .13, 0, 2.07, 0, 0, 0, 0, 1, .4, 1);
  });
  block(.6, 1.6, -2.5, -1.5); hotspots.push({ id: 'angel', name: 'Weeping angel', at: [1.1, 1.15, -2], size: [1, 2.3, .8], stand: [.75, -.8], face: 2.9, glow: [.5, 1.75, .06, 2.3, -2.5, -1.45] });

  /* ---------- The crypt ---------- */
  k.at(CX, 0, BACK, 0, () => {
    k.box(M.stone, 3.7, 3.9, .5, 0, 0, -.45, .05, 0, 0, 0); for (const s of [-1, 1]) { k.box(M.stone, .42, 3.1, .42, s * 1.5, .3, .1, .04); k.box(M.stone, .56, .3, .56, s * 1.5, 0, .1, .04); k.box(M.stone, .56, .16, .56, s * 1.5, 3.35, .1, .03); }
    k.box(M.stone, 3.9, .4, .75, 0, 3.5, 0, .04); const g = new THREE.Shape([[-2.05, 0], [2.05, 0], [0, 1.1]].map(p => new THREE.Vector2(...p))); k.add(M.stone, new THREE.ExtrudeGeometry(g, { depth: .7, bevelSize: .03, bevelThickness: .03 }), 0, 3.9, -.4);
    for (const s of [-1, 1]) k.box(capM, 2.35, .1, .85, s * 1.03, 4.43, -.03, .04, 0, 0, s * -.49); k.box(M.stone, 1.9, .5, .3, 0, 2.62, .05, .03);
    k.box(M.near, 1.3, 2.6, .04, 0, 0, -.17); k.box(M.stone, 2.4, .1, .6, 0, 0, .35, .02); for (const s of [-1, 1]) k.box(M.stone, .22, 2.65, .3, s * .75, 0, -.02, .03);
    k.ball(M.stone, .16, 0, 4.4, .36, 0, 0, 0, .9, 1.1, .7); for (const s of [-1, 1]) k.ball(M.near, .035, s * .055, 4.42, .45);
  });
  const slab = prop(CX, .1, BACK + .02, 0, 0, p => { p.box(M.stone, 1.3, 2.5, .14, 0, 0, 0, .03); p.box(mossy, 1, 2.1, .06, 0, .2, .07, .03); p.box(M.stone, .12, 1.3, .06, 0, .55, .1, .02); p.box(M.stone, .6, .12, .06, 0, 1.3, .1, .02); });
  const faces = SIGNS.map(n => T.carved(n)), discs = [0, 1, 2, 3].map(i => {
    const x = CX - .78 + i * .52, d = new THREE.Mesh(new THREE.CylinderGeometry(.225, .225, .1, 32), [M.stone, new THREE.MeshStandardMaterial({ map: faces[0], roughness: .9 }), M.stone]); d.rotation.set(Math.PI / 2, Math.PI / 2, 0); d.position.set(x, 2.87, BACK + .24); d.castShadow = true; scene.add(d); d.userData.turn = 0;
    hotspots.push({ id: `disc${i + 1}`, name: ['First', 'Second', 'Third', 'Last'][i] + ' disc', small: true, at: [x, 2.87, BACK + .26], size: [.5, .62, .2], stand: [CX - .3 + i * .15, -1.5], face: BACKWARDS, glow: [x - .235, x + .235, 2.63, 3.11, BACK + .195, BACK + .4] }); return d;
  });
  hotspots.push({ id: 'cryptDoor', name: 'Crypt', at: [CX, 1.3, BACK + .1], size: [1.6, 2.5, .4], stand: [CX, -1.5], face: BACKWARDS, glow: [CX - 2, CX + 2, .05, 5.2, -3.8, BACK + .5] });
  block(CX - 2, CX - 1.2, -3.2, -2.5); block(CX + 1.2, CX + 2, -3.2, -2.5);

  /* ---------- Hedge, posts, trees ---------- */
  const hedge = std('#121a18', { roughness: 1 }); for (const [a, b] of [[-11, 2.4], [6.8, 8.1]]) for (let x = a; x < b; x += .42) { k.ball(hedge, .5, x, rnd(.7, 1), -3.75 + rnd(-.1, .1), rnd(3), 0, 0, 1, rnd(1.5, 1.9), .8); if (rnd() < .7) k.ball(capM, .3, x, rnd(1.3, 1.45), -3.55, 0, 0, 0, 1.4, .5, 1); }
  S.post(-8.1, .1, -1); hotspots.push({ id: 'toFront2', name: 'Front of the house', at: [-8.4, 1.2, .2], size: [1.5, 2.5, .8], stand: [-7.7, .9], face: -Math.PI / 2, glow: [-9.3, -7.5, .1, 2.3, -.25, .5] });
  S.post(8.1, .1, 1); hotspots.push({ id: 'toLake', name: 'Gap in the hedge', at: [8.4, 1.2, .2], size: [1.5, 2.5, .8], stand: [7.7, .9], face: Math.PI / 2, glow: [7.5, 9.3, .1, 2.3, -.25, .5] });
  S.tree(-.2, -4.6, 7, .5); S.tree(-9.6, -3.6, 6, 2); S.tree(8.6, -4.8, 6.6, 1); k.at(-9.4, 0, 5, 0, () => { k.add(M.fore, new THREE.ExtrudeGeometry(archPath(THREE.Shape, .5, -.3, .9, 1.4), { depth: .2, bevelEnabled: false }), 0, 0, 0, 0, .2, .09); k.box(M.fore, .13, 2, .13, 2.1, -.2, 0, .02, 0, 0, -.1); k.box(M.fore, .8, .13, .13, 2.15, 1.2, 0, .02, 0, 0, -.1); });
  k.flush(scene); shade(-5.8, -2.4, 5.4, 1.4); shade(-1.8, -1.3, 2.6, 3); shade(1.1, -2, 1.7, 1.6); shade(CX, BACK + .4, 5, 1.6);
  lamp(-1.6, 1.8, .4, 3, 4.5, '#a9c0ee'); lamp(CX, 3.6, -1.6, 5, 5, '#a9c0ee'); const cold = lamp(CX, 1.2, -2.5, 0, 4, '#6fd0c0');
  let open = false;
  return S.finish({
    bounds: { x0: -8.4, x1: 8.4, z0: -2.45, z1: 2.8 }, foreground: M.fore.userData.mesh, exits: { toFront2: { side: -1, z: .9, to: 'front', arrive: 'toGraves' }, cryptDoor: { x: CX, to: 'crypt', arrive: 'cryptOut' }, toLake: { side: 1, z: .9, to: 'lake', arrive: 'toGraves2' } },
    floor: 'snow', music: 'dread', mood: OUTDOORS, snow: .8, sounds: [{ name: 'wind', volume: 1.4 }],
    show({ discs: at, crypt }) { at.forEach((s, i) => { discs[i].material[1].map = faces[s]; discs[i].userData.turn = 1; }); open = crypt; cold.userData.i = crypt ? 4 : 0; },
    restore(s) { this.show(s); for (const d of discs) d.userData.turn = 0; slab.position.x = CX + (open ? 1.15 : 0); angel.position.x = [1.1, 1.25, .95][Math.floor(rnd(3))]; angel.rotation.y = rnd(-1.4, 1.4); },
    update(t, dt, hero) {
      for (const d of discs) { const u = d.userData.turn = Math.max(0, d.userData.turn - dt * 2.4); d.rotation.set(Math.PI / 2, Math.PI / 2 - u * u * 1.2, 0); }
      slab.position.x = THREE.MathUtils.damp(slab.position.x, CX + (open ? 1.15 : 0), .9, dt); if (Math.abs(hero.x - 1.1) > 6.5) angel.rotation.y = Math.atan2(hero.x - 1.1, 3); // turned to follow, whenever you've gone far enough not to see it
    },
  });
}

export function buildLake(dawn = false) {
  const HW = 9, S = createGrounds(HW, { dawn, moonAt: [5, 12], wood: false }), { scene, k, M, time, hotspots, block, prop, shade, lamp, drift } = S;
  S.land.scale.set(1, .1, .24); S.land.position.set(0, .012, 2.95); // only the shore. The rest is ice
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(90, 42), new THREE.MeshStandardMaterial({ map: T.blackIce(dawn), roughness: dawn ? .35 : .22, metalness: .15, color: dawn ? '#ffe0cc' : '#b9cdec' })); ice.rotation.x = -Math.PI / 2; ice.position.set(0, -.02, -20); ice.receiveShadow = true; scene.add(ice);
  const far = T.trees(16, dawn ? '#6d4f5c' : '#0a1424'); for (const s of [-1, 0, 1]) S.flat(far, 26, 4.6, s * 25, 1.9, -40);
  // The village: a church and some windows, a very long way off
  k.at(3, 0, -38, 0, () => { const dim = new THREE.MeshBasicMaterial({ color: dawn ? '#5b4450' : '#0a1322', fog: false }); k.box(dim, 1.2, 3.6, 1, 0, 0, 0); k.add(dim, new THREE.ConeGeometry(.85, 3, 4), 0, 5, 0, 0, .78, 0); for (let i = 0; i < 11; i++) { const x = -7 + i * 1.4 + (i > 4 ? 1 : 0), h = rnd(.9, 1.7); k.box(dim, 1.2, h, 1, x, 0, 0); k.add(dim, new THREE.ConeGeometry(.95, .8, 4), x, h + .4, 0, 0, .78, 0); } });
  const lights = new THREE.Group(); scene.add(lights); if (!dawn) { const dot = T.softDot(); for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#ffb35c', fog: false, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(-4.6 + rnd(15), rnd(.3, 1.3), -37); s.scale.setScalar(rnd(.4, .9)); lights.add(s); } const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#ffe0a0', fog: false, blending: THREE.AdditiveBlending, depthWrite: false })); c.position.set(3, 3.1, -37); c.scale.setScalar(1.5); lights.add(c); }
  if (dawn) S.flat(T.moon(), 30, 30, 7, 2.6, -41, { blending: THREE.AdditiveBlending, color: '#ffcf90' });
  // The light lying on the ice
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(9, 34).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...additive, uniforms: { t: time, c: { value: new THREE.Color(dawn ? '#ffb070' : '#5d86c0') } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float t;varying vec2 u;void main(){float x=abs(u.x-.5)*2.;float a=pow(clamp(1.-x,0.,1.),1.7)*smoothstep(0.,.25,u.y)*(.75+.25*sin(u.y*130.+sin(u.x*24.)*2.));gl_FragColor=vec4(c*a*'+(dawn ? '.16' : '.42')+',1.);}' })); streak.position.set(dawn ? 6 : 4, 0, -19.5); scene.add(streak);

  /* ---------- Jetty ---------- */
  k.at(-3.6, 0, -2.6, 0, () => { for (let i = 0; i < 13; i++) k.box(M.oak, 1.25, .06, .25, rnd(-.03, .03), .3 + rnd(-.01, .01), 1.6 - i * .29, .01, 0, rnd(-.03, .03)); for (const s of [-1, 1]) { k.box(M.dark, .1, .12, 3.7, s * .5, .2, -.15); for (const z of [1.4, -.2, -1.8]) { k.cyl(M.dark, .07, .08, 1.3, s * .64, .35, z); drift(s * .64, z, .2, .2, .06, .98); } } for (let i = 0; i < 6; i++) drift(rnd(-.4, .4), 1.4 - i * .6, rnd(.4, .9), .4, .035, .34); });
  block(-4.4, -2.8, -4, -.75);
  k.at(-3.35, .36, -1.35, .5, () => { for (const s of [-1, 1]) k.at(s * .1, 0, s * .05, s * .3, () => { k.ball(M.dark, .07, 0, .09, 0, 0, 0, 0, .75, .7, 1.7); k.lathe(M.dark, [[.06, 0], [.06, .1], [.07, .2]], 0, .08, -.06, 12); k.box(M.steel, .012, .05, .36, 0, 0, .02, .004); }); });
  if (!dawn) hotspots.push({ id: 'skates', name: 'Ice skates', small: true, at: [-3.35, .5, -1.35], size: [.75, .6, .6], stand: [-2.4, -.4], face: -2.3, glow: [-3.75, -2.95, .37, .72, -1.7, -1] });

  /* ---------- What the ice was keeping ---------- */
  const X = 2.6, Z = -1.75, water = new THREE.Mesh(new THREE.CircleGeometry(1, 11).scale(1.35, .62, 1), new THREE.MeshStandardMaterial({ color: '#01030a', roughness: .03, metalness: .2 })); water.rotation.x = -Math.PI / 2; water.position.set(X, .012, Z); scene.add(water);
  const plates = prop(X, 0, Z, 0, 0, p => { const m = std('#9fb6d6', { roughness: .3 }); for (let i = 0; i < 9; i++) { const a = i * .698, r = rnd(.9, 1.1); p.box(m, rnd(.35, .6), .07, rnd(.2, .34), Math.cos(a) * 1.4 * r, .02, Math.sin(a) * .62 * r, .02, rnd(-.35, .35), a, rnd(-.3, .3)); } });
  const cracks = new THREE.Group(); scene.add(cracks); const crackM = new THREE.LineBasicMaterial({ color: '#d5e6fa', transparent: true, opacity: .55 }); for (let i = 0; i < 9; i++) { const a = i * .698 + rnd(.3), pts = []; let x = X + Math.cos(a) * 1.3, z = Z + Math.sin(a) * .6, d = a; for (let j = 0; j < (i > 4 ? 26 : 7); j++) { pts.push(new THREE.Vector3(x, .015, z)); d += rnd(-.35, .35); x += Math.cos(d) * .34; z += Math.sin(d) * .5; if (z > -.8) break; } cracks.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), crackM)); }
  if (dawn) hotspots.push({ id: 'sun', name: 'Morning', at: [5.5, 2, -6], size: [6, 3, 1], stand: [4, 0], face: BACKWARDS, glow: [0, 0, 0, 0, 0, 0] });
  else hotspots.push(
    { id: 'hole', name: 'Something under the ice', small: true, when: s => s.risen, at: [X, .3, Z], size: [3, 1, 1.4], stand: [X - .3, -.45], face: BACKWARDS, glow: [X - 1.9, X + 1.9, -.01, .3, Z - 1, Z + 1] },
    { id: 'ice', name: 'Frozen lake', at: [0, .45, -4.5], size: [17, 1.3, 1], stand: [.2, -.5], face: BACKWARDS, glow: [0, 0, 0, 0, 0, 0] },
    { id: 'village', name: 'Lights on the far shore', small: true, at: [2.2, 2.05, -5], size: [7.5, 1.1, .5], stand: [5, -.4], face: BACKWARDS, glow: [-7, 12, -.5, 7, -39.2, -36] });
  if (!dawn) { S.post(-8.1, .1, -1); hotspots.push({ id: 'toGraves2', name: 'Graveyard', at: [-8.4, 1.2, .2], size: [1.5, 2.5, .8], stand: [-7.7, .9], face: -Math.PI / 2, glow: [-9.3, -7.5, .1, 2.3, -.25, .5] }); }
  // Reeds, and a boat that isn't going anywhere
  const reed = std('#4b4630', { roughness: 1 }); for (let i = 0; i < 70; i++) { const x = rnd() < .5 ? rnd(-9.5, -5) : rnd(6, 10), z = rnd(-2.6, -1), h = rnd(.4, 1.1); k.tube(reed, [[x, 0, z], [x + rnd(-.05, .05), h * .6, z], [x + rnd(-.2, .2), h, z]], .01, 4); if (rnd() < .4) k.ball(M.dark, .03, x, h * .97, z, 0, 0, 0, 1, 3, 1); }
  k.at(7.3, .12, -2, .5, () => { const g = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.35, .5, .52); k.add(std('#33404a', { side: THREE.DoubleSide, roughness: .8 }), g, 0, .45, 0); k.box(M.oak, .24, .04, .92, -.3, .36, 0); drift(.1, 0, 1.9, .75, .1, .2); k.tube(M.dark, [[.2, .4, -.3], [.7, .6, .5], [1, .7, 1]], .025); }, 0, .12); block(6, 8.6, -2.9, -1.2);
  k.flush(scene); shade(-3.6, -1.6, 2, 3.6, .5); shade(7.3, -2, 3, 1.6, .5);
  if (!dawn) { lamp(X, 1.4, -.4, 3, 4.5, '#8fb8ff'); lamp(-3.4, 1.6, -.6, 2.5, 4, '#a9c0ee'); } const below = lamp(X, .25, Z, 0, 3.5, '#5fd0c4');
  return S.finish({
    bounds: { x0: -8.4, x1: 8, z0: -.75, z1: 2.8 }, exits: dawn ? {} : { toGraves2: { side: -1, z: .9, to: 'graves', arrive: 'toLake' } },
    floor: 'snow', music: dawn ? 'music' : 'dread', mood: dawn ? { key: .5, shine: 1.2, lantern: .3, calm: true } : { key: .6, shine: .7 }, snow: dawn ? .35 : .7, sounds: [{ name: 'wind', volume: dawn ? .5 : 1.6 }],
    restore({ risen }) { const on = risen && !dawn; water.visible = plates.visible = cracks.visible = on; }, show({ truth }) { below.userData.i = truth ? 0 : 5; },
    update(t) { if (dawn || !water.visible) below.userData.i = 0; lights.children.forEach((s, i) => { s.material.opacity = .7 + .3 * Math.sin(t * 1.3 + i * 2.1); }); },
  });
}
