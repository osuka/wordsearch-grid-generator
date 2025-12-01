//
// Generates
//
// For every { language, word_length } a js regular expression
// that can be loaded and recreated (new RegExp())
//
import { promises as fs } from 'fs';
import { RadixTree } from '../lib/radix-tree-js/radix-tree.mjs';

for (const lang of ['EN', 'ES']) {
  const wordListFilename = `./output/in_game_wordlist_${lang}.txt`;
  let wordListBuffer = await fs.readFile(wordListFilename);
  const wordList = wordListBuffer.toString().split('\n');

  let finalSize = 0;
  for (const len of [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]) {
    console.log(`================== LANG: ${lang} SIZE: ${len} ==============`);

    const trie = new RadixTree();

    for (const word of wordList) {
      if (!word.trim() || word.length !== len) {
        continue;
      }
      trie.set(word);
    }

    const outputFilename = `./output/GeneratedRegex_${lang}_${len}.txt`;
    await fs.writeFile(outputFilename, trie.toString());

    const newst = await fs.stat(outputFilename);
    finalSize += newst.size;
  }

  console.log(`Stats:`);
  const st = await fs.stat(wordListFilename);
  console.log(`Original size: ${st.size.toLocaleString()}`);
  console.log(`Final size: ${finalSize.toLocaleString()}`);
  console.log(`Size savings: ${100 - 100 * finalSize / st.size}%`);
}
