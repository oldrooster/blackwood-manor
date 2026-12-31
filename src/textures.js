// Surface textures: four painted images from assets/, and the rest drawn on 2D canvases.
import * as THREE from 'three';

let seed = 7;
export const seeds = { get now() { return seed; }, set now(v) { seed = v; } }; // rooms are built in any order, so each starts from its own seed

export const rnd = (a = 1, b) => {
  seed = (seed * 16807) % 2147483647;
  const r = seed / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
};

export function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Painted source images. Everything else is drawn by the functions below.
const art = {};
export const loadArt = () => Promise.all(['portrait', 'wallpaper', 'rug', 'floor', 'lady', 'rose'].map(async n => {
  const im = art[n] = new Image(); im.src = new URL(`../assets/${n}.jpg`, import.meta.url); await im.decode();
}));
export const picture = n => canvasTex(art[n].naturalWidth, art[n].naturalHeight, g => g.drawImage(art[n], 0, 0));

// The painting is one tile of eight planks. Sliding each row by its own amount hides the repeat.
export const floor = () => canvasTex(2048, 2048, (g, w, h) => {
  const im = art.floor, s = im.width / 8;
  for (let r = 0; r < 16; r++) {
    const off = rnd(1024) | 0;
    for (let x = -off; x < w; x += 1024) g.drawImage(im, 0, (r % 8) * s, im.width, s, x, r * 128, 1024, 128);
  }
  for (let i = 0; i < 40; i++) blotch(g, rnd(w), rnd(h), rnd(60, 260), '0,0,0', .2);
}, { repeat: true });

const blotch = (g, x, y, r, color, a) => {
  const k = g.createRadialGradient(x, y, 0, x, y, r);
  k.addColorStop(0, `rgba(${color},${a})`);
  k.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = k;
  g.fillRect(x - r, y - r, r * 2, r * 2);
};

function grain(g, w, h, n, dark, light) {
  for (let i = 0; i < n; i++) {
    const y = rnd(h), amp = rnd(1, 5), f = rnd(.004, .014), p = rnd(6.28);
    g.strokeStyle = rnd() < .65 ? `rgba(${dark},${rnd(.08, .4)})` : `rgba(${light},${rnd(.04, .2)})`;
    g.lineWidth = rnd(.5, 2.4);
    g.beginPath();
    for (let x = -10; x <= w + 10; x += 16) g.lineTo(x, y + Math.sin(x * f + p) * amp);
    g.stroke();
  }
}

// Neutral carved wood: tinted by material colour. Grain runs along U.
export const wood = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b9a894'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 24; i++) blotch(g, rnd(w), rnd(h), rnd(40, 130), rnd() < .5 ? '60,40,25' : '255,235,205', .22);
  grain(g, w, h, 170, '45,26,14', '255,236,205');
}, { repeat: true });

// One unique canvas for the whole back wall, so stains and peeling never repeat.
export const wallpaper = (wUnits, hUnits, unique = true, tint) => canvasTex(unique ? 4096 : 1024, 1024, (g, w, h) => {
  const px = w / wUnits, s = 2.2 * px;
  for (let x = 0; x < w; x += s) for (let y = 0; y < h; y += s) g.drawImage(art.wallpaper, x, y, s + 1, s + 1);
  g.fillStyle = 'rgba(24,46,52,.38)'; g.fillRect(0, 0, w, h);
  if (tint) { g.globalCompositeOperation = 'color'; g.fillStyle = tint; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < 60; i++) blotch(g, rnd(w), rnd(h), rnd(60, 260), rnd() < .7 ? '8,14,18' : '120,110,70', rnd(.1, .3));
  // Damp running down from the cornice
  for (let i = 0; i < w / 60; i++) {
    const x = rnd(w), len = rnd(h * .12, h * .6), ww = rnd(4, 26);
    const k = g.createLinearGradient(0, 0, 0, len);
    k.addColorStop(0, `rgba(10,12,12,${rnd(.15, .5)})`); k.addColorStop(1, 'rgba(10,12,12,0)');
    g.fillStyle = k; g.fillRect(x, 0, ww, len);
  }
  // Torn strips showing plaster
  if (unique) for (const [ux, uy, us] of [[3.5, .2, .55], [8.15, 3.3, .35], [13.0, .1, .5], [16.9, .7, .5], [19.2, .1, .7]]) {
    const x = ux * px, y = uy * px, r = us * px;
    g.save(); g.translate(x, y); g.beginPath();
    for (let a = 0; a < 6.28; a += .3) g.lineTo(Math.cos(a) * r * rnd(.35, .6), Math.sin(a) * r * rnd(.8, 1.25));
    g.closePath();
    g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
    g.fillStyle = '#6f6a5a'; g.fill();
    g.shadowColor = 'transparent'; g.clip();
    for (let i = 0; i < 14; i++) blotch(g, rnd(-r, r), rnd(-r, r), rnd(20, 60), '30,26,20', .4);
    g.restore();
  }
  let k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, 'rgba(0,2,6,.72)'); k.addColorStop(.35, 'rgba(0,2,6,.12)');
  k.addColorStop(.85, 'rgba(0,2,6,0)'); k.addColorStop(1, 'rgba(0,2,6,.4)');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
});

