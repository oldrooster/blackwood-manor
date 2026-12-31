import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { buildRoom } from './room.js';
import { Investigator, Ghost } from './characters.js';
import { Nav } from './nav.js';
import { loadArt } from './textures.js';
import { UI } from './ui.js';
import { createStory } from './story.js';

const $ = id => document.getElementById(id), canvas = $('view');
const { damp, clamp } = THREE.MathUtils;
const WALK = 1.75;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#05070c');
scene.fog = new THREE.FogExp2('#0a121e', .018);

// Dim warm/cool reflections for the metal
{
  const env = new THREE.Scene(), box = new THREE.BoxGeometry();
  const lamp = (c, i, x, y, z, s) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.setScalar(s); env.add(m); };
  env.background = new THREE.Color('#0b0e14');
  lamp('#ff8a3c', 9, -6, 0, 3, 3); lamp('#7fa8ff', 7, 5, 5, -3, 3); lamp('#ffc890', 3, 2, 6, 6, 2);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .05).texture; scene.environmentIntensity = .5;
}

await loadArt();
await new Promise(r => setTimeout(r, 30)); // let the title paint
const room = buildRoom(scene), nav = new Nav(room.bounds, room.obstacles);
const hero = new Investigator(scene), ghost = new Ghost(scene);
hero.pos.set(-7.4, 0, .6);
const blob = room.shade(0, 0, .95, .8, .7);

// Soft stage light that keeps the investigator readable
const key = new THREE.SpotLight('#ffd9b0', 15, 14, .28, 1, 1.4);
scene.add(key, key.target);

