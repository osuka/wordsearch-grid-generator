import * as fs from 'fs';
import * as path from 'path';
import unidecode from 'unidecode';
import * as crypto from 'crypto';
import type { WordsByCategory, Dictionary, Category } from './types.js';

const CATEGORIES: readonly Category[] = ['common', 'hard', 'all'] as const;
const TEST_WORDS = ['HOLA', 'HELLO', 'CAVEMAN', 'PENSAR'] as const;

interface LoadResult {
  readonly words: WordsByCategory;
  readonly dict: Dictionary;
  readonly maxActualLength: number;
  readonly binaryHashes: readonly Buffer[];
  readonly testWordHashes: string;
}

export function loadWordsForLanguage(
  lang: string,
  minLength: number,
  maxPossibleLength: number,
  visitedWords: Set<string>
): LoadResult {
  const words: Record<string, Record<number, string[]>> = {};
  const dict: Record<string, number> = {};
  const binaryHashes: Buffer[] = [];
  let maxActualLength = 0;
  let testWordHashes = '';

  for (const cat of CATEGORIES) {
    words[cat] = {};

    const dictPath = path.join('./dicts', `${lang}_${cat}.txt`);
    const content = fs.readFileSync(dictPath, 'utf-8');

    for (let line of content.split('\n')) {
      let word = line.trim();

      // Skip words with capital letters or containing 'ñ'
      if (/[A-Z]/.test(word) || word.includes('ñ')) {
        continue;
      }

      // Filter by length
      if (word.length < minLength || word.length > maxPossibleLength) {
        continue;
      }

      // Normalize word
      word = unidecode(word).toUpperCase();

      // Add to words array for this category
      words[cat][word.length] ??= [];

      if (!words[cat][word.length].includes(word)) {
        words[cat][word.length].push(word);
        dict[word] = 1;
        maxActualLength = Math.max(word.length, maxActualLength);

        // Generate hash
        const hashExpression = `${lang}${word}${word.length}`;
        if (!visitedWords.has(hashExpression)) {
          const hash = crypto.createHash('sha1').update(hashExpression).digest();
          binaryHashes.push(hash);
          visitedWords.add(hashExpression);

          if (TEST_WORDS.includes(word as typeof TEST_WORDS[number])) {
            testWordHashes += `    ${hashExpression} ${hash.toString('hex')}\n`;
          }
        }
      }
    }
  }

  return {
    words,
    dict,
    maxActualLength,
    binaryHashes,
    testWordHashes
  };
}
