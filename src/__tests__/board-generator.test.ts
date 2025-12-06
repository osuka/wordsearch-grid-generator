import { describe, it, expect } from 'vitest';
import { generateBoard } from '../board-generator.js';
import { SeededRandom } from '../random.js';
import type { WordsByCategory, Dictionary } from '../types.js';

describe('generateBoard', () => {
  const createMockWords = (): WordsByCategory => ({
    common: {
      4: ['TEST', 'WORD', 'HELP', 'CODE'],
      5: ['HELLO', 'WORLD', 'TESTS'],
    },
    hard: {
      4: ['QUIZ', 'JINX'],
      5: ['FJORD'],
    },
    all: {
      4: ['TEST', 'WORD', 'HELP', 'CODE', 'QUIZ', 'JINX'],
      5: ['HELLO', 'WORLD', 'TESTS', 'FJORD'],
    },
  });

  const createMockDict = (): Dictionary => ({
    TEST: 1,
    WORD: 1,
    HELP: 1,
    CODE: 1,
    HELLO: 1,
    WORLD: 1,
    TESTS: 1,
    QUIZ: 1,
    JINX: 1,
    FJORD: 1,
  });

  it('should generate a board with correct dimensions', () => {
    const random = new SeededRandom('test123');
    const usedWords = new Set<string>();

    const board = generateBoard({
      lang: 'EN',
      category: 'common',
      rows: 5,
      cols: 5,
      wordLength: 4,
      words: createMockWords(),
      dict: createMockDict(),
      usedWords,
      random,
    });

    expect(board.rows).toBe(5);
    expect(board.cols).toBe(5);
    expect(board.letters).toHaveLength(25); // 5x5 grid
  });

  it('should place a word from the correct category', () => {
    const random = new SeededRandom('test123');
    const usedWords = new Set<string>();

    const board = generateBoard({
      lang: 'EN',
      category: 'common',
      rows: 5,
      cols: 5,
      wordLength: 4,
      words: createMockWords(),
      dict: createMockDict(),
      usedWords,
      random,
    });

    const foundWords = Object.keys(board.contains);
    expect(foundWords.length).toBeGreaterThan(0);

    // At least one word from common category should be present
    const commonWords = ['TEST', 'WORD', 'HELP', 'CODE'];
    const hasCommonWord = foundWords.some(w => commonWords.includes(w));
    expect(hasCommonWord).toBe(true);
  });

  it('should mark used words', () => {
    const random = new SeededRandom('test123');
    const usedWords = new Set<string>();

    generateBoard({
      lang: 'EN',
      category: 'common',
      rows: 5,
      cols: 5,
      wordLength: 4,
      words: createMockWords(),
      dict: createMockDict(),
      usedWords,
      random,
    });

    expect(usedWords.size).toBe(1);
  });

  it('should not reuse words', () => {
    const random = new SeededRandom('test123');
    const usedWords = new Set<string>(['TEST', 'WORD', 'HELP']);

    const board = generateBoard({
      lang: 'EN',
      category: 'common',
      rows: 5,
      cols: 5,
      wordLength: 4,
      words: createMockWords(),
      dict: createMockDict(),
      usedWords,
      random,
    });

    const foundWords = Object.keys(board.contains);
    expect(foundWords).not.toContain('TEST');
    expect(foundWords).not.toContain('WORD');
    expect(foundWords).not.toContain('HELP');
  });

  it('should generate deterministic boards with same seed', () => {
    const random1 = new SeededRandom('test123');
    const usedWords1 = new Set<string>();

    const board1 = generateBoard({
      lang: 'EN',
      category: 'common',
      rows: 5,
      cols: 5,
      wordLength: 4,
      words: createMockWords(),
      dict: createMockDict(),
      usedWords: usedWords1,
      random: random1,
    });

    const random2 = new SeededRandom('test123');
    const usedWords2 = new Set<string>();

    const board2 = generateBoard({
      lang: 'EN',
      category: 'common',
      rows: 5,
      cols: 5,
      wordLength: 4,
      words: createMockWords(),
      dict: createMockDict(),
      usedWords: usedWords2,
      random: random2,
    });

    expect(board1.letters).toBe(board2.letters);
    expect(board1.contains).toEqual(board2.contains);
  });

  it('should include word positions in output', () => {
    const random = new SeededRandom('test123');
    const usedWords = new Set<string>();

    const board = generateBoard({
      lang: 'EN',
      category: 'common',
      rows: 6,
      cols: 6,
      wordLength: 4,
      words: createMockWords(),
      dict: createMockDict(),
      usedWords,
      random,
    });

    const words = Object.values(board.contains);
    expect(words.length).toBeGreaterThan(0);

    for (const positions of words) {
      for (const pos of positions) {
        expect(pos).toHaveProperty('x');
        expect(pos).toHaveProperty('y');
        expect(pos).toHaveProperty('dx');
        expect(pos).toHaveProperty('dy');
        expect(pos.x).toBeGreaterThanOrEqual(0);
        expect(pos.y).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('should throw error when word cannot fit', () => {
    const random = new SeededRandom('test123');
    const usedWords = new Set<string>();

    expect(() => {
      generateBoard({
        lang: 'EN',
        category: 'common',
        rows: 2,
        cols: 2,
        wordLength: 5, // Too long for 2x2 board
        words: createMockWords(),
        dict: createMockDict(),
        usedWords,
        random,
      });
    }).toThrow();
  });
});
