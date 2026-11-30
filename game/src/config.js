// Lullock tuning: every number and colour in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window.
export const FIELD = { width: 1280, height: 720, centreX: 640, centreY: 360 };
export const STEP = 1 / 60;
export const WEDGES = 6;
export const GATE_ANGLE = -Math.PI / 2;
export const SETTLE_WINDOW = 0.07;
export const TURN_RATE = 0.26;
export const MAX_DRAG_RATE = 0.45;
export const BREATH_IN = 4;
export const BREATH_OUT = 6;
export const BREATH_CYCLES = 3;
export const DISC_RADIUS = 235;
export const PALETTE = {
  skyTopDay: '#2e3a5c',
  skyBottomDay: '#7d8fb5',
  skyTopNight: '#0b1026',
  skyBottomNight: '#1a2342',
  disc: '#3b4a73',
  discEdge: '#8fa3d4',
  wedge: '#5b6f9e',
  wedgeAlt: '#4a5d8a',
  settled: '#e8d9a8',
  motif: '#dfe6f5',
  gate: '#f2e6b8',
  text: '#eef1f8',
  muted: '#aab4cc',
  breath: '#cdd8f2',
};
export const FONT = 'Georgia, "Times New Roman", serif';
export const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
