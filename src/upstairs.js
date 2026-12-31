// The landing, the bedroom nobody has touched, and the clock tower.
import * as THREE from 'three';
import * as T from './textures.js';
import { createStage, archPath, std, NOISE, additive, BACK, TOP } from './stage.js';
import { createVault, nightHole } from './shells.js';
import { SIGNS } from './story.js';

const { rnd } = T, BACKWARDS = Math.PI;

// A tall window with the night behind it, and one cold beam falling through it
function moonWindow({ scene, k, M, time }, x, { slant = .5, curtains = true, bright = 230 } = {}) {
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: T.night(), fog: false, color: '#b8c8dc' })); sky.position.set(x + .8, 3.3, -6.5); scene.add(sky);
  k.at(x, 0, BACK, 0, () => {
    const outline = nightHole().getPoints(10); k.tube(M.stone, outline.slice(0, -1).map(p => [p.x * 1.06, p.y + (p.y < 1.3 ? -.02 : .05), .03]), .085, 90, true);
    for (const mx of [-.32, .32]) k.box(M.dark, .055, 3.32, .07, mx, 1.2, -.25, .015); for (let y = 1.62; y < 4.2; y += .43) k.box(M.dark, y > 3.7 ? 1.55 : 1.88, .03, .045, 0, y, -.25, .01);
    k.box(M.stone, 2.25, .13, .46, 0, 1.08, .08, .03);
    if (curtains) { k.cyl(M.dark, .03, .03, 3, 0, 4.86, .2, 0, 0, Math.PI / 2); for (const s of [-1, 1]) {
      const g = new THREE.PlaneGeometry(1, 1, 50, 24), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const u = p.getX(j) + .5, v = .5 - p.getY(j); p.setXYZ(j, s * (1.45 - u * (.5 + .06 * Math.sin(v * 5 + s))), 4.85 - v * (4.7 - rnd(.05)), .2 + Math.sin(u * 30 + Math.sin(v * 4)) * .055); } g.computeVertexNormals(); k.add(M.velvet, g);
    } }
  });
  const dir = new THREE.Vector3(slant, -.72, 1), from = new THREE.Vector3(x, 3, BACK).addScaledVector(dir, -5.5);
  const l = new THREE.SpotLight('#a9c8ff', bright, 26, .4, .5, 1.4); l.position.copy(from); l.target.position.copy(from).addScaledVector(dir, 9); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow, { bias: -.001, normalBias: .03, radius: 2 }); l.shadow.camera.near = 3; scene.add(l, l.target);
  const N = 26, bp = [], bw = [], bd = []; for (let i = 0; i < N; i++) { const d = (i + .5) / N * 4.2; for (const [a, b] of [[-1.1, 1], [1.1, 1], [1.1, 4.9], [-1.1, 1], [1.1, 4.9], [-1.1, 4.9]]) { bp.push(x + a + dir.x * d, b + dir.y * d, BACK + .05 + d); bw.push(a, b); bd.push(d / 4.2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); g.setAttribute('w', new THREE.Float32BufferAttribute(bw, 2)); g.setAttribute('d', new THREE.Float32BufferAttribute(bd, 1));
  scene.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ ...additive, uniforms: { t: time },
    vertexShader: 'attribute vec2 w;attribute float d;varying vec2 q;varying float k;varying vec3 p;void main(){q=w;k=d;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;varying float k;varying vec3 p;uniform float t;${NOISE} void main(){float s=.06+k*.3,x=abs(q.x),top=4.72-pow(x,1.7)*1.3;float m=smoothstep(.98,.98-s*1.6,x)*smoothstep(1.15,1.15+s*1.6,q.y)*smoothstep(top,top-s*2.2,q.y)*smoothstep(0.,.35,p.y)*clamp(1.-k,0.,1.)*(.45+.9*fbm(p.xy*1.1+vec2(t*.05,p.z*.6-t*.04)));gl_FragColor=vec4(vec3(.3,.48,.85)*.04*m,1.);}` })));
}
const door = (S, hot, x, id, name, stand) => hot.push({ id, name, at: [x, 1.65, BACK], size: [1.7, 3.3, .5], stand: stand ?? [x, -1.9], face: BACKWARDS, glow: [x - 1.3, x + 1.3, 0, 4, -6, BACK - .02] });

export function buildLanding() {
  const HW = 8, S = createStage(HW), { scene, k, M, hotspots, block, candle, prop, shade, lamp } = S, PAPER = '#6b4a52', BED = -3.6, TOWER = 5.9;
  S.shell({ paper: T.wallpaper(HW * 2, TOP, true, PAPER), sidePaper: T.wallpaper(7, TOP, false, PAPER), holes: [[BED, S.doorHole()], [TOWER, S.doorHole()], [2.6, nightHole()]] });
  const boards = T.floor(); boards.repeat.set(5, 2.2); S.ground(new THREE.MeshStandardMaterial({ map: boards, bumpMap: boards, bumpScale: 2, roughness: .6 }));
  S.wainscot([[-HW, BED - 1.05], [BED + 1.05, 1.5], [3.7, TOWER - 1.05], [TOWER + 1.05, HW]]);
  S.doorway(BED, { glow: T.glow('#8a5a30', '#160c08'), open: 1 }); door(S, hotspots, BED, 'bedroomDoor', 'Bedroom');
  const tower = S.doorway(TOWER, { glow: T.glow('#2d4668', '#060a12') }); door(S, hotspots, TOWER, 'towerDoor', 'Frosted door');
  const rimeM = std('#cfe2f5', { roughness: .35 }), rime = prop(TOWER, 0, BACK - .16, 0, 0, p => { for (let i = 0; i < 190; i++) { const a = rnd(6.28), r = Math.sqrt(rnd(.12, 1)); p.ball(rimeM, rnd(.008, .022), Math.cos(a) * .68 * r, 1.4 + Math.sin(a) * 1.3 * r, rnd(-.02, .03), 0, 0, rnd(3), rnd(1, 3), rnd(.3, 1), .4); } for (let i = 0; i < 16; i++) { const h = rnd(.12, .5); p.add(rimeM, new THREE.ConeGeometry(.022, h, 5), rnd(-.65, .65), 2.75 - h / 2 + rnd(.2), .12, Math.PI); } });

  /* ---------- Stairs down, at the left ---------- */
  k.at(-6.7, 0, -1.5, 0, () => { // a banister round the stairwell
    k.box(M.near, 2.2, .02, 1.5, -.4, .012, -.6, .005); for (let i = 0; i < 9; i++) k.lathe(M.dark, [[.022, 0], [.022, .08], [.012, .13], [.03, .28], [.014, .5], [.02, .7], [.02, .92]], -.95 + i * .2, 0, .16, 8); k.box(M.oak, 1.9, .07, .1, -.15, .92, .16, .03);
    k.box(M.dark, .2, 1.15, .2, .85, 0, .16, .02); k.ball(M.brass, .1, .85, 1.25, .16); for (let i = 0; i < 6; i++) k.lathe(M.dark, [[.022, 0], [.03, .28], [.014, .5], [.02, .92]], .85, 0, -.1 - i * .21, 8); k.box(M.oak, .1, .07, 1.4, .85, .92, -.6, .03);
  });
  block(-8, -5.65, -3, -1.2); hotspots.push({ id: 'downstairs', name: 'Stairs down', at: [-6.9, .8, -1.6], size: [2.2, 1.8, .8], stand: [-6.9, -.6], face: -2, glow: [-7.9, -5.7, .03, 1.45, -2.8, -1.2] });

  /* ---------- The scratched portrait, bells, trunk ---------- */
  const spoiled = T.scratched(), whole = T.picture('rose'), sitter = new THREE.MeshStandardMaterial({ map: spoiled, roughness: .5 }); k.at(-.35, 2.95, BACK + .03, 0, () => S.frame(sitter, 1.2, 1.6), .03, .035);
  hotspots.push({ id: 'scratched', name: 'Scratched portrait', at: [-.35, 2.95, -2.9], size: [1.5, 2, .2], stand: [-.2, -1.4], face: BACKWARDS, glow: [-1.25, .55, 1.95, 4.3, -2.985, -2.7] });
  k.box(M.dark, 1.5, .5, .07, -6.5, 2.55, BACK + .05, .02); const bells = [0, 1, 2, 3].map(i => { const b = prop(-7 + i * .33, 2.92, BACK + .13, 0, 0, p => { p.tube(M.iron, [[0, 0, 0], [.03, .04, .02], [.02, -.06, .04]], .008, 6); p.lathe(M.brass, [[.075, -.2], [.065, -.17], [.045, -.12], [.035, -.07], [0, -.055]], 0, 0, .04, 14); p.ball(M.brass, .015, 0, -.2, .04); p.box(M.paper, .2, .055, .01, 0, -.33, -.03, .003); }); return b; });
  hotspots.push({ id: 'bells', name: 'Servants’ bells', at: [-6.5, 2.75, -2.9], size: [1.6, .8, .3], stand: [-5.2, -1], face: 3.9, glow: [-7.3, -5.7, 2.5, 3.1, -2.97, -2.7] });
  k.at(.75, 0, -2.25, .12, () => { k.box(M.dark, 1.15, .52, .6, 0, .05, 0, .04); for (const x of [-.42, 0, .42]) k.box(M.brass, .05, .54, .62, x, .05, 0, .01); k.box(M.dark, 1.17, .12, .5, 0, .66, -.42, .05, -1.15); k.box(M.paper, .95, .07, .42, 0, .55, 0, .03); k.box(std('#6d3f46'), .42, .06, .36, -.2, .6, .02, .03, 0, .2, 0); k.box(M.sheet, .36, .07, .34, .28, .6, 0, .03); k.ball(M.brass, .04, 0, .42, .31); });
  block(.1, 1.4, -2.9, -1.85); hotspots.push({ id: 'trunk', name: 'Packed trunk', at: [.75, .5, -2.2], size: [1.3, 1, .8], stand: [.6, -1.3], face: BACKWARDS, glow: [.05, 1.45, .05, 1.35, -2.95, -1.8] });
  k.at(4.35, 0, -2.6, 0, () => { k.box(M.dark, .6, .05, .4, 0, .82, 0, .02); for (const s of [-1, 1]) k.lathe(M.dark, [[.035, 0], [.02, .2], [.035, .5], [.025, .82]], s * .22, 0, 0, 10); candle(-.12, .87, 0, .2, .028); candle(.12, .87, .05, .12, .028); }); block(4, 4.7, -3, -2.4);
  moonWindow(S, 2.6, { slant: -.35 }); S.sconce(-1.75, 2.75); S.smallPicture(4.55, 3.3, 1, .06); S.smallPicture(-5.15, 3.5, 0, -.12);
  k.at(6.8, 0, 5.2, 0, () => k.lathe(M.fore, [[.4, 0], [.4, .2], [.26, .35], [.22, 2.6], [.3, 2.9]], 0, 0, 0, 20));
  k.flush(scene);
  const rg = new THREE.PlaneGeometry(13.5, 1.5, 120, 6), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) rp.setZ(i, .012 + .018 * Math.exp(-(((rp.getX(i) + 1.5 + rp.getY(i) * .4) / .07) ** 2))); rg.computeVertexNormals();
  const run = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: T.runner(), color: '#8f9ac0', roughness: 1 })); run.rotation.x = -Math.PI / 2; run.position.set(.4, .006, .6); run.receiveShadow = true; scene.add(run);
  shade(0, BACK, 20, 1.4, .85); shade(.75, -2.2, 1.9, 1.3); shade(-6.8, -1.9, 3, 1.8); shade(-HW, .6, 1.4, 9); shade(HW, .6, 1.4, 9); S.cobwebs([[-7.95, 5.25, -2.6, 1.6, 1, .5], [7.95, 5.25, -2.6, 2, -1, -.5], [1.5, 5, -2.8, .9, -1, 0]]);
  scene.add(new THREE.HemisphereLight('#6d80a8', '#33231f', .7)); lamp(-1.75, 2.8, -2.3, 7, 6); lamp(4.3, 1.2, -2.1, 4, 4.5); lamp(BED, 1.6, -3.6, 5, 5); lamp(TOWER, 2, -1.7, 4, 4.5, '#8fc0ee'); lamp(-6.4, 2.4, .2, 3.5, 6, '#8d9fd0');
  return S.finish({
    bounds: { x0: -7.4, x1: 7.4, z0: -2.45, z1: 2.8 }, foreground: M.fore.userData.mesh, floor: 'wood', carpets: [[-6.3, 7.1, -.15, 1.35]], mood: { haunted: true },
    exits: { downstairs: { side: -1, z: -.5, to: 'hall', arrive: 'stairs' }, bedroomDoor: { x: BED, to: 'bedroom', arrive: 'landingDoor' }, towerDoor: { x: TOWER, to: 'tower', arrive: 'towerDown' } },
    sounds: [{ name: 'wind', x: 2.6, reach: 6 }, { name: 'gears', x: 8, reach: 1.5, volume: .12 }],
    show({ tower: on, truth }) { tower.want = on ? 1 : 0; rime.visible = !on; sitter.map = truth ? whole : spoiled; }, restore(s) { this.show(s); tower.now = tower.want; },
    update(t) { bells.forEach((b, i) => { b.rotation.z = i === 2 ? Math.sin(t * 7) * .32 * (.5 + .5 * Math.sin(t * .7)) : 0; }); },
  });
}

