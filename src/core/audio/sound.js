/**
 * @file sound.js
 * @description Pure Synthetic Web Audio Tone Generator & Speech Synthesis Engine.
 * 100% offline, zero latency, zero external sound files.
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export const SoundEngine = {
  /**
   * Plays a synthetic tone.
   * @param {number} freq - Frequency in Hz
   * @param {OscillatorType} [type='sine']
   * @param {number} [duration=0.15] - Duration in seconds
   * @param {number} [gain=0.15]
   */
  playTone(freq, type = 'sine', duration = 0.15, gain = 0.15) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gainNode.gain.setValueAtTime(gain, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  },

  /**
   * Rising major-third chime on successful rep completion (C5 -> E5).
   */
  playRepSuccessChime() {
    this.playTone(523.25, 'sine', 0.12, 0.2); // C5
    setTimeout(() => {
      this.playTone(659.25, 'sine', 0.20, 0.2); // E5
    }, 90);
  },

  /**
   * Subtle click/tone on inflection point (depth reached).
   */
  playInflectionTone() {
    this.playTone(440.0, 'sine', 0.08, 0.12); // A4
  },

  /**
   * Dual descending warning tone for form errors or invalid rep (E4 -> C4).
   */
  playWarningTone() {
    this.playTone(329.63, 'sawtooth', 0.12, 0.1); // E4
    setTimeout(() => {
      this.playTone(261.63, 'sawtooth', 0.16, 0.1); // C4
    }, 100);
  },

  /**
   * Speaks coaching feedback via offline Web Speech API if supported.
   * @param {string} text
   */
  speakCue(text) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (_) {}
  }
};
