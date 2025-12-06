import * as fs from 'fs';
import board, { Iteration } from './board.js';
import unidecode from 'unidecode';
import * as crypto from 'crypto';

interface Level {
  rows: number;
  cols: number;
  cat: 'hard' | 'common';
}

interface WordPosition {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface BoardOutput {
  rows: number;
  cols: number;
  letters: string;
  contains: Record<string, WordPosition[]>;
}

interface WordsByCategory {
  [category: string]: {
    [length: number]: string[];
  };
}

interface Dictionary {
  [word: string]: number;
}

interface Config {
  langs: string[];
  seedString: string;
  minRows: number;
  minCols: number;
  maxRows: number;
  maxCols: number;
  desiredLevels: number;
  minLength: number;
  easyRatio: number;
}

// Parse command line arguments
function parseArgs(): Config {
  const args = process.argv.slice(2);
  const config: Config = {
    langs: ['EN', 'ES'],
    seedString: '',
    minRows: 4,
    minCols: 4,
    maxRows: 16,
    maxCols: 12,
    desiredLevels: 6000,
    minLength: 4,
    easyRatio: 0.7,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const nextArg = args[i + 1];

    switch (arg) {
      case '--langs':
        if (nextArg) {
          config.langs = nextArg.split(',');
          i++;
        }
        break;
      case '--seed':
        if (nextArg) {
          config.seedString = nextArg;
          i++;
        }
        break;
      case '--min-rows':
        if (nextArg) {
          config.minRows = parseInt(nextArg, 10);
          i++;
        }
        break;
      case '--min-cols':
        if (nextArg) {
          config.minCols = parseInt(nextArg, 10);
          i++;
        }
        break;
      case '--max-rows':
        if (nextArg) {
          config.maxRows = parseInt(nextArg, 10);
          i++;
        }
        break;
      case '--max-cols':
        if (nextArg) {
          config.maxCols = parseInt(nextArg, 10);
          i++;
        }
        break;
      case '--levels':
        if (nextArg) {
          config.desiredLevels = parseInt(nextArg, 10);
          i++;
        }
        break;
      case '--min-length':
        if (nextArg) {
          config.minLength = parseInt(nextArg, 10);
          i++;
        }
        break;
      case '--easy-ratio':
        if (nextArg) {
          config.easyRatio = parseFloat(nextArg);
          i++;
        }
        break;
      case '--help':
      case '-h':
        console.log(`
Word Search Board Generator

Usage: node generate-boards.js [options]

Options:
  --langs <langs>        Comma-separated list of languages (default: EN,ES)
  --seed <string>        Seed string for random generation (no default, mandatory)
  --min-rows <number>    Minimum number of rows (default: 4)
  --min-cols <number>    Minimum number of columns (default: 4)
  --max-rows <number>    Maximum number of rows (default: 16)
  --max-cols <number>    Maximum number of columns (default: 12)
  --levels <number>      Number of levels to generate (default: 7999)
  --min-length <number>  Minimum word length (default: 4)
  --easy-ratio <number>  Ratio of easy words (0.0-1.0, default: 0.7)
  --help, -h             Show this help message

Examples:
  node generate-boards.js
  node generate-boards.js --langs EN --levels 100 --seed myCustomSeed
  node generate-boards.js --max-rows 20 --max-cols 15 --min-length 5 --easy-ratio 0.5
`);
        process.exit(0);
        break;
    }
  }

  if (!config.seedString) {
    console.error('Error: --seed <string> is required');
    process.exit(1);
  }

  return config;
}

const config = parseArgs();
const langs: string[] = config.langs;
const seedString: string = config.seedString;
const minRows: number = config.minRows;
const minCols: number = config.minCols;
const maxRows: number = config.maxRows;
const maxCols: number = config.maxCols;
const desiredLevels: number = config.desiredLevels;
const minLength: number = config.minLength;
const easyRatio: number = config.easyRatio;

console.log('Configuration:');
console.log(`  Languages: ${langs.join(', ')}`);
console.log(`  Seed: ${seedString}`);
console.log(`  Board size: ${minRows}x${minCols} to ${maxRows}x${maxCols}`);
console.log(`  Levels: ${desiredLevels}`);
console.log(`  Min word length: ${minLength}`);
console.log(`  Easy ratio: ${easyRatio} (${(easyRatio * 100).toFixed(0)}% easy, ${((1 - easyRatio) * 100).toFixed(0)}% hard)`);
console.log('');

const maxPossibleLength = Math.max(maxRows, maxCols);

// use seed to predefine randoms
let seed = crypto.createHash('md5').update(seedString).digest().readUInt32LE();
console.log(seed);

// Playing with different easing functions to distribute board size
// between levels
//
// t: current time, b: start value, c: change in value, d: duration
// http://gizma.com/easing/
function easeOutQuad(t: number, b: number, c: number, d: number): number {
  t /= d;
  return -c * t * (t - 2) + b;
}

const categories = ['common', 'hard', 'all'];

// http://stackoverflow.com/a/19303725
function random(): number {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

const levels: Level[] = [];

for (let l = 0; l < desiredLevels; l++) {
  const rows = Math.floor(easeOutQuad(l, minRows, maxRows - minRows, desiredLevels)) + 1;
  const cols = Math.floor(easeOutQuad(l, minCols, maxCols - minCols, desiredLevels)) + 1;
  const cat: 'hard' | 'common' = random() < easyRatio ? 'common' : 'hard';
  levels.push({ rows, cols, cat });
}

const allBoards: Record<string, BoardOutput[]> = {};
const usedWords: Dictionary = {};
const binaryHashes: Buffer[] = [];
const visitedWords = new Set<string>();

// to help with unit testing from Unity, at the end we print a set of well known words
// and their hashes
const testWords = ['HOLA', 'HELLO', 'CAVEMAN', 'PENSAR'];
let testWordHashes = '';

for (let l = 0; l < langs.length; l++) {
  const lang = langs[l];

  const words: WordsByCategory = {};
  const dict: Dictionary = {};
  let maxActualLength = 0;

  for (let c = 0; c < categories.length; c++) {
    const cat = categories[c];
    words[cat] = {};

    fs.readFileSync(`./dicts/${lang}_${cat}.txt`).toString().split('\n').forEach(function (word) {
      word = word.trim();
      // Skip words with capital letters
      if (/[A-Z]/.test(word)) {
        return;
      }
      if (word.indexOf('ñ') === -1 &&
          word.length >= minLength &&
          word.length <= maxPossibleLength) {
        word = unidecode(word).toUpperCase();
        words[cat][word.length] = words[cat][word.length] || [];
        if (!words[cat][word.length].includes(word)) {
          words[cat][word.length].push(word);
          dict[word] = 1;
          maxActualLength = Math.max(word.length, maxActualLength);

          const altHashExpression = `${lang}${word}${word.length}`;
          const altHash = crypto.createHash('sha1').update(altHashExpression).digest();
          if (!visitedWords.has(altHashExpression)) {
            binaryHashes.push(altHash);
            visitedWords.add(altHashExpression);
            if (testWords.includes(word)) {
              testWordHashes += `    ${altHashExpression} ${altHash.toString('hex')}\n`;
            }
          }
        }
      }
    });
  }

  for (let level = 0; level < levels.length; level++) {
    const rows = levels[level].rows;
    const cols = levels[level].cols;
    let cat: string = levels[level].cat;
    const len = Math.floor(random() * (Math.min(maxActualLength, rows, cols) - minLength)) + minLength;

    console.log(`\n- Level ${level} Generating a ${lang} - ${cat} board of ${rows}x${cols} with a word of ${len} chars`);
    console.log(levels[level]);
    console.log(`(dict has ${words[cat][len].length})`);

    // choose word
    let word: string = '';
    let attempts = 0;
    const maxAttempts = 100000;

    while (attempts < maxAttempts) {
      if (attempts > words[cat][len].length) {
        cat = 'all';
      }
      const wordIndex = Math.floor(random() * words[cat][len].length);
      word = words[cat][len][wordIndex];
      attempts++;
      if (usedWords[word]) {
        continue;
      }
      break;
    }

    if (attempts >= maxAttempts) {
      console.error('Could not find a word! Not enough possible words');
      process.exit(-1);
    }
    usedWords[word] = 1;

    const validIterations: Iteration[] = [];

    const logSequence = function (iter: Iteration): void {
      validIterations.push(iter);
    };

    board.prepare(rows, cols, len);
    while (board.iterate(logSequence)) {
      // keep iterating
    }

    if (!validIterations.length) {
      console.error(`We can't fit a word of ${len} characters into a ${rows}x${cols} board`);
      process.exit(1);
    }

    // sort by length of word
    const perLength: Record<number, WordPosition[]> = {};
    for (let i = 0; i < validIterations.length; i++) {
      const iter = validIterations[i];
      perLength[iter.len] = perLength[iter.len] || [];
      perLength[iter.len].push({ y: iter.row, x: iter.col, dy: iter.dy, dx: iter.dx });
    }

    // choose position based on length
    const possible = perLength[len];
    const pos = Math.floor(random() * possible.length);
    const dest = possible[pos];

    // fill with random letters
    const out: string[][] = [];
    const valid = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    for (let i = 0; i < rows; i++) {
      out[i] = [];
      for (let j = 0; j < cols; j++) {
        out[i].push(valid[Math.floor(random() * valid.length)]);
      }
    }

    // put word in place
    let x = dest.x;
    let y = dest.y;
    for (let i = 0; i < len; i++) {
      out[y][x] = word[i];
      y += dest.dy;
      x += dest.dx;
    }

    // output final
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        process.stdout.write(out[i][j]);
      }
      process.stdout.write('\n');
    }

    // final sanity check to see there are no other words in there
    const contains: Record<string, WordPosition[]> = {};
    for (let i = 0; i < perLength[len].length; i++) {
      const iter = perLength[len][i];
      let x = iter.x;
      let y = iter.y;
      let w = '';
      for (let j = 0; j < len; j++) {
        w += out[y][x];
        y += iter.dy;
        x += iter.dx;
      }
      // is this a word?
      if (dict[w]) {
        contains[w] = contains[w] || [];
        contains[w].push({ x: iter.x, y: iter.y, dx: iter.dx, dy: iter.dy });
      }
    }

    console.log('- This board contains');
    for (const w in contains) {
      if (contains.hasOwnProperty(w)) {
        console.log(`    ${w} ${contains[w].length} time(s)`);
      }
    }

    // compact
    let letters = '';
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        letters += out[i][j];
      }
    }

    const obj: BoardOutput = {
      rows,
      cols,
      letters,
      contains
    };

    allBoards[lang] = allBoards[lang] || [];
    allBoards[lang].push(obj);
  }
}

let filename = './generated/GeneratedBoards.json';
const s = JSON.stringify(allBoards, null, 2);
fs.writeFileSync(filename, s);
console.log('^ File saved: ' + filename);
console.log('^ Total boards: ' + levels.length);

// the big json file is slow to load, generate also a more compact one
// this one is just a list of digests of lang+word+wordlength, to be used a set
filename = './generated/GeneratedHashes.bytes';
const stream = fs.openSync(filename, 'w');

for (let i = 0; i < binaryHashes.length; i++) {
  const buffer = binaryHashes[i];
  if (buffer.length !== 20) {
    throw new Error('Hashes should all be 20 bytes! review...');
  }
  fs.writeSync(stream, buffer);
}
fs.closeSync(stream);

console.log('^ File saved: ' + filename);
console.log('^ Total hashes: ' + binaryHashes.length);
console.log('^ Test words:');
console.log(testWordHashes);
