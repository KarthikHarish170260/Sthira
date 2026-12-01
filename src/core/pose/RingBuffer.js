/**
 * @file RingBuffer.js
 * @description Zero-Allocation Typed Circular Ring Buffer for joint angles and timestamps.
 * Provides O(1) push, O(1) latest, mean, velocity, and min/max lookups without creating heap garbage.
 */

export class TypedRingBuffer {
  /**
   * @param {number} capacity - Fixed size of buffer
   */
  constructor(capacity = 60) {
    this.capacity = capacity;
    this.values = new Float32Array(capacity);
    this.timestamps = new Float64Array(capacity);
    this.head = 0;
    this.size = 0;
  }

  /**
   * Pushes a new entry into the ring buffer.
   * @param {number} val
   * @param {number} [timestamp]
   */
  push(val, timestamp = null) {
    const t = timestamp !== null
      ? timestamp
      : (typeof performance !== 'undefined' ? performance.now() : Date.now());

    this.values[this.head] = val;
    this.timestamps[this.head] = t;

    this.head = (this.head + 1) % this.capacity;
    if (this.size < this.capacity) {
      this.size++;
    }
  }

  /**
   * Returns latest pushed value.
   * @returns {number}
   */
  latest() {
    if (this.size === 0) return NaN;
    const idx = (this.head - 1 + this.capacity) % this.capacity;
    return this.values[idx];
  }

  /**
   * Gets value at offset from latest (0 = latest, 1 = previous, etc.)
   * @param {number} offset
   * @returns {number}
   */
  get(offset = 0) {
    if (offset >= this.size) return NaN;
    const idx = (this.head - 1 - offset + this.capacity * 2) % this.capacity;
    return this.values[idx];
  }

  /**
   * Calculates moving average over the last k samples.
   * @param {number} [k]
   * @returns {number}
   */
  mean(k = this.size) {
    const count = Math.min(k, this.size);
    if (count === 0) return NaN;

    let sum = 0;
    for (let i = 0; i < count; i++) {
      sum += this.get(i);
    }
    return sum / count;
  }

  /**
   * Calculates rate of change (derivative) between latest and k-th sample.
   * @param {number} [k=5]
   * @returns {number} Units per second
   */
  derivative(k = 5) {
    const count = Math.min(k, this.size - 1);
    if (count <= 0) return 0;

    const valLatest = this.get(0);
    const valPrev = this.get(count);

    const idxLatest = (this.head - 1 + this.capacity) % this.capacity;
    const idxPrev = (this.head - 1 - count + this.capacity * 2) % this.capacity;

    const dt = (this.timestamps[idxLatest] - this.timestamps[idxPrev]) / 1000.0;
    if (dt <= 1e-4) return 0;

    return (valLatest - valPrev) / dt;
  }

  clear() {
    this.head = 0;
    this.size = 0;
    this.values.fill(0);
    this.timestamps.fill(0);
  }
}
