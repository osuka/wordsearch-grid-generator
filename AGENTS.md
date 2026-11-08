# AGENTS.md

This file provides guidance to coding agents working in this repository.

## Overview

This is a word search puzzle board generator written in TypeScript that creates boards with hidden words for multiple languages (EN, ES). The tool generates boards of varying sizes, places target words in them, and produces JSON board data along with SHA1 hashes for word validation.

The project uses TypeScript for type safety and better code maintainability. All source files are in the `src/` directory and compile to JavaScript in the `dist/` directory. The generator supports configurable difficulty through an easy/hard word ratio parameter.

The codebase follows strict TypeScript with comprehensive test coverage using Vitest.

## Common Commands

### Building and Setup
```bash
npm install                    # Install dependencies
npm run build                  # Clean, lint, and compile TypeScript (removes dist/)
```

### Board Generation
```bash
npm run boards -- --seed myCustomSeed                    # Generate word search boards (required --seed parameter)
npm run boards -- --seed test --langs EN --levels 100    # Generate 100 English boards
npm run boards -- --seed test --easy-ratio 0.5           # Adjust familiar-word difficulty bias
npm run boards -- --help                                  # Show all available options
```

### Compact Wordlist Generation
```bash
npm run packwords              # Generate compact wordlist files for in-game use
```

### TypeScript Development
```bash
npx tsc                        # Compile TypeScript to JavaScript (outputs to dist/)
npx tsc --watch                # Watch mode for continuous compilation
npx tsc --noEmit               # Type-check without emitting files
```

### Linting
```bash
npm run lint                   # Lint all files
npm run lint:fix               # Auto-fix linting issues
npx eslint <file>              # Lint specific file
```

### Testing
```bash
npm test                       # Run all tests
npm run test:watch             # Run tests in watch mode
npm run test:ui                # Run tests with interactive UI
npm run test:coverage          # Generate coverage report
npx vitest run <file>          # Run specific test file
```

## Architecture

The codebase is organized into focused modules following the Single Responsibility Principle:

### Core Modules

**src/types.ts** - Type definitions
- All TypeScript interfaces and types
- Extensive use of `readonly` for immutability
- Shared across all modules

**src/board.ts** - Board iteration engine
- ES2022 class with private fields (`#`)
- Defines 8 possible directions for word placement (horizontal, vertical, diagonal)
- `prepare(rows, cols, minLength)` - Initializes all possible word positions and lengths
- `iterate(foundCallback)` - Processes each possible word placement position sequentially
- Uses Uint8Array to represent which cells are occupied by the current word being tested
- Pre-calculates all valid iterations upfront rather than generating them on-demand

**src/random.ts** - Seeded random number generator
- Encapsulated as a class for better OOP design
- Uses MD5 hash of seed string for initialization
- Provides deterministic random sequences for reproducible board generation

**src/easing.ts** - Easing functions
- Mathematical functions for smooth level progression
- Retained mathematical utilities; group progression lives in src/level-progression.ts

**src/cli.ts** - Command-line interface
- Argument parsing isolated from business logic
- Validation and error handling
- Help message generation

**src/word-loader.ts** - Dictionary loading
- Reads and processes word files from `./dicts/`
- Filters and normalizes words
- Generates SHA1 hashes for word validation

**src/board-generator.ts** - Board generation logic
- Pure functions for board creation
- Word placement and validation
- Finding all dictionary words in generated boards

**src/file-writer.ts** - File I/O operations
- Separated from business logic
- Writes JSON boards and binary hash files
- Writes both formatted `GeneratedBoards.json` and whitespace-free `GeneratedBoards.minimized.json` for the game, with identical data

**src/generate-boards.ts** - Main orchestration
- Entry point that coordinates all modules
- Clean, readable workflow

**src/generate-compact-wordlists.ts** - Compact wordlist generator
- Generates simplified word lists for in-game word validation
- Reads all dictionaries (common, hard, all) for each language
- Filters and normalizes words (removes accents, converts to uppercase)
- Outputs consolidated text files to `./generated/in_game_wordlist_{LANG}.txt`
- One word per line format for easy loading

**src/level-progression.ts** - Group progression
- Plans short arcs independently of the total requested number of boards
- Groups contain 3, 3, 4, 4, ... boards, capped at 10; the last group may be shorter
- Each group ramps grid size and ends with an explicit boss; word lengths cycle rather than growing indefinitely
- Normal targets are 4–8 letters; occasional bosses reach 9–10 (defaults). Default run: 3,000 unique targets per language
- Spread vocabulary use across lengths; fail explicitly rather than reuse targets or fall back to obscure words
- The next group starts easier; both dimensions and word lengths stay within configured bounds
- See README.md for the output contract and dictionary fallback behavior

