// audio.js — synthesized WebAudio sounds, no audio files. A find chimes
// higher with each streak step; a miss buzzes; finishing a scene plays a
// little clockwork arpeggio. Everything is created lazily on first use so
// the page stays silent until the player interacts.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type = "sine", volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

// Pentatonic ladder: streak 0..7 climbs C5 up to C6.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFindChime(streak) {
  const base = LADDER[Math.min(streak, LADDER.length - 1)];
  tone(base, 0, 0.34, "sine", 0.18);
  tone(base * 2, 0.02, 0.22, "triangle", 0.07);
  tone(base * 1.5, 0.09, 0.3, "sine", 0.1);
}

export function playWrongBuzz() {
  tone(146.83, 0, 0.22, "sawtooth", 0.09);
  tone(138.59, 0.02, 0.24, "square", 0.05);
}

export function playHintShimmer() {
  tone(1567.98, 0, 0.4, "sine", 0.08);
  tone(2093.0, 0.12, 0.45, "sine", 0.06);
}

export function playTickTock() {
  tone(1900, 0, 0.05, "square", 0.035);
}

export function playSceneWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
  notes.forEach((freq, i) => tone(freq, i * 0.11, 0.42, "triangle", 0.15));
  tone(261.63, 0, 0.9, "sine", 0.08);
}

export function playTimeUp() {
  [392.0, 329.63, 261.63, 196.0].forEach((freq, i) =>
    tone(freq, i * 0.17, 0.4, "triangle", 0.14));
}

export function playButtonClick() {
  tone(880, 0, 0.09, "triangle", 0.1);
  tone(1320, 0.04, 0.1, "sine", 0.06);
}