export const stone = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#8e8a84'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) blotch(g, rnd(w), rnd(h), rnd(8, 70), rnd() < .6 ? '40,38,42' : '220,212,200', .22);
  g.strokeStyle = 'rgba(30,28,32,.5)';
  for (let i = 0; i < 7; i++) {
    let x = rnd(w), y = rnd(h); g.lineWidth = rnd(.6, 1.8); g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 12; j++) g.lineTo(x += rnd(-22, 26), y += rnd(-20, 24));
    g.stroke();
  }
}, { repeat: true });

export const brick = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#17110f'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 10; r++) for (let c = -1; c < 6; c++) {
    g.fillStyle = `hsl(${rnd(8, 20)} ${rnd(20, 34)}% ${rnd(14, 26)}%)`;
    g.beginPath(); g.roundRect(c * 100 + (r % 2) * 50 + 4, r * 51 + 4, 92, 43, 7); g.fill();
  }
}, { repeat: true });

export const landscape = i => canvasTex(256, 200, (g, w, h) => {
  const k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, '#2e3a40'); k.addColorStop(.55, '#a0875a'); k.addColorStop(.6, '#33382a'); k.addColorStop(1, '#12150f');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  g.fillStyle = '#14160f';
  for (let j = 0; j < 9; j++) { const x = rnd(w), s = rnd(14, 34); g.beginPath(); g.ellipse(x, h * .58 - s * .4, s * .7, s, 0, 0, 7); g.fill(); }
  if (i) { g.fillRect(100, 62, 60, 62); g.beginPath(); g.moveTo(92, 64); g.lineTo(130, 30); g.lineTo(168, 64); g.fill(); g.fillStyle = '#d9a34e'; g.fillRect(124, 78, 8, 12); }
  for (let j = 0; j < 20; j++) blotch(g, rnd(w), rnd(h), rnd(20, 60), '10,8,4', .3);
});

export const night = () => canvasTex(1024, 1024, (g, w, h) => {
  const k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, '#13233f'); k.addColorStop(.6, '#38597f'); k.addColorStop(1, '#6c8ba3');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  blotch(g, 400, 330, 420, '190,215,240', .55);
  g.fillStyle = '#eef4f8'; g.beginPath(); g.arc(400, 330, 74, 0, 7); g.fill();
  blotch(g, 380, 310, 30, '150,170,190', .5); blotch(g, 425, 350, 24, '150,170,190', .5);
  for (let i = 0; i < 26; i++) { g.save(); g.scale(1, .25); blotch(g, rnd(w), rnd(1200, 3000), rnd(120, 300), rnd() < .5 ? '20,34,58' : '150,178,205', .3); g.restore(); }
  g.strokeStyle = g.fillStyle = '#0a111c'; g.lineCap = 'round';
  const branch = (x, y, a, l, t) => {
    if (t < .7) return;
    const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
    g.lineWidth = t; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .3) * l * .5, y + Math.sin(a + .3) * l * .5, x2, y2); g.stroke();
    branch(x2, y2, a - rnd(.2, .7), l * rnd(.66, .84), t * .66);
    branch(x2, y2, a + rnd(.2, .7), l * rnd(.66, .84), t * .62);
  };
  branch(720, 1000, -1.75, 190, 32); branch(180, 1010, -1.35, 150, 22);
  g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 20) g.lineTo(x, 900 + Math.sin(x * .013) * 26 + rnd(12));
  g.lineTo(w, h); g.fill();
});

