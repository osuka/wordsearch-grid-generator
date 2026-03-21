import { promises as fs } from 'fs';
import unidecode from 'unidecode';

const langs: string[] = ['EN', 'ES'];

const maxRows = 16;
const maxCols = 12;

const minLength = 4;
const maxPossibleLength = Math.max(maxRows, maxCols);

const categories = ['common', 'hard', 'all'];

for (let l = 0; l < langs.length; l++) {
  const lang = langs[l];

  let words = '';

  for (let c = 0; c < categories.length; c++) {
    const cat = categories[c];
    let wordList = await fs.readFile(`./dicts/${lang}_${cat}.txt`);
    const wordListArray = wordList.toString().split('\n');

    for (let word of wordListArray) {
      word = word.trim();
      if (word.indexOf('ñ') === -1 &&
          word.length >= minLength &&
          word.length <= maxPossibleLength) {
        word = unidecode(word).toUpperCase();
        words = words + word + '\n';
      }
    }
  }

  const filename = `./generated/in_game_wordlist_${lang}.txt`;
  await fs.writeFile(filename, words);
}
