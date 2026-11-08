import { createHash } from 'crypto';
import * as fs from 'fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readExtraWords, readRemovedWords } from '../word-overrides.js';
import { loadWordsForLanguage } from '../word-loader.js';
import { generateBoard } from '../board-generator.js';
import { SeededRandom } from '../random.js';

vi.mock('fs', () => ({ readFileSync: vi.fn() }));

afterEach(() => vi.resetAllMocks());

describe('local extra words', () => {
  it('normalizes and deduplicates additions, ignoring comments and invalid entries', () => {
    vi.mocked(fs.readFileSync).mockReturnValue('# comment\n VAPE \nvape\ncafé\nniño\n\ntwo words\nabc123\n');
    expect(readExtraWords('EN')).toEqual(['vape', 'cafe']);
  });

  it('allows languages without an extra file but surfaces other read errors', () => {
    vi.mocked(fs.readFileSync).mockImplementation(() => {
      throw Object.assign(new Error('missing'), { code: 'ENOENT' });
    });
    expect(readExtraWords('ES')).toEqual([]);
    vi.mocked(fs.readFileSync).mockImplementation(() => {
      throw Object.assign(new Error('permission denied'), { code: 'EACCES' });
    });
    expect(() => readExtraWords('EN')).toThrow('permission denied');
  });

  it('removes normalized words from every category, including extras, lookup and hashes', () => {
    vi.mocked(fs.readFileSync).mockImplementation(file => {
      if (String(file).endsWith('_extra.txt')) return 'VAPE\ncafé\nsunshine\n';
      if (String(file).endsWith('_removed.txt')) return 'vApE\nCAFÉ\nobdurate\n';
      return 'test\nvape\ncafé\nobdurate\n';
    });
    expect(readRemovedWords('EN')).toEqual(new Set(['VAPE', 'CAFE', 'OBDURATE']));
    const loaded = loadWordsForLanguage('EN', 4, 10, new Set());
    for (const banned of ['VAPE', 'CAFE', 'OBDURATE']) {
      expect(loaded.dict).not.toHaveProperty(banned);
      expect(loaded.targetDict).not.toHaveProperty(banned);
      for (const category of Object.values(loaded.words)) {
        expect(Object.values(category).flat()).not.toContain(banned);
      }
      const hash = createHash('sha1').update(`EN${banned}${banned.length}`).digest();
      expect(loaded.binaryHashes.some(h => h.equals(hash))).toBe(false);
    }
    expect(loaded.dict).toEqual({ TEST: 1, SUNSHINE: 1 });
  });

  it('keeps unreviewed broad words valid without using them as targets', () => {
    vi.mocked(fs.readFileSync).mockImplementation(file => {
      if (String(file).endsWith('_extra.txt')) return 'sunshine\n';
      if (String(file).endsWith('_removed.txt')) return '';
      if (String(file).endsWith('_common.txt')) return 'test\n';
      return 'test\nquiddity\n';
    });
    const loaded = loadWordsForLanguage('EN', 4, 10, new Set());
    expect(loaded.dict).toHaveProperty('QUIDDITY');
    expect(loaded.targetDict).not.toHaveProperty('QUIDDITY');
    expect(Object.values(loaded.targetWords.all).flat()).toEqual(['TEST', 'SUNSHINE']);
    expect(Object.values(loaded.targetWords.hard).flat()).toEqual(['TEST']);
  });

  it('adds extras to board lookup, fallback targets and hashes with length filtering', () => {
    vi.mocked(fs.readFileSync).mockImplementation(file =>
      String(file).endsWith('_extra.txt') ? 'VAPE\nvape\ncat\nlongword\n' : String(file).endsWith('_removed.txt') ? '' : 'test\n');
    const loaded = loadWordsForLanguage('EN', 4, 6, new Set());
    expect(loaded.dict).toEqual({ TEST: 1, VAPE: 1 });
    expect(loaded.words.all[4]).toEqual(['TEST', 'VAPE']);
    expect(loaded.words.common[4]).toEqual(['TEST']);
    const hash = createHash('sha1').update('ENVAPE4').digest();
    expect(loaded.binaryHashes.filter(h => h.equals(hash))).toHaveLength(1);

    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const board = generateBoard({ lang: 'EN', category: 'common', rows: 4, cols: 4,
        wordLength: 4, words: loaded.words, dict: loaded.dict,
        usedWords: new Set(['TEST']), random: new SeededRandom('extra') });
      expect(board.contains).toHaveProperty('VAPE');
    } finally {
      log.mockRestore();
    }
  });
});