export const cobweb = () => canvasTex(512, 512, (g, w) => {
  g.strokeStyle = 'rgba(215,225,235,.55)';
  const A = Math.PI / 2, n = 7, ends = [];
  for (let i = 0; i <= n; i++) ends.push([i / n * A, rnd(.72, .98) * w]);
  g.lineWidth = 1.6;
  for (const [a, r] of ends) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); }
  g.lineWidth = 1.1;
  for (let k = .12; k < .98; k += rnd(.06, .1)) for (let i = 0; i < n; i++) {
    if (rnd() < .1) continue;
    const [a, r] = ends[i], [b, s] = ends[i + 1], m = (a + b) / 2, q = (r + s) / 2 * k * .86;
    g.beginPath(); g.moveTo(Math.cos(a) * r * k, Math.sin(a) * r * k);
    g.quadraticCurveTo(Math.cos(m) * q, Math.sin(m) * q, Math.cos(b) * s * k, Math.sin(b) * s * k); g.stroke();
  }
});

export const clockFace = () => canvasTex(256, 256, (g, w) => {
  g.translate(w / 2, w / 2);
  g.fillStyle = '#d9cba3'; g.beginPath(); g.arc(0, 0, 126, 0, 7); g.fill();
  g.strokeStyle = '#3a2a18'; g.lineWidth = 4; for (const r of [120, 78]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  g.fillStyle = '#2a1c10'; g.font = 'bold 30px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((t, i) => { g.save(); g.rotate(i * Math.PI / 6); g.fillText(t, 0, -98); g.restore(); });
  for (let i = 0; i < 12; i++) blotch(g, rnd(-120, 120), rnd(-120, 120), rnd(20, 50), '80,50,20', .22);
});

export const softDot = () => canvasTex(128, 128, g => {
  const k = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.3, 'rgba(255,255,255,.5)'); k.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = k; g.fillRect(0, 0, 128, 128);
});

export const eye = iris => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#e6dfd0'; g.fillRect(0, 0, w, h);
  g.translate(w * .25, h / 2); // SphereGeometry maps u = .25 to +Z
  g.fillStyle = '#1a120c'; g.beginPath(); g.ellipse(0, 0, 25, 25, 0, 0, 7); g.fill();
  g.fillStyle = iris; g.beginPath(); g.ellipse(0, 0, 21, 21, 0, 0, 7); g.fill();
  g.fillStyle = '#080506'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-7, -8, 5, 0, 7); g.fill();
});

// The view through a doorway: light at head height, fading to dark
export const glow = (inner, outer) => canvasTex(128, 192, (g, w, h) => {
  g.fillStyle = outer; g.fillRect(0, 0, w, h);
  const k = g.createRadialGradient(w / 2, h * .6, 0, w / 2, h * .6, h * .55);
  k.addColorStop(0, inner); k.addColorStop(1, outer); g.fillStyle = k; g.fillRect(0, 0, w, h);
});

export const marble = () => canvasTex(1024, 1024, (g, w) => {
  const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const dark = (i + j) % 2, x = i * s, y = j * s, l = dark ? rnd(11, 16) : rnd(56, 66);
    g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip();
    g.fillStyle = `hsl(${dark ? 220 : 38} ${dark ? 12 : 13}% ${l}%)`; g.fillRect(x, y, s, s);
    for (let c = 0; c < 9; c++) blotch(g, x + rnd(s), y + rnd(s), rnd(20, 90), dark ? '90,100,125' : '70,66,70', rnd(.06, .22));
    for (let c = 0; c < 4; c++) {
      let a = x + rnd(s), b = y + rnd(s); g.strokeStyle = dark ? `rgba(190,200,215,${rnd(.1, .35)})` : `rgba(60,58,66,${rnd(.15, .4)})`; g.lineWidth = rnd(.6, 2);
      g.beginPath(); g.moveTo(a, b); for (let q = 0; q < 14; q++) g.lineTo(a += rnd(-14, 26), b += rnd(-16, 20)); g.stroke();
    }
    g.restore(); g.strokeStyle = 'rgba(8,7,8,.85)'; g.lineWidth = 3; g.strokeRect(x, y, s, s);
  }
  for (let i = 0; i < 14; i++) blotch(g, rnd(w), rnd(w), rnd(80, 240), '14,10,8', .2);
}, { repeat: true });

