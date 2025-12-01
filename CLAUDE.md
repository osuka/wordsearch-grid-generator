# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a word search puzzle board generator written in TypeScript that creates boards with hidden words for multiple languages (EN, ES). The tool generates boards of varying sizes, places target words in them, and produces several output formats including JSON boards and optimized dictionary data structures.

The project uses TypeScript for type safety and better code maintainability. All source files are in the `src/` directory and compile to JavaScript in the `dist/` directory.

## Common Commands

### Building and Setup
```bash
npm install                    # Install dependencies
npm run compile                # Compile TypeScript to JavaScript (outputs to dist/)
npm run build                  # Clean and compile everything (removes generated/ and dist/)
```

### Board Generation
```bash
npm run boards                 # Compile TypeScript and generate word search boards (outputs to ../Assets/Resources/)
```

### Dictionary Optimization
The project experiments with different data structures to optimize dictionary storage:

```bash
npm run packwords              # Compile and generate compact wordlists (to generated/in_game_wordlist_*.txt)
npm run packbloom              # Compile and generate Bloom filter representation (to generated/GeneratedBloom_*.bytes)
npm run packtrie               # Compile and generate compressed trie structure (to generated/GeneratedTrie_*.gz)
npm run packregex              # Compile and generate regex-based representation
```

Note: All npm scripts automatically compile TypeScript before running. Dictionary packing commands require the wordlists to be generated first via `npm run packwords`.

### TypeScript Development
```bash
npx tsc --watch                # Watch mode for continuous compilation
npx tsc --noEmit              # Type-check without emitting files
```

### Linting
```bash
npx eslint <file>              # Lint specific file using ESLint 9+ flat config
```

## Architecture

### Core Board Generation System

**src/board.ts** - The board iteration engine
- Written in TypeScript with exported interfaces (`Increment`, `Iteration`)
- Defines 8 possible directions for word placement (horizontal, vertical, diagonal)
- `prepare(rows, cols, minLength)` - Initializes all possible word positions and lengths
- `iterate(foundCallback)` - Processes each possible word placement position sequentially
- Uses Uint8Array to represent which cells are occupied by the current word being tested
- Pre-calculates all valid iterations upfront rather than generating them on-demand

**src/generate-boards.ts** - Main board generator
- Generates 999 levels with board sizes from 4x4 to 16x12 using easing functions
- Uses seeded random (MD5-based) for reproducible board generation
- Reads words from `./dicts/{LANG}_{category}.txt` files (categories: common, hard, all)
- For each level:
  1. Randomly selects word length based on board dimensions
  2. Chooses unused word from dictionary
  3. Uses board.js to find all valid placements
  4. Randomly places the target word
  5. Fills remaining cells with random letters
  6. Validates no unintended dictionary words appear at the same length
- Outputs to `../Assets/Resources/GeneratedBoards.json` (Unity format)
- Also generates SHA1 hashes of all possible words to `../Assets/Resources/GeneratedHashes.bytes`

### Dictionary Processing Pipeline

**src/generate-compact-wordlists.ts** - First step in dictionary optimization
- TypeScript implementation with proper type annotations
- Reads all categories (common, hard, all) for each language
- Filters words: removes ñ, enforces 4-16 character length
- Normalizes with unidecode and converts to uppercase
- Outputs to `./generated/in_game_wordlist_{LANG}.txt`
- This file is the input for all other packing strategies

**src/generate-bloom.ts** - Bloom filter generation
- TypeScript implementation with custom type declarations for bloomfilter.js
- Creates probabilistic data structure for word lookup
- Configurable false positive rate (default: 0.000001)
- Calculates optimal bits (m) and hash functions (k) based on word count
- Outputs binary format to `./generated/GeneratedBloom_{LANG}.bytes`

**src/generate-trie.ts** - Prefix tree generation
- Uses `compact-prefix-tree` library with custom type declarations
- Serializes trie structure to JSON and compresses with gzip
- Outputs to `./generated/GeneratedTrie_{LANG}.gz`

**src/generate-regex.ts** - Regex generation
- Uses `radix-tree` library that generates tries and regexes from them
- Serializes trie structure to a REGEX per word length
- Outputs to `./generated/GeneratedRegex_{LANG}_{WORDLENGTH}.txt`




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

- `./lib/radix-tree-js/` - Radix tree implementation (not actively used in main scripts)
- `./lib/bloomfilter.js/` - Custom Bloom filter implementation
- `unidecode` - ASCII transliteration for handling accented characters
- `compact-prefix-tree` - Trie data structure

## TypeScript Configuration

**tsconfig.json** - TypeScript compiler configuration
- Target: ES2020 (supports top-level await, BigInt, etc.)
- Module: ESNext (ES modules)
- Module Resolution: bundler
- Strict mode enabled for maximum type safety
- Outputs to `./dist/` directory
- Source maps and declaration files generated

**Type Declarations**
- `lib/bloomfilter.js/bloomfilter.d.ts` - Custom types for local Bloom filter library
- `lib/radix-tree-js/radix-tree.d.ts` - Custom types for local radix tree library
- `src/types/compact-prefix-tree.d.ts` - Custom types for compact-prefix-tree package
- All TypeScript files export proper interfaces for better IDE support

## Important Notes

- Project configured as ES module (package.json has `"type": "module"`)
- Board generation outputs to `../Assets/Resources/` (Unity project structure)
- All word processing excludes words containing 'ñ'
- Word length constraints: 4 to max(rows, cols) with absolute max of 16
- The seeded random ensures reproducible board generation across runs
- Dictionary packing requires running `npm run packwords` first to generate source wordlists
- TypeScript compilation is automatic when running npm scripts
- Source files are in `src/*.ts`, compiled files in `dist/src/*.js`
