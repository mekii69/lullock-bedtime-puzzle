// Soft sound only, made here with the Web Audio API: no audio files, no
// network. A low two-note pad hums under the session and a single gentle
// chime marks a tile settling. The volume falls as the session dims, so the
// quieting is heard as well as seen. Nothing starts before a gesture.
export function createAudio() {
  let ctx = null;
  let master = null;
  let started = false;
  function start() {
    if (started) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
      for (const [freq, gain] of [[110, 0.5], [164.81, 0.32], [220, 0.2]]) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = gain;
        osc.connect(g);
        g.connect(master);
        osc.start();
      }
      started = true;
    } catch {
      ctx = null;
    }
  }
  function setCalm(progress) {
    if (!ctx || !master) return;
    const target = 0.16 * (1 - progress * 0.78);
    master.gain.setTargetAtTime(Math.max(0.02, target), ctx.currentTime, 1.2);
  }
  function chime() {
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 523.25;
    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 1.7);
  }
  function breathTone() {
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 392;
    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.08, now + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 2.5);
  }
  return { start, setCalm, chime, breathTone, get running() { return started; } };
}
