import type { Config } from './types.js';

const HELP_TEXT = `
Word Search Board Generator

Usage: node generate-boards.js [options]

Options:
  --langs <langs>        Comma-separated list of languages (default: EN,ES)
  --seed <string>        Seed string for random generation (no default, mandatory)
  --min-rows <number>    Minimum number of rows (default: 4)
  --min-cols <number>    Minimum number of columns (default: 4)
  --max-rows <number>    Maximum number of rows (default: 16)
  --max-cols <number>    Maximum number of columns (default: 12)
  --levels <number>      Number of levels to generate (default: 6000)
  --min-length <number>  Minimum word length (default: 4)
  --easy-ratio <number>  Ratio of easy words (0.0-1.0, default: 0.7)
  --help, -h             Show this help message

Examples:
  node generate-boards.js --seed myCustomSeed
  node generate-boards.js --seed test --langs EN --levels 100
  node generate-boards.js --seed test --easy-ratio 0.5 --max-rows 20
`;

export function parseArgs(): Config {
  const args = process.argv.slice(2);

  let langs: string[] = ['EN', 'ES'];
  let seedString = '';
  let minRows = 4;
  let minCols = 4;
  let maxRows = 16;
  let maxCols = 12;
  let desiredLevels = 6000;
  let minLength = 4;
  let easyRatio = 0.7;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const nextArg = args[i + 1];

    switch (arg) {
      case '--langs':
        if (nextArg) {
          langs = nextArg.split(',');
          i++;
        }
        break;
      case '--seed':
        if (nextArg) {
          seedString = nextArg;
          i++;
        }
        break;
      case '--min-rows':
        if (nextArg) {
          minRows = Number(nextArg);
          i++;
        }
        break;
      case '--min-cols':
        if (nextArg) {
          minCols = Number(nextArg);
          i++;
        }
        break;
      case '--max-rows':
        if (nextArg) {
          maxRows = Number(nextArg);
          i++;
        }
        break;
      case '--max-cols':
        if (nextArg) {
          maxCols = Number(nextArg);
          i++;
        }
        break;
      case '--levels':
        if (nextArg) {
          desiredLevels = Number(nextArg);
          i++;
        }
        break;
      case '--min-length':
        if (nextArg) {
          minLength = Number(nextArg);
          i++;
        }
        break;
      case '--easy-ratio':
        if (nextArg) {
          easyRatio = Number(nextArg);
          i++;
        }
        break;
      case '--help':
      case '-h':
        console.log(HELP_TEXT);
        process.exit(0);
        break;
    }
  }

  if (!seedString) {
    console.error('Error: --seed <string> is required');
    console.log(HELP_TEXT);
    process.exit(1);
  }

  validateConfig({ minRows, minCols, maxRows, maxCols, desiredLevels, minLength, easyRatio });

  return {
    langs,
    seedString,
    minRows,
    minCols,
    maxRows,
    maxCols,
    desiredLevels,
    minLength,
    easyRatio,
  };
}

export function printConfig(config: Config): void {
  console.log('Configuration:');
  console.log(`  Languages: ${config.langs.join(', ')}`);
  console.log(`  Seed: ${config.seedString}`);
  console.log(`  Board size: ${config.minRows}x${config.minCols} to ${config.maxRows}x${config.maxCols}`);
  console.log(`  Levels: ${config.desiredLevels}`);
  console.log(`  Min word length: ${config.minLength}`);
  console.log(`  Easy ratio: ${config.easyRatio} (${(config.easyRatio * 100).toFixed(0)}% easy, ${((1 - config.easyRatio) * 100).toFixed(0)}% hard)`);
  console.log('');
}

export function validateConfig(config: Pick<Config,
  'minRows' | 'minCols' | 'maxRows' | 'maxCols' | 'desiredLevels' | 'minLength' | 'easyRatio'>): void {
  for (const [name, value] of Object.entries(config)) {
    if (!Number.isFinite(value) || (name !== 'easyRatio' && (!Number.isInteger(value) || value < 1))) {
      throw new Error(`${name} must be a positive integer (easyRatio must be finite)`);
    }
  }
  if (config.minRows > config.maxRows || config.minCols > config.maxCols) {
    throw new Error('Minimum dimensions must not exceed maximum dimensions');
  }
  if (config.minLength > Math.min(16, Math.max(config.minRows, config.minCols))) {
    throw new Error('Minimum word length must fit the smallest board and be at most 16');
  }
  if (config.easyRatio < 0 || config.easyRatio > 1) {
    throw new Error('easyRatio must be between 0 and 1');
  }
}