**src/generate-boards.ts** - Main board generator
- Coordinates shared level plans with per-language dictionaries and unused-word tracking
- Outputs an array of group entities per language; each group contains its boards
- Generates word hashes using the existing game validation format

### Command Line Parameters

The board generator accepts the following parameters:
- `--seed <string>` - **Required** seed for reproducible random generation
- `--langs <langs>` - Comma-separated languages (default: EN,ES)
- `--min-rows <number>` - Minimum board rows (default: 4)
- `--min-cols <number>` - Minimum board columns (default: 4)
- `--max-rows <number>` - Maximum board rows (default: 16)
- `--max-cols <number>` - Maximum board columns (default: 12)
- `--levels <number>` - Number of levels to generate (default: 3000)
- `--min-length <number>` - Minimum word length (default: 4)
- `--easy-ratio <number>` - Ratio of easy words, 0.0-1.0 (default: 0.7)




### Key Data Structures

**Output representation** (GeneratedBoards.json):
```typescript
Record<string, readonly GroupOutput[]> // keyed by language (EN, ES)

interface GroupOutput {
  group: number; // 1-based group number
  boards: readonly GroupBoardOutput[];
}

interface GroupBoardOutput {
  isBoss: boolean;
  wordLength: number; // actual selected word length
  rows: number;
  cols: number;
  letters: string; // concatenated row-major grid
  contains: Record<string, readonly WordPosition[]>;
}
```

- Derive group size from `boards.length` and board position from its array index.
- `groupBoard` and `groupSize` are internal planning fields and are not serialized.

**Word hash format** (for GeneratedHashes.bytes):
- SHA1 hash of `${LANG}${WORD}${WORD_LENGTH}` (e.g., "ENHELLO5")
- 20 bytes per hash, stored sequentially
- Used for validating player-discovered words

### Dictionary Organization

- `./dicts/` contains word lists for EN and ES languages
- Each language has three categories: `common`, `hard`, `all`
- Optional `dicts/{LANG}_extra.txt` holds local additions, merged into `all` by both generation pipelines via `src/word-overrides.ts`
- Optional `dicts/{LANG}_removed.txt` removes normalized exact words from every category, including EXTRA, hashes and compact lists
- Targets and board `contains` use common words plus EXTRA; hard targets must also belong to that familiar pool
- Broad dictionary words remain accepted unless explicitly removed; never use them as an unreviewed target fallback
- Keep external lists unchanged; regenerate boards, hashes and compact word lists after either overlay changes
- Special files like `mas-frecuentes-*.txt` (Spanish frequency lists)
- `corncob_lowercase.txt` (English common words)
- EOWL dictionary in `./dicts/eowl/` subdirectory

### External Libraries

- `unidecode` - ASCII transliteration for handling accented characters (removes accents for word normalization)

## TypeScript Configuration

**tsconfig.json** - TypeScript compiler configuration
- Target: ES2020 (supports top-level await, BigInt, etc.)
- Module: ESNext (ES modules)
- Module Resolution: bundler
- Strict mode enabled for maximum type safety
- Outputs to `./dist/` directory
- Source maps and declaration files generated

**Type Declarations**
- All TypeScript files export proper interfaces for better IDE support
- Custom interfaces defined for board iterations, levels, and output structures
- Extensive use of readonly modifiers for immutability
- Type-only imports for better tree-shaking

**Testing**
- Comprehensive test suite using Vitest (modern Jest alternative)
- Unit and integration tests cover core generation and group progression
- Tests located in `src/__tests__/`
- High coverage of pure functions and class methods
- Tests verify deterministic behavior and reproducibility

## Important Notes

- Project configured as ES module (package.json has `"type": "module"`)
- Board generation outputs to `./generated/` directory
- All word processing excludes words containing 'ñ'
- Word length constraints: 4 (or --min-length) to max(rows, cols) with absolute max of 16
- The seeded random (MD5-based) ensures reproducible board generation across runs with the same seed
- Easy/hard selection is weighted by group progress; bosses prefer hard words unless --easy-ratio is 1
- TypeScript compilation happens via `npm run build` or `npx tsc`
- Source files are in `src/*.ts`, compiled files in `dist/src/*.js`
- The `--seed` parameter is mandatory for board generation

## Dependency maintenance

- Use Node 26 (`nvm use`) and npm; keep package-lock.json and pnpm-lock.yaml synchronized when dependencies change.
- Run npm audit after upgrades and fix vulnerable transitive packages as well as direct dependencies.
- Respect TypeScript peer compatibility with typescript-eslint; do not force unsupported major upgrades.
- Run npm run build and npm test after generator or dependency changes.
- Preserve deterministic generation for a fixed seed and configuration. Progression changes intentionally change the boards associated with existing seeds.
