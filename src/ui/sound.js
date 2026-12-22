// Short sounds made on the fly, so there are no audio files to load or license.
const TUNES = {
  right: [[660, 0], [880, 0.09]],
  fixed: [[523, 0], [659, 0.08], [784, 0.16], [1047, 0.24]],
  wrong: [[260, 0], [220, 0.12]],
  finish: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.5], [1047, 0.62]],
};
let context;

export function play(name) {
  try {
    context ??= new AudioContext();
    for (const [frequency, delay] of TUNES[name]) {
      const start = context.currentTime + delay;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = 'triangle';
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      tone.connect(volume).connect(context.destination);
      tone.start(start);
      tone.stop(start + 0.3);
    }
  } catch { /* the game works without sound */ }
}
