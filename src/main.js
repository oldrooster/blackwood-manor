import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GAME, effects } from './game.js';
import { options } from './options.js';
import { Investigator, Ghost, WALK } from './characters.js';
import { Nav } from './nav.js';
import { loadArt } from './textures.js';
import { Sound } from './audio.js';
import { UI } from './ui.js';
import { Menu } from './menu.js';
import { Glow, sortLayers, SOLID, CAST } from './glow.js';
import { createStory, ITEMS } from './story.js';

const $ = id => document.getElementById(id), canvas = $('view');
const { damp, clamp } = THREE.MathUtils;
const EXPOSURE = 1.15;

const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

await loadArt();
await new Promise(r => setTimeout(r, 30)); // let the title paint
const rooms = Object.fromEntries(Object.entries(GAME.rooms).map(([id, r]) => [id, r.build()]));
for (const r of Object.values(rooms)) r.nav = new Nav(r.bounds, r.obstacles);
let room = rooms[GAME.start.room], nav = room.nav;

// Dim warm/cool reflections for the metal
{
  const env = new THREE.Scene(), box = new THREE.BoxGeometry();
  const lamp = (c, i, x, y, z, s) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.setScalar(s); env.add(m); };
  env.background = new THREE.Color('#0b0e14');
  lamp('#ff8a3c', 9, -6, 0, 3, 3); lamp('#7fa8ff', 7, 5, 5, -3, 3); lamp('#ffc890', 3, 2, 6, 6, 2);
  const pm = new THREE.PMREMGenerator(renderer); const tex = pm.fromScene(env, .05).texture;
  for (const { scene } of Object.values(rooms)) { scene.environment = tex; scene.environmentIntensity = .5; }
}

const hero = new Investigator(room.scene), ghost = new Ghost(room.scene);
hero.pos.set(GAME.start.x, 0, GAME.start.z);
const sound = new Sound(); sound.enter(room.sounds);
hero.onStep = () => {
  const { x, z } = hero.pos, carpet = room.carpets?.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
  if (room.floor) sound.play(room.floor, { x, soft: carpet ? .8 : 0 });
};
const blob = room.shade(0, 0, .95, .8, .7);

// Soft stage light that keeps the investigator readable
const key = new THREE.SpotLight('#ffd9b0', 15, 14, .28, 1, 1.4);

