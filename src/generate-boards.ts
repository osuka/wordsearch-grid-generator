import * as crypto from 'crypto';
import { parseArgs, printConfig } from './cli.js';
import { SeededRandom } from './random.js';
import { easeOutQuad } from './easing.js';
import { loadWordsForLanguage } from './word-loader.js';
import { generateBoard } from './board-generator.js';
import { writeBoards, writeHashes } from './file-writer.js';
import type { Level, BoardOutput, Config } from './types.js';

function main(): void {
  const config = parseArgs();
  printConfig(config);

  const maxPossibleLength = Math.max(config.maxRows, config.maxCols);

  // Initialize seeded random generator
  const random = new SeededRandom(config.seedString);
  const initialSeed = crypto.createHash('md5').update(config.seedString).digest().readUInt32LE();
  console.log(initialSeed);

  // Generate level configurations
  const levels = generateLevels(config, random);

  // Process each language
  const allBoards: Record<string, BoardOutput[]> = {};
  const allBinaryHashes: Buffer[] = [];
  const visitedWords = new Set<string>();
  const usedWords = new Set<string>();
  let allTestWordHashes = '';

  for (const lang of config.langs) {
    console.log(`\n=== Processing language: ${lang} ===\n`);

    // Load words for this language
    const { words, dict, maxActualLength, binaryHashes, testWordHashes } = loadWordsForLanguage(
      lang,
      config.minLength,
      maxPossibleLength,
      visitedWords
    );

    allBinaryHashes.push(...binaryHashes);
    allTestWordHashes += testWordHashes;

    // Generate boards for each level
    allBoards[lang] = [];

    for (let level = 0; level < levels.length; level++) {
      const { rows, cols, cat } = levels[level];
      const wordLength = Math.floor(
        random.next() * (Math.min(maxActualLength, rows, cols) - config.minLength)
      ) + config.minLength;

      const board = generateBoard({
        lang,
        category: cat,
        rows,
        cols,
        wordLength,
        words,
        dict,
        usedWords,
        random
      });

      allBoards[lang].push(board);
    }
  }

  // Write output files
  writeBoards(allBoards, levels.length);
  writeHashes(allBinaryHashes, allTestWordHashes);
}

function generateLevels(config: Config, random: SeededRandom): Level[] {
  const levels: Level[] = [];

  for (let l = 0; l < config.desiredLevels; l++) {
    const rows = Math.floor(
      easeOutQuad(l, config.minRows, config.maxRows - config.minRows, config.desiredLevels)
    ) + 1;

    const cols = Math.floor(
      easeOutQuad(l, config.minCols, config.maxCols - config.minCols, config.desiredLevels)
    ) + 1;

    const cat: 'hard' | 'common' = random.next() < config.easyRatio ? 'common' : 'hard';

    levels.push({ rows, cols, cat });
  }

  return levels;
}

// Run the main function
main();
