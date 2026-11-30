// Screenshot staging: each named scene plays the real rules forward from a
// fresh world for a fixed number of steps, turning at the same gentle pace a
// player uses, so every frame is what a real session looks like and the same
// seed always gives the same frame.
import { PHASE_BREATH, PHASE_PLAY } from './world.js';
import { STEP } from './config.js';

function turnUntil(world, settledTarget, maxSeconds) {
  const steps = Math.floor(maxSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP, { turn: 1, dragDelta: 0, begin: false, restart: false });
    if (world.state.settledCount >= settledTarget) break;
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    world.state.phase = PHASE_PLAY;
    turnUntil(world, 3, 90);
    return;
  }
  if (name === 'end') {
    world.state.phase = PHASE_PLAY;
    turnUntil(world, 6, 180);
    world.state.phase = PHASE_BREATH;
    for (let i = 0; i < 5 / STEP; i += 1) {
      world.step(STEP, { turn: 0, dragDelta: 0, begin: false, restart: false });
    }
    return;
  }
  world.state.phase = PHASE_PLAY;
  turnUntil(world, 1, 30);
}