const camera = new THREE.PerspectiveCamera(30, 1, .1, 60); camera.layers.enableAll();
const glow = new Glow();
for (const r of Object.values(rooms)) { sortLayers(r.scene, SOLID); sortLayers(r.foreground, CAST); }
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
const view = new RenderPass(room.scene, camera); composer.addPass(view);
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .176, .7, .82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, chill: { value: 0 }, asp: { value: 1 }, mask: { value: null }, glow: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse,mask;uniform float t,chill,asp,glow;varying vec2 u;
    void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));
    c+=vec3(-.012,.004,.022)*(1.-smoothstep(0.,.35,l));c=mix(c,vec3(l)*vec3(.82,1.04,1.05),chill*.32);
    c=mix(vec3(l),c,1.08);
    if(glow>0.){ // a soft halo and bright rim round what can be clicked; the objects themselves are left as they are
      float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))); // scatters the samples so the halo has no steps
      vec3 k=texture2D(mask,u).rgb;float m=k.r,halo=0.,turns=0.,last=texture2D(mask,u+vec2(.866/asp,-.5)*.002).g;
      for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 d=vec2(cos(a)/asp,sin(a));
        float g=a+j*.5236;vec2 q=vec2(cos(g)/asp,sin(g))*.012;
        halo+=texture2D(mask,u+q*j).r*.42+texture2D(mask,u+q*(1.+j)).r*.34+texture2D(mask,u+q*(2.+j)).r*.24;
        float e=texture2D(mask,u+d*.002).g;turns+=smoothstep(.02,.06,abs(e-last));last=e;}
      float rim=min(turns*.5,1.)*(1.-.75*smoothstep(2.2,3.6,turns)); // fine detail, like banisters, gets a fainter rim
      c+=glow*(vec3(1.,.72,.28)*(1.-pow(clamp(1.-halo/12.,0.,1.),2.6))*(1.-m)*(1.-.92*k.b)*1.05+vec3(1.,.86,.52)*rim*(1.-.7*k.b)*.6);}vec2 p=(u-.5)*vec2(min(asp,1.6)/1.6,1.);c*=1.-smoothstep(.32,.86,length(p))*.72;
    c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;gl_FragColor=vec4(c,1.);}`,
});
grade.uniforms.mask.value = glow.target.texture; composer.addPass(grade);

let ratio = Math.min(devicePixelRatio, 2);
function resize() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return;
  camera.aspect = w / h;
  // On narrow screens pull the view in so that the figure stays a good size
  camera.fov = camera.aspect < 1 ? 37 : 30; camera.updateProjectionMatrix();
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h); glow.setSize(w * ratio, h * ratio);
  for (const r of Object.values(rooms)) { r.foreground.visible = camera.aspect > 1.2; r.px.value = h * ratio / (2 * Math.tan(camera.fov * Math.PI / 360)); }
  grade.uniforms.asp.value = camera.aspect;
}
addEventListener('resize', resize); resize();

let path = [], target = null, wantHeading = GAME.start.heading, hover = null, sayTimer = 0, vel = 0, camX = null, t = 0;
const keys = new Set();

/* ---------- Click marker ---------- */
const marker = new THREE.Mesh(new THREE.RingGeometry(.13, .165, 40), new THREE.MeshBasicMaterial({ color: '#ffc27a', transparent: true, opacity: 0, depthWrite: false }));
marker.rotation.x = -Math.PI / 2; marker.position.y = .06;

/* ---------- Moving between rooms ---------- */
const cast = [hero.root, ghost.group, blob, key, key.target, marker]; // these come with us
for (const o of cast) sortLayers(o, CAST);
room.scene.add(...cast);
let trip = null; // { t, out, dark, swap }: the screen goes dark at `dark`, swap() changes what's there, and it lights again
function leave(id) {
  const exit = room.exits[id]; hush(); target = null; keys.clear(); ui.closeCoin(); ui.label(null); hover = null;
  trip = { t: 0, out: true, dark: .8 / options.pace, swap: () => arrive(exit) }; path = [{ x: exit.x, z: -2.6 }, { x: exit.x, z: -4.3 }];
}
function enter(to) { room = rooms[to]; nav = room.nav; room.scene.add(...cast); view.scene = room.scene; ghost.dismiss(); sound.enter(room.sounds); camX = null; marker.userData.t = 0; }
function arrive({ to, arrive: by }) {
  enter(to);
  const x = room.exits[by].x; hero.pos.set(x, 0, -4); hero.heading = wantHeading = 0;
  path = [{ x, z: -1.5 }];
}
function travel(dt) {
  trip.t += dt;
  if (trip.out && trip.t > trip.dark) $('fade').classList.add('on');
  if (trip.out && trip.t > trip.dark + .6) { trip.swap(); trip = { t: 0, out: false }; }
  else if (!trip.out && trip.t > .1) { $('fade').classList.remove('on'); if (!path.length) trip = null; }
}

/* ---------- Pointing ---------- */
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();

const ui = new UI({
  onVerb(t, verb) { // chosen on the coin
    if (t.hot) return walkTo(t.hot, () => { if (verb === 'use') hero.reach = 1; return story.act(t.hot.id, verb); });
    if (verb === 'use') ui.hold(t.item); else say(story.item(t.item, verb));
  },
  onDrag(...points) { hover = under(points); ui.label(hover, points[1], 78); },
  onDrop(...points) { const h = under(points); if (h) useHeld(h); return !!h; },
  onLand() { sound.play('pickup'); },
  onItem(id) { // tapped in the inventory
    if (ui.held && ui.held !== id) { say(story.combine(ui.held, id)); ui.hold(null); } else ui.hold(ui.held ? null : id);
  },
});
// Where an item is picked up: its own spot in the room, or her hands if it was given to her
function onScreen(id) {
  const spot = room.hot.find(m => m.userData.id === id)?.userData.at, p = spot ? new THREE.Vector3(...spot) : hero.pos.clone().setY(1.15);
  p.project(camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
}
const story = createStory({ give: id => ui.give(id, onScreen(id)), lose: id => ui.lose(id), take: id => room.take(id),
  ...effects({ rooms, ghost, sound }),
});

/* ---------- Saving: everything needed to put the game back as it was ---------- */
const snapshot = () => ({
  room: Object.keys(rooms).find(k => rooms[k] === room), x: hero.pos.x, z: Math.max(hero.pos.z, -1.9), heading: wantHeading, // never mid-doorway
  items: [...ui.items], ...story.state(),
});
function restore(s) {
  hush(); target = null; path = []; keys.clear(); hover = null; ui.closeCoin(); ui.showBag(false);
  trip = { t: 0, out: true, dark: 0, swap() {
    enter(rooms[s.room] ? s.room : GAME.start.room); const items = (s.items ?? []).filter(i => i in ITEMS);
    story.restore(s); const now = { ...story.state(), items }; for (const r of Object.values(rooms)) r.restore?.(now); ui.restore(items);
    hero.pos.set(s.x, 0, s.z); hero.heading = wantHeading = s.heading; hero.look.set(s.x + Math.sin(s.heading) * 5, 1.5, s.z + Math.cos(s.heading) * 5); path = []; hush();
  } };
}
const menu = new Menu({ snapshot, restore, fresh: snapshot(), onOption(o) {
  applyOptions(); if (o?.id === 'effects') sound.play('pickup'); if (o?.sample && !trip) say('This is how long, and how large, my thoughts will be.');
} });
function applyOptions() {
  renderer.toneMappingExposure = EXPOSURE * options.brightness;
  document.documentElement.style.setProperty('--text', options.text); sound.mix();
}
applyOptions();

function pick(e) {
  mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(room.hot, false).map(h => h.object.userData).filter(h => !h.gone);
  return hits.find(h => h.small) ?? hits[0] ?? null; // small things win over the furniture they sit on
}
function say(text) {
  if (text.go) return leave(text.go);
  ui.line(text); sayTimer = (2.2 + text.length * .055) * options.reading; hero.talk = 1 + text.length * .03;
}
function hush() { ui.line(null); sayTimer = 0; hero.talk = 0; }
function walkTo(h, then) {
  hush(); target = { h, then }; path = nav.path(hero.pos, { x: h.stand[0], z: h.stand[1] }); if (path.length) mark(path.at(-1));
}
function useHeld(h) {
  const item = ui.held; ui.hold(null); ui.label(null); walkTo(h, () => { hero.reach = 1; return story.useOn(item, h.id); });
}
function under(points) { return trip || !points[0] ? null : points.reduce((h, p) => h ?? pick(p), null); }
function walkFloor() {
  hush(); target = null;
  if (!ray.ray.intersectPlane(plane, hit)) hit.set(hero.pos.x, 0, 0);
  if (ray.ray.direction.y > -.02 || hit.z < -2.4) { ray.ray.at((-2 - ray.ray.origin.z) / ray.ray.direction.z, hit); hit.z = -2; } // up the wall: go to the floor beneath
  path = nav.path(hero.pos, hit); if (path.length) mark(path.at(-1));
}

canvas.addEventListener('pointermove', e => {
  hover = e.pointerType === 'touch' || ui.target || trip ? null : pick(e); canvas.classList.toggle('hot', !!hover); ui.label(hover, e);
});
canvas.addEventListener('pointerleave', () => { hover = null; ui.label(null); });
canvas.addEventListener('pointerdown', e => {
  if (ui.swallow === e.timeStamp || menu.swallow === e.timeStamp || trip) return; // that click only closed the coin or menu, or we're mid-doorway
  const h = pick(e);
  if (e.button === 2 && ui.held) return ui.hold(null);
  if (!h) { if (e.button === 0) walkFloor(); return; }
  ui.press(e, () => {
    const item = ui.held; if (!item) return walkTo(h, () => story.act(h.id, 'tap'));
    useHeld(h);
  }, () => ui.openCoin({ hot: h }, e.clientX, e.clientY));
});
function mark(p) { marker.position.x = p.x; marker.position.z = p.z; marker.userData.t = 1; }

addEventListener('keydown', e => {
  if (e.target.matches?.('input') && e.code !== 'Escape') return; // moving a slider, not the hero
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat && !/^(Arrow|Key[WASD])/.test(e.code)) return;
  if (e.code === 'Escape') { if (menu.open) menu.show(false); else if (ui.target) ui.closeCoin(); else if (ui.held) ui.hold(null); else ui.showBag(false); }
  if (e.code === 'KeyI') $('bag').click();
  if (e.code === 'KeyH') ui.highlight(true);
  if (!/^(Arrow|Key[WASD]$)/.test(e.code) || trip) return;
  e.preventDefault(); keys.add(e.code); path = []; target = null;
});
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyH') ui.highlight(false); });
addEventListener('blur', () => { keys.clear(); ui.highlight(false); });
const held = (a, b) => keys.has(a) || keys.has(b) ? 1 : 0;

/* ---------- Loop ---------- */
export function step(dt) {
  t += dt; if (trip) travel(dt);
  const kx = held('ArrowRight', 'KeyD') - held('ArrowLeft', 'KeyA'), kz = held('ArrowDown', 'KeyS') - held('ArrowUp', 'KeyW');
  const walk = WALK * options.pace, ox = hero.pos.x, oz = hero.pos.z; let moving = false;
  if (kx || kz) {
    moving = true; vel = damp(vel, walk, 9, dt); const n = vel * dt / Math.hypot(kx, kz);
    if (nav.free(ox + kx * n, oz)) hero.pos.x += kx * n;
    if (nav.free(hero.pos.x, oz + kz * n)) hero.pos.z += kz * n;
    // Furniture in the way: step towards the front of the room to get round it
    if (kx && !kz && hero.pos.x === ox && ox > room.bounds.x0 + .4 && ox < room.bounds.x1 - .4 && nav.free(ox, oz + n)) { hero.pos.z += n; wantHeading = kx * .5; }
    else wantHeading = Math.atan2(kx, kz);
  } else if (path.length) {
    const p = path[0], dx = p.x - ox, dz = p.z - oz, d = Math.hypot(dx, dz), last = path.length === 1;
    moving = true; vel = damp(vel, last ? Math.min(walk, .45 + d * 3.2) : walk, 9 * Math.max(1, options.pace), dt);
    if (d <= vel * dt + .004) { hero.pos.x = p.x; hero.pos.z = p.z; path.shift(); }
    else { hero.pos.x += dx / d * vel * dt; hero.pos.z += dz / d * vel * dt; wantHeading = Math.atan2(dx, dz); }
  } else {
    if (target) { const { h, then } = target; target = null; wantHeading = h.face; hero.look.set(...h.at); say(then()); }
  }
  const speed = dt ? Math.hypot(hero.pos.x - ox, hero.pos.z - oz) / dt : 0; if (!moving) vel = 0;

  if (sayTimer > 0 && (sayTimer -= dt) <= 0) hush();
  if (hover && !moving && !sayTimer) hero.look.set(...hover.at);
  else if (moving) hero.look.set(hero.pos.x + Math.sin(wantHeading) * 5, 1.5, hero.pos.z + Math.cos(wantHeading) * 5);
  hero.update(t, dt, speed, wantHeading);
  const haunt = ghost.update(t, dt, hero.pos, camX ?? 0);
  room.update(t, dt, hero.pos, haunt); sound.update(t, dt, camX ?? 0, hero.pos.x, haunt);

  blob.position.x = hero.pos.x; blob.position.z = hero.pos.z;
  key.position.set(hero.pos.x - 2.6, 4.6, hero.pos.z + 5.4); key.target.position.set(hero.pos.x, 1.05, hero.pos.z);
  const m = marker.userData.t = Math.max(0, (marker.userData.t || 0) - dt * 1.3); marker.material.opacity = m * .8; marker.scale.setScalar(1.35 - m * .5);

  /* Near-fixed camera: a slow slide along the room, never past its ends */
  const half = Math.tan(camera.fov * Math.PI / 360) * camera.aspect * 11, lim = Math.max(0, room.limit - half);
  const want = clamp(hero.pos.x * .92, -lim, lim); camX = camX === null ? want : damp(camX, want, 1.8 * Math.max(1, options.pace), dt);
  const still = options.steady, drift = still ? 0 : Math.sin(t * .23) * .05;
  camera.position.set(camX * .93 + drift, 2.55 + (still ? 0 : Math.sin(t * .31) * .025), 11.2);
  camera.lookAt(camX, 2.02, 0);
  camera.updateMatrixWorld();
  glow.update(ui.lit, dt); grade.uniforms.glow.value = glow.amount;
  grade.uniforms.t.value = t; grade.uniforms.chill.value = haunt;
}

function draw() { glow.render(renderer, room, camera); composer.render(); }

let prev = 0, slow = 0, frames = 0;
function frame(now) {
  const raw = (now - prev) / 1000; prev = now;
  step(Math.min(raw, .05)); draw();
  // Drop resolution on machines that cannot keep up
  if (++frames > 30 && raw < .5) { slow = damp(slow, raw > .026 ? 1 : 0, 1, raw); if (slow > .85 && ratio > .75) { ratio = Math.max(.75, ratio * .8); slow = 0; frames = 0; resize(); } }
}
if (location.hash === '#debug') window.game = { step, draw, composer, hero, ghost, camera, rooms, say, get room() { return room; }, get nav() { return nav; }, get trip() { return trip; }, renderer, ui, menu, sound, snapshot, enter, story, options, applyOptions, hush };
else renderer.setAnimationLoop(frame);
step(0); draw();
$('veil').classList.add('off');
