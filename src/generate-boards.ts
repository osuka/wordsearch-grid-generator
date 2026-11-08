import * as crypto from 'crypto';
import { parseArgs, printConfig } from './cli.js';
import { SeededRandom } from './random.js';
import { generateLevels } from './level-progression.js';
import { loadWordsForLanguage } from './word-loader.js';
import { generateBoard, selectWordLength } from './board-generator.js';
import { writeBoards, writeHashes } from './file-writer.js';
import type { GroupOutput, GroupBoardOutput } from './types.js';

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
  const allBoards: Record<string, GroupOutput[]> = {};
  const allBinaryHashes: Buffer[] = [];
  const visitedWords = new Set<string>();
  let allTestWordHashes = '';

  for (const lang of config.langs) {
    console.log(`\n=== Processing language: ${lang} ===\n`);

    // Load words for this language
    const { targetWords: words, targetDict: dict, maxActualLength, binaryHashes, testWordHashes } = loadWordsForLanguage(
      lang,
      config.minLength,
      maxPossibleLength,
      visitedWords
    );

    const targetMax = Math.min(16, maxPossibleLength, Math.max(10, config.minLength));
    const capacity = Object.keys(dict).filter(word => word.length <= targetMax).length;
    if (capacity < config.desiredLevels) {
      throw new Error(`${lang}: requested ${config.desiredLevels} boards but only ${capacity} familiar unused targets fit lengths ${config.minLength}-${targetMax}. Reduce --levels or add reviewed EXTRA words.`);
    }

    allBinaryHashes.push(...binaryHashes);
    allTestWordHashes += testWordHashes;

    // Generate boards for each level
    allBoards[lang] = [];
    const usedWords = new Set<string>();

    let groupBoards: GroupBoardOutput[] = [];

    for (let level = 0; level < levels.length; level++) {
      const { rows, cols, cat, group, isBoss } = levels[level];
      const wordLength = selectWordLength(
        levels[level].wordLength, config.minLength,
        Math.min(isBoss ? targetMax : Math.max(8, config.minLength), maxActualLength, Math.max(rows, cols)), words, usedWords
      );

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

      if (allBoards[lang][allBoards[lang].length - 1]?.group !== group) {
        groupBoards = [];
        allBoards[lang].push({ group, boards: groupBoards });
      }
      groupBoards.push({ ...board, isBoss, wordLength });
    }
  }

  // Write output files
  writeBoards(allBoards, levels.length);
  writeHashes(allBinaryHashes, allTestWordHashes);
}

// Run the main function
main();
