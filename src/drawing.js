// The drawing room. Units are metres-ish; x runs left to right, the back wall is at z = -3.
import * as THREE from 'three';
import * as T from './textures.js';
import { V } from './build.js';
import { createStage, archPath, std, NOISE, additive, BACK, TOP } from './stage.js';

const { rnd } = T;
const HW = 10.5;
const WINDOWS = [-4.2, 4.2];
const MOON = V(.32, -.78, 1).normalize(); // direction moonlight travels

export function buildDrawingRoom() {
  const { scene, k, M, time, chill, hotspots, block, candle, shell, ground, wainscot, doorHole, doorway, frame, smallPicture, sconce, prop, shade, cobwebs, lamp, finish } = createStage(HW);

  /* ---------- Shell ---------- */
  shell({ paper: T.wallpaper(HW * 2, TOP), sidePaper: T.wallpaper(7, TOP, false),
    holes: [...WINDOWS.map(x => [x, archPath(THREE.Path, .95, 1.2, 3.3, 4.75)]), [-8.7, doorHole()]] });
  const ft = T.floor(); ft.repeat.set(4.4, 1.9);
  ground(new THREE.MeshStandardMaterial({ map: ft, bumpMap: ft, bumpScale: 2, roughness: .68 }));
  wainscot([[-HW, -9.75], [-7.65, -1.6], [1.6, HW]]); // stops for the door and chimney breast

  /* ---------- Windows ---------- */
  const nightT = T.night();
  for (const [i, x] of WINDOWS.entries()) {
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: nightT, fog: false, color: '#b8c8dc' }));
    sky.position.set(x + (i ? .6 : .9), 3.3, -6.5); if (i) sky.scale.x = -1; sky.material.side = THREE.DoubleSide;
    scene.add(sky);
    const outline = archPath(THREE.Path, .95, 1.2, 3.3, 4.75).getPoints(10);
    k.at(x, 0, BACK, 0, () => {
      k.tube(M.stone, outline.slice(0, -1).map(p => [p.x * 1.06, p.y + (p.y < 1.3 ? -.02 : .05), .03]), .085, 90, true);
      for (const mx of [-.32, .32]) k.box(M.dark, .055, 3.32, .07, mx, 1.2, -.25, .015);
      for (let y = 1.62; y < 4.2; y += .43) k.box(M.dark, y > 3.7 ? 1.55 : 1.88, .03, .045, 0, y, -.25, .01);
      for (const s of [-1, 1]) k.tube(M.dark, [[s * .95, 3.3, -.25], [s * .4, 3.62, -.25], [0, 4.1, -.25]], .024);
      k.box(M.stone, 2.25, .13, .42, 0, 1.08, .06, .03);
      // Pelmet and curtains
      k.box(M.dark, 3.05, .3, .42, 0, 4.86, .22, .05);
      k.box(M.gold, 3.1, .045, .46, 0, 4.86, .22, .02);
      for (const s of [-1, 1]) {
        const g = new THREE.PlaneGeometry(1, 1, 60, 40), p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const u = p.getX(j) + .5, v = .5 - p.getY(j), y = 4.9 - v * 4.86, tie = Math.exp(-(((y - 1.75) / .55) ** 2));
          const width = THREE.MathUtils.lerp(.8, .55, v) * (1 - tie * .6), gather = v < .6 ? .3 * (v / .6) ** 2 : .22;
          const wob = Math.sin(v * 7 + s) * .03 + (v > .6 ? Math.sin(u * 9) * .03 : 0);
          p.setXYZ(j, s * (1.42 - u * width - .05 * gather) + wob, y, .2 + Math.sin(u * 38 + Math.sin(v * 4) * 1.2) * .065 * (1 - tie * .4) + tie * .05);
        }
        g.computeVertexNormals();
        k.add(M.velvet, g);
        k.add(M.gold, new THREE.TorusGeometry(.17, .024, 8, 24), s * 1.27, 1.75, .24, Math.PI / 2, 0, 0, 1, .62, 1);
        k.ball(M.gold, .045, s * 1.13, 1.7, .36); k.cyl(M.gold, .015, .045, .2, s * 1.13, 1.57, .36);
      }
    });
  }
  hotspots.push({ id: 'window', name: 'Moonlit window', at: [4.2, 3, -2.9], size: [1.9, 3.4, .3], stand: [4.2, -1.7], face: Math.PI, glow: [.8, 9, 0, 9, -7, -3.02] });

  const door = doorway(-8.7, { glow: T.glow('#1d2436', '#0a0c14') });
  hotspots.push({ id: 'door', name: 'Hall door', at: [-8.7, 1.65, -2.8], size: [1.7, 3.3, .4], stand: [-8.7, -1.9], face: Math.PI, glow: [-10, -7.4, 0, 4, -6, -3.02] });

  /* ---------- Fireplace ---------- */
  k.at(0, 0, BACK, 0, () => {
    k.box(M.oak, .72, TOP, .5, -1.24, 0, .25); k.box(M.oak, .72, TOP, .5, 1.24, 0, .25);
    k.box(M.oak, 1.78, TOP - 1.4, .5, 0, 1.4, .25);
    for (const s of [-1, 1]) {
      k.box(M.dark, .42, 2.6, .06, s * 1.28, 2.2, .52, .025);
      k.box(M.stone, .42, 1.3, .3, s * .97, .16, .6, .04); k.box(M.stone, .52, .2, .38, s * .97, 0, .62, .03);
      k.box(M.stone, .3, 1, .06, s * .97, .28, .77, .025);
      // Carved corbel faces
      k.ball(M.stone, .15, s * .97, 1.4, .75, 0, 0, 0, .85, 1.1, .8);
      k.ball(M.stone, .045, s * .97, 1.37, .87); for (const q of [-1, 1]) { k.ball(M.near, .026, s * .97 + q * .05, 1.43, .86); k.ball(M.stone, .05, s * .97 + q * .1, 1.55, .72, 0, 0, -q * .4, .6, 2, .6); }
      k.box(M.brick, .06, 1.2, .5, s * .78, 0, .3, .01);
    }
    k.box(M.stone, 2.3, .34, .34, 0, 1.36, .6, .04);
    k.box(M.dark, 1.3, .16, .06, 0, 1.45, .78, .025);
    k.box(M.stone, 2.75, .13, .56, 0, 1.7, .62, .035);
    k.box(M.brick, 1.6, 1.4, .05, 0, 0, .06, .01);
    k.box(M.stone, 2.7, .07, 1.2, 0, 0, 1.05, .025);
    // Logs, dogs and tools
    for (const [x, y, z, r, a] of [[-.05, .2, .42, .085, .06], [.08, .2, .24, .08, -.1], [0, .34, .33, .075, .2]]) k.cyl(M.ember, r, r * 1.1, .85, x, y, z, 0, a, Math.PI / 2);
    for (const s of [-1, 1]) {
      k.lathe(M.iron, [[.07, 0], [.03, .05], [.025, .2], [.04, .24], [.02, .3], [.045, .38], [0, .43]], s * .5, .07, .72, 12);
      k.cyl(M.iron, .015, .015, .5, s * .5, .14, .48, Math.PI / 2);
    }
    k.lathe(M.iron, [[.13, 0], [.12, .03], [.02, .05], [.018, .8], [.03, .84], [0, .88]], 1.55, .07, .85, 12);
    for (const s of [-1, 1]) k.cyl(M.iron, .01, .01, .62, 1.55 + s * .08, .5, .9, .03, 0, s * .05);
    // Mantel clutter
    candle(-1.08, 1.84, .68, .24); candle(-.93, 1.84, .74, .13); candle(1.12, 1.84, .7, .18);
    k.lathe(M.china, [[.05, 0], [.06, .02], [.1, .12], [.08, .22], [.035, .28], [.05, .33]], -.62, 1.83, .7, 16);
  });
  block(-1.75, 1.75, -3, -1.75);
  hotspots.push({ id: 'fire', name: 'Fireplace', at: [0, .8, -2.3], size: [2.2, 1.5, .8], stand: [-.6, -1.3], face: 2.9, glow: [-1.42, 1.42, .02, 1.84, -2.96, -1.7] });

  // Lord Blackwood
  // Slides the painted irises sideways inside the eyelids.
  const gaze = { value: 0 }, sitter = T.picture('portrait'), nobody = T.emptyPortrait(), lord = new THREE.MeshStandardMaterial({ map: sitter, roughness: .5 });
  lord.onBeforeCompile = sh => {
    sh.uniforms.gaze = gaze;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gaze;')
      .replace('#include <map_fragment>', `vec2 px=vMapUv*vec2(776.,1035.);float gx=0.;
        for(int i=0;i<2;i++){vec2 d=(px-(i==0?vec2(331.,711.):vec2(452.,713.)))/vec2(25.,10.);gx+=smoothstep(1.,.35,length(d));}
        diffuseColor*=texture2D(map,vMapUv-vec2(gaze*gx/776.,0.));`);
  };
  k.at(0, 3.1, BACK + .53, 0, () => {
    frame(lord, 1.14, 1.52);
  }, .03, .018);
  hotspots.push({ id: 'portrait', name: 'Lord Blackwood', at: [0, 3.1, -2.4], size: [1.4, 1.8, .2], stand: [.5, -1.2], face: Math.PI + .2, glow: [-.86, .86, 2.1, 4.25, -2.485, -2.2] });

  /* ---------- Sconces and small pictures ---------- */
  sconce(-2.12); sconce(2.12);
  smallPicture(-2.15, 1.75, 0, -.05); smallPicture(2.15, 1.8, 1, .02); smallPicture(-7.35, 3.75, 1, .09); smallPicture(6.2, 3.7, 0, -.07);

  /* ---------- Longcase clock ---------- */
  k.at(-6.5, 0, BACK + .34, 0, () => {
    k.box(M.dark, .82, .16, .5, 0, 0, 0, .03); k.box(M.oak, .72, .55, .44, 0, .16, 0, .03); k.box(M.dark, .5, .34, .06, 0, .27, .21, .025);
    k.box(M.dark, .8, .07, .48, 0, .7, 0, .03);
    k.box(M.oak, .56, 1.25, .1, 0, .77, -.13); for (const s of [-1, 1]) k.box(M.oak, .1, 1.25, .32, s * .23, .77, 0);
    k.box(M.near, .4, 1.2, .02, 0, .79, -.07);
    k.box(M.dark, .8, .07, .48, 0, 2.02, 0, .03); k.box(M.oak, .74, .74, .42, 0, 2.09, 0, .03);
    for (const s of [-1, 1]) { k.lathe(M.dark, [[.05, 0], [.028, .06], [.034, .34], [.028, .6], [.05, .68]], s * .34, 2.1, .23, 12); }
    k.box(M.dark, .88, .08, .52, 0, 2.83, 0, .03);
    for (const s of [-1, 1]) { k.tube(M.dark, [[s * .42, 2.93, .16], [s * .3, 3.02, .16], [s * .14, 3.2, .16], [s * .06, 3.22, .16], [s * .1, 3.12, .16]], .045); k.lathe(M.brass, [[.05, 0], [.03, .04], [.055, .1], [0, .24]], s * .4, 2.9, .1, 12); }
    k.lathe(M.brass, [[.05, 0], [.03, .05], [.06, .12], [0, .3]], 0, 2.95, .1, 12);
    k.add(new THREE.MeshStandardMaterial({ map: T.clockFace(), roughness: .5 }), new THREE.CircleGeometry(.27, 32), 0, 2.46, .216);
    k.add(M.brass, new THREE.TorusGeometry(.28, .022, 8, 32), 0, 2.46, .215);
    k.box(M.iron, .018, .17, .01, 0, 2.46, .225, .004); k.box(M.iron, .013, .22, .01, -.012, 2.455, .232, .004, 0, 0, .12);
  });
  const pend = new THREE.Group(); pend.position.set(-6.5, 1.98, BACK + .36);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .85), M.brass); rod.position.y = -.42;
  const bob = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 12), M.brass); bob.position.y = -.88; bob.scale.z = .3;
  pend.add(rod, bob); scene.add(pend);
  block(-7, -6, -3, -2.35);
  hotspots.push({ id: 'clock', name: 'Longcase clock', at: [-6.5, 1.6, -2.6], size: [.95, 3.2, .6], stand: [-6.1, -1.6], face: 3.5, glow: [-6.97, -6.03, .02, 3.4, -2.78, -2.25] });

  /* ---------- Sheeted chair ---------- */
  {
    const g = new THREE.PlaneGeometry(1, 1, 120, 44), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const a = (p.getX(j) + .5) * Math.PI * 2, t = .5 - p.getY(j), c = Math.cos(a), s = Math.sin(a);
      const sq = 1 / Math.pow(Math.abs(c) ** 5 + Math.abs(s) ** 5, .2); // rounded square
      const side = THREE.MathUtils.smoothstep(t, .4, 1), top = Math.min(t / .45, 1);
      const fold = (Math.sin(a * 9 + Math.sin(a * 3) * 1.6) * .6 + Math.sin(a * 17 + 1) * .4) * .075 * side ** 1.3;
      const r = (top * .47 + side * .1) * sq + fold, back = THREE.MathUtils.smoothstep(-s * r, .02, .3);
      const arms = THREE.MathUtils.smoothstep(Math.abs(c * r), .28, .42) * .2;
      const hTop = .62 + arms * (1 - back) + back * .72 + Math.sin(c * r * 13) * .018;
      p.setXYZ(j, c * r, Math.max(.015, hTop * (1 - Math.max(0, (t - .42) / .58) ** 1.12) + Math.sin(a * 5) * .02 * side), s * r * .95);
    }
    g.computeVertexNormals();
    k.at(-4, 0, -1.75, .35, () => k.add(M.sheet, g, 0, 0, 0, 0, 0, 0, 1.25, 1.12, 1.2));
  }
  block(-4.65, -3.35, -2.4, -1.15);
  hotspots.push({ id: 'sheet', name: 'Something under a sheet', at: [-4, .8, -1.7], size: [1.3, 1.5, 1.2], stand: [-3.1, -.8], face: -2.2, glow: [-4.8, -3.2, .03, 1.75, -2.55, -.95] });

  /* ---------- Armchair and side table ---------- */
  k.at(2.5, 0, -1.05, -.62, () => {
    const C = M.chair;
    k.box(C, .84, .26, .78, 0, .24, 0, .08); k.box(C, .66, .17, .7, 0, .47, .06, .075);
    k.box(C, .8, 1.05, .2, 0, .45, -.36, .095, -.14, 0, 0); k.ball(C, .2, 0, 1.5, -.42, 0, 0, 0, 1.75, .55, .5);
    for (const s of [-1, 1]) {
      k.box(C, .17, .42, .72, s * .42, .36, .02, .08); k.cyl(C, .1, .1, .7, s * .43, .78, .03, Math.PI / 2);
      k.box(C, .11, .66, .32, s * .42, .84, -.27, .05, -.1, 0, 0);
      k.add(M.gold, new THREE.TorusGeometry(.075, .012, 6, 18), s * .43, .78, .385);
      for (const z of [-.32, .32]) k.lathe(M.dark, [[.03, 0], [.045, .05], [.025, .12], [.05, .25]], s * .35, 0, z, 10);
    }
    for (const [x, y] of [[-.18, .98], [.18, .98], [0, 1.16], [-.18, 1.33], [.18, 1.33], [0, .82]]) k.ball(M.gold, .018, x, y, -.265 - (y - .82) * .14);
  });
  block(1.95, 3.05, -1.65, -.45);
  k.at(3.45, 0, -1.5, .2, () => {
    k.lathe(M.oak, [[0, .74], [.34, .74], [.36, .72], [.33, .69], [.06, .67], [.035, .55], [.06, .42], [.03, .28], [.06, .2], [.05, .14]], 0, 0, 0, 28);
    for (let a = 0; a < 3; a++) { const c = Math.cos(a * 2.09), s = Math.sin(a * 2.09); k.tube(M.oak, [[0, .22, 0], [c * .14, .17, s * .14], [c * .27, .03, s * .27]], .025); }
    k.box(M.book, .24, .045, .17, -.12, .745, .04, .01, 0, .4, 0); k.box(M.paper, .2, .035, .15, -.1, .79, .05, .006, 0, .2, 0);
    k.lathe(M.china, [[.02, 0], [.075, .012], [.08, .018]], .13, .745, .12, 16); k.lathe(M.china, [[.02, 0], [.045, .025], [.05, .065]], .13, .757, .12, 16);
    candle(.08, .755, -.13, .2, .03);
  });
  block(3.1, 3.8, -1.85, -1.15);
  hotspots.push({ id: 'chair', name: 'Wing chair', at: [2.5, .8, -1.05], size: [1, 1.5, 1], stand: [1.5, -.3], face: 2.2, glow: [1.88, 3.08, .03, 1.8, -1.75, -.35] });

  /* ---------- Suit of armour ---------- */
  k.at(6.25, 0, -2.35, -.12, () => {
    const S = M.steel;
    k.box(M.dark, .8, .16, .62, 0, 0, 0, .03); k.box(M.oak, .7, .1, .54, 0, .16, 0, .02);
    for (const s of [-1, 1]) {
      k.ball(S, .1, s * .13, .32, .06, 0, 0, 0, .8, .65, 1.6);
      k.lathe(S, [[.05, 0], [.075, .15], [.085, .28], [.06, .44]], s * .13, .32, 0, 14); k.ball(S, .085, s * .13, .77, .02);
      k.lathe(S, [[.07, 0], [.1, .18], [.12, .34], [.1, .44]], s * .13, .79, 0, 14);
      k.ball(S, .15, s * .3, 1.68, 0, 0, 0, s * -.3, 1.1, .85, 1);
      k.lathe(S, [[.055, 0], [.075, .14], [.07, .3]], s * .35, 1.36, 0, 12, 0, 0, s * .08); k.ball(S, .075, s * .36, 1.35, 0);
    }
    k.cyl(S, .065, .05, .32, -.38, 1.2, .1, -.7, 0, 0); k.ball(S, .065, -.39, 1.09, .22);
    k.cyl(S, .065, .05, .32, .38, 1.2, .1, -.7, 0, 0); k.ball(S, .065, .39, 1.09, .22);
    k.lathe(S, [[.27, 0], [.25, .1], [.18, .2]], 0, 1.08, 0, 18, 0, 0, 0, 1, 1, .75);
    k.lathe(S, [[.17, 0], [.19, .1], [.27, .32], [.25, .46], [.1, .56]], 0, 1.24, 0, 20, 0, 0, 0, 1, 1, .8);
    k.lathe(S, [[.12, 0], [.1, .04], [.14, .08], [.16, .2], [.13, .33], [0, .4]], 0, 1.76, 0, 18, 0, 0, 0, .9, 1, 1.1);
    k.add(S, new THREE.ConeGeometry(.125, .2, 14), 0, 1.93, .1, Math.PI / 2, 0, 0, 1, 1, .8);
    k.box(M.near, .2, .016, .1, 0, 1.985, .105, .004);
    for (let i = 0; i < 4; i++) k.box(M.near, .008, .05, .02, -.036 + i * .024, 1.89, .165, .002);
    k.tube(M.velvet, [[0, 2.14, 0], [0, 2.3, -.05], [0, 2.34, -.18], [0, 2.18, -.3]], .05);
    k.cyl(M.oak, .02, .02, 2.7, -.41, 1.6, .26); k.add(S, new THREE.ConeGeometry(.045, .38, 4), -.41, 3.12, .26);
    const axe = new THREE.Shape(); axe.moveTo(0, -.09); axe.quadraticCurveTo(-.15, -.08, -.27, -.23); axe.quadraticCurveTo(-.36, 0, -.27, .23); axe.quadraticCurveTo(-.15, .08, 0, .09);
    k.add(S, new THREE.ExtrudeGeometry(axe, { depth: .012, bevelSize: .006, bevelThickness: .006, bevelSegments: 1 }), -.41, 2.76, .255);
  });
  block(5.7, 6.75, -3, -1.9);
  hotspots.push({ id: 'armour', name: 'Suit of armour', at: [6.25, 1.4, -2.3], size: [.95, 2.8, .7], stand: [5.6, -1.4], face: 2.6, glow: [5.68, 6.8, .03, 3.4, -2.72, -1.9] });

  /* ---------- Bookcase ---------- */
  const books = [];
  k.at(8.75, 0, BACK + .27, 0, () => {
    const W = 3.1, H = 4.2;
    k.box(M.near, W, H, .04, 0, 0, -.22);
    for (const x of [-W / 2, 0, W / 2]) { k.box(M.oak, .11, H, .52, x, 0, 0, .02); k.box(M.dark, .15, H - .3, .05, x, .2, .27, .02); }
    k.box(M.dark, W + .3, .2, .62, 0, 0, .02, .03); k.box(M.dark, W + .36, .2, .66, 0, H, .02, .05); k.box(M.oak, W + .16, .14, .58, 0, H - .13, .02, .03);
    for (let r = 0; r < 7; r++) {
      const y = .2 + r * .57;
      k.box(M.oak, W, .045, .5, 0, y - .045, 0, .01);
      if (r < 7) for (const b of [-1, 1]) {
        let x = b < 0 ? -W / 2 + .08 : .08; const end = x + W / 2 - .17;
        while (x < end - .05) {
          if (rnd() < .06) { x += rnd(.08, .22); continue; }
          const t = rnd(.03, .085), h = rnd(.3, .47), lean = rnd() < .07 ? rnd(.08, .2) : 0;
          if (x + t > end) break;
          books.push([8.75 + x + t / 2 + lean * h / 2, y + h / 2, BACK + .3 + rnd(-.03, .05), t, h, rnd(.26, .34), -lean]); x += t + .003 + lean * h;
        }
      }
    }
    // Rolling ladder
    k.at(-.55, 0, .62, 0, () => {
      for (const s of [-1, 1]) k.box(M.oak, .06, 3.7, .08, s * .24, 0, 0, .02);
      for (let y = .3; y < 3.6; y += .36) k.cyl(M.oak, .02, .02, .48, 0, y, 0, 0, 0, Math.PI / 2);
    }, -.1);
  });
  for (let i = 0, y = 0; i < 5; i++) { const h = rnd(.05, .09); books.push([6.95 + rnd(.05), y + h / 2, -1.95, h, rnd(.3, .4), rnd(.24, .3), Math.PI / 2, rnd(-.4, .4)]); y += h; }
  const bookMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), std('#fff', { roughness: .75 }), books.length);
  const o = new THREE.Object3D(), col = new THREE.Color(), pal = ['#5a2320', '#2c3b3a', '#57452a', '#27303f', '#3f4a2d', '#6b5633', '#3a2230', '#77603c'];
  books.forEach(([x, y, z, w, h, d, r, ry = 0], i) => {
    o.position.set(x, y, z); o.rotation.set(0, ry, r); o.scale.set(w, h, d); o.updateMatrix(); bookMesh.setMatrixAt(i, o.matrix);
    bookMesh.setColorAt(i, col.set(pal[Math.floor(rnd(pal.length))]).multiplyScalar(rnd(.7, 1.3)));
  });
  bookMesh.castShadow = bookMesh.receiveShadow = true; scene.add(bookMesh);
  block(7, 10.5, -3, -1.85);
  hotspots.push({ id: 'bookcase', name: 'Bookcase', at: [8.75, 2.1, -2.6], size: [3.2, 4.3, .8], stand: [8.6, -1.3], face: Math.PI, glow: [7.08, 10.32, .03, 4.6, -2.97, -1.7] });

  /* ---------- Candelabrum and chandelier ---------- */
  k.at(-2.45, 0, -2.3, .3, () => {
    k.lathe(M.iron, [[.22, 0], [.2, .04], [.06, .08], [.03, .16], [.05, .24], [.022, .34], [.022, 1.2], [.05, 1.26], [.02, 1.34], [.02, 1.52]], 0, 0, 0, 16);
    candle(0, 1.54, 0, .22, .03);
    for (let i = 0; i < 4; i++) { const c = Math.cos(i * 1.57), s = Math.sin(i * 1.57); k.tube(M.iron, [[0, 1.24, 0], [c * .16, 1.16, s * .16], [c * .29, 1.26, s * .29], [c * .29, 1.38, s * .29]], .014); candle(c * .29, 1.39, s * .29, rnd(.12, .22), .028); }
  });
  block(-2.7, -2.2, -2.6, -2);
  k.at(0, 4.55, .4, .2, () => {
    k.add(M.iron, new THREE.TorusGeometry(.78, .035, 8, 48), 0, 0, 0, Math.PI / 2); k.add(M.iron, new THREE.TorusGeometry(.4, .025, 8, 36), 0, .32, 0, Math.PI / 2);
    k.lathe(M.iron, [[0, -.3], [.05, -.25], [.02, -.16], [.1, -.05], [.04, .08], [.03, .5], [.06, .6], [.02, 1.1]], 0, 0, 0, 14);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      k.tube(M.iron, [[c * .06, 0, s * .06], [c * .4, -.12, s * .4], [c * .78, 0, s * .78]], .017); k.tube(M.iron, [[c * .78, 0, s * .78], [c * .5, .2, s * .5], [c * .4, .32, s * .4], [c * .04, .8, s * .04]], .009);
      candle(c * .78, .05, s * .78, rnd(.1, .22), .03);
    }
  });

  /* ---------- Foreground silhouettes, for depth when the camera slides ---------- */
  k.at(7.15, -.25, 5.2, 0, () => {
    k.box(M.fore, 1.05, 1.5, .2, 0, 0, 0, .1); k.ball(M.fore, .3, 0, 1.5, 0, 0, 0, 0, 1.6, .5, .4);
    for (const s of [-1, 1]) k.lathe(M.fore, [[.06, 0], [.05, .1], [.09, .18], [0, .28]], s * .5, 1.45, 0, 12);
  });
  k.at(-7, -.15, 5.1, 0, () => {
    k.lathe(M.fore, [[.3, 0], [.25, .9], [.32, 1], [.1, 1.05], [.08, 1.15], [.26, 1.4], [.3, 1.62], [.18, 1.78], [.24, 1.86], [.1, 1.93], [0, 2.02]], 0, 0, 0, 24);
    for (const s of [-1, 1]) k.add(M.fore, new THREE.TorusGeometry(.13, .024, 8, 20), s * .29, 1.55, 0);
  });

  k.flush(scene);

  /* ---------- Things you can pick up: each is its own group, so it can move or vanish ---------- */
  const props = {
    skull: prop(.72, 1.83, BACK + .7, 0, -.25, p => {
      p.ball(M.bone, .1, 0, .12, 0, 0, 0, 0, .9, .95, 1.1); p.box(M.bone, .1, .08, .1, 0, 0, .05, .03);
      for (const s of [-1, 1]) p.ball(M.near, .028, s * .038, .115, .087); p.ball(M.near, .012, 0, .075, .1);
    }),
    book: prop(2.55, .635, -1.1, -.2, -.45, p => p.at(0, 0, 0, Math.PI / 2, () => {
      const red = std('#8c2320', { roughness: .55 });
      p.box(red, .075, .38, .29, 0, 0, 0, .012); p.box(M.paper, .055, .36, .29, 0, .01, -.008, .004);
      for (const y of [.06, .27]) p.box(M.gold, .081, .022, .296, 0, y, 0, .006);
      for (const s of [-1, 1]) p.ball(M.gold, .04, s * .036, .185, 0, 0, 0, 0, .25, 1, 1);
    })),
  };
  hotspots.push({ id: 'skull', name: 'Skull', small: true, at: [.72, 1.95, -2.28], size: [.36, .36, .36], stand: [.75, -1.3], face: Math.PI, glow: [.55, .9, 1.85, 2.15, -2.44, -2.1] });
  hotspots.push({ id: 'book', name: 'Red book', small: true, at: [2.55, .83, -1.08], size: [.42, .48, .3], stand: [1.62, -.35], face: 2.2 });

  /* ---------- Rug, contact shadows, cobwebs ---------- */
  const rugG = new THREE.PlaneGeometry(6.6, 2.9, 90, 40), rp = rugG.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), c = Math.max(0, (x - 2.7) + (-y - .9)); // one lifted corner
    rp.setZ(i, .014 + Math.sin(x * 2.2 + y) * .004 + c * c * .16 + .035 * Math.exp(-(((x + 2.1 + y * .3) / .07) ** 2)));
  }
  rugG.computeVertexNormals();
  const rug = new THREE.Mesh(rugG, new THREE.MeshStandardMaterial({ map: T.picture('rug'), roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.rotation.z = .025; rug.position.set(-.1, .006, .55); rug.receiveShadow = true; rug.castShadow = true;
  scene.add(rug);

  shade(0, -3, 26, 1.5, .9); shade(-6.5, -2.5, 1.7, 1.4); shade(-4, -1.75, 2.3, 2.2); shade(2.5, -1.05, 1.9, 1.8); shade(3.45, -1.5, 1.1, 1.1, .6);
  shade(6.25, -2.3, 1.7, 1.5); shade(8.75, -2.5, 4.6, 1.8); shade(-10.5, .6, 1.5, 9); shade(10.5, .6, 1.5, 9);

  cobwebs([[-10.45, 5.25, -2.6, 1.7, 1, .5], [10.45, 5.25, -2.5, 1.9, -1, -.5], [-1.65, 5.1, -2.75, 1.1, -1, -.2], [7.05, 4.2, -2.6, 1.1, -1, -.2]]);

  /* ---------- Lights ---------- */
  scene.add(new THREE.HemisphereLight('#6d86ac', '#2f221e', .95));
  const moon = new THREE.DirectionalLight('#a9c8ff', 4.3);
  moon.target.position.set(0, 0, .8); moon.position.copy(moon.target.position).addScaledVector(MOON, -13);
  moon.castShadow = true; moon.shadow.mapSize.set(4096, 2048);
  Object.assign(moon.shadow.camera, { left: -12.5, right: 12.5, top: 6, bottom: -6, near: 1, far: 26 });
  moon.shadow.bias = -.0006; moon.shadow.normalBias = .03; moon.shadow.radius = 1.2;
  scene.add(moon, moon.target);
  const fire = lamp(0, .75, -1.95, 17, 10, '#ff7a2c');
  fire.castShadow = true; fire.shadow.mapSize.set(512, 512); fire.shadow.bias = -.004; fire.shadow.normalBias = .04; fire.shadow.radius = 5; fire.shadow.camera.near = .2;
  fire.userData.fire = true;
  lamp(0, 4.35, 1, 9, 9); lamp(-2.4, 2, -1.9, 5, 6); lamp(2.3, 2.75, -2.4, 4, 5); lamp(-8.7, 3.4, -.6, 11, 7, '#7f9fd0'); lamp(8.6, 3.2, -.3, 7, 6);

  /* ---------- Fire, candle flames, moonbeams, dust ---------- */
  const fireM = new THREE.ShaderMaterial({
    ...additive, uniforms: { t: time, chill }, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 u;varying float s;void main(){u=uv;s=(modelMatrix*vec4(0,0,0,1)).z*9.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,chill;varying vec2 u;varying float s;${NOISE}
      void main(){float w=(u.x-.5)*2.;float f=fbm(vec2(u.x*4.+s,u.y*3.-t*1.9+s));
      float tongue=.55+.4*n(vec2(u.x*5.+s,t*1.1+s));
      float b=smoothstep(.0,.42,f+.42-u.y/tongue*.72-w*w*.72)*smoothstep(0.,.08,u.y);
      vec3 c=mix(vec3(.75,.07,.01),vec3(1.,.42,.06),smoothstep(.1,.6,b));c=mix(c,vec3(1.,.85,.45),smoothstep(.65,1.,b)*(1.-u.y));
      c=mix(c,vec3(.12,.62,.6)*(.3+b),chill);gl_FragColor=vec4(c*b*.62,1.);}`,
  });
  for (const z of [-2.72, -2.58, -2.45]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.05), fireM); m.position.set((z + 2.58) * .5, .68, z); scene.add(m); }

  // Moonbeams: soft-edged slices of the window shape, stepped along the light and blended together
  const SL = 34, LEN = 5.8, bp = [], bw = [], bo = [];
  for (const wx of WINDOWS) for (let i = 0; i < SL; i++) {
    const d = (i + .5) / SL * LEN, ox = MOON.x / MOON.z * d, oy = MOON.y / MOON.z * d;
    for (const [x, y] of [[-1.1, 1], [1.1, 1], [1.1, 4.9], [-1.1, 1], [1.1, 4.9], [-1.1, 4.9]]) { bp.push(wx + x + ox, y + oy, BACK + .05 + d); bw.push(x, y); bo.push(d / LEN); }
  }
  const beams = new THREE.BufferGeometry();
  beams.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); beams.setAttribute('w', new THREE.Float32BufferAttribute(bw, 2)); beams.setAttribute('d', new THREE.Float32BufferAttribute(bo, 1));
  scene.add(new THREE.Mesh(beams, new THREE.ShaderMaterial({
    ...additive, uniforms: { t: time },
    vertexShader: 'attribute vec2 w;attribute float d;varying vec2 q;varying float k;varying vec3 p;void main(){q=w;k=d;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;varying float k;varying vec3 p;uniform float t;${NOISE}
      void main(){float s=.05+k*.3,x=abs(q.x),top=4.72-pow(x,1.7)*1.3;
      float m=smoothstep(.98,.98-s*1.6,x)*smoothstep(1.15,1.15+s*1.6,q.y)*smoothstep(top,top-s*2.2,q.y);
      m*=1.-.55*(1.-k)*(1.-smoothstep(.03,.12+k*.1,abs(x-.32)));
      m*=smoothstep(0.,.35,p.y)*pow(1.-k,1.15)*(.45+.9*fbm(p.xy*1.1+vec2(t*.05,p.z*.6-t*.04)));
      gl_FragColor=vec4(vec3(.3,.48,.85)*.032*m,1.);}`,
  })));

  const spot = id => hotspots.find(h => h.id === id), chair = { at: props.book.position.clone(), turn: props.book.rotation.clone() };
  return finish({
    bounds: { x0: -9.9, x1: 9.9, z0: -2.45, z1: 2.9 }, exits: { door: { x: -8.7, to: 'hall', arrive: 'back' } },
    floor: 'wood', carpets: [[-3.4, 3.2, -.9, 2]],
    sounds: [{ name: 'fire', x: 0, reach: 4.5 }, { name: 'wind', volume: .7 }, { name: 'clock', x: -6.5, reach: 3, every: 1 }], foreground: M.fore.userData.mesh,
    // Trace each mote back along the moonlight and see if it came through a window
    lit: `vec3 m=vec3(${MOON.toArray().map(v => v.toFixed(4))}),o=q-m*((q.z+3.)/m.z);float dx=min(abs(o.x-4.2),abs(o.x+4.2));float lit=step(dx,.9)*step(1.2,o.y)*step(o.y,4.4);`,
    take(id) { props[id].visible = false; spot(id).gone = true; },
    shelve() { props.book.visible = true; props.book.position.set(8.45, 1.92, BACK + .4); props.book.rotation.set(0, -Math.PI / 2, 0); },
    unlock() { door.want = 1; },
    mood: { haunted: true },
    restore({ taken, unlocked, shelved, risen }) {
      props.book.position.copy(chair.at); props.book.rotation.copy(chair.turn);
      for (const id in props) props[id].visible = !taken.includes(id);
      lord.map = risen ? nobody : sitter;
      if (shelved) this.shelve();
      door.want = door.now = unlocked ? 1 : 0;
    },
    update(t, dt, hero) {
      pend.rotation.z = Math.sin(t * Math.PI) * .1;
      gaze.value = THREE.MathUtils.clamp(hero.x * 2.6, -9, 9);
    },
  });
}
