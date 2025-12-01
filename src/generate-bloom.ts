import { promises as fs } from 'fs';
import { BloomFilter } from '../lib/bloomfilter.js/bloomfilter.mjs';

// part of trying out different data structures to optimize the dictionary
// storage

const round4 = (x: number): number => x - (x % 4) + 4;

for (const lang of ['EN', 'ES']) {
  console.log(`================== LANG: ${lang} ==============`);

  const filename = `./output/in_game_wordlist_${lang}.txt`;
  const st = await fs.stat(filename);
  console.log(`Loading ${st.size} bytes from ${filename}`);
  let wordListBuffer = await fs.readFile(filename);
  const wordList = wordListBuffer.toString().split('\n');

  // generate a bloom filter
  //

  // input parameters
  const acceptedFalsePositiveRate = 0.000001;
  const numberOfElements = round4(wordList.length);

  // calculated parameters
  //* optimal k = (m / n) * ln(2)
  //* optimal m = - (n * ln ε) / (ln 2)^2
  let numberOfBits = -(numberOfElements * Math.log(acceptedFalsePositiveRate)) / Math.pow(Math.log(2), 2); //  m
  numberOfBits = round4(numberOfBits);
  let numberOfHashFunctions = (numberOfBits / numberOfElements) * Math.log(2); // k
  numberOfHashFunctions = round4(numberOfHashFunctions);

  console.log(`Bloom:`);
  console.log(`  For a false positive probability of 1 in every ${(1 / acceptedFalsePositiveRate).toLocaleString()}`);
  console.log(`  and a number of elements n = ${numberOfElements.toLocaleString()}`);
  console.log(`  m = ${numberOfBits.toLocaleString()}`);
  console.log(`  k = ${numberOfHashFunctions.toLocaleString()}`);

  // https://en.wikipedia.org/wiki/Bloom_filter
  const falsePositiverate = Math.pow(1 - Math.exp(-numberOfHashFunctions * numberOfElements / numberOfBits), numberOfHashFunctions);
  const bloom = new BloomFilter(
    numberOfBits,
    numberOfHashFunctions
  );

  console.log(`Filling bloom filter with ${wordList.length} words`);
  for (const word of wordList) {
    if (!word.trim()) {
      continue;
    }
    bloom.add(word.trim());
  }

  const arrayBuffer = new Uint32Array(bloom.buckets as Uint32Array);
  const outputFilename = `./output/GeneratedBloom_${lang}.bytes`;
  console.log(`Saving bloom filter to ${outputFilename}`);

  const filehandle = await fs.open(outputFilename, 'w');
  await filehandle.write(Buffer.from(arrayBuffer.buffer));
  await filehandle.close();
  console.log('Done');

  console.log(`Stats:`);
  console.log(`Original size: ${st.size.toLocaleString()}`);
  const newst = await fs.stat(outputFilename);
  console.log(`Final size: ${newst.size.toLocaleString()}`);
  console.log(`Accepted positive rate ${acceptedFalsePositiveRate}`);
  console.log(`Calculated false positive rate ${falsePositiverate}`);
  console.log(`Size savings: ${100 - 100 * newst.size / st.size}%`);
}
