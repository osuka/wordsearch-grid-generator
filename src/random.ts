import * as crypto from 'crypto';

/**
 * Seeded random number generator using MD5 hash and sin function
 * Provides deterministic random numbers for reproducible board generation
 */
export class SeededRandom {
  #seed: number;

  constructor(seedString: string) {
    this.#seed = crypto.createHash('md5').update(seedString).digest().readUInt32LE();
  }

  /**
   * Generate next random number between 0 and 1
   * Based on http://stackoverflow.com/a/19303725
   */
  next(): number {
    const x = Math.sin(this.#seed++) * 10000;
    return x - Math.floor(x);
  }

  /**
   * Get the initial seed value (for logging/debugging)
   */
  get initialSeed(): number {
    // We can't get the original seed after calling next(), but we can recreate it
    return crypto.createHash('md5').update('').digest().readUInt32LE();
  }
}
