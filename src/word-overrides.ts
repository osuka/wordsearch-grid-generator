import * as fs from 'fs';
import * as path from 'path';
import unidecode from 'unidecode';

/** Local editorial overlays; external dictionaries remain unchanged. */
function readWordList(lang: string, kind: 'extra' | 'removed'): string[] {
  let content: string;
  try {
    content = fs.readFileSync(path.join('./dicts', `${lang}_${kind}.txt`), 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }

  const words = content.split('\n').map(line => line.trim().toLowerCase())
    .filter(word => word && !word.startsWith('#') && !word.includes('ñ'))
    .map(word => unidecode(word))
    .filter(word => /^[a-z]+$/.test(word));
  return [...new Set(words)];
}

export function readExtraWords(lang: string): string[] {
  return readWordList(lang, 'extra');
}

export function readRemovedWords(lang: string): Set<string> {
  return new Set(readWordList(lang, 'removed').map(word => word.toUpperCase()));
}
