import { afterEach, describe, expect, it, vi } from 'vitest';
import { writeBoards, writeHashes } from '../file-writer.js';

vi.mock('../cli.js', () => ({
  parseArgs: () => ({ langs: ['EN', 'ES'], seedString: 'nested-groups',
    minRows: 4, minCols: 4, maxRows: 16, maxCols: 12,
    desiredLevels: 4, minLength: 4, easyRatio: 0.7 }),
  printConfig: vi.fn(),
}));
vi.mock('../file-writer.js', () => ({ writeBoards: vi.fn(), writeHashes: vi.fn() }));

afterEach(() => vi.restoreAllMocks());

describe('generated output contract', () => {
  it('outputs language-specific groups with ordered boards and a partial final group', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await import('../generate-boards.js');

    expect(writeBoards).toHaveBeenCalledTimes(1);
    const [output, totalLevels] = vi.mocked(writeBoards).mock.calls[0];
    expect(totalLevels).toBe(4);
    expect(Object.keys(output)).toEqual(['EN', 'ES']);
    for (const groups of Object.values(output)) {
      expect(groups.map(g => g.group)).toEqual([1, 2]);
      expect(groups.map(g => g.boards.length)).toEqual([3, 1]);
      expect(groups[0].boards.map(b => [b.rows, b.cols, b.wordLength, b.isBoss]))
        .toEqual([[4, 4, 4, false], [5, 5, 5, false], [6, 6, 6, true]]);
      expect(groups[1].boards[0].isBoss).toBe(true);
      for (const group of groups) {
        expect(Object.keys(group).sort()).toEqual(['boards', 'group']);
        for (const board of group.boards) {
          expect(board).not.toHaveProperty('group');
          expect(board).not.toHaveProperty('groupBoard');
          expect(board).not.toHaveProperty('groupSize');
          expect(board.letters).toHaveLength(board.rows * board.cols);
          expect(Object.keys(board.contains).length).toBeGreaterThan(0);
        }
      }
    }
    expect(writeHashes).toHaveBeenCalledTimes(1);
    expect(vi.mocked(writeHashes).mock.calls[0][0].length).toBeGreaterThan(0);
  }, 20000);
});
