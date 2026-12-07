// The Lantern Room — renderer. One painted canvas scene: the Keeper's
// study at dusk, Wren the archivist, three sparkling hotspots, the dialogue
// box and the inventory strip. Everything is drawn from the world state, so
// a screenshot is exactly what a player sees.
import { mulberry32 } from './random.js';
import { CHARACTER, DIALOGUE, HOTSPOTS, ROOM, VIEW, WIN } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DONE = 'done';

const rng = mulberry32(20261206);
const GRAIN = Array.from({ length: 420 }, () => ({
  x: rng() * VIEW.width,
  y: rng() * VIEW.height,
  r: 0.6 + rng() * 1.4,
  a: 0.03 + rng() * 0.05,
}));
const BOOKS = Array.from({ length: 34 }, (_, i) => ({
  shelf: i % 4,
  w: 14 + rng() * 12,
  h: 52 + rng() * 14,
  c: ['#7a3b2e', '#2e4a5a', '#5a6b2f', '#8a6b2f', '#4a2e5a', '#9a4a2e'][i % 6],
  tilt: rng() < 0.12 ? (rng() - 0.5) * 0.24 : 0,
}));
const RAIN = Array.from({ length: 46 }, () => ({
  x: rng() * 300,
  y: rng() * 300,
  len: 10 + rng() * 14,
  sp: 120 + rng() * 160,
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function sparkle(ctx, x, y, t, scale = 1) {
  const p = 0.55 + 0.45 * Math.sin(t * 3 + x);
  const s = (6 + 4 * p) * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.35 + 0.65 * p;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawWindow(state, t) {
    const cx = 215;
    const cy = 200;
    const r = 130;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    // Dusk sky.
    const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    sky.addColorStop(0, '#1b2a4a');
    sky.addColorStop(0.55, '#5a4a6a');
    sky.addColorStop(0.8, '#e8823f');
    sky.addColorStop(1, '#3a2a3a');
    ctx.fillStyle = sky;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Sea.
    ctx.fillStyle = '#16283f';
    ctx.fillRect(cx - r, cy + 62, r * 2, r - 62);
    ctx.fillStyle = 'rgba(232,130,63,0.35)';
    ctx.fillRect(cx - r, cy + 62, r * 2, 3);
    // Lighthouse on the cliff.
    ctx.fillStyle = '#241a20';
    ctx.beginPath();
    ctx.moveTo(cx + 42, cy + 62);
    ctx.lineTo(cx + 58, cy - 28);
    ctx.lineTo(cx + 74, cy - 28);
    ctx.lineTo(cx + 90, cy + 62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8cfc0';
    ctx.fillRect(cx + 56, cy - 28, 20, 8);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx + 66, cy - 32, 5, 0, Math.PI * 2);
    ctx.fill();
    // Rotating beam.
    const ang = -0.5 + 0.45 * Math.sin(t * 0.5);
    ctx.save();
    ctx.translate(cx + 66, cy - 32);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -150, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(-150, -26);
    ctx.lineTo(-150, 26);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Rain.
    ctx.strokeStyle = 'rgba(200,220,255,0.5)';
    ctx.lineWidth = 1;
    for (const drop of RAIN) {
      const y = ((drop.y + t * drop.sp) % 300) - 10;
      ctx.beginPath();
      ctx.moveTo(cx - 130 + drop.x, cy - 130 + y);
      ctx.lineTo(cx - 130 + drop.x - 3, cy - 130 + y + drop.len);
      ctx.stroke();
    }
    ctx.restore();
    // Stone frame + mullions.
    ctx.strokeStyle = '#4a3a2c';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#4a3a2c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }

  function drawDesk(state, t) {
    // Desktop and body.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(360, 462, 340, 18);
    ctx.fillStyle = '#5d3c22';
    ctx.fillRect(372, 480, 316, 84);
    ctx.fillStyle = '#6b4526';
    ctx.fillRect(372, 480, 316, 6);
    // Legs.
    ctx.fillStyle = '#4a2e1a';
    ctx.fillRect(380, 560, 16, 22);
    ctx.fillRect(664, 560, 16, 22);
    // Drawer front with keyhole.
    const d = HOTSPOTS.drawer;
    ctx.fillStyle = state.drawerOpen ? '#8a5f36' : '#6b4526';
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.strokeRect(d.x + 2, d.y + 2, d.w - 4, d.h - 4);
    if (state.drawerOpen) {
      // Open drawer: dark inside, letter corner peeking.
      ctx.fillStyle = '#1c1210';
      ctx.fillRect(d.x + 8, d.y + 8, d.w - 16, 26);
      if (!state.letterTaken) {
        ctx.fillStyle = '#f2e3c2';
        ctx.save();
        ctx.translate(d.x + 30, d.y + 22);
        ctx.rotate(-0.12);
        ctx.fillRect(0, 0, 44, 26);
        ctx.strokeStyle = '#7a6a4a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(5, 8);
        ctx.lineTo(39, 8);
        ctx.moveTo(5, 15);
        ctx.lineTo(32, 15);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Brass keyhole + knob.
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.arc(d.x + d.w / 2, d.y + 22, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2412';
      ctx.beginPath();
      ctx.arc(d.x + d.w / 2, d.y + 22, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(d.x + d.w / 2 - 1.5, d.y + 22, 3, 8);
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.arc(d.x + 18, d.y + d.h / 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(d.x + d.w - 18, d.y + d.h / 2, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Brass key on the desktop.
    if (!state.keyTaken) {
      const k = HOTSPOTS.key;
      const cx = k.x + k.w / 2;
      const cy = k.y + k.h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#e0b84f';
      ctx.beginPath();
      ctx.arc(-14, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.arc(-14, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-6, -3, 26, 6);
      ctx.fillRect(14, -3, 5, 12);
      ctx.fillRect(22, -3, 5, 9);
      ctx.restore();
    }
    // Oil lamp.
    const l = HOTSPOTS.lamp;
    const lx = l.x + l.w / 2;
    ctx.fillStyle = '#2e4a5a';
    ctx.fillRect(lx - 26, 470, 52, 8);
    ctx.fillStyle = '#3a5a6a';
    ctx.beginPath();
    ctx.moveTo(lx - 20, 470);
    ctx.lineTo(lx - 12, 428);
    ctx.lineTo(lx + 12, 428);
    ctx.lineTo(lx + 20, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(217,194,122,0.75)';
    ctx.beginPath();
    ctx.ellipse(lx, 450, 13, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.fillRect(lx - 3, 424, 6, 8);
    if (state.lampLit) {
      const flick = 1 + 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23);
      const flame = ctx.createRadialGradient(lx, 414, 1, lx, 414, 26 * flick);
      flame.addColorStop(0, '#fff3b0');
      flame.addColorStop(0.5, '#ffb347');
      flame.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.arc(lx, 414, 26 * flick, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.ellipse(lx, 412, 5, 10 * flick, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBookshelf(state) {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(880, 60, 160, 460);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(888, 68, 144, 444);
    let bx = 892;
    for (const book of BOOKS) {
      const shelfY = 78 + book.shelf * 112;
      ctx.save();
      ctx.translate(bx, shelfY + 58);
      ctx.rotate(book.tilt);
      ctx.fillStyle = book.c;
      ctx.fillRect(0, -book.h, book.w, book.h);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, -book.h + 8, book.w, 3);
      ctx.restore();
      bx += book.w + 2;
      if (bx > 1020) bx = 892;
    }
    // Shelf boards.
    ctx.fillStyle = '#4a3220';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(888, 136 + i * 112, 144, 8);
  }

  function drawClock(state) {
    // A brass ship's clock on the bare middle wall, stopped at five to
    // midnight — the Keeper never wound it again.
    const cx = 520;
    const cy = 140;
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(cx, cy, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42);
      ctx.lineTo(cx + Math.cos(a) * 47, cy + Math.sin(a) * 47);
      ctx.stroke();
    }
    // Hands: 11:55.
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 16, cy - 26);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 6, cy - 38);
    ctx.stroke();
    ctx.fillStyle = '#2c2118';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPainting(state) {
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(700, 90, 180, 130);
    ctx.fillStyle = '#2e4a5a';
    ctx.fillRect(708, 98, 164, 114);
    const sea = ctx.createLinearGradient(708, 98, 708, 212);
    sea.addColorStop(0, '#e8823f');
    sea.addColorStop(0.5, '#5a4a6a');
    sea.addColorStop(1, '#16283f');
    ctx.fillStyle = sea;
    ctx.fillRect(708, 98, 164, 114);
    ctx.fillStyle = '#d8cfc0';
    ctx.fillRect(778, 120, 10, 62);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(783, 116, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16283f';
    ctx.fillRect(708, 176, 164, 36);
  }

  function drawDoor(state, t) {
    const d = HOTSPOTS.door;
    if (state.doorOpen) {
      // Open doorway: warm light from the cliff path.
      const glow = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y);
      glow.addColorStop(0, '#ffe9a8');
      glow.addColorStop(1, '#e8823f');
      ctx.fillStyle = glow;
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.fillStyle = '#1b2a4a';
      ctx.fillRect(d.x + 14, d.y + 30, d.w - 28, 90);
      ctx.fillStyle = '#d8cfc0';
      ctx.fillRect(d.x + 62, d.y + 46, 10, 56);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(d.x + 67, d.y + 42, 5, 0, Math.PI * 2);
      ctx.fill();
      // Door leaf swung open.
      ctx.fillStyle = '#4a2e1a';
      ctx.beginPath();
      ctx.moveTo(d.x + d.w, d.y);
      ctx.lineTo(d.x + d.w + 26, d.y + 26);
      ctx.lineTo(d.x + d.w + 26, d.y + d.h);
      ctx.lineTo(d.x + d.w, d.y + d.h);
      ctx.closePath();
      ctx.fill();
      return;
    }
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.strokeRect(d.x + 10, d.y + 14, d.w - 20, 120);
    ctx.strokeRect(d.x + 10, d.y + 156, d.w - 20, 120);
    // Brass knob + keyhole (glints once the lamp is lit).
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(d.x + 26, d.y + 168, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(d.x + d.w - 30, d.y + 168, 4, 0, Math.PI * 2);
    ctx.fill();
    if (state.lampLit) sparkle(ctx, d.x + d.w - 30, d.y + 168, t, 1.2);
  }

  function drawWren(state, t) {
    const bob = Math.sin(t * 2) * 2;
    const x = CHARACTER.x;
    const feetY = 556;
    const blink = (t % 4.2) < 0.12;
    ctx.save();
    ctx.translate(x, feetY + bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cloak.
    const cloak = ctx.createLinearGradient(0, -150, 0, 0);
    cloak.addColorStop(0, '#2e5a4a');
    cloak.addColorStop(1, '#1c3a30');
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(-14, -148);
    ctx.quadraticCurveTo(0, -162, 14, -148);
    ctx.lineTo(30, -6);
    ctx.quadraticCurveTo(0, 4, -30, -6);
    ctx.closePath();
    ctx.fill();
    // Cloak hem + clasp.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(0, -132, 4, 0, Math.PI * 2);
    ctx.fill();
    // Hood + face.
    ctx.fillStyle = '#2e5a4a';
    ctx.beginPath();
    ctx.arc(0, -158, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(0, -156, 13, 0, Math.PI * 2);
    ctx.fill();
    // Hair.
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.arc(0, -164, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-13, -164, 5, 16);
    ctx.fillRect(8, -164, 5, 16);
    // Eyes.
    if (!blink) {
      ctx.fillStyle = '#1c1210';
      ctx.beginPath();
      ctx.arc(-5, -156, 1.8, 0, Math.PI * 2);
      ctx.arc(5, -156, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#1c1210';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-7, -156);
      ctx.lineTo(-3, -156);
      ctx.moveTo(3, -156);
      ctx.lineTo(7, -156);
      ctx.stroke();
    }
    // Satchel.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(20, -96, 22, 28);
    ctx.fillStyle = '#5d3c22';
    ctx.fillRect(20, -96, 22, 8);
    ctx.restore();
  }

  function drawHotspotHints(state, t) {
    const defs = [
      { id: 'key', active: !state.keyTaken },
      { id: 'drawer', active: !state.drawerOpen || !state.letterTaken },
      { id: 'lamp', active: !state.lampLit },
    ];
    for (const def of defs) {
      const box = HOTSPOTS[def.id];
      const cx = box.x + box.w / 2;
      const cy = box.y - 12;
      if (def.active) sparkle(ctx, cx, cy, t, 1);
      if (state.hover === def.id) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,233,168,0.9)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        rr(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 10);
        ctx.stroke();
        ctx.restore();
        ctx.font = '600 15px Georgia, serif';
        const label = box.label;
        const w = ctx.measureText(label).width + 20;
        ctx.fillStyle = 'rgba(28,18,16,0.9)';
        rr(ctx, cx - w / 2, box.y - 44, w, 26, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx, box.y - 30);
      }
    }
    if (state.hover === 'door') {
      const box = HOTSPOTS.door;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,168,0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      rr(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 10);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawDialogue(state) {
    const x = 20;
    const y = 584;
    const w = 860;
    const h = 124;
    ctx.fillStyle = '#f2e3c2';
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 12);
    ctx.stroke();
    // Portrait.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 52, y + 52, 34, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#2e5a4a';
    ctx.fillRect(x + 18, y + 18, 68, 68);
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x + 52, y + 56, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.arc(x + 52, y + 46, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(x + 46, y + 56, 2, 0, Math.PI * 2);
    ctx.arc(x + 58, y + 56, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 52, y + 52, 34, 0, Math.PI * 2);
    ctx.stroke();
    // Name + wrapped lines.
    ctx.fillStyle = '#7a3b2e';
    ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Wren — the archivist', x + 102, y + 30);
    ctx.fillStyle = '#2c2118';
    ctx.font = '16px Georgia, serif';
    const lines = wrapText(ctx, state.dialogue.text, w - 130);
    lines.slice(0, 3).forEach((line, i) => {
      ctx.fillText(line, x + 102, y + 58 + i * 22);
    });
    // Hint line.
    ctx.fillStyle = '#7a6a4a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Click a sparkling hotspot — or press 1–4.', x + 102, y + h - 12);
  }

  function drawInventory(state) {
    const x = 900;
    const y = 584;
    const w = 360;
    const h = 124;
    ctx.fillStyle = '#3a2a1c';
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 12);
    ctx.stroke();
    ctx.fillStyle = '#e8d9b0';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('I N V E N T O R Y', x + 18, y + 26);
    const slots = [
      { taken: state.keyTaken, label: 'Brass Key', draw: drawKeyIcon },
      { taken: state.letterTaken, label: 'Torn Letter', draw: drawLetterIcon },
    ];
    slots.forEach((slot, i) => {
      const sx = x + 18 + i * 168;
      const sy = y + 38;
      ctx.fillStyle = slot.taken ? '#241a12' : 'rgba(0,0,0,0.25)';
      rr(ctx, sx, sy, 150, 66, 8);
      ctx.fill();
      if (!slot.taken) {
        ctx.strokeStyle = 'rgba(232,217,176,0.35)';
        ctx.setLineDash([4, 4]);
        rr(ctx, sx, sy, 150, 66, 8);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        slot.draw(sx + 30, sy + 33);
        ctx.fillStyle = '#e8d9b0';
        ctx.font = '15px Georgia, serif';
        ctx.fillText(slot.label, sx + 62, sy + 38);
      }
    });
  }

  function drawKeyIcon(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#e0b84f';
    ctx.beginPath();
    ctx.arc(-10, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(-10, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-4, -2.5, 20, 5);
    ctx.fillRect(10, -2.5, 4, 10);
    ctx.fillRect(16, -2.5, 4, 7);
    ctx.restore();
  }

  function drawLetterIcon(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(-16, -20, 32, 40);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(11, -10);
    ctx.moveTo(-11, -2);
    ctx.lineTo(8, -2);
    ctx.moveTo(-11, 6);
    ctx.lineTo(11, 6);
    ctx.stroke();
    ctx.strokeStyle = '#7a3b2e';
    ctx.beginPath();
    ctx.moveTo(12, -20);
    ctx.lineTo(-16, 20);
    ctx.stroke();
    ctx.restore();
  }

  function drawTitle(state, t) {
    ctx.fillStyle = 'rgba(20,12,16,0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText('THE LANTERN ROOM', VIEW.width / 2, 250);
    ctx.fillStyle = '#e8d9b0';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('A point-and-click mystery in the Keeper\u2019s study', VIEW.width / 2, 292);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#d8cfc0';
    ctx.fillText('The door slammed shut. The storm is coming. Find the way out.', VIEW.width / 2, 340);
    ctx.fillText('Click the sparkling hotspots — key, drawer, lamp — then the door.', VIEW.width / 2, 368);
    const pulse = 0.6 + 0.4 * Math.sin(t * 3);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText('— Click anywhere to begin —', VIEW.width / 2, 440);
    ctx.globalAlpha = 1;
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#a89878';
    ctx.fillText('Mouse to explore · Keys 1–4 jump to hotspots · A tiny mystery, one room, one way out', VIEW.width / 2, 480);
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(20,12,16,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 72px Georgia, serif';
    ctx.fillText(WIN.title, VIEW.width / 2, 300);
    ctx.fillStyle = '#e8d9b0';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText(WIN.sub, VIEW.width / 2, 344);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#d8cfc0';
    const mins = Math.floor(state.seconds / 60);
    const secs = Math.floor(state.seconds % 60);
    ctx.fillText(`Solved in ${state.clicks} clicks · ${mins}:${String(secs).padStart(2, '0')} · both keepsakes in hand`, VIEW.width / 2, 392);
    ctx.fillStyle = '#a89878';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Click anywhere to wander the room again.', VIEW.width / 2, 428);
  }

  function draw(state) {
    const t = state.time;
    // Wall.
    const wall = ctx.createLinearGradient(0, 0, 0, ROOM.floorY);
    wall.addColorStop(0, '#3a2a33');
    wall.addColorStop(1, '#2c1f28');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW.width, ROOM.floorY);
    // Wainscot.
    ctx.fillStyle = '#241a20';
    ctx.fillRect(0, 452, VIEW.width, 68);
    ctx.fillStyle = '#4a3a2c';
    ctx.fillRect(0, 448, VIEW.width, 5);
    // Floor planks.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(0, ROOM.floorY, VIEW.width, VIEW.height - ROOM.floorY);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = ROOM.floorY + 22; y < 584; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    // Rug.
    ctx.fillStyle = '#7a2e2e';
    ctx.beginPath();
    ctx.ellipse(640, 566, 330, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(640, 566, 300, 24, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawWindow(state, t);
    drawClock(state);
    drawPainting(state);
    drawBookshelf(state);
    drawDoor(state, t);
    drawDesk(state, t);
    drawWren(state, t);

    // Lamp light washes the room once lit.
    if (state.lampLit) {
      const glow = ctx.createRadialGradient(624, 420, 20, 624, 420, 520);
      glow.addColorStop(0, 'rgba(255,200,110,0.20)');
      glow.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, VIEW.width, 584);
    } else {
      ctx.fillStyle = 'rgba(20,26,58,0.18)';
      ctx.fillRect(0, 0, VIEW.width, 584);
    }

    if (state.started && !state.won) drawHotspotHints(state, t);
    drawDialogue(state);
    drawInventory(state);

    // Grain + vignette.
    ctx.fillStyle = '#000';
    for (const g of GRAIN) {
      ctx.globalAlpha = g.a;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const vig = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    if (!state.started) drawTitle(state, t);
    if (state.won) drawWin(state);
  }

  return { draw };
}
