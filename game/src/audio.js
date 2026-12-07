/**
 * Offline procedural Web Audio API sound effects.
 * No external audio files required.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof AudioContext !== 'undefined') {
      this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'sine', volume = 0.12, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playStep() {
    this.playTone(110 + Math.random() * 25, 0.06, 'triangle', 0.05, 70);
  }

  playClick() {
    this.playTone(520, 0.05, 'sine', 0.08, 380);
  }

  playPickup() {
    this.playTone(440, 0.12, 'triangle', 0.1, 660);
    setTimeout(() => this.playTone(660, 0.18, 'sine', 0.1, 880), 80);
  }

  playUnlock() {
    this.playTone(320, 0.1, 'square', 0.06, 480);
    setTimeout(() => this.playTone(540, 0.2, 'triangle', 0.1, 720), 90);
  }

  playBell() {
    const partials = [220, 440, 659.25, 880, 1318.5];
    partials.forEach((freq, idx) => {
      this.playTone(freq, 2.2 - idx * 0.25, 'sine', 0.14 / (idx + 1));
    });
  }
}

export const sound = new SoundEngine();
