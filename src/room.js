// The drawing room. Units are metres-ish; x runs left to right, the back wall is at z = -3.
import * as THREE from 'three';
import * as T from './textures.js';
import { Kit, V, lathe } from './build.js';

const { rnd } = T;
const HW = 10.5, BACK = -3, TOP = 5.6;
const WINDOWS = [-4.2, 4.2];
export const MOON = V(.32, -.78, 1).normalize(); // direction moonlight travels

const std = (color, o = {}) => {
  const { grain, noCast, ...p } = o;
  const m = new THREE.MeshStandardMaterial({ color, roughness: .8, ...p });
  Object.assign(m.userData, { grain, noCast });
  return m;
};

function archPath(P, w, y0, spring, apex) {
  const p = new P();
  p.moveTo(-w, y0); p.lineTo(w, y0); p.lineTo(w, spring);
  p.quadraticCurveTo(w * .95, spring + (apex - spring) * .62, 0, apex);
  p.quadraticCurveTo(-w * .95, spring + (apex - spring) * .62, -w, spring);
  p.closePath();
  return p;
}

export function buildRoom(scene) {
  const k = new Kit(), wood = T.wood(), stoneT = T.stone(), woodBump = { bumpMap: wood, bumpScale: 1.2 };
  const M = {
    oak: std('#6b4229', { map: wood, ...woodBump, roughness: .52, grain: .45 }),
    dark: std('#3b2419', { map: wood, ...woodBump, roughness: .48, grain: .5 }),
    stone: std('#8f8a86', { map: stoneT, bumpMap: stoneT, bumpScale: 2, roughness: .9, grain: .6 }),
    brick: std('#8a7a72', { map: T.brick(), roughness: 1, grain: .9 }),
    gold: std('#b98a3e', { metalness: .85, roughness: .38 }),
    brass: std('#a8803c', { metalness: .9, roughness: .3 }),
    iron: std('#2a2a30', { metalness: .7, roughness: .5 }),
    steel: std('#a3adba', { metalness: .8, roughness: .36 }),
    velvet: std('#4a2140', { roughness: .95, side: THREE.DoubleSide }),
    chair: std('#5c6034', { roughness: .85 }),
    sheet: std('#a9a99f', { roughness: 1, side: THREE.DoubleSide }),
    wax: std('#e6d5ad', { roughness: .6, emissive: '#c46a22', emissiveIntensity: .35 }),
    bone: std('#c9b992', { roughness: .7 }),
    book: std('#5b2a25', { roughness: .8 }),
    paper: std('#cdbd96', { roughness: 1 }),
    china: std('#d8d5ca', { roughness: .25 }),
    ember: std('#1a0d08', { roughness: 1, emissive: '#ff4a10', emissiveIntensity: .7 }),
    near: std('#0b0a0d', { roughness: .9, noCast: true }),
    fore: std('#0b0a0d', { roughness: .9, noCast: true }),
    plaster: std('#4c4a45', { roughness: 1 }),
  };
  const flames = []; // [x, y, z, size]
  const obstacles = [], hotspots = [];
  const block = (x0, x1, z0, z1) => obstacles.push([x0, x1, z0, z1]);
  const wp = V();
  const flame = (x, y, z, s = 1) => { wp.set(x, y, z).applyMatrix4(k.m); flames.push([wp.x, wp.y, wp.z, s]); };
  const candle = (x, y, z, h = .2, r = .026) => {
    k.lathe(M.wax, [[0, h], [r * .7, h], [r, h - .012], [r * .93, h * .6], [r * 1.12, h * .25], [r * 1.05, 0]], x, y, z, 10);
    k.lathe(M.brass, [[0, 0], [r * 2.2, .004], [r * 2.5, .02], [r * 2.2, .012]], x, y - .006, z, 12);
    flame(x, y + h + .035, z, .85 + rnd(.3));
  };

  /* ---------- Shell ---------- */
  const wallShape = new THREE.Shape([[-17, -.2], [17, -.2], [17, 11], [-17, 11]].map(p => new THREE.Vector2(...p)));
  for (const x of WINDOWS) {
    const pts = archPath(THREE.Path, .95, 1.2, 3.3, 4.75).getPoints(10).map(p => p.add(new THREE.Vector2(x, 0)));
    wallShape.holes.push(new THREE.Path(pts));
  }
  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: .5, bevelEnabled: false });
  const uv = wallGeo.attributes.uv, wpos = wallGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (wpos.getX(i) + HW) / (HW * 2), (wpos.getY(i)) / TOP);
  const paper = T.wallpaper(HW * 2, TOP);
  const wall = new THREE.Mesh(wallGeo, new THREE.MeshStandardMaterial({ map: paper, roughness: .88 }));
  wall.position.z = BACK - .5; wall.castShadow = wall.receiveShadow = true;
  scene.add(wall);

  const sidePaper = T.wallpaper(7, TOP, false);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(8, TOP), new THREE.MeshStandardMaterial({ map: sidePaper, roughness: .88 }));
    w.position.set(s * HW, TOP / 2, 1); w.rotation.y = -s * Math.PI / 2; w.receiveShadow = true;
    scene.add(w);
    k.box(M.oak, .1, 1.05, 8, s * (HW - .05), 0, 1);
    k.box(M.dark, .18, .09, 8, s * (HW - .07), 1.05, 1);
    k.box(M.dark, .16, .2, 8, s * (HW - .08), 0, 1);
    k.box(M.dark, .3, .3, 8, s * (HW - .13), TOP - .3, 1, .06);
    for (let z = -2.4; z < 4; z += 1.1) k.box(M.dark, .05, .62, .8, s * (HW - .11), .3, z, .025);
  }
  const ft = T.floor(); ft.repeat.set(4.4, 1.9);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(23, 10), new THREE.MeshStandardMaterial({ map: ft, bumpMap: ft, bumpScale: 2, roughness: .68 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 1.9; floor.receiveShadow = true;
  scene.add(floor);
  k.box(M.plaster, 24, .3, 9, 0, TOP, 1.2);

  // Cornice, picture rail and ceiling beams
  k.box(M.dark, HW * 2, .32, .3, 0, TOP - .32, BACK + .15, .07);
  k.box(M.oak, HW * 2, .1, .16, 0, TOP - .5, BACK + .08, .03);
  for (let x = -9; x <= 9; x += 3) k.box(M.dark, .34, .34, 8, x, TOP - .34, 1.2, .05);

  // Wainscot, stopping for the door and chimney breast
  for (const [a, b] of [[-HW, -9.75], [-7.65, -1.6], [1.6, HW]]) {
    const w = b - a, c = (a + b) / 2, n = Math.max(1, Math.round(w / .92)), pw = w / n;
    k.box(M.oak, w, 1.04, .08, c, 0, BACK + .04);
    k.box(M.dark, w, .2, .16, c, 0, BACK + .08);
    k.box(M.dark, w, .08, .2, c, 1.03, BACK + .1);
    for (let i = 0; i < n; i++) {
      const x = a + pw * (i + .5);
      k.box(M.dark, pw - .2, .66, .06, x, .29, BACK + .08, .028);
      k.box(M.oak, pw - .34, .52, .06, x, .36, BACK + .1, .028);
    }
  }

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
  hotspots.push({ id: 'window', name: 'Moonlit window', at: [4.2, 3, -2.9], size: [1.9, 3.4, .3], stand: [4.2, -1.7], face: Math.PI });

  /* ---------- Door ---------- */
  k.at(-8.7, 0, BACK, 0, () => {
    const f = archPath(THREE.Shape, .98, 0, 2.5, 3.55), hole = archPath(THREE.Path, .76, .02, 2.42, 3.28);
    f.holes.push(hole);
    k.add(M.stone, new THREE.ExtrudeGeometry(f, { depth: .22, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }));
    k.add(M.dark, new THREE.ExtrudeGeometry(archPath(THREE.Shape, .77, 0, 2.42, 3.29), { depth: .06, bevelEnabled: false }));
    for (let i = -2; i <= 2; i++) k.box(M.oak, .285, [3.02, 2.76, 2.36][Math.abs(i)] + .1, .05, i * .296, .02, .08, .015);
    for (const y of [.55, 2.05]) {
      k.box(M.iron, 1.2, .09, .025, -.12, y, .115, .01);
      k.add(M.iron, new THREE.TorusGeometry(.085, .02, 6, 14), .52, y + .045, .12);
      for (const x of [-.6, -.3, 0, .3]) k.ball(M.iron, .024, x, y + .045, .13);
    }
    k.add(M.brass, new THREE.TorusGeometry(.085, .017, 8, 20), .52, 1.2, .15, .15, 0, 0); k.ball(M.brass, .036, .52, 1.29, .14);
    k.box(M.stone, 2.1, .06, .5, 0, 0, .25, .02);
  });
  hotspots.push({ id: 'door', name: 'Hall door', at: [-8.7, 1.65, -2.8], size: [1.7, 3.3, .4], stand: [-8.7, -1.9], face: Math.PI });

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
  hotspots.push({ id: 'fire', name: 'Fireplace', at: [0, .8, -2.3], size: [2.2, 1.5, .8], stand: [-.6, -1.3], face: 2.9 });

  // Lord Blackwood
  // Slides the painted irises sideways inside the eyelids.
  const gaze = { value: 0 }, lord = new THREE.MeshStandardMaterial({ map: T.picture('portrait'), roughness: .5 });
  lord.onBeforeCompile = sh => {
    sh.uniforms.gaze = gaze;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gaze;')
      .replace('#include <map_fragment>', `vec2 px=vMapUv*vec2(776.,1035.);float gx=0.;
        for(int i=0;i<2;i++){vec2 d=(px-(i==0?vec2(331.,711.):vec2(452.,713.)))/vec2(25.,10.);gx+=smoothstep(1.,.35,length(d));}
        diffuseColor*=texture2D(map,vMapUv-vec2(gaze*gx/776.,0.));`);
  };
  k.at(0, 3.1, BACK + .53, 0, () => {
    const pw = 1.14, ph = 1.52;
    k.add(lord, new THREE.PlaneGeometry(pw, ph), 0, 0, .03);
    for (const s of [-1, 1]) {
      k.box(M.gold, .13, ph + .24, .1, s * (pw / 2 + .05), -(ph + .24) / 2, .04, .045); k.box(M.gold, pw + .24, .13, .1, 0, s * (ph / 2 + .05) - .065, .04, .045);
      k.box(M.gold, .05, ph + .34, .06, s * (pw / 2 + .13), -(ph + .34) / 2, .03, .025); k.box(M.gold, pw + .34, .05, .06, 0, s * (ph / 2 + .13) - .025, .03, .025);
      for (const t of [-1, 1]) { k.ball(M.gold, .1, s * (pw / 2 + .08), t * (ph / 2 + .08), .06, 0, 0, 0, 1, 1, .5); k.ball(M.gold, .055, s * (pw / 2 + .08), t * (ph / 2 + .08), .12); }
    }
    k.ball(M.gold, .13, 0, ph / 2 + .15, .06, 0, 0, 0, 1.5, .9, .5); k.ball(M.gold, .06, 0, ph / 2 + .22, .1);
  }, .03, .018);
  hotspots.push({ id: 'portrait', name: 'Lord Blackwood', mark: [0, 2.75, -2.4], at: [0, 3.1, -2.4], size: [1.4, 1.8, .2], stand: [.5, -1.2], face: Math.PI + .2 });

  /* ---------- Sconces and small pictures ---------- */
  for (const s of [-1, 1]) k.at(s * 2.12, 2.7, BACK, 0, () => {
    k.ball(M.brass, .1, 0, 0, .02, 0, 0, 0, .8, 1.5, .35);
    for (const q of [-1, 1]) { k.tube(M.brass, [[0, -.05, .03], [q * .07, -.12, .14], [q * .15, -.03, .17], [q * .15, .04, .17]], .013); candle(q * .15, .05, .17, .17); }
  });
  [[-2.15, 1.75, 0], [2.15, 1.8, 1], [-7.35, 3.75, 1], [6.2, 3.7, 0]].forEach(([x, y, i], n) => k.at(x, y, BACK + .03, 0, () => {
    k.add(new THREE.MeshStandardMaterial({ map: T.landscape(i), roughness: .5 }), new THREE.PlaneGeometry(.5, .4), 0, 0, .03);
    for (const s of [-1, 1]) { k.box(M.gold, .07, .54, .06, s * .28, -.27, .02, .025); k.box(M.gold, .62, .07, .06, 0, s * .23 - .035, .02, .025); }
  }, .04, [-.05, .02, .09, -.07][n]));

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
  hotspots.push({ id: 'clock', name: 'Longcase clock', at: [-6.5, 1.6, -2.6], size: [.95, 3.2, .6], stand: [-6.1, -1.6], face: 3.5 });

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
  hotspots.push({ id: 'sheet', name: 'Something under a sheet', at: [-4, .8, -1.7], size: [1.3, 1.5, 1.2], stand: [-3.1, -.8], face: -2.2 });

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
  hotspots.push({ id: 'chair', name: 'Wing chair', mark: [2.45, 1.5, -1.2], at: [2.5, .8, -1.05], size: [1, 1.5, 1], stand: [1.5, -.3], face: 2.2 });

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
  hotspots.push({ id: 'armour', name: 'Suit of armour', at: [6.25, 1.4, -2.3], size: [.95, 2.8, .7], stand: [5.6, -1.4], face: 2.6 });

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
  hotspots.push({ id: 'bookcase', name: 'Bookcase', at: [8.75, 2.1, -2.6], size: [3.2, 4.3, .8], stand: [8.6, -1.3], face: Math.PI });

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
  const prop = (x, y, z, rx, ry, build) => {
    const g = new THREE.Group(), pk = new Kit(); build(pk); pk.flush(g);
    g.position.set(x, y, z); g.rotation.set(rx, ry, 0, 'YXZ'); scene.add(g); return g;
  };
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
  hotspots.push({ id: 'skull', name: 'Skull', small: true, at: [.72, 1.95, -2.28], size: [.36, .36, .36], stand: [.75, -1.3], face: Math.PI });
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

  const dot = T.softDot();
  const shade = (x, z, w, d, a = .75) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: '#000', alphaMap: dot, map: dot, transparent: true, opacity: a, depthWrite: false }));
    m.material.alphaMap = null; m.rotation.x = -Math.PI / 2; m.position.set(x, .045, z); m.renderOrder = 1; scene.add(m);
    return m;
  };
  shade(0, -3, 26, 1.5, .9); shade(-6.5, -2.5, 1.7, 1.4); shade(-4, -1.75, 2.3, 2.2); shade(2.5, -1.05, 1.9, 1.8); shade(3.45, -1.5, 1.1, 1.1, .6);
  shade(6.25, -2.3, 1.7, 1.5); shade(8.75, -2.5, 4.6, 1.8); shade(-10.5, .6, 1.5, 9); shade(10.5, .6, 1.5, 9);

  const web = T.cobweb(), webM = new THREE.MeshBasicMaterial({ map: web, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, color: '#8fa0b0' });
  for (const [x, y, z, s, fx, ry] of [[-10.45, 5.25, -2.6, 1.7, 1, .5], [10.45, 5.25, -2.5, 1.9, -1, -.5], [-1.65, 5.1, -2.75, 1.1, -1, -.2], [7.05, 4.2, -2.6, 1.1, -1, -.2]]) {
    const g = new THREE.PlaneGeometry(1, 1).translate(.5, -.5, 0), m = new THREE.Mesh(g, webM);
    m.position.set(x, y, z); m.scale.set(s * fx, s, 1); m.rotation.y = ry; scene.add(m);
  }

  /* ---------- Lights ---------- */
  scene.add(new THREE.HemisphereLight('#6d86ac', '#2f221e', .95));
  const moon = new THREE.DirectionalLight('#a9c8ff', 4.3);
  moon.target.position.set(0, 0, .8); moon.position.copy(moon.target.position).addScaledVector(MOON, -13);
  moon.castShadow = true; moon.shadow.mapSize.set(4096, 2048);
  Object.assign(moon.shadow.camera, { left: -12.5, right: 12.5, top: 6, bottom: -6, near: 1, far: 26 });
  moon.shadow.bias = -.0006; moon.shadow.normalBias = .03; moon.shadow.radius = 1.2;
  scene.add(moon, moon.target);
  const lamp = (x, y, z, i, dist, c = '#ff9a4a') => { const l = new THREE.PointLight(c, i, dist, 1.8); l.position.set(x, y, z); l.userData.i = i; scene.add(l); return l; };
  const fire = lamp(0, .75, -1.95, 17, 10, '#ff7a2c');
  fire.castShadow = true; fire.shadow.mapSize.set(512, 512); fire.shadow.bias = -.004; fire.shadow.normalBias = .04; fire.shadow.radius = 5; fire.shadow.camera.near = .2;
  const warm = [lamp(0, 4.35, 1, 9, 9), lamp(-2.4, 2, -1.9, 5, 6), lamp(2.3, 2.75, -2.4, 4, 5), lamp(-8.7, 3.4, -.6, 11, 7, '#7f9fd0'), lamp(8.6, 3.2, -.3, 7, 6)];

  /* ---------- Fire, candle flames, moonbeams, dust ---------- */
  const time = { value: 0 }, chill = { value: 0 };
  const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){return n(p)*.55+n(p*2.1)*.28+n(p*4.3)*.17;}`;
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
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

  const px = { value: 1000 };
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(flames.flatMap(f => f.slice(0, 3)), 3));
  pg.setAttribute('s', new THREE.Float32BufferAttribute(flames.map(f => f[3]), 1));
  scene.add(new THREE.Points(pg, new THREE.ShaderMaterial({
    ...additive, uniforms: { t: time, px, chill },
    vertexShader: 'attribute float s;varying float k;uniform float t,px;void main(){k=position.x*7.+position.z*13.;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=.46*s*px/-p.z;}',
    fragmentShader: `varying float k;uniform float t,chill;${NOISE}
      void main(){vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;float fl=n(vec2(t*5.+k,k));p.x+=(n(vec2(t*2.4,k))-.5)*.1*(p.y+.2);
      float y=(p.y+.16)/(.42+.12*fl);float w=.105*sqrt(clamp(y*3.,0.,1.))*(1.-y);
      float b=smoothstep(w,w*.35,abs(p.x))*step(0.,y)*step(y,1.);float halo=exp(-dot(p,p)*7.)*(.2+.07*fl);
      vec3 c=mix(vec3(1.,.5,.13),vec3(1.,.87,.55),b);gl_FragColor=vec4(mix(c,c.bgr,chill*.85)*(b*1.7+halo),1.);}`,
  })));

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

  const N = 900, dp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) dp.set([rnd(-10, 10), rnd(0, 5), rnd(-2.8, 5)], i * 3);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({
    ...additive, uniforms: { t: time, px, m: { value: MOON } },
    vertexShader: `uniform float t,px;uniform vec3 m;varying float b;void main(){vec3 q=position;float k=q.x*31.+q.y*17.;
      q+=vec3(sin(t*.13+k)*.4,sin(t*.17+k*1.3)*.3,cos(t*.11+k)*.4);
      vec3 o=q-m*((q.z+3.)/m.z);float dx=min(abs(o.x-4.2),abs(o.x+4.2));float lit=step(dx,.9)*step(1.2,o.y)*step(o.y,4.4);
      b=(.1+lit*.75)*(.6+.4*sin(t*.7+k*3.));vec4 p=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;gl_PointSize=max(1.5,.028*px/-p.z);}`,
    fragmentShader: 'varying float b;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.72,.82,1.)*b*smoothstep(1.,.1,d)*.6,1.);}',
  }));
  dust.frustumCulled = false; scene.add(dust);

  // Invisible boxes that catch the pointer
  const hot = hotspots.map(h => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...h.size)); m.position.set(...h.at); m.userData = h; m.updateMatrixWorld();
    return m;
  });

  const cold = new THREE.Color('#7fc4d0'), base = [fire, ...warm].map(l => l.color.clone());
  return {
    take(id) { props[id].visible = false; hotspots.find(h => h.id === id).gone = true; },
    shelve() { props.book.visible = true; props.book.position.set(8.45, 1.92, BACK + .4); props.book.rotation.set(0, -Math.PI / 2, 0); },
    hot, obstacles, px, shade, foreground: M.fore.userData.mesh,
    bounds: { x0: -9.9, x1: 9.9, z0: -2.45, z1: 2.9 },
    update(t, hero, haunting) {
      time.value = t; chill.value = haunting;
      pend.rotation.z = Math.sin(t * Math.PI) * .1;
      gaze.value = THREE.MathUtils.clamp(hero.x * 2.6, -9, 9);
      [fire, ...warm].forEach((l, i) => {
        const f = i ? .93 + .07 * Math.sin(t * 9 + i * 4) * Math.sin(t * 5.3 + i) : .86 + .1 * Math.sin(t * 11) * Math.sin(t * 6.7) + .06 * Math.sin(t * 23);
        l.intensity = l.userData.i * f * (1 - haunting * .5); l.color.copy(base[i]).lerp(cold, haunting * .6);
      });
    },
  };
}
