// The settings menu: save, load and restart. One saved game, kept in this browser.
import { onTap } from './ui.js';

const $ = id => document.getElementById(id), SLOT = 'blackwood-manor.save';

function read() {
  try { const s = JSON.parse(localStorage.getItem(SLOT)); return s?.v === 1 ? s : null; } catch { return null; }
}

export class Menu {
  // snapshot() describes the game as it stands; restore(state) goes back to one; fresh is the state at the start
  constructor({ snapshot, restore, fresh, roomName }) {
    this.roomName = roomName; this.armed = null;
    onTap($('gear'), () => this.show($('menu').hidden));
    onTap($('save'), () => {
      this.arm(null); let ok = true;
      try { localStorage.setItem(SLOT, JSON.stringify({ v: 1, when: Date.now(), ...snapshot() })); } catch { ok = false; }
      this.draw(); $('saveText').textContent = ok ? 'Saved' : 'This browser won’t let the game save';
    });
    // These two throw away where you are, so they ask first
    onTap($('load'), () => { const s = read(); if (s && this.arm('load')) { this.show(false); restore(s); } });
    onTap($('restart'), () => { if (this.arm('restart')) { this.show(false); restore(fresh); } });
    // Pressing anywhere else closes the menu, and does nothing more
    addEventListener('pointerdown', e => { if (this.open && !e.target.closest('#menu,#gear')) { this.show(false); if (e.target.tagName === 'CANVAS') this.swallow = e.timeStamp; } }, true);
  }
  get open() { return !$('menu').hidden; }
  show(on) { $('menu').hidden = !on; $('gear').setAttribute('aria-expanded', on); this.arm(null); if (on) this.draw(); }
  arm(which) { // true on the second press
    const sure = !!which && this.armed === which; this.armed = sure ? null : which;
    for (const id of ['load', 'restart']) $(id).classList.toggle('sure', this.armed === id);
    if (!sure) this.draw(); return sure;
  }
  draw() {
    const s = read(), ask = 'Press again to lose unsaved progress';
    $('saveText').textContent = s ? 'Replaces your last save' : 'Keep your place in this browser';
    $('load').disabled = !s;
    $('loadText').textContent = this.armed === 'load' ? ask : s ? `${this.roomName(s.room)}, ${new Date(s.when).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : 'Nothing saved yet';
    $('restartText').textContent = this.armed === 'restart' ? ask : 'Back to the beginning. Your save is kept';
  }
}
