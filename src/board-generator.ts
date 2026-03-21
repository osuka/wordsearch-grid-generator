import board from './board.js';
import type { SeededRandom } from './random.js';
import type { WordsByCategory, Dictionary, BoardOutput, WordPosition, Iteration } from './types.js';

const VALID_LETTERS: { [lang: string] : string; } = {
  'ES': 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',
  'EN': 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
};

interface GenerateBoardParams {
  readonly lang: string;
  readonly category: 'common' | 'hard';
  readonly rows: number;
  readonly cols: number;
  readonly wordLength: number;
  readonly words: WordsByCategory;
  readonly dict: Dictionary;
  readonly usedWords: Set<string>;
  readonly random: SeededRandom;
}

export function generateBoard(params: GenerateBoardParams): BoardOutput {
  const { lang, category, rows, cols, wordLength, words, dict, usedWords, random } = params;

  console.log(`\n- Generating a ${lang} - ${category} board of ${rows}x${cols} with a word of ${wordLength} chars`);
  console.log(`(dict has ${words[category][wordLength]?.length ?? 0} words)`);

  // Choose an unused word
  const word = selectWord(category, wordLength, words, usedWords, random);
  if (!word) {
    throw new Error('Could not find an unused word! Not enough possible words');
  }
  usedWords.add(word);

  // Find all valid placements for this word length
  const validIterations: Iteration[] = [];
  board.prepare(rows, cols, wordLength);

  while (board.iterate((iter) => validIterations.push(iter))) {
    // Keep iterating to collect all valid placements
  }

  if (validIterations.length === 0) {
    throw new Error(`Can't fit a word of ${wordLength} characters into a ${rows}x${cols} board`);
  }

  // Group placements by length
  const perLength = groupByLength(validIterations);

  // Choose random position for the word
  const possible = perLength[wordLength];
  const pos = Math.floor(random.next() * possible.length);
  const dest = possible[pos];

  // Create grid with random letters
  const grid = createRandomGrid(rows, cols, random, lang);

  // Place the word
  placeWord(grid, word, dest);

  // Print grid
  printGrid(grid);

  // Find all dictionary words in the grid
  const contains = findAllWords(grid, perLength[wordLength], wordLength, dict);

  console.log('- This board contains');
  for (const [w, positions] of Object.entries(contains)) {
    console.log(`    ${w} ${positions.length} time(s)`);
  }

  // Convert grid to letters string
  const letters = grid.map(row => row.join('')).join('');

  return {
    rows,
    cols,
    letters,
    contains
  };
}

function selectWord(
  category: 'common' | 'hard',
  length: number,
  words: WordsByCategory,
  usedWords: Set<string>,
  random: SeededRandom
): string | null {
  let cat: 'common' | 'hard' | 'all' = category;
  const maxAttempts = 100000;

  for (let attempts = 0; attempts < maxAttempts; attempts++) {
    // Fall back to 'all' if we've tried too many times
    if (attempts > (words[cat][length]?.length ?? 0)) {
      cat = 'all';
    }

    const availableWords = words[cat][length];
    if (!availableWords || availableWords.length === 0) {
      continue;
    }

    const wordIndex = Math.floor(random.next() * availableWords.length);
    const word = availableWords[wordIndex];

    if (!usedWords.has(word)) {
      return word;
    }
  }

  return null;
}

function groupByLength(iterations: readonly Iteration[]): Record<number, WordPosition[]> {
  const result: Record<number, WordPosition[]> = {};

  for (const iter of iterations) {
    result[iter.len] ??= [];
    result[iter.len].push({
      y: iter.row,
      x: iter.col,
      dy: iter.dy,
      dx: iter.dx
    });
  }

  return result;
}

function createRandomGrid(rows: number, cols: number, random: SeededRandom, lang: string): string[][] {
  const grid: string[][] = [];
  const langLetters = VALID_LETTERS[lang];

  for (let i = 0; i < rows; i++) {
    grid[i] = [];
    for (let j = 0; j < cols; j++) {
      const letra = langLetters[Math.floor(random.next() * langLetters.length)];
      grid[i].push(letra);
    }
  }

  return grid;
}

function placeWord(grid: string[][], word: string, position: WordPosition): void {
  let { x, y } = position;
  const { dx, dy } = position;

  for (let i = 0; i < word.length; i++) {
    grid[y][x] = word[i];
    y += dy;
    x += dx;
  }
}

function printGrid(grid: readonly (readonly string[])[]): void {
  for (const row of grid) {
    console.log(row.join(''));
  }
}

function findAllWords(
  grid: readonly (readonly string[])[],
  positions: readonly WordPosition[],
  length: number,
  dict: Dictionary
): Record<string, WordPosition[]> {
  const contains: Record<string, WordPosition[]> = {};

  for (const pos of positions) {
    let x = pos.x;
    let y = pos.y;
    let word = '';

    for (let j = 0; j < length; j++) {
      word += grid[y][x];
      y += pos.dy;
      x += pos.dx;
    }

    if (dict[word]) {
      contains[word] ??= [];
      contains[word].push(pos);
    }
  }

  return contains;
}
