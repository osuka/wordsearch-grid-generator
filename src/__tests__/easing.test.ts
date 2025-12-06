import { describe, it, expect } from 'vitest';
import { easeOutQuad } from '../easing.js';

describe('easeOutQuad', () => {
  it('should return start value at t=0', () => {
    const result = easeOutQuad(0, 10, 20, 100);
    expect(result).toBe(10);
  });

  it('should return end value at t=d', () => {
    const result = easeOutQuad(100, 10, 20, 100);
    expect(result).toBe(30); // start + change
  });

  it('should return middle value at t=d/2', () => {
    const result = easeOutQuad(50, 0, 100, 100);
    expect(result).toBeCloseTo(75, 1); // Eases out, so past halfway
  });

  it('should produce smooth progression', () => {
    const steps = 10;
    const values = [];

    for (let i = 0; i <= steps; i++) {
      values.push(easeOutQuad(i, 0, 100, steps));
    }

    // Should be increasing
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThanOrEqual(values[i - 1]);
    }
  });

  it('should work with negative changes', () => {
    const result = easeOutQuad(50, 100, -50, 100);
    expect(result).toBeGreaterThan(50);
    expect(result).toBeLessThan(100);
  });

  it('should produce values in range [start, start+change]', () => {
    const start = 4;
    const change = 12;
    const duration = 100;

    for (let t = 0; t <= duration; t += 10) {
      const value = easeOutQuad(t, start, change, duration);
      expect(value).toBeGreaterThanOrEqual(start);
      expect(value).toBeLessThanOrEqual(start + change);
    }
  });
});
