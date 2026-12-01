/**
 * @file OneEuroFilter.js
 * @description 1-Euro Filter for smoothing joint angles and 3D landmarks.
 * Casiez, Roussel, Vogel (CHI 2012): "1€ Filter: A Simple Speed-based Low-pass Filter for Noisy Input in HCI".
 * Eliminates high-frequency sensor jitter during slow movements/holds while maintaining zero perceptible lag during rapid transitions.
 */

class LowPassFilter {
  constructor(alpha, initVal = 0) {
    this.alpha = alpha;
    this.s = initVal;
    this.initialized = false;
  }

  filter(val, alpha = this.alpha) {
    if (!this.initialized) {
      this.s = val;
      this.initialized = true;
      return val;
    }
    this.s = alpha * val + (1.0 - alpha) * this.s;
    return this.s;
  }

  last() {
    return this.s;
  }

  reset() {
    this.initialized = false;
  }
}

export class OneEuroFilter {
  /**
   * @param {number} [minCutoff=1.0] - fc_min in Hz: low speed cutoff (decreases jitter)
   * @param {number} [beta=0.007] - Speed coefficient: higher beta reduces lag at high speed
   * @param {number} [dCutoff=1.0] - d_cutoff in Hz: cutoff for derivative filter
   */
  constructor(minCutoff = 1.0, beta = 0.007, dCutoff = 1.0) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;

    this.xFilter = new LowPassFilter(this.alpha(minCutoff, 1 / 30));
    this.dxFilter = new LowPassFilter(this.alpha(dCutoff, 1 / 30));
    this.lastTime = null;
  }

  alpha(cutoff, dt) {
    const tau = 1.0 / (2.0 * Math.PI * cutoff);
    return 1.0 / (1.0 + tau / dt);
  }

  /**
   * Filters noisy input measurement.
   * @param {number} val - Measurement value (e.g. joint angle)
   * @param {number} [timestamp] - Current timestamp in seconds (optional, defaults to performance.now() / 1000)
   * @returns {number} Filtered value
   */
  filter(val, timestamp = null) {
    if (isNaN(val) || typeof val !== 'number') return val;

    const t = timestamp !== null
      ? timestamp
      : (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000.0;

    if (this.lastTime === null) {
      this.lastTime = t;
      this.xFilter.filter(val);
      this.dxFilter.filter(0);
      return val;
    }

    const dt = Math.max(1e-4, t - this.lastTime);
    this.lastTime = t;

    // Estimate derivative (velocity)
    const prevX = this.xFilter.last();
    const rawDx = (val - prevX) / dt;
    const alphaDx = this.alpha(this.dCutoff, dt);
    const filteredDx = this.dxFilter.filter(rawDx, alphaDx);

    // Adaptive cutoff frequency: fc = fc_min + beta * |dx|
    const cutoff = this.minCutoff + this.beta * Math.abs(filteredDx);
    const alphaX = this.alpha(cutoff, dt);

    return this.xFilter.filter(val, alphaX);
  }

  reset() {
    this.xFilter.reset();
    this.dxFilter.reset();
    this.lastTime = null;
  }
}
