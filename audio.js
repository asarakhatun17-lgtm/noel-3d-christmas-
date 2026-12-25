/**
 * Synthesized Web Audio API Christmas Music Box
 * Zero external audio files — delicate celesta harmonics + warm delay echo.
 */

const NOTE_FREQ = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
};

// Gentle celesta arrangement inspired by classic winter carols (beats)
const MELODY = [
  ['E5', 0.5], ['E5', 0.5], ['E5', 1.0],
  ['E5', 0.5], ['E5', 0.5], ['E5', 1.0],
  ['E5', 0.5], ['G5', 0.5], ['C5', 0.7], ['D5', 0.3], ['E5', 1.8],
  ['F5', 0.5], ['F5', 0.5], ['F5', 0.75], ['F5', 0.25],
  ['F5', 0.5], ['E5', 0.5], ['E5', 0.5], ['E5', 0.25], ['E5', 0.25],
  ['E5', 0.5], ['D5', 0.5], ['D5', 0.5], ['E5', 0.5], ['D5', 1.0], ['G5', 1.0],
  // Soft lullaby turnaround
  ['G5', 0.75], ['A5', 0.25], ['G5', 0.5], ['E5', 1.5],
  ['G5', 0.75], ['A5', 0.25], ['G5', 0.5], ['E5', 1.5],
  ['D6', 1.0], ['D6', 0.5], ['B5', 1.5],
  ['C6', 1.0], ['C6', 0.5], ['G5', 1.5],
];

// Extend with high octave
NOTE_FREQ.D6 = 1174.66;

export class WinterMusicBox {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.delay = null;
    this.playing = false;
    this.timer = null;
    this.step = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;

      this.delay = this.ctx.createDelay(1.0);
      this.delay.delayTime.value = 0.34;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.28;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2600;

      this.delay.connect(filter);
      filter.connect(fb);
      fb.connect(this.delay);
      filter.connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  playBell(freq, duration = 1.6, volume = 0.42) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    // Fundamental sine + gentle metallic music-box overtone
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.4);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(env);
    osc2.connect(overGain);
    overGain.connect(env);

    env.connect(this.master);
    env.connect(this.delay);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  playChimeBurst() {
    if (!this.ensureContext()) return;
    const notes = [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playBell(f, 1.5, 0.25), idx * 90);
    });
  }

  playShakeSfx() {
    if (!this.ensureContext()) return;
    const notes = [NOTE_FREQ.G5, NOTE_FREQ.B5, NOTE_FREQ.D6, NOTE_FREQ.G5, NOTE_FREQ.C6];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playBell(f, 0.9, 0.14), idx * 55);
    });
  }

  tick() {
    if (!this.playing) return;
    const [note, beats] = MELODY[this.step % MELODY.length];
    const freq = NOTE_FREQ[note];
    if (freq) {
      this.playBell(freq, 1.75, 0.34);
      // Soft lower octave harmony on downbeats
      if (this.step % 3 === 0) {
        this.playBell(freq * 0.5, 2.2, 0.12);
      }
    }
    this.step += 1;
    this.timer = setTimeout(() => this.tick(), beats * 560);
  }

  toggle() {
    if (this.playing) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  start() {
    if (!this.ensureContext() || this.playing) return;
    this.playing = true;
    this.tick();
  }

  stop() {
    this.playing = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
