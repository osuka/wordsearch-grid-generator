import * as fs from 'fs';
import * as path from 'path';
import type { GroupOutput } from './types.js';

const OUTPUT_DIR = './generated';

export function writeBoards(
  allBoards: Record<string, readonly GroupOutput[]>,
  totalLevels: number
): void {
  const filename = path.join(OUTPUT_DIR, 'GeneratedBoards.json');
  const minimizedFilename = path.join(OUTPUT_DIR, 'GeneratedBoards.minimized.json');
  const json = JSON.stringify(allBoards, null, 2);

  fs.writeFileSync(filename, json);
  fs.writeFileSync(minimizedFilename, JSON.stringify(allBoards));

  console.log(`^ File saved: ${filename}`);
  console.log(`^ File saved: ${minimizedFilename}`);
  console.log(`^ Total boards: ${totalLevels}`);
}

export function writeHashes(
  binaryHashes: readonly Buffer[],
  testWordHashes: string
): void {
  const filename = path.join(OUTPUT_DIR, 'GeneratedHashes.bytes');
  const stream = fs.openSync(filename, 'w');

  for (const buffer of binaryHashes) {
    if (buffer.length !== 20) {
      throw new Error('Hashes should all be 20 bytes! review...');
    }
    fs.writeSync(stream, buffer);
  }

  fs.closeSync(stream);

  console.log(`^ File saved: ${filename}`);
  console.log(`^ Total hashes: ${binaryHashes.length}`);
  console.log('^ Test words:');
  console.log(testWordHashes);
}
