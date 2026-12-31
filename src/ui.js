// Everything drawn over the room: verb coin, inventory, highlight markers, labels and spoken lines.
import * as THREE from 'three';
import { ITEMS } from './story.js';

const $ = id => document.getElementById(id);
const icon = n => new URL(`../assets/icons/${n}.png`, import.meta.url).href;
const HOLD = 380, SLOP = 14;

export class UI {
  // onVerb(target, verb): target is { hot } or { item }.  onItem(id): an item was tapped in the satchel.
  constructor({ onVerb, onItem }) {
    this.onVerb = onVerb; this.onItem = onItem;
    this.items = []; this.held = null; this.target = null; this.lit = false; this.markers = new Map();

    this.verbs = [...document.querySelectorAll('#coin button')];
    for (const b of this.verbs) {
      b.querySelector('img').src = icon(b.dataset.verb);
      b.addEventListener('click', () => this.choose(b.dataset.verb));
      b.addEventListener('focus', () => this.aim(b)); b.addEventListener('pointerenter', () => this.aim(b)); b.addEventListener('pointerleave', () => this.aim(null));
    }
    // Hold, slide to a verb and let go; or let go in the middle and pick one at leisure
    addEventListener('pointermove', e => {
      if (this.target && this.dragging) this.aim(this.verbAt(e));
      if (this.held) this.follow(e);
    });
    addEventListener('pointerup', e => {
      if (!this.target || !this.dragging) return;
      this.dragging = false; const b = this.verbAt(e); if (b) this.choose(b.dataset.verb);
    });
    addEventListener('pointercancel', () => { this.dragging = false; });
    addEventListener('pointerdown', e => { if (this.target && !e.target.closest('#coin')) { this.closeCoin(); this.swallow = e.timeStamp; } }, true);
    addEventListener('contextmenu', e => e.preventDefault());

    $('bag').addEventListener('click', () => this.showBag($('tray').hidden));
    $('spot').addEventListener('click', () => this.highlight(!this.lit));
    this.drawTray();
  }

  /* ---------- Pointer: a tap, or a hold that opens the coin ---------- */
  press(e, onTap, onHold) {
    clearTimeout(this.timer); this.pressed = null;
    if (e.button === 2) return onHold(e);
    const p = this.pressed = { id: e.pointerId, x: e.clientX, y: e.clientY };
    const end = fire => { clearTimeout(this.timer); this.pressed = null; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); if (fire) onTap(e); };
    const move = m => { if (m.pointerId === p.id && Math.hypot(m.clientX - p.x, m.clientY - p.y) > SLOP) clearTimeout(this.timer); };
    const up = m => { if (m.pointerId === p.id) end(true); }, stop = m => { if (m.pointerId === p.id) end(false); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop);
    this.timer = setTimeout(() => { end(false); onHold(e); this.dragging = true; }, HOLD);
  }

  /* ---------- Verb coin ---------- */
  openCoin(target, x, y) {
    this.target = target; this.dragging = false; this.from = { x, y }; this.label(null);
    const c = $('coin'), r = 116; c.hidden = false;
    c.style.left = `${Math.min(Math.max(x, r), innerWidth - r)}px`; c.style.top = `${Math.min(Math.max(y, r), innerHeight - r)}px`;
    this.coinName = target.hot?.name ?? ITEMS[target.item].name; this.aim(null);
    $('hint').classList.add('off');
  }
  closeCoin() { this.target = null; this.dragging = false; $('coin').hidden = true; }
  verbAt(e) { // ignored until the finger really moves, as the coin may open under it near a screen edge
    if (Math.hypot(e.clientX - this.from.x, e.clientY - this.from.y) < SLOP) return null;
    return document.elementFromPoint(e.clientX, e.clientY)?.closest('#coin button') ?? null;
  }
  aim(b) {
    for (const v of this.verbs) v.classList.toggle('aim', v === b);
    $('coinName').textContent = b ? `${b.textContent.trim()}` : this.coinName;
  }
  choose(verb) { const t = this.target; if (!t) return; this.closeCoin(); this.onVerb(t, verb); }

  /* ---------- Inventory ---------- */
  give(id) { this.items.push(id); this.drawTray(id); this.showBag(true); }
  lose(id) { this.items = this.items.filter(i => i !== id); if (this.held === id) this.hold(null); this.drawTray(); }
  showBag(on) { $('tray').hidden = !on; $('bag').setAttribute('aria-expanded', on); if (!on) this.hold(null); }
  hold(id) {
    this.held = id; const c = $('carry'); c.hidden = !id; if (id) c.src = icon(id);
    c.style.transform = 'translate(-200px,-200px)'; // hidden until the pointer moves
    for (const b of $('slots').children) b.setAttribute('aria-pressed', b.dataset.id === id);
    this.trayText();
  }
  follow(e) { if (e.pointerType !== 'touch') $('carry').style.transform = `translate(${e.clientX + 10}px,${e.clientY + 10}px)`; }
  trayText(t) { $('trayText').textContent = t ?? (this.held ? `Use ${ITEMS[this.held].name} with…` : this.items.length ? 'Pick one to use it. Hold for more.' : 'Your satchel is empty.'); }
  drawTray(fresh) {
    $('slots').replaceChildren(...this.items.map(id => {
      const b = document.createElement('button'); b.dataset.id = id; b.type = 'button'; b.setAttribute('aria-pressed', this.held === id); b.setAttribute('aria-label', ITEMS[id].name);
      const im = new Image(); im.src = icon(id); im.alt = ''; im.draggable = false; b.append(im); if (id === fresh) b.classList.add('fresh');
      b.addEventListener('pointerdown', e => { this.skip = false; this.press(e, () => {}, () => { this.skip = true; this.openCoin({ item: id }, e.clientX, e.clientY); }); });
      b.addEventListener('click', () => { if (this.skip) { this.skip = false; return; } this.onItem(id); });
      b.addEventListener('pointerenter', () => { if (!this.held) this.trayText(ITEMS[id].name); else if (this.held !== id) this.trayText(`Use ${ITEMS[this.held].name} with ${ITEMS[id].name}`); });
      b.addEventListener('pointerleave', () => this.trayText());
      return b;
    }));
    this.trayText();
  }

  /* ---------- Highlighted objects ---------- */
  highlight(on) {
    this.lit = on; $('spot').setAttribute('aria-pressed', on); $('markers').hidden = !on;
  }
  clearMarks() { $('markers').replaceChildren(); this.markers.clear(); }
  mark(hots, camera) {
    if (!this.lit) return;
    for (const m of hots) {
      const h = m.userData; let el = this.markers.get(h.id);
      if (!el) { el = document.createElement('div'); el.innerHTML = '<i></i><b></b>'; el.lastChild.textContent = h.name; $('markers').append(el); this.markers.set(h.id, el); }
      (h.mark ? v.set(...h.mark) : v.copy(m.position)).project(camera); el.hidden = h.gone || Math.abs(v.x) > .97;
      if (!el.hidden) el.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px)`;
    }
  }

  /* ---------- Text ---------- */
  label(h, e) {
    const l = $('label'); l.classList.toggle('on', !!h); if (!h) return;
    l.textContent = this.held ? `Use ${ITEMS[this.held].name} with ${h.name}` : h.name;
    l.style.transform = `translate(${Math.min(e.clientX + 18, innerWidth - l.offsetWidth - 12)}px,${Math.max(8, e.clientY - 34)}px)`;
  }
  line(text) { const el = $('line'); if (text) el.textContent = text; el.classList.toggle('on', !!text); }
}
const v = new THREE.Vector3();
