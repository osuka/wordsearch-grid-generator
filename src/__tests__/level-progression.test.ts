import { describe, expect, it, vi } from 'vitest';
import { generateLevels } from '../level-progression.js';
import { generateBoard, selectWordLength } from '../board-generator.js';
import { SeededRandom } from '../random.js';
import { validateConfig } from '../cli.js';
import type { Config } from '../types.js';

const config: Config = { langs: ['EN'], seedString: 'groups', minRows: 4, minCols: 4,
  maxRows: 16, maxCols: 12, desiredLevels: 3000, minLength: 4, easyRatio: 0.7 };
const plan = (overrides: Partial<Config> = {}) =>
  generateLevels({ ...config, ...overrides }, new SeededRandom('groups'));

describe('group progression', () => {
  it('introduces longer words and changing grids in the first three boards', () => {
    expect(plan().slice(0, 3).map(l => [l.rows, l.cols, l.wordLength, l.isBoss]))
      .toEqual([[4, 4, 4, false], [5, 5, 5, false], [6, 6, 6, true]]);
  });

  it('grows groups and gives every group a final boss and accurate progress', () => {
    const levels = plan();
    expect(levels).toHaveLength(3000);
    expect(levels.filter(l => l.groupBoard === 1).slice(0, 6).map(l => l.groupSize))
      .toEqual([3, 3, 4, 4, 5, 5]);
    for (const level of levels) {
      expect(level.groupSize).toBeLessThanOrEqual(10);
      expect(level.isBoss).toBe(level.groupBoard === level.groupSize);
      expect(level.rows).toBeGreaterThanOrEqual(config.minRows);
      expect(level.rows).toBeLessThanOrEqual(config.maxRows);
      expect(level.cols).toBeLessThanOrEqual(config.maxCols);
      expect(level.wordLength).toBeLessThanOrEqual(Math.min(16, Math.max(level.rows, level.cols)));
      if (level.isBoss) expect(level.cat).toBe('hard');
    }
    for (let index = 1; index < levels.length; index++) {
      const previous = levels[index - 1];
      const current = levels[index];
      if (current.group === previous.group) {
        expect(current.rows).toBeGreaterThanOrEqual(previous.rows);
        expect(current.cols).toBeGreaterThanOrEqual(previous.cols);
        expect(current.wordLength).toBeGreaterThanOrEqual(previous.wordLength);
      } else {
        expect(current.rows * current.cols).toBeLessThan(previous.rows * previous.cols);
      }
    }
  });

  it('keeps normal words short and reserves longer words for bosses', () => {
    const levels = plan();
    expect(levels.filter(l => !l.isBoss).every(l => l.wordLength >= 4 && l.wordLength <= 8)).toBe(true);
    expect(levels.every(l => l.wordLength <= 10)).toBe(true);
    expect(new Set(levels.slice(-100).map(l => l.wordLength)).size).toBeGreaterThanOrEqual(4);
    expect(levels.some(l => l.isBoss && l.wordLength === 10)).toBe(true);
  });

  it('is deterministic and early groups do not depend on campaign length', () => {
    expect(plan()).toEqual(plan());
    expect(plan({ desiredLevels: 6 })).toEqual(plan().slice(0, 6));
  });

  it('closes partial and single-board groups with a boss', () => {
    expect(plan({ desiredLevels: 4 })[3]).toMatchObject({
      group: 2, groupBoard: 1, groupSize: 1, isBoss: true
    });
    expect(plan({ desiredLevels: 2 }).map(l => l.groupSize)).toEqual([2, 2]);
  });

  it('supports fixed dimensions, rectangular grids and category extremes', () => {
    for (const easyRatio of [0, 1]) {
      const levels = plan({ minRows: 2, maxRows: 2, minCols: 7, maxCols: 7, easyRatio });
      expect(levels.every(l => l.rows === 2 && l.cols === 7 && l.wordLength <= 7)).toBe(true);
      expect(levels.every(l => l.cat === (easyRatio === 1 ? 'common' : 'hard'))).toBe(true);
    }
  });

  it.each([{ desiredLevels: NaN }, { desiredLevels: 1.5 }, { minRows: 0 },
    { maxRows: 3 }, { minLength: 17 }, { easyRatio: 1.1 }])('rejects invalid configuration %o', override => {
    expect(() => validateConfig({ ...config, ...override })).toThrow();
  });
});

describe('dictionary-aware progression', () => {
  it('falls back to the nearest available length without reusing targets', () => {
    const words = { common: { 4: ['WORD'], 6: ['PUZZLE'] }, hard: {}, all: {} };
    expect(selectWordLength(5, 4, 6, words, new Set())).toBe(6);
    expect(selectWordLength(6, 4, 6, words, new Set(['PUZZLE']))).toBe(4);
    expect(() => selectWordLength(6, 4, 6, words, new Set(['PUZZLE', 'WORD']))).toThrow();
  });

  it('spreads vocabulary use before a preferred length is exhausted', () => {
    const words = { common: { 4: ['WORD', 'TEST'], 6: ['PUZZLE', 'BOARDS'] } };
    expect(selectWordLength(6, 4, 6, words, new Set(['PUZZLE']))).toBe(6);
    const depleted = { common: { 4: ['WORD'], 6: ['PUZZLE', 'BOARDS', 'LETTER', 'SEARCH'] } };
    expect(selectWordLength(6, 4, 6, depleted, new Set(['PUZZLE', 'BOARDS', 'LETTER']))).toBe(4);
  });

  it('generates a complete group with the planned word lengths and valid word paths', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const words = { common: { 4: ['WORD'], 5: ['HELLO'] }, hard: { 6: ['PUZZLE'] },
        all: { 4: ['WORD'], 5: ['HELLO'], 6: ['PUZZLE'] } };
      const random = new SeededRandom('group-pipeline');
      const usedWords = new Set<string>();
      for (const level of plan({ desiredLevels: 3 })) {
        const result = generateBoard({ ...level, category: level.cat, lang: 'EN', words,
          dict: { WORD: 1, HELLO: 1, PUZZLE: 1 }, random, usedWords });
        expect(Object.keys(result.contains).length).toBeGreaterThan(0);
        for (const [word, positions] of Object.entries(result.contains)) {
          expect(word).toHaveLength(level.wordLength);
          for (const { x, y, dx, dy } of positions) {
            expect(Array.from({ length: word.length }, (_, i) =>
              result.letters[(y + i * dy) * result.cols + x + i * dx]).join('')).toBe(word);
          }
        }
      }
      expect(usedWords.size).toBe(3);
    } finally {
      log.mockRestore();
    }
  });
});
