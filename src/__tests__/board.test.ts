import { describe, it, expect, beforeEach } from 'vitest';
import { Board } from '../board.js';

describe('Board', () => {
  let board: Board;

  beforeEach(() => {
    board = new Board();
  });

  describe('prepare', () => {
    it('should initialize board with correct dimensions', () => {
      board.prepare(5, 5, 4);

      expect(board.rows).toBe(5);
      expect(board.cols).toBe(5);
    });

    it('should generate valid iterations for small board', () => {
      const iterations: unknown[] = [];
      board.prepare(4, 4, 4);

      while (board.iterate((iter) => iterations.push(iter))) {
        // Collect all iterations
      }

      expect(iterations.length).toBeGreaterThan(0);
    });

    it('should not generate iterations longer than board dimensions', () => {
      const iterations: Array<{ len: number }> = [];
      board.prepare(3, 3, 2);

      while (board.iterate((iter) => iterations.push(iter))) {
        // Collect all iterations
      }

      // Max word length should be 3 (the max dimension)
      const maxLen = Math.max(...iterations.map(i => i.len));
      expect(maxLen).toBeLessThanOrEqual(3);
    });
  });

  describe('iterate', () => {
    it('should call callback for each valid placement', () => {
      let callCount = 0;
      board.prepare(4, 4, 4);

      while (board.iterate(() => callCount++)) {
        // Count callbacks
      }

      expect(callCount).toBeGreaterThan(0);
    });

    it('should return false when all iterations are complete', () => {
      board.prepare(3, 3, 3);

      while (board.iterate(() => {})) {
        // Process all
      }

      const hasMore = board.iterate(() => {});
      expect(hasMore).toBe(false);
    });

    it('should provide iteration with valid coordinates', () => {
      board.prepare(5, 5, 4);

      board.iterate((iter) => {
        expect(iter.row).toBeGreaterThanOrEqual(0);
        expect(iter.row).toBeLessThan(5);
        expect(iter.col).toBeGreaterThanOrEqual(0);
        expect(iter.col).toBeLessThan(5);
        expect(iter.len).toBe(4);
        expect(iter.dx).toBeGreaterThanOrEqual(-1);
        expect(iter.dx).toBeLessThanOrEqual(1);
        expect(iter.dy).toBeGreaterThanOrEqual(-1);
        expect(iter.dy).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('total tracking', () => {
    it('should track total valid placements', () => {
      board.prepare(5, 5, 4);

      while (board.iterate(() => {})) {
        // Process all
      }

      expect(board.total).toBeGreaterThan(0);
    });

    it('should track placements per length', () => {
      board.prepare(6, 6, 4);

      while (board.iterate(() => {})) {
        // Process all
      }

      const perLength = board.totalPerLength;
      expect(perLength.length).toBeGreaterThan(4);
    });
  });

  describe('edge cases', () => {
    it('should handle minimum board size', () => {
      const iterations: unknown[] = [];
      board.prepare(2, 2, 2);

      while (board.iterate((iter) => iterations.push(iter))) {
        // Should have some valid placements
      }

      expect(iterations.length).toBeGreaterThan(0);
    });

    it('should handle rectangular boards', () => {
      const iterations: unknown[] = [];
      board.prepare(8, 4, 4);

      while (board.iterate((iter) => iterations.push(iter))) {
        // Process all
      }

      expect(iterations.length).toBeGreaterThan(0);
    });

    it('should handle different min lengths', () => {
      const iterations3: unknown[] = [];
      board.prepare(6, 6, 3);

      while (board.iterate((iter) => iterations3.push(iter))) {
        // Process all
      }

      const iterations5: unknown[] = [];
      board.prepare(6, 6, 5);

      while (board.iterate((iter) => iterations5.push(iter))) {
        // Process all
      }

      // More iterations with smaller min length
      expect(iterations3.length).toBeGreaterThan(iterations5.length);
    });
  });
});
