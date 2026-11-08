import * as fs from 'fs';
import * as path from 'path';
import unidecode from 'unidecode';
import { readExtraWords, readRemovedWords } from './word-overrides.js';
import * as crypto from 'crypto';
import type { WordsByCategory, Dictionary, Category } from './types.js';

const CATEGORIES: readonly Category[] = ['common', 'hard', 'all'] as const;
const TEST_WORDS = ['HOLA', 'HELLO', 'CAVEMAN', 'PENSAR'] as const;

interface LoadResult {
  readonly words: WordsByCategory;
  readonly targetWords: WordsByCategory;
  readonly targetDict: Dictionary;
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
  const extraWords = readExtraWords(lang);
  const removedWords = readRemovedWords(lang);

  for (const cat of CATEGORIES) {
    words[cat] = {};

    const dictPath = path.join('./dicts', `${lang}_${cat}.txt`);
    const content = fs.readFileSync(dictPath, 'utf-8');

    const lines = content.split('\n');
    if (cat === 'all') lines.push(...extraWords);

    for (let line of lines) {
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
      if (!/^[A-Z]+$/.test(word) || removedWords.has(word)) continue;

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

  // Familiar targets come from common words and explicit local additions only.
  // Never let broad-dictionary fallback reintroduce unreviewed vocabulary.
  const familiar = new Set(Object.values(words.common).flat());
  for (const word of extraWords) {
    const normalized = word.toUpperCase();
    if (dict[normalized]) familiar.add(normalized);
  }
  const targetWords: Record<string, Record<number, string[]>> = { common: {}, hard: {}, all: {} };
  const targetDict: Record<string, number> = {};
  for (const word of familiar) {
    (targetWords.common[word.length] ??= []).push(word);
    (targetWords.all[word.length] ??= []).push(word);
    if (words.hard[word.length]?.includes(word)) {
      (targetWords.hard[word.length] ??= []).push(word);
    }
    targetDict[word] = 1;
  }

  return {
    words,
    targetWords,
    targetDict,
    dict,
    maxActualLength,
    binaryHashes,
    testWordHashes
  };
}
