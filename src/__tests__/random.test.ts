import { describe, it, expect } from 'vitest';
import { SeededRandom } from '../random.js';

describe('SeededRandom', () => {
  it('should generate deterministic sequence with same seed', () => {
    const random1 = new SeededRandom('test123');
    const random2 = new SeededRandom('test123');

    const sequence1 = Array.from({ length: 10 }, () => random1.next());
    const sequence2 = Array.from({ length: 10 }, () => random2.next());

    expect(sequence1).toEqual(sequence2);
  });

  it('should generate different sequences with different seeds', () => {
    const random1 = new SeededRandom('seed1');
    const random2 = new SeededRandom('seed2');

    const sequence1 = Array.from({ length: 10 }, () => random1.next());
    const sequence2 = Array.from({ length: 10 }, () => random2.next());

    expect(sequence1).not.toEqual(sequence2);
  });

  it('should generate numbers between 0 and 1', () => {
    const random = new SeededRandom('test');

    for (let i = 0; i < 100; i++) {
      const value = random.next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('should produce consistent values for well-known seeds', () => {
    const random1 = new SeededRandom('test123');
    const random2 = new SeededRandom('test123');

    // First few values should always be the same for same seed
    const firstValue1 = random1.next();
    const firstValue2 = random2.next();
    expect(firstValue1).toBe(firstValue2);
    expect(firstValue1).toBeCloseTo(0.7546, 4);
  });

  it('should handle empty string seed', () => {
    const random = new SeededRandom('');
    const value = random.next();

    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThan(1);
  });
});
