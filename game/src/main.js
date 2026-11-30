// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. ?seed=N fixes the
// sky. ?shot=start|play|end stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, PHASE_BREATH } from './world.js';
import { ACTION_BEGIN, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();
  let wasBreath = false;
  function announce(message) {
    status.textContent = message;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    const begin = Boolean(actions & ACTION_BEGIN);
    if (begin && world.state.phase === 'title') audio.start();
    const inputState = {
      turn: input.direction(),
      dragDelta: input.takeDrag(),
      begin,
      restart: Boolean(actions & ACTION_RESTART),
    };
    while (accumulator >= STEP) {
      const settled = world.step(STEP, inputState);
      inputState.begin = false;
      inputState.restart = false;
      inputState.dragDelta = 0;
      accumulator -= STEP;
      if (settled > 0) audio.chime();
    }
    if (world.state.phase === PHASE_BREATH && !wasBreath) {
      audio.breathTone();
      announce('All six tiles settled. Breathe in, breathe out.');
    }
    wasBreath = world.state.phase === PHASE_BREATH;
    audio.setCalm(world.progress());
    renderer.draw(world.state);
  }
  announce('Lullock. Press Space or click to begin one slow turning.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
