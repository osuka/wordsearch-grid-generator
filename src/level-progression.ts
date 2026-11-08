import type { Config, Level } from './types.js';
import type { SeededRandom } from './random.js';

/** Short difficulty arcs independent of the total requested campaign length. */
export function generateLevels(config: Config, random: SeededRandom): Level[] {
  const levels: Level[] = [];
  for (let group = 1; levels.length < config.desiredLevels; group++) {
    const groupSize = Math.min(3 + Math.floor((group - 1) / 2), 10,
      config.desiredLevels - levels.length);
    const ramp = (min: number, max: number, progress: number): number => {
      const peak = Math.min(max, min + 2 + Math.floor((group - 1) / 2));
      const base = Math.min(Math.max(min, peak - 2), min + Math.floor((group - 1) / 6));
      return Math.round(base + (peak - base) * progress);
    };
    for (let index = 0; index < groupSize; index++) {
      const progress = groupSize === 1 ? 1 : index / (groupSize - 1);
      const rows = ramp(config.minRows, config.maxRows, progress);
      const cols = ramp(config.minCols, config.maxCols, progress);
      const isBoss = index === groupSize - 1;
      const lengthCeiling = Math.min(16, Math.max(rows, cols),
        config.minLength + 2 + Math.floor((group - 1) / 4),
        Math.max(config.minLength, isBoss ? (group % 4 === 0 ? 10 : 9) : 8));
      // Cycle through short-to-medium words instead of drifting to 14–16 letters.
      const startLength = Math.min(lengthCeiling, config.minLength + (group - 1) % 3);
      const wordLength = Math.round(startLength + (lengthCeiling - startLength) * progress);
      // Keep explicit all-easy/all-hard settings; otherwise bias bosses to hard words.
      const hardChance = config.easyRatio === 1 ? 0 : isBoss ? 1
        : config.easyRatio === 0 ? 1 : (1 - config.easyRatio) * progress;
      levels.push({ rows, cols, wordLength, group, groupBoard: index + 1,
        groupSize, isBoss, cat: random.next() < hardChance ? 'hard' : 'common' });
    }
  }
  return levels;
}
