// The puzzle state: one disc, six moon tiles, one gate at the top. Turning the
// disc slowly carries each tile through the gate, where it settles with a soft
// glow. Turning too fast carries a tile past the gate unsettled; nothing is
// lost, the disc simply comes round again. There is no fail state.
import {
  BREATH_CYCLES,
  BREATH_IN,
  BREATH_OUT,
  GATE_ANGLE,
  MAX_DRAG_RATE,
  SETTLE_WINDOW,
  TURN_RATE,
  WEDGES,
} from './config.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATH = 'breath';
export const PHASE_REST = 'rest';

function wrapAngle(angle) {
  const twoPi = Math.PI * 2;
  let a = angle % twoPi;
  if (a > Math.PI) a -= twoPi;
  if (a < -Math.PI) a += twoPi;
  return a;
}

export function createWorld(random) {
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: random() * 1280, y: random() * 720, r: 0.6 + random() * 1.6, tw: random() * Math.PI * 2 });
  }
  const state = {
    phase: PHASE_TITLE,
    angle: 0,
    velocity: 0,
    settledCount: 0,
    breathTime: 0,
    time: 0,
    stars,
    wedges: [],
  };
  function reset() {
    state.phase = PHASE_TITLE;
    state.angle = 0.35;
    state.velocity = 0;
    state.settledCount = 0;
    state.breathTime = 0;
    state.time = 0;
    state.wedges = [];
    for (let i = 0; i < WEDGES; i += 1) {
      state.wedges.push({ index: i, offset: (i * Math.PI * 2) / WEDGES, settled: false, glow: 0 });
    }
  }
  reset();
  function progress() {
    return state.settledCount / WEDGES;
  }
  function dim() {
    return progress();
  }
  function step(dt, input) {
    state.time += dt;
    if (state.phase === PHASE_TITLE) {
      if (input.begin) state.phase = PHASE_PLAY;
      return 0;
    }
    if (state.phase === PHASE_REST) {
      if (input.restart) reset();
      return 0;
    }
    if (state.phase === PHASE_BREATH) {
      state.breathTime += dt;
      if (state.breathTime >= (BREATH_IN + BREATH_OUT) * BREATH_CYCLES) state.phase = PHASE_REST;
      return 0;
    }
    let moved = 0;
    if (input.restart) {
      reset();
      state.phase = PHASE_PLAY;
      return 0;
    }
    if (input.dragDelta) {
      const clamped = Math.max(-MAX_DRAG_RATE * dt, Math.min(MAX_DRAG_RATE * dt, input.dragDelta));
      state.angle += clamped;
      state.velocity = clamped / dt;
      moved = clamped;
    } else if (input.turn) {
      state.velocity = input.turn * TURN_RATE;
      state.angle += state.velocity * dt;
      moved = state.velocity * dt;
    } else {
      state.velocity *= 0.9;
      state.angle += state.velocity * dt;
      moved = state.velocity * dt;
    }
    let settledNow = 0;
    const slow = Math.abs(state.velocity) <= MAX_DRAG_RATE;
    for (const wedge of state.wedges) {
      if (wedge.settled) {
        wedge.glow = Math.min(1, wedge.glow + dt * 0.5);
        continue;
      }
      const worldAngle = wrapAngle(state.angle + wedge.offset);
      if (slow && Math.abs(wrapAngle(worldAngle - GATE_ANGLE)) < SETTLE_WINDOW) {
        wedge.settled = true;
        wedge.glow = 0.4;
        state.settledCount += 1;
        settledNow += 1;
      }
    }
    if (state.settledCount >= WEDGES) {
      state.phase = PHASE_BREATH;
      state.breathTime = 0;
    }
    return settledNow;
  }
  return { state, reset, step, progress, dim };
}
