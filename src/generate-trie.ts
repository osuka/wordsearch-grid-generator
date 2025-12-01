import { promises as fs } from 'fs';
import { gzip as _gzip } from 'zlib';
import { promisify } from 'util';
const gzip = promisify(_gzip);
import lib from 'compact-prefix-tree/cjs/index.js';
const { CompactPrefixTree } = lib;

for (const lang of ['EN', 'ES']) {
  console.log(`================== LANG: ${lang} ==============`);

  const wordListFilename = `./output/in_game_wordlist_${lang}.txt`;
  let wordListBuffer = await fs.readFile(wordListFilename);
  const wordList = wordListBuffer.toString().split('\n');

  const trie = new CompactPrefixTree();

  for (const word of wordList) {
    if (!word.trim()) {
      continue;
    }
    await trie.add(word);
  }

  const outputFilename = `./output/GeneratedTrie_${lang}.gz`;
  const serialized = JSON.stringify(trie.T);
  const compressed = await gzip(serialized);
  await fs.writeFile(outputFilename, compressed);

  console.log(`Stats:`);
  const st = await fs.stat(wordListFilename);
  console.log(`Original size: ${st.size.toLocaleString()}`);
  const newst = await fs.stat(outputFilename);
  console.log(`Final size: ${newst.size.toLocaleString()}`);
  console.log(`Size savings: ${100 - 100 * newst.size / st.size}%`);
}