export function buildBedroom() {
  const HW = 7, S = createStage(HW), { scene, k, M, hotspots, block, candle, prop, shade, lamp } = S, PAPER = '#7d8f86', DOOR = -5.6, WX = 3.1;
  S.shell({ paper: T.wallpaper(HW * 2, TOP, true, PAPER), sidePaper: T.wallpaper(7, TOP, false, PAPER), holes: [[DOOR, S.doorHole()], [WX, nightHole()]] });
  const boards = T.floor(); boards.repeat.set(5, 2.2); S.ground(new THREE.MeshStandardMaterial({ map: boards, roughness: .65 })); S.wainscot([[-HW, DOOR - 1.05], [DOOR + 1.05, 2], [4.2, HW]]);
  S.doorway(DOOR, { glow: T.glow('#6d5030', '#120b08'), open: 1 }); door(S, hotspots, DOOR, 'landingDoor', 'Landing');
  /* ---------- Bed ---------- */
  const quilt = std('#5d4a6b', { roughness: 1, side: THREE.DoubleSide }), linen = std('#b9b7ad', { roughness: 1 });
  k.at(-2.3, 0, -1.85, 0, () => {
    k.box(M.dark, 2.5, .2, 1.45, 0, .32, 0, .04); k.box(linen, 2.4, .26, 1.38, 0, .5, 0, .1);
    for (const [x, h] of [[-1.25, 1.75], [1.25, 1.15]]) { k.box(M.oak, .1, h - .3, 1.4, x, .25, 0, .04); for (const z of [-.7, .7]) k.lathe(M.dark, [[.06, 0], [.045, .15], [.06, .4], [.04, h - .2], [.065, h - .06], [.03, h], [.055, h + .1], [0, h + .17]], x, 0, z, 14); }
    k.box(linen, .5, .22, .55, -.88, .72, -.3, .1, 0, .1, .2); k.box(linen, .5, .2, .55, -.86, .71, .32, .1, 0, -.12, .12);
    const g = new THREE.PlaneGeometry(1.75, 2.2, 40, 50), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), over = Math.max(0, Math.abs(y) - .7), hem = Math.sin(x * 13) * .03 * Math.min(1, over * 5); p.setXYZ(i, x + .35, .79 - over * 1.35 + Math.sin(x * 5 + y * 3) * .012 + (x < -.7 ? .05 : 0), Math.sign(y) * (Math.min(Math.abs(y), .72) + over * .06 + hem)); } g.computeVertexNormals(); k.add(quilt, g);
    k.box(M.near, 2.3, .28, 1.3, 0, .02, 0, .01);
  });
  block(-3.7, -.9, -2.7, -1.05); hotspots.push({ id: 'bed', name: 'Bed', at: [-2.3, .7, -1.8], size: [2.7, 1.3, 1.5], stand: [-2, -.4], face: BACKWARDS, glow: [-3.7, -.92, .02, 2, -2.68, -1] });
  const glint = [-1, 1].map(s => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.softDot(), color: '#d8f0ff', blending: THREE.AdditiveBlending, depthWrite: false })); e.scale.setScalar(.06); e.position.set(-2.1 + s * .05, .17, -1.06); scene.add(e); return e; }); let peep = false;
  k.at(-2.3, 2.75, BACK + .04, 0, () => { k.add(new THREE.MeshStandardMaterial({ map: T.sampler(SIGNS), roughness: .95 }), new THREE.PlaneGeometry(1.5, 1.125), 0, 0, .03); for (const s of [-1, 1]) { k.box(M.oak, .08, 1.29, .07, s * .79, -.645, .01, .02); k.box(M.oak, 1.66, .08, .07, 0, s * .6 - .04, .01, .02); } for (const x of [-.7, .7]) for (const y of [-.52, .52]) k.ball(M.iron, .02, x, y, .05); }, .02, -.02);
  hotspots.push({ id: 'sampler', name: 'Sampler', at: [-2.3, 2.75, -2.9], size: [1.7, 1.3, .2], stand: [-.6, -1.1], face: -2.6, glow: [-3.2, -1.4, 2.05, 3.45, -2.985, -2.8] });
  /* ---------- Dressing table: music box and diary ---------- */
  k.at(.75, 0, -2.45, 0, () => {
    k.box(M.oak, 1.5, .06, .55, 0, .78, 0, .02); k.box(M.dark, 1.4, .16, .5, 0, .62, 0, .02); for (const s of [-1, 1]) { for (const z of [-.2, .2]) k.lathe(M.dark, [[.03, 0], [.02, .1], [.035, .4], [.03, .62]], s * .66, 0, z, 10); k.ball(M.brass, .02, s * .35, .7, .26); }
    k.box(M.oak, .7, .95, .04, 0, .98, -.2, .1); k.add(new THREE.MeshStandardMaterial({ map: T.mirror(), roughness: .2, emissive: '#fff', emissiveMap: T.mirror(), emissiveIntensity: .25 }), new THREE.PlaneGeometry(.56, .8), 0, 1.45, -.175); candle(.64, .84, .02, .22, .028); candle(.5, .84, -.1, .12, .028);
    k.at(.18, .845, .1, -.25, () => { k.box(std('#5d1f22'), .34, .035, .24, 0, 0, 0, .008); k.box(M.paper, .16, .03, .22, -.08, .03, 0, .01, 0, 0, .06); k.box(M.paper, .16, .03, .22, .08, .03, 0, .01, 0, 0, -.06); k.tube(M.bone, [[.2, .06, .05], [.28, .1, .02], [.36, .18, -.05]], .008, 8); });
  });
  block(-.05, 1.55, -3, -2.15); hotspots.push({ id: 'diary', name: 'Diary', small: true, at: [.95, .95, -2.3], size: [.55, .4, .45], stand: [1, -1.45], face: BACKWARDS, glow: [.7, 1.22, .845, 1.05, -2.55, -2.15] });
  k.at(.33, .845, -2.35, .2, () => { k.box(M.dark, .34, .15, .24, 0, 0, 0, .02); k.box(M.gold, .36, .02, .26, 0, .13, 0, .006); k.box(M.gold, .05, .05, .02, 0, .05, .125); });
  const lid = prop(.33, .99, -2.46, 0, .2, p => { p.box(M.dark, .34, .05, .24, 0, 0, .12, .02); p.box(M.gold, .2, .008, .12, 0, .05, .12, .003); });
  const skater = prop(.33, 1, -2.35, 0, 0, p => { p.lathe(std('#8c2320'), [[.045, .03], [.03, .07], [.012, .1], [.018, .13], [.008, .15]], 0, 0, 0, 14); p.ball(M.bone, .014, 0, .165, 0); for (const s of [-1, 1]) p.tube(M.bone, [[s * .015, .13, 0], [s * .05, .14, .01]], .005, 5); p.cyl(M.steel, .004, .004, .04, 0, .015, 0); });
  hotspots.push({ id: 'musicbox', name: 'Music box', small: true, at: [.3, 1, -2.35], size: [.5, .5, .4], stand: [.2, -1.45], face: BACKWARDS, glow: [.1, .56, .85, 1.3, -2.6, -2.15] });
  /* ---------- The window, and what is in it ---------- */
  moonWindow(S, WX, { slant: -.3, bright: 260 }); const lantern = prop(WX + .1, 1.21, BACK + .14, 0, .4, p => { p.lathe(M.brass, [[.11, 0], [.11, .02], [.08, .035], [.07, .06]], 0, 0, 0, 18); p.lathe(M.brass, [[.07, .28], [.1, .3], [.04, .36], [.03, .39], [0, .4]], 0, 0, 0, 18); for (let i = 0; i < 4; i++) p.cyl(M.brass, .007, .007, .23, Math.cos(i * 1.57 + .78) * .08, .17, Math.sin(i * 1.57 + .78) * .08); p.add(M.brass, new THREE.TorusGeometry(.07, .008, 8, 24), 0, .45, 0); p.cyl(M.wax, .022, .025, .1, 0, .1, 0); });
  hotspots.push({ id: 'lantern', name: 'Cold lantern', small: true, at: [WX + .1, 1.5, BACK + .14], size: [.6, .8, .5], stand: [WX, -1.6], face: BACKWARDS, glow: [WX - .1, WX + .3, 1.2, 1.8, BACK - .02, BACK + .35] });
  /* ---------- The dolls' house: the same house, exactly ---------- */
  const paint = std('#4d5262', { roughness: .8 }), litW = new THREE.MeshBasicMaterial({ color: '#c97c34' });
  k.at(5.4, 0, -2.25, -.15, () => {
    k.box(M.oak, 1.7, .06, .8, 0, .6, 0, .02); for (const s of [-1, 1]) for (const z of [-.32, .32]) k.box(M.dark, .08, .6, .08, s * .75, 0, z, .02);
    k.box(paint, 1.45, 1.05, .55, 0, .66, 0, .02); k.box(M.dark, 1.55, .05, .64, 0, 1.18, 0, .01); const r = new THREE.Shape([[-.82, 0], [.82, 0], [.6, .38], [-.6, .38]].map(p => new THREE.Vector2(...p))); k.add(M.dark, new THREE.ExtrudeGeometry(r, { depth: .62, bevelEnabled: false }), 0, 1.71, -.31);
    k.box(paint, .3, .8, .3, .5, 1.7, 0, .02); k.add(M.dark, new THREE.ConeGeometry(.26, .4, 4), .5, 2.7, 0, 0, .785, 0); k.add(new THREE.MeshBasicMaterial({ map: T.clockFace(), color: '#b9c6d8' }), new THREE.CircleGeometry(.1, 24), .5, 2.3, .155); for (const x of [-.55, -.1]) k.box(M.brick, .1, .3, .12, x, 2.05, 0, .01);
    for (let i = 0; i < 5; i++) for (const y of [.8, 1.3]) { if (y < 1 && i === 2) continue; const lit = y > 1 && i === 3; k.box(lit ? litW : M.near, .14, .26, .02, -.56 + i * .28, y, .275, .01); k.box(M.stone, .18, .025, .04, -.56 + i * .28, y - .03, .28, .005); k.box(paint, .012, .26, .03, -.56 + i * .28, y, .28, .002); } k.box(M.oak, .17, .34, .03, 0, .67, .275, .02);
  });
  block(4.5, 6.35, -2.85, -1.75); hotspots.push({ id: 'dollhouse', name: 'Dolls’ house', at: [5.4, 1.6, -2.25], size: [1.8, 2.5, .9], stand: [5, -1], face: 2.8, glow: [4.45, 6.35, .62, 3, -2.68, -1.7] });
  k.at(-6.4, -.1, 5.1, .2, () => { k.box(M.fore, 1.2, 1.7, .3, 0, 0, 0, .1); k.ball(M.fore, .35, 0, 1.7, 0, 0, 0, 0, 1.5, .5, .5); }); S.smallPicture(5.6, 3.9, 1, .05); S.sconce(-.55, 2.75);
  k.flush(scene);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48).scale(1.5, .75, 1), new THREE.MeshStandardMaterial({ map: T.picture('rug'), color: '#a8a0c0', roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(1.6, .012, .5); rug.receiveShadow = true; scene.add(rug);
  shade(0, BACK, 18, 1.4, .85); shade(-2.3, -1.7, 3.6, 2.4); shade(.75, -2.4, 2, 1.2); shade(5.4, -2.2, 2.4, 1.6); shade(-HW, .6, 1.4, 9); shade(HW, .6, 1.4, 9); S.cobwebs([[6.95, 5.25, -2.6, 1.5, -1, -.5], [-3.55, 2.05, -1.2, .4, 1, 0]]);
  scene.add(new THREE.HemisphereLight('#7088b0', '#33262a', .75)); lamp(-.55, 2.8, -2.3, 6, 6); lamp(1.3, 1.3, -2, 4, 4.5); lamp(DOOR, 1.7, -3.6, 5, 5); lamp(5.2, 2.2, -.8, 2.5, 4, '#9db4e8');
  return S.finish({
    bounds: { x0: -6.4, x1: 6.4, z0: -2.45, z1: 2.8 }, foreground: M.fore.userData.mesh, floor: 'wood', carpets: [[-.8, 4, -.6, 1.6]], exits: { landingDoor: { x: DOOR, to: 'landing', arrive: 'bedroomDoor' } }, sounds: [{ name: 'wind', x: WX, reach: 6 }],
    show({ lit, played, taken }) { lantern.visible = !taken.includes('lantern'); lid.rotation.x = played ? -1.9 : 0; skater.visible = played; peep = played; }, restore(s) { this.show(s); },
    update(t, dt, hero) { skater.rotation.y = t * 1.6; const near = Math.abs(hero.x + 2.3) < 2.2, blink = Math.sin(t * .9) > .97; for (const e of glint) e.material.opacity = THREE.MathUtils.damp(e.material.opacity, peep && !near && !blink ? .8 : 0, 6, dt); }, // it keeps out of sight when you are close
  });
}

export function buildTower() {
  const HW = 7, CX = 1.5, CY = 3.05, R = 1.95, holes = [[-5.3, archPath(THREE.Path, .78, 0, 2.43, 3.3)]], ring = new THREE.Path(); ring.absarc(0, CY, R, 0, Math.PI * 2); holes.push([CX, ring]);
  const S = createVault(HW, { tint: '#6a6570', brick: true, holes}), { scene, k, M, hotspots, block, prop, shade, lamp, time } = S;
  S.doorway(-5.3, { glow: T.glow('#3b3430', '#0a0808'), open: 1 }); door(S, hotspots, -5.3, 'towerDown', 'Stairs down');
  /* ---------- The great dial, seen from inside ---------- */
  const glass = new THREE.Mesh(new THREE.CircleGeometry(R, 72), new THREE.MeshBasicMaterial({ map: T.dialBack(), color: '#8fa3bd', fog: false })); glass.position.set(CX, CY, BACK - .22); scene.add(glass);
  k.add(M.iron, new THREE.TorusGeometry(R + .06, .13, 10, 72), CX, CY, BACK + .02); for (let i = 0; i < 24; i++) k.ball(M.iron, .05, CX + Math.cos(i * .2618) * (R + .06), CY + Math.sin(i * .2618) * (R + .06), BACK + .14);
  k.cyl(M.brass, .13, .13, .5, CX, CY, BACK + .05, Math.PI / 2); k.ball(M.brass, .12, CX, CY, BACK + .32);
  const spear = (p, l, w) => { p.box(M.near, w, l * .8, .035, 0, 0, 0, .01); p.add(M.near, new THREE.ConeGeometry(w * 1.7, l * .24, 4).scale(1, 1, .3), 0, l * .88, 0); p.ball(M.near, w * 1.5, 0, l * .62, 0, 0, 0, 0, 1, 1, .3); p.box(M.near, w, .3, .035, 0, -.28, 0, .01); };
  const hour = prop(CX, CY, BACK + .1, 0, 0, p => spear(p, 1.05, .08)), minute = prop(CX, CY, BACK + .15, 0, 0, p => spear(p, 1.6, .06)); hour.rotation.z = .012; minute.rotation.z = .105; // from behind, a minute to twelve is a little to the left
  hotspots.push({ id: 'dial', name: 'Great clock', at: [CX, CY + .35, BACK], size: [R * 2, R * 2 - .7, .5], stand: [.6, -1.2], face: 2.9, glow: [CX - R - .2, CX + R + .2, CY - R - .2, CY + R + .2, BACK - .4, BACK - .1] });
  /* ---------- Pendulum ---------- */
  const swing = new THREE.Group(); swing.position.set(CX, 2.5, BACK + .55); scene.add(swing); const rod = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1.75), M.brass); rod.position.y = -.88; rod.castShadow = true; swing.add(rod); const hook = new THREE.Mesh(new THREE.TorusGeometry(.06, .014, 8, 18, 4.6), M.iron); hook.position.y = -1.8; swing.add(hook);
  const bob = new THREE.Mesh(new THREE.SphereGeometry(.34, 32, 20).scale(1, 1, .3), M.brass); bob.position.y = -1.95; bob.castShadow = true; swing.add(bob); k.box(M.dark, 2.4, .2, .3, CX, 2.5, BACK + .5, .04); for (const s of [-1, 1]) k.box(M.dark, .18, 2.6, .24, CX + s * 1.12, 0, BACK + .48, .03); k.box(M.dark, 2.6, .14, .6, CX, 0, BACK + .5, .03);
  block(CX - 1.35, CX + 1.35, -3, -2.15); hotspots.push({ id: 'pendulum', name: 'Pendulum', small: true, at: [CX, 1.1, BACK + .6], size: [1.3, 2, .4], stand: [.55, -1.1], face: 2.6, glow: [CX - .7, CX + .7, .15, 2.6, BACK + .42, BACK + .8] });
  /* ---------- Gears ---------- */
  const gear = (r, teeth, x, y, z, mat, w = .12) => { const s = new THREE.Shape(), n = teeth * 4; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = i % 4 < 2 ? r : r * (1 - .32 / Math.sqrt(teeth)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); for (let i = 0; i < 5; i++) { const h = new THREE.Path(), a = i * 1.257; h.absarc(Math.cos(a) * r * .5, Math.sin(a) * r * .5, r * .2, 0, 7); s.holes.push(h); } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: w, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); k.cyl(M.iron, .05, .05, .7, x, y, z, Math.PI / 2); return m; };
  const big = gear(1.25, 28, -2.6, 2.25, BACK + .5, M.brass, .16), gears = [[big, 1], [gear(.55, 13, -1.05, 3.05, BACK + .42, M.iron), -28 / 13], [gear(.72, 17, -3.75, 3.75, BACK + .4, M.iron), -28 / 17], [gear(.42, 11, -.95, 1.55, BACK + .75, M.brass), -2.5], [gear(.9, 21, 5, 3.9, BACK + .4, M.brass), -1.3], [gear(.5, 12, 4.35, 2.75, BACK + .5, M.iron), 2.3]];
  for (const x of [-4.1, -1.3]) k.box(M.dark, .24, TOP, .24, x, 0, BACK + .2, .03); k.box(M.dark, 3.4, .26, .3, -2.6, .85, BACK + .3, .03); k.box(M.dark, .24, TOP, .24, 4.75, 0, BACK + .2, .03); block(-4.3, -.6, -3, -2.1);
  const doll = prop(-2.95, 3.28, BACK + .72, 0, .2, p => { const red = std('#7c2422'); p.lathe(red, [[.11, 0], [.07, .12], [.05, .2]], 0, 0, 0, 12); p.ball(M.paper, .065, 0, .27, 0); p.ball(M.dark, .068, 0, .285, -.012); for (const s of [-1, 1]) { p.ball(M.near, .01, s * .025, .275, .062); p.tube(red, [[s * .04, .17, 0], [s * .11, .1, .05]], .018, 5); p.tube(M.paper, [[s * .04, .02, .05], [s * .05, -.02, .15], [s * .05, -.1, .17]], .016, 5); } });
  hotspots.push({ id: 'gears', name: 'Clockwork', at: [-2.5, 2.4, BACK + .5], size: [3.3, 3.6, .6], stand: [-2.4, -1.3], face: BACKWARDS, glow: [-4.6, -.4, .9, 4.6, BACK + .36, BACK + 1.1] });
  // Weights, ropes and beams
  for (const [x, y] of [[3.95, 1.3], [5.8, .7], [-.15, 2.1]]) { k.cyl(M.iron, .13, .13, .7, x, y, BACK + .45); k.cyl(M.dark, .012, .012, TOP - y, x, (TOP + y) / 2, BACK + .45); } for (let x = -6; x < 7; x += 2.4) k.box(M.dark, .3, .3, 8, x, 5.2, 1, .04); k.box(M.dark, 16, .3, .3, 0, 5, BACK + .5, .04);
  k.at(5.6, 0, -2.1, -.2, () => { k.box(M.oak, .8, .7, .7, 0, 0, 0, .03); for (const y of [.1, .5]) k.box(M.dark, .84, .08, .74, 0, y, 0, .01); k.box(M.oak, .5, .45, .5, .1, .7, 0, .03, 0, .4, 0); }); block(5.1, 6.2, -2.7, -1.6);
  k.at(-6.4, 0, 5, 0, () => { k.add(M.fore, new THREE.TorusGeometry(.9, .16, 8, 30), 0, .7, 0); for (let i = 0; i < 16; i++) k.box(M.fore, .16, .2, .2, Math.cos(i * .393) * 1.1, .6 + Math.sin(i * .393) * 1.1, 0, .02, 0, 0, i * .393); });
  // Lord Blackwood, once he comes
  hotspots.push({ id: 'father', name: 'Lord Blackwood', small: true, when: s => s.faced && !s.ended, at: [CX, 1.25, -1.7], size: [.9, 2.5, .5], stand: [.3, -.5], face: 2.3, glow: [0, 0, 0, 0, 0, 0] });
  k.flush(scene); shade(0, BACK, 18, 1.5, .85); shade(5.6, -2.1, 1.7, 1.4); shade(CX, BACK + .5, 3.2, 1.2); shade(-HW, .6, 1.4, 9); shade(HW, .6, 1.4, 9); S.cobwebs([[-6.95, 5.4, -2.6, 2, 1, .5], [6.95, 5.4, -2.6, 2.2, -1, -.5], [4.6, 5, -2.5, .9, -1, 0]]);
  scene.add(new THREE.HemisphereLight('#6a86b8', '#2a2226', .55)); const beam = new THREE.SpotLight('#b4d0ff', 300, 26, .32, .45, 1.4); beam.position.set(CX + .8, 8.2, -9); beam.target.position.set(CX - .6, 0, .9); beam.castShadow = true; beam.shadow.mapSize.set(2048, 2048); Object.assign(beam.shadow, { bias: -.001, normalBias: .03, radius: 2 }); beam.shadow.camera.near = 5; scene.add(beam, beam.target);
  lamp(CX, CY, -1.6, 9, 8, '#a9c8ff'); lamp(-3.4, 3.4, .8, 6, 6, '#c09a70'); lamp(5, 2.5, -1, 2.5, 5, '#8fa8d8'); lamp(-5.3, 1.6, -3.6, 4, 4);
  let running = false, u = 0, turn = 0;
  const father = hotspots.find(h => h.id === 'father');
  return S.finish({
    bounds: { x0: -6.4, x1: 6.4, z0: -2.45, z1: 2.8 }, foreground: M.fore.userData.mesh, floor: 'wood', music: 'dread', mood: { key: .8, lantern: 1.2 }, exits: { towerDown: { x: -5.3, to: 'landing', arrive: 'towerDoor' } }, sounds: [{ name: 'wind', x: CX, reach: 6, volume: 1.2 }],
    show(s) {
      minute.visible = s.hand; bob.visible = s.weight; hook.visible = !s.weight; running = s.ended && !s.stayed; const x = s.forgiven ? 3.6 : CX;
      father.at[0] = x; father.stand[0] = s.forgiven ? 2.75 : .3; const m = this.hot.find(o => o.userData === father); m.position.x = x; m.updateMatrixWorld();
    },
    restore(s) { this.show(s); u = 0; },
    update(t, dt) {
      u = THREE.MathUtils.damp(u, running ? 1 : 0, .8, dt); swing.rotation.z = running ? Math.sin(t * 2.2) * .3 * u : Math.sin(t * 31) * .003 * +bob.visible; turn += dt * u * .5; for (const [g, r] of gears) g.rotation.z = turn * r; doll.rotation.z = Math.sin(turn * 3) * .1;
      minute.rotation.z = THREE.MathUtils.lerp(.105, 0, u) - turn * .06; glass.material.color.set('#8fa3bd').multiplyScalar(1 + u * .5);
    },
  });
}