const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .176, .7, .82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, chill: { value: 0 }, asp: { value: 1 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,chill,asp;varying vec2 u;
    void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));
    c+=vec3(-.012,.004,.022)*(1.-smoothstep(0.,.35,l));c=mix(c,vec3(l)*vec3(.82,1.04,1.05),chill*.32);
    c=mix(vec3(l),c,1.08);vec2 p=(u-.5)*vec2(min(asp,1.6)/1.6,1.);c*=1.-smoothstep(.32,.86,length(p))*.72;
    c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;gl_FragColor=vec4(c,1.);}`,
});
composer.addPass(grade);

let ratio = Math.min(devicePixelRatio, 2);
function resize() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return;
  camera.aspect = w / h;
  // On narrow screens pull the view in so that the figure stays a good size
  camera.fov = camera.aspect < 1 ? 37 : 30; room.foreground.visible = camera.aspect > 1.2; camera.updateProjectionMatrix();
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h);
  room.px.value = h * ratio / (2 * Math.tan(camera.fov * Math.PI / 360)); grade.uniforms.asp.value = camera.aspect;
}
addEventListener('resize', resize); resize();

/* ---------- Click marker ---------- */
const marker = new THREE.Mesh(new THREE.RingGeometry(.13, .165, 40), new THREE.MeshBasicMaterial({ color: '#ffc27a', transparent: true, opacity: 0, depthWrite: false }));
marker.rotation.x = -Math.PI / 2; marker.position.y = .06; scene.add(marker);

/* ---------- Pointing ---------- */
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
let path = [], target = null, wantHeading = .9, hover = null, sayTimer = 0;

const ui = new UI({
  onVerb(t, verb) { // chosen on the coin
    if (t.hot) return walkTo(t.hot, () => { if (verb === 'use') hero.reach = 1; return story.act(t.hot.id, verb); });
    if (verb === 'use') ui.hold(t.item); else say(story.item(t.item, verb));
  },
  onItem(id) { // tapped in the inventory
    if (ui.held && ui.held !== id) { say(story.combine(ui.held, id)); ui.hold(null); } else ui.hold(ui.held ? null : id);
  },
});
const story = createStory({ give: id => ui.give(id), lose: id => ui.lose(id), take: id => room.take(id), shelve: () => room.shelve() });

function pick(e) {
  mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(room.hot, false).map(h => h.object.userData).filter(h => !h.gone);
  return hits.find(h => h.small) ?? hits[0] ?? null; // small things win over the furniture they sit on
}
function say(text) { ui.line(text); sayTimer = 2.2 + text.length * .055; hero.talk = 1 + text.length * .03; }
function hush() { ui.line(null); sayTimer = 0; hero.talk = 0; }
function walkTo(h, then) {
  hush(); target = { h, then }; path = nav.path(hero.pos, { x: h.stand[0], z: h.stand[1] }); if (path.length) mark(path.at(-1));
}
function walkFloor() {
  hush(); target = null;
  if (!ray.ray.intersectPlane(plane, hit)) hit.set(hero.pos.x, 0, 0);
  if (ray.ray.direction.y > -.02 || hit.z < -2.4) { ray.ray.at((-2 - ray.ray.origin.z) / ray.ray.direction.z, hit); hit.z = -2; } // up the wall: go to the floor beneath
  path = nav.path(hero.pos, hit); if (path.length) mark(path.at(-1));
}

canvas.addEventListener('pointermove', e => {
  hover = e.pointerType === 'touch' || ui.target ? null : pick(e); canvas.classList.toggle('hot', !!hover); ui.label(hover, e);
});
canvas.addEventListener('pointerleave', () => { hover = null; ui.label(null); });
canvas.addEventListener('pointerdown', e => {
  if (ui.swallow === e.timeStamp) return; // that click only closed the coin
  const h = pick(e);
  if (e.button === 2 && ui.held) return ui.hold(null);
  if (!h) { if (e.button === 0) walkFloor(); return; }
  ui.press(e, () => {
    const item = ui.held; if (!item) return walkTo(h, () => story.act(h.id, 'look'));
    ui.hold(null); walkTo(h, () => { hero.reach = 1; return story.useOn(item, h.id); });
  }, () => ui.openCoin({ hot: h }, e.clientX, e.clientY));
});
function mark(p) { marker.position.x = p.x; marker.position.z = p.z; marker.userData.t = 1; }

const keys = new Set();
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat && !/^(Arrow|Key[WASD])/.test(e.code)) return;
  if (e.code === 'Escape') { if (ui.target) ui.closeCoin(); else if (ui.held) ui.hold(null); else ui.showBag(false); }
  if (e.code === 'KeyI') $('bag').click();
  if (e.code === 'KeyH') $('spot').click();
  if (!/^(Arrow|Key[WASD]$)/.test(e.code)) return;
  e.preventDefault(); keys.add(e.code); path = []; target = null;
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
const held = (a, b) => keys.has(a) || keys.has(b) ? 1 : 0;

/* ---------- Loop ---------- */
let vel = 0, camX = null, t = 0;
export function step(dt) {
  t += dt;
  const kx = held('ArrowRight', 'KeyD') - held('ArrowLeft', 'KeyA'), kz = held('ArrowDown', 'KeyS') - held('ArrowUp', 'KeyW');
  const ox = hero.pos.x, oz = hero.pos.z; let moving = false;
  if (kx || kz) {
    moving = true; vel = damp(vel, WALK, 9, dt); const n = vel * dt / Math.hypot(kx, kz);
    if (nav.free(ox + kx * n, oz)) hero.pos.x += kx * n;
    if (nav.free(hero.pos.x, oz + kz * n)) hero.pos.z += kz * n;
    // Furniture in the way: step towards the front of the room to get round it
    if (kx && !kz && hero.pos.x === ox && Math.abs(ox) < 9.5 && nav.free(ox, oz + n)) { hero.pos.z += n; wantHeading = kx * .5; }
    else wantHeading = Math.atan2(kx, kz);
  } else if (path.length) {
    const p = path[0], dx = p.x - ox, dz = p.z - oz, d = Math.hypot(dx, dz), last = path.length === 1;
    moving = true; vel = damp(vel, last ? Math.min(WALK, .45 + d * 3.2) : WALK, 9, dt);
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
  room.update(t, hero.pos, haunt);

  blob.position.x = hero.pos.x; blob.position.z = hero.pos.z;
  key.position.set(hero.pos.x - 2.6, 4.6, hero.pos.z + 5.4); key.target.position.set(hero.pos.x, 1.05, hero.pos.z);
  const m = marker.userData.t = Math.max(0, (marker.userData.t || 0) - dt * 1.3); marker.material.opacity = m * .8; marker.scale.setScalar(1.35 - m * .5);

  /* Near-fixed camera: a slow slide along the room, never past its ends */
  const half = Math.tan(camera.fov * Math.PI / 360) * camera.aspect * 11, lim = Math.max(0, 10.9 - half);
  const want = clamp(hero.pos.x * .92, -lim, lim); camX = camX === null ? want : damp(camX, want, 1.8, dt);
  const drift = still ? 0 : Math.sin(t * .23) * .05;
  camera.position.set(camX * .93 + drift, 2.55 + (still ? 0 : Math.sin(t * .31) * .025), 11.2);
  camera.lookAt(camX, 2.02, 0);
  camera.updateMatrixWorld(); ui.mark(room.hot, camera);
  grade.uniforms.t.value = t; grade.uniforms.chill.value = haunt;
}

let prev = 0, slow = 0, frames = 0;
function frame(now) {
  const raw = (now - prev) / 1000; prev = now;
  step(Math.min(raw, .05)); composer.render();
  // Drop resolution on machines that cannot keep up
  if (++frames > 30 && raw < .5) { slow = damp(slow, raw > .026 ? 1 : 0, 1, raw); if (slow > .85 && ratio > .75) { ratio = Math.max(.75, ratio * .8); slow = 0; frames = 0; resize(); } }
}
if (location.hash === '#debug') window.game = { step, composer, hero, ghost, camera, scene, nav, room, say, renderer, ui };
else renderer.setAnimationLoop(frame);
step(0); composer.render();
$('veil').classList.add('off');