// A long carpet: the rug's own border, with a plain worn field between
export const runner = () => canvasTex(2048, 256, (g, w, h) => {
  const im = art.rug, W = im.width, H = im.height, b = H * .15;
  g.fillStyle = '#6a2226'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 512) { g.drawImage(im, W * .2, 0, W * .3, b, x, 0, 512, 62); g.save(); g.translate(0, h); g.scale(1, -1); g.drawImage(im, W * .2, 0, W * .3, b, x, 0, 512, 62); g.restore(); }
  for (let i = 0; i < 60; i++) blotch(g, rnd(w), rnd(h), rnd(30, 130), rnd() < .6 ? '12,5,5' : '150,95,75', rnd(.08, .22));
});

// Old mirror glass: tarnish, and the candles that stand in front of it
export const mirror = () => canvasTex(256, 384, (g, w, h) => {
  const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#39464f'); k.addColorStop(.5, '#1a2229'); k.addColorStop(1, '#2c3133');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  for (const [x, y] of [[74, 296], [190, 316]]) { blotch(g, x, y, 34, '255,150,60', .7); blotch(g, x, y, 9, '255,235,180', 1); g.fillStyle = 'rgba(190,170,130,.55)'; g.fillRect(x - 4, y + 8, 8, 60); }
  for (let i = 0; i < 70; i++) { const e = rnd() < .5; blotch(g, e ? (rnd() < .5 ? rnd(26) : w - rnd(26)) : rnd(w), e ? rnd(h) : (rnd() < .5 ? rnd(26) : h - rnd(26)), rnd(8, 34), '8,8,8', rnd(.2, .6)); }
});

