# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a word search puzzle board generator written in TypeScript that creates boards with hidden words for multiple languages (EN, ES). The tool generates boards of varying sizes, places target words in them, and produces JSON board data along with SHA1 hashes for word validation.

The project uses TypeScript for type safety and better code maintainability. All source files are in the `src/` directory and compile to JavaScript in the `dist/` directory. The generator supports configurable difficulty through an easy/hard word ratio parameter.

The codebase follows modern 2025 TypeScript best practices with comprehensive test coverage using Vitest.

## Common Commands

### Building and Setup
```bash
npm install                    # Install dependencies
npm run build                  # Clean, lint, and compile TypeScript (removes generated/ and dist/)
```

### Board Generation
```bash
npm run boards -- --seed myCustomSeed                    # Generate word search boards (required --seed parameter)
npm run boards -- --seed test --langs EN --levels 100    # Generate 100 English boards
npm run boards -- --seed test --easy-ratio 0.5           # 50/50 mix of easy and hard words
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
- Currently uses easeOutQuad for board size distribution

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

**src/generate-boards.ts** - Main orchestration
- Entry point that coordinates all modules
- Clean, readable workflow

**src/generate-compact-wordlists.ts** - Compact wordlist generator
- Generates simplified word lists for in-game word validation
- Reads all dictionaries (common, hard, all) for each language
- Filters and normalizes words (removes accents, converts to uppercase)
- Outputs consolidated text files to `./generated/in_game_wordlist_{LANG}.txt`
- One word per line format for easy loading

**src/generate-boards.ts** - Main board generator
- Generates configurable number of levels (default 7999) with board sizes from 4x4 to 16x12 using easing functions
- Uses seeded random (MD5-based) for reproducible board generation
- Configurable easy/hard word ratio (default 0.7 = 70% easy, 30% hard)
- Reads words from `./dicts/{LANG}_{category}.txt` files (categories: common, hard, all)
- For each level:
  1. Randomly determines if level uses easy (common) or hard words based on `--easy-ratio`
  2. Randomly selects word length based on board dimensions
  3. Chooses unused word from the appropriate dictionary category
  4. Uses board.ts to find all valid placements
  5. Randomly places the target word
  6. Fills remaining cells with random letters
  7. Validates and records all dictionary words that appear at the target word length
- Outputs to `./generated/GeneratedBoards.json`
- Also generates SHA1 hashes of all possible words to `./generated/GeneratedHashes.bytes`

### Command Line Parameters

The board generator accepts the following parameters:
- `--seed <string>` - **Required** seed for reproducible random generation
- `--langs <langs>` - Comma-separated languages (default: EN,ES)
- `--min-rows <number>` - Minimum board rows (default: 4)
- `--min-cols <number>` - Minimum board columns (default: 4)
- `--max-rows <number>` - Maximum board rows (default: 16)
- `--max-cols <number>` - Maximum board columns (default: 12)
- `--levels <number>` - Number of levels to generate (default: 7999)
- `--min-length <number>` - Minimum word length (default: 4)
- `--easy-ratio <number>` - Ratio of easy words, 0.0-1.0 (default: 0.7)




### Key Data Structures

**Board representation** (from generate-boards.js output):
```javascript
{
  rows: number,
  cols: number,
  letters: string,           // concatenated row-major grid
  contains: {
    "WORD": [{x, y, dx, dy}] // all found dictionary words and their positions
  }
}
```

**Word hash format** (for GeneratedHashes.bytes):
- SHA1 hash of `${LANG}${WORD}${WORD_LENGTH}` (e.g., "ENHELLO5")
- 20 bytes per hash, stored sequentially
- Used for validating player-discovered words

### Dictionary Organization

- `./dicts/` contains word lists for EN and ES languages
- Each language has three categories: `common`, `hard`, `all`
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
- 41 test cases covering unit and integration scenarios
- Tests located in `src/__tests__/`
- High coverage of pure functions and class methods
- Tests verify deterministic behavior and reproducibility

## Important Notes

- Project configured as ES module (package.json has `"type": "module"`)
- Board generation outputs to `./generated/` directory
- All word processing excludes words containing 'ñ'
- Word length constraints: 4 (or --min-length) to max(rows, cols) with absolute max of 16
- The seeded random (MD5-based) ensures reproducible board generation across runs with the same seed
- Easy/hard word distribution is randomized throughout levels, not sequential (all easy then all hard)
- TypeScript compilation happens via `npm run build` or `npx tsc`
- Source files are in `src/*.ts`, compiled files in `dist/src/*.js`
- The `--seed` parameter is mandatory for board generation
