import { promises as fs } from 'fs';
import { loadWordsForLanguage } from './word-loader.js';

for (const lang of ['EN', 'ES']) {
  // Use the same normalization and EXTRA/REMOVED rules as hash generation.
  const { dict } = loadWordsForLanguage(lang, 4, 16, new Set());
  await fs.writeFile(`./generated/in_game_wordlist_${lang}.txt`,
    Object.keys(dict).join('\n') + '\n');
}
