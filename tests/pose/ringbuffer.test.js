import { describe, it, expect } from 'vitest';
import { TypedRingBuffer } from '../../src/core/pose/RingBuffer.js';

describe('Pose RingBuffer: Zero-Allocation Circular Buffer', () => {
  it('pushes and retrieves values in O(1) time with wrap-around', () => {
    const buf = new TypedRingBuffer(5);
    expect(buf.size).toBe(0);
    expect(isNaN(buf.latest())).toBe(true);

    buf.push(10, 1000);
    buf.push(20, 1033);
    buf.push(30, 1066);

    expect(buf.size).toBe(3);
    expect(buf.latest()).toBe(30);
    expect(buf.get(0)).toBe(30); // latest
    expect(buf.get(1)).toBe(20); // 1 before
    expect(buf.get(2)).toBe(10); // 2 before

    // Overflow wrap-around (capacity 5)
    buf.push(40, 1100);
    buf.push(50, 1133);
    buf.push(60, 1166); // Overwrites 10

    expect(buf.size).toBe(5);
    expect(buf.latest()).toBe(60);
    expect(buf.get(4)).toBe(20); // oldest remaining
  });

  it('computes moving average and derivative', () => {
    const buf = new TypedRingBuffer(10);
    buf.push(10, 1000);
    buf.push(20, 1050);
    buf.push(30, 1100);

    expect(buf.mean(3)).toBe(20);

    // Derivative: (30 - 10) / (0.1s) = 200 deg/s
    const deriv = buf.derivative(2);
    expect(deriv).toBeCloseTo(200, 1);
  });
});