/* ---------- Out of doors ---------- */
export const sky = dawn => canvasTex(1024, 512, (g, w, h) => {
  const k = g.createLinearGradient(0, 0, 0, h), stops = dawn ? ['#26385e', '#8b6f8e', '#f0a878', '#ffe0a8'] : ['#050a18', '#0f1f3c', '#29466d', '#4b6a8c'];
  stops.forEach((c, i) => k.addColorStop([0, .4, .78, 1][i], c)); g.fillStyle = k; g.fillRect(0, 0, w, h);
  if (!dawn) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(210,225,255,${rnd(.1, .8)})`; g.fillRect(rnd(w), rnd(h * .7), rnd(.6, 1.7), rnd(.6, 1.7)); }
  for (let i = 0; i < 34; i++) { g.save(); g.scale(1, .22); blotch(g, rnd(w), rnd(300, 2100), rnd(80, 240), dawn ? (rnd() < .5 ? '255,190,150' : '90,70,110') : rnd() < .6 ? '14,24,46' : '120,150,185', .28); g.restore(); }
});
export const moon = () => canvasTex(256, 256, g => {
  blotch(g, 128, 128, 128, '170,200,235', .55); g.fillStyle = '#f0f5fa'; g.beginPath(); g.arc(128, 128, 46, 0, 7); g.fill();
  for (const [x, y, r] of [[112, 116, 17], [144, 138, 14], [126, 150, 9], [140, 106, 8]]) blotch(g, x, y, r, '140,160,185', .55);
});
// A line of bare trees, black on nothing
export const trees = (n = 7, colour = '#070c16') => canvasTex(1024, 512, (g, w, h) => {
  g.strokeStyle = g.fillStyle = colour; g.lineCap = 'round';
  const branch = (x, y, a, l, t) => {
    if (t < .8) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l, q = rnd(-.4, .4);
    g.lineWidth = t; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + q) * l * .5, y + Math.sin(a + q) * l * .5, x2, y2); g.stroke();
    branch(x2, y2, a - rnd(.2, .75), l * rnd(.62, .84), t * .66); branch(x2, y2, a + rnd(.2, .75), l * rnd(.62, .84), t * .62);
  };
  for (let i = 0; i < n; i++) branch((i + rnd(.2, .8)) * w / n, h, -1.57 + rnd(-.2, .2), rnd(70, 125), rnd(10, 24));
  g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 12) g.lineTo(x, h - 24 - Math.sin(x * .02) * 9 - rnd(12)); g.lineTo(w, h); g.fill();
});
export const snow = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#c3cbd6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) blotch(g, rnd(w), rnd(h), rnd(6, 60), rnd() < .5 ? '120,136,165' : '245,248,255', .16);
  for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() < .5 ? 'rgba(90,105,135,.25)' : 'rgba(255,255,255,.5)'; g.fillRect(rnd(w), rnd(h), rnd(1, 2.4), rnd(1, 2)); }
}, { repeat: true });
export const blackIce = dawn => canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = dawn ? '#b98f86' : '#172437'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) blotch(g, rnd(w), rnd(h), rnd(30, 160), dawn ? (rnd() < .5 ? '255,205,160' : '120,100,130') : rnd() < .5 ? '6,10,20' : '80,110,145', .22);
  g.strokeStyle = 'rgba(200,220,240,.3)';
  for (let i = 0; i < 26; i++) { let x = rnd(w), y = rnd(h), a = rnd(6.28); g.lineWidth = rnd(.5, 1.8); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 14; j++) { a += rnd(-.4, .4); g.lineTo(x += Math.cos(a) * 22, y += Math.sin(a) * 9); } g.stroke(); }
});

/* ---------- Clues and pictures ---------- */
function sign(g, what, x, y, s) { // moon, owl, rose or bell, about s across, in the current colours
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (what === 'moon') { g.arc(0, 0, 42, .9, 5.4); g.quadraticCurveTo(-22, 2, 26, 33); g.fill(); }
  if (what === 'owl') { g.ellipse(0, 6, 30, 40, 0, 0, 7); g.moveTo(-26, -20); g.lineTo(-30, -46); g.lineTo(-8, -33); g.moveTo(26, -20); g.lineTo(30, -46); g.lineTo(8, -33); g.fill(); g.globalCompositeOperation = 'destination-out'; for (const d of [-13, 13]) { g.beginPath(); g.arc(d, -12, 9, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-5, 0); g.lineTo(5, 0); g.lineTo(0, 12); g.fill(); }
  if (what === 'rose') { g.moveTo(0, 0); g.lineTo(0, 48); g.moveTo(0, 32); g.quadraticCurveTo(22, 30, 26, 14); g.stroke(); g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; g.moveTo(Math.cos(a) * 14, -14 + Math.sin(a) * 14); g.arc(Math.cos(a) * 16, -14 + Math.sin(a) * 16, 15, 0, 7); } g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 4; g.beginPath(); g.arc(0, -14, 9, 0, 5); g.stroke(); }
  if (what === 'bell') { g.moveTo(-34, 24); g.lineTo(-34, 17); g.quadraticCurveTo(-25, 10, -25, -8); g.bezierCurveTo(-25, -42, 25, -42, 25, -8); g.quadraticCurveTo(25, 10, 34, 17); g.lineTo(34, 24); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 34, 10, 0, 7); g.fill(); g.beginPath(); g.lineWidth = 6; g.arc(0, -41, 8, 0, 7); g.stroke(); }
  g.restore();
}
const signLayer = (what, colour, n = 200) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = colour; sign(g, what, n / 2, n / 2, n * .78); return c; };
export const carved = what => canvasTex(256, 256, g => {
  g.fillStyle = '#a9a69f'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) blotch(g, rnd(256), rnd(256), rnd(10, 50), rnd() < .5 ? '50,50,56' : '225,222,215', .2);
  g.lineWidth = 9; g.strokeStyle = '#4c4a4c'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.drawImage(signLayer(what, '#e6e3da'), 31, 32); g.drawImage(signLayer(what, '#1d1c21'), 28, 28);
});
export const sampler = signs => canvasTex(512, 384, (g, w, h) => {
  g.fillStyle = '#c9b88f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) blotch(g, rnd(w), rnd(h), rnd(20, 90), '110,80,40', .14);
  g.strokeStyle = '#7c2f2a'; g.lineWidth = 6; g.setLineDash([9, 6]); g.strokeRect(20, 20, w - 40, h - 40); g.setLineDash([]);
  signs.forEach((s, i) => g.drawImage(signLayer(s, ['#33476b', '#5a4128', '#8f2f2b', '#8a6a1f'][i]), 34 + i * 112, 76, 108, 108));
  g.strokeStyle = '#4b3a2a'; g.lineWidth = 3; for (let r = 0; r < 3; r++) { g.beginPath(); for (let x = 70; x < w - 70; x += 7) g.lineTo(x, 232 + r * 36 + (rnd() < .3 ? -11 : rnd(-4, 4))); g.stroke(); }
  g.strokeStyle = 'rgba(60,45,20,.13)'; g.lineWidth = 1; for (let x = 0; x < w; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
});
export const tally = () => canvasTex(1024, 768, (g, w, h) => {
  g.lineCap = 'round';
  for (let y = 40; y < h - 60; y += 58) for (let x = 24 + rnd(20); x < w - 70; x += rnd(66, 84)) {
    const a = rnd(.5, 1); g.strokeStyle = `rgba(214,208,196,${a})`; g.lineWidth = rnd(2, 4.5);
    const n = y > h - 130 && x > w * .55 ? 3 : 5; for (let i = 0; i < Math.min(n, 4); i++) { g.beginPath(); g.moveTo(x + i * 12 + rnd(-2, 2), y + rnd(-3, 3)); g.lineTo(x + i * 12 + rnd(-3, 3), y + 38 + rnd(-4, 4)); g.stroke(); }
    if (n === 5) { g.beginPath(); g.moveTo(x - 8, y + 30 + rnd(-4, 4)); g.lineTo(x + 46, y + 8 + rnd(-4, 4)); g.stroke(); } else break;
  }
});
export const emptyPortrait = () => canvasTex(776, 1035, (g, w, h) => {
  const k = g.createRadialGradient(w * .5, h * .35, 40, w * .5, h * .45, h * .7); k.addColorStop(0, '#4d3f2a'); k.addColorStop(.6, '#2a2219'); k.addColorStop(1, '#0f0c0a'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a1510'; g.beginPath(); g.moveTo(190, h); g.lineTo(205, 470); g.quadraticCurveTo(w / 2, 300, w - 205, 470); g.lineTo(w - 190, h); g.fill();
  g.strokeStyle = '#6d4a26'; g.lineWidth = 16; g.stroke(); blotch(g, w / 2, 640, 210, '90,34,28', .55); blotch(g, w / 2, 780, 170, '8,5,5', .7); // the dent he left
  for (let i = 0; i < 26; i++) blotch(g, rnd(w), rnd(h), rnd(40, 170), rnd() < .6 ? '10,8,6' : '120,96,58', .14);
  g.strokeStyle = 'rgba(8,6,4,.35)'; g.lineWidth = 1; for (let i = 0; i < 90; i++) { let x = rnd(w), y = rnd(h); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) g.lineTo(x += rnd(-22, 22), y += rnd(-22, 22)); g.stroke(); }
});
export const scratched = () => canvasTex(750, 1004, (g, w, h) => {
  g.drawImage(art.rose, 0, 0, w, h); const cx = w * .5, cy = h * .36;
  blotch(g, cx, cy, 190, '20,15,10', .8); g.lineCap = 'round';
  for (let i = 0; i < 130; i++) { const a = rnd(-1.1, .5), l = rnd(60, 180), x = cx + rnd(-105, 105), y = cy + rnd(-130, 130); g.strokeStyle = rnd() < .6 ? `rgba(196,182,150,${rnd(.4, .95)})` : `rgba(24,18,12,${rnd(.5, .9)})`; g.lineWidth = rnd(1.5, 7); g.beginPath(); g.moveTo(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2); g.lineTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2); g.stroke(); }
});
// The tower clock from behind: moonlight through milky glass, with the numerals back to front
export const dialBack = () => canvasTex(1024, 1024, (g, w) => {
  g.translate(w / 2, w / 2); const k = g.createRadialGradient(-90, -130, 20, 0, 0, 512); k.addColorStop(0, '#f2f8ff'); k.addColorStop(.45, '#a5c0dc'); k.addColorStop(1, '#56749a'); g.fillStyle = k; g.beginPath(); g.arc(0, 0, 506, 0, 7); g.fill();
  for (let i = 0; i < 60; i++) blotch(g, rnd(-480, 480), rnd(-480, 480), rnd(30, 130), rnd() < .6 ? '50,75,110' : '240,248,255', .12);
  g.save(); g.scale(-1, 1); g.strokeStyle = g.fillStyle = '#0b1220'; g.lineWidth = 16; for (const r of [496, 330]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  g.font = 'bold 118px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((t, i) => { g.save(); g.rotate(i * Math.PI / 6); g.fillText(t, 0, -414, 130); g.restore(); });
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillRect(-(i % 5 ? 2 : 6), -486, i % 5 ? 4 : 12, 18); g.restore(); } g.restore();
  g.strokeStyle = '#0b1220'; g.lineWidth = 9; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 40); g.lineTo(0, 330); g.stroke(); g.restore(); }
});

