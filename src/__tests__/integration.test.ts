import { describe, it, expect } from 'vitest';
import { SeededRandom } from '../random.js';
import { Board } from '../board.js';
import { easeOutQuad } from '../easing.js';

describe('Integration Tests', () => {
  describe('Board generation workflow', () => {
    it('should generate levels with easing function', () => {
      const levels = [];
      const random = new SeededRandom('test');
      const totalLevels = 100;

      for (let i = 0; i < totalLevels; i++) {
        const rows = Math.floor(easeOutQuad(i, 4, 12, totalLevels)) + 1;
        const cols = Math.floor(easeOutQuad(i, 4, 8, totalLevels)) + 1;
        const category = random.next() < 0.7 ? 'common' : 'hard';

        levels.push({ rows, cols, category });
      }

      expect(levels).toHaveLength(100);
      expect(levels[0].rows).toBeLessThan(levels[99].rows);
      expect(levels[0].cols).toBeLessThan(levels[99].cols);
    });

    it('should maintain consistent category distribution', () => {
      const random = new SeededRandom('test');
      const categories = Array.from({ length: 1000 }, () =>
        random.next() < 0.7 ? 'common' : 'hard'
      );

      const commonCount = categories.filter(c => c === 'common').length;
      const hardCount = categories.filter(c => c === 'hard').length;

      // Should be approximately 70% common, 30% hard (with some variance)
      expect(commonCount).toBeGreaterThan(650);
      expect(commonCount).toBeLessThan(750);
      expect(hardCount).toBeGreaterThan(250);
      expect(hardCount).toBeLessThan(350);
    });

    it('should find valid placements for realistic board', () => {
      const board = new Board();
      const iterations: unknown[] = [];

      board.prepare(8, 8, 5);

      while (board.iterate((iter) => iterations.push(iter))) {
        // Collect all
      }

      expect(iterations.length).toBeGreaterThan(100);
    });

    it('should generate reproducible sequence with Board and Random', () => {
      const random1 = new SeededRandom('integration-test');
      const board1 = new Board();

      board1.prepare(6, 6, 4);
      const len1 = Math.floor(random1.next() * 3) + 4;

      const random2 = new SeededRandom('integration-test');
      const board2 = new Board();

      board2.prepare(6, 6, 4);
      const len2 = Math.floor(random2.next() * 3) + 4;

      expect(len1).toBe(len2);
    });
  });

  describe('Full pipeline simulation', () => {
    it('should simulate complete board generation process', () => {
      const random = new SeededRandom('pipeline-test');
      const board = new Board();

      // Generate level config
      const level = {
        rows: Math.floor(easeOutQuad(0, 4, 12, 100)) + 1,
        cols: Math.floor(easeOutQuad(0, 4, 8, 100)) + 1,
        category: random.next() < 0.7 ? 'common' : 'hard',
      };

      expect(level.rows).toBeGreaterThanOrEqual(4);
      expect(level.cols).toBeGreaterThanOrEqual(4);

      // Find valid placements
      const validPlacements: unknown[] = [];
      board.prepare(level.rows, level.cols, 4);

      while (board.iterate((iter) => validPlacements.push(iter))) {
        // Collect
      }

      expect(validPlacements.length).toBeGreaterThan(0);

      // Select random placement
      const index = Math.floor(random.next() * validPlacements.length);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(validPlacements.length);
    });
  });
});
