// Keyboard and pointer input. Arrow keys turn the disc at the gentle pace in
// config; dragging the disc turns it by the pointer's own angle, clamped slow
// by the world. Space or Enter begins, R begins again after the rest screen.
import { FIELD } from './config.js';

export const ACTION_BEGIN = 1;
export const ACTION_RESTART = 2;

export function createInput(canvas) {
  let left = false;
  let right = false;
  let actions = 0;
  let dragDelta = 0;
  let dragging = false;
  let lastAngle = 0;
  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD.width - FIELD.centreX;
    const y = ((event.clientY - rect.top) / rect.height) * FIELD.height - FIELD.centreY;
    return Math.atan2(y, x);
  }
  function unwrap(delta) {
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    return delta;
  }
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === 'ArrowLeft') left = true;
    if (event.key === 'ArrowRight') right = true;
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_BEGIN;
    if (event.key === 'r' || event.key === 'R') actions |= ACTION_RESTART;
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') left = false;
    if (event.key === 'ArrowRight') right = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const now = pointerAngle(event);
    dragDelta += unwrap(now - lastAngle);
    lastAngle = now;
  });
  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('click', () => {
    actions |= ACTION_BEGIN;
  });
  function direction() {
    return (right ? 1 : 0) - (left ? 1 : 0);
  }
  function takeDrag() {
    const d = dragDelta;
    dragDelta = 0;
    return d;
  }
  function takeActions() {
    const a = actions;
    actions = 0;
    return a;
  }
  return { direction, takeDrag, takeActions };
}
