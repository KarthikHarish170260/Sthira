import { describe, it, expect } from 'vitest';
import { OneEuroFilter } from '../../src/core/pose/OneEuroFilter.js';

describe('Pose Filter: One Euro Filter Jitter Attenuation', () => {
  it('smooths high-frequency stationary jitter effectively', () => {
    const filter = new OneEuroFilter(1.0, 0.007, 1.0);
    const baseline = 90.0;
    const noisySamples = [];
    const filteredSamples = [];

    // Simulate 30 frames of stationary hold with high frequency +/- 3 degree jitter
    for (let i = 0; i < 30; i++) {
      const t = i / 30.0;
      const noise = (i % 2 === 0 ? 3.0 : -3.0);
      const val = baseline + noise;
      noisySamples.push(val);
      filteredSamples.push(filter.filter(val, t));
    }

    // Variance of noisy samples: ~9.0
    const noisyVariance = noisySamples.reduce((sum, v) => sum + Math.pow(v - baseline, 2), 0) / 30;

    // Variance of filtered samples after warmup (skip first 5)
    const steadyFiltered = filteredSamples.slice(5);
    const filteredVariance = steadyFiltered.reduce((sum, v) => sum + Math.pow(v - baseline, 2), 0) / steadyFiltered.length;

    expect(filteredVariance).toBeLessThan(noisyVariance * 0.4);
  });

  it('tracks rapid movements without excessive lag', () => {
    const filter = new OneEuroFilter(1.0, 0.05, 1.0);
    let t = 0;
    // Step response: jumps from 90 to 160 deg at frame 10
    let lastFiltered = 90;
    for (let i = 0; i < 20; i++) {
      t += 1 / 30;
      const input = i < 10 ? 90 : 160;
      lastFiltered = filter.filter(input, t);
    }

    // Within 10 frames of 70 deg step, filter should have adapted and reached >= 155
    expect(lastFiltered).toBeGreaterThan(154);
  });
});
