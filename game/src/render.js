// Painting: a soft night sky, a moon disc of six tiles, and the closing
// breath. Everything is drawn from shapes, so the app needs no image files.
// As the session settles, the sky darkens and the stars come out; the dimming
// is a slow blend, never a jump.
import {
  BREATH_CYCLES,
  BREATH_IN,
  BREATH_OUT,
  DISC_RADIUS,
  FIELD,
  FONT,
  GATE_ANGLE,
  PALETTE,
  SANS,
  WEDGES,
} from './config.js';
import { PHASE_BREATH, PHASE_PLAY, PHASE_REST, PHASE_TITLE } from './world.js';

function hexToRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * t)).join(',')})`;
}
function wedgeMid(state, wedge) {
  return state.angle + wedge.offset + Math.PI / WEDGES;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function drawMotif(kind, x, y, size, colour) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = colour;
    ctx.strokeStyle = colour;
    if (kind === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.arc(size * 0.45, -size * 0.25, size * 0.85, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
    } else if (kind === 1) {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? size : size * 0.45;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (kind === 2) {
      ctx.beginPath();
      ctx.arc(-size * 0.5, 0, size * 0.55, 0, Math.PI * 2);
      ctx.arc(0, -size * 0.25, size * 0.7, 0, Math.PI * 2);
      ctx.arc(size * 0.55, 0, size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 3) {
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.9, 0, 0, size);
      ctx.quadraticCurveTo(-size * 0.9, 0, 0, -size);
      ctx.fill();
    } else if (kind === 4) {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(20,28,52,0.55)';
      ctx.beginPath();
      ctx.arc(-size * 0.25, -size * 0.2, size * 0.22, 0, Math.PI * 2);
      ctx.arc(size * 0.3, size * 0.25, size * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = size * 0.28;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-size * 0.7, size * 0.6);
      ctx.quadraticCurveTo(0, -size * 0.9, size * 0.7, -size * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawDisc(state, dim) {
    const { centreX, centreY } = FIELD;
    ctx.save();
    const glow = ctx.createRadialGradient(centreX, centreY, 40, centreX, centreY, DISC_RADIUS + 90);
    glow.addColorStop(0, 'rgba(232,217,168,0.28)');
    glow.addColorStop(1, 'rgba(232,217,168,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(centreX - DISC_RADIUS - 90, centreY - DISC_RADIUS - 90, (DISC_RADIUS + 90) * 2, (DISC_RADIUS + 90) * 2);
    for (const wedge of state.wedges) {
      const start = state.angle + wedge.offset;
      const end = start + (Math.PI * 2) / WEDGES;
      ctx.beginPath();
      ctx.moveTo(centreX, centreY);
      ctx.arc(centreX, centreY, DISC_RADIUS, start, end);
      ctx.closePath();
      ctx.fillStyle = wedge.settled ? mix(PALETTE.wedge, PALETTE.settled, 0.35 + wedge.glow * 0.45) : (wedge.index % 2 ? PALETTE.wedgeAlt : PALETTE.wedge);
      ctx.fill();
      ctx.strokeStyle = wedge.settled ? PALETTE.settled : PALETTE.discEdge;
      ctx.lineWidth = wedge.settled ? 3 : 1.5;
      ctx.stroke();
      const mid = wedgeMid(state, wedge);
      const mx = centreX + Math.cos(mid) * DISC_RADIUS * 0.6;
      const my = centreY + Math.sin(mid) * DISC_RADIUS * 0.6;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(mid + Math.PI / 2);
      ctx.translate(-mx, -my);
      drawMotif(wedge.index, mx, my, 30, wedge.settled ? '#fff7dd' : PALETTE.motif);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(centreX, centreY, DISC_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.discEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(centreX, centreY, 62, 0, Math.PI * 2);
    ctx.fillStyle = mix(PALETTE.disc, PALETTE.settled, dim * 0.25);
    ctx.fill();
    ctx.strokeStyle = PALETTE.discEdge;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('turn', centreX, centreY - 12);
    ctx.fillText('slowly', centreX, centreY + 16);
    ctx.restore();
  }
  function drawGate(state) {
    const { centreX, centreY } = FIELD;
    const gx = centreX + Math.cos(GATE_ANGLE) * (DISC_RADIUS + 34);
    const gy = centreY + Math.sin(GATE_ANGLE) * (DISC_RADIUS + 34);
    ctx.save();
    ctx.strokeStyle = PALETTE.gate;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gx, gy, 20, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - 20, gy);
    ctx.lineTo(gx - 20, gy + 16);
    ctx.moveTo(gx + 20, gy);
    ctx.lineTo(gx + 20, gy + 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gate;
    ctx.font = `15px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('the gate', gx, gy - 30);
    ctx.restore();
  }
  function drawBreath(state) {
    const cycle = BREATH_IN + BREATH_OUT;
    const inCycle = state.breathTime % cycle;
    const breathingIn = inCycle < BREATH_IN;
    const t = breathingIn ? inCycle / BREATH_IN : 1 - (inCycle - BREATH_IN) / BREATH_OUT;
    const ease = t * t * (3 - 2 * t);
    const radius = 70 + ease * 90;
    ctx.save();
    ctx.fillStyle = '#0b1026';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.beginPath();
    ctx.arc(FIELD.centreX, FIELD.centreY, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(205,216,242,0.22)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.breath;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `italic 44px ${FONT}`;
    ctx.fillText(breathingIn ? 'breathe in …' : '… breathe out', FIELD.centreX, FIELD.centreY + 8);
    ctx.font = `18px ${SANS}`;
    ctx.fillStyle = PALETTE.muted;
    const done = Math.min(BREATH_CYCLES, Math.floor(state.breathTime / cycle) + 1);
    ctx.fillText(`slow breath ${done} of ${BREATH_CYCLES} — nothing to do but breathe`, FIELD.centreX, FIELD.centreY + 205);
    for (let i = 0; i < BREATH_CYCLES; i += 1) {
      ctx.beginPath();
      ctx.arc(FIELD.centreX - 24 + i * 24, FIELD.centreY + 240, 6, 0, Math.PI * 2);
      ctx.fillStyle = i < done ? PALETTE.settled : 'rgba(170,180,204,0.4)';
      ctx.fill();
    }
    ctx.restore();
  }
  function draw(state) {
    const dim = state.settledCount / WEDGES;
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, mix(PALETTE.skyTopDay, PALETTE.skyTopNight, dim));
    grad.addColorStop(1, mix(PALETTE.skyBottomDay, PALETTE.skyBottomNight, dim));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of state.stars) {
      const tw = 0.6 + 0.4 * Math.sin(state.time * 0.6 + star.tw);
      ctx.globalAlpha = (0.2 + dim * 0.75) * tw;
      ctx.fillStyle = '#eef1f8';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (state.phase === PHASE_BREATH) {
      drawBreath(state);
      return;
    }
    if (state.phase === PHASE_REST) {
      ctx.fillStyle = '#0b1026';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.font = `italic 52px ${FONT}`;
      ctx.fillText('goodnight.', FIELD.centreX, FIELD.centreY - 10);
      ctx.font = `19px ${SANS}`;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('The disc is settled and the room is quiet. Press R to turn it again, or simply rest.', FIELD.centreX, FIELD.centreY + 40);
      return;
    }
    drawGate(state);
    drawDisc(state, dim);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.font = `italic 46px ${FONT}`;
    ctx.fillText('Lullock', 56, 72);
    ctx.font = `19px ${SANS}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('the bedtime puzzle that dims you to sleep', 58, 104);
    ctx.textAlign = 'center';
    if (state.phase === PHASE_TITLE) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = `22px ${SANS}`;
      ctx.fillText('One slow turning. Six moon tiles to settle at the gate. Then rest.', FIELD.centreX, 122);
      ctx.fillText('Click, or press Space, to begin', FIELD.centreX, 640);
    } else {
      const settled = state.settledCount;
      ctx.fillText(
        settled === 0 ? 'Drag the disc, or use the arrow keys. Slow turns settle a tile at the gate.' : 'Softly now — the room is dimming with each tile that settles.',
        FIELD.centreX, 640,
      );
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `16px ${SANS}`;
      ctx.fillText(`${settled} of ${WEDGES} tiles settled — the light and the sound fade as you go`, FIELD.centreX, 672);
    }
    const overlay = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    ctx.fillStyle = `rgba(6,8,20,${dim * 0.28})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  return { draw };
}
