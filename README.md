# Word search grid generator

## Inputs

### Dictionaries

Input dictionaries must be in stored in the [dicts](./dicts/) folder, named as `{LANG}_{CATEGORY}.txt`, for categories 'common', 'hard', and 'all'.

These dictionaries are built from various sources, the file [source.txt](./dicts/source.txt) details this

### Parameters

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `--seed` | `<string>` | Seed string for random generation (mandatory) |  |
| `--langs` | `<langs>` | Comma-separated list of languages | `EN,ES` |
| `--min-rows` | `<number>` | Minimum number of rows | `4` |
| `--min-cols` | `<number>` | Minimum number of columns | `4` |
| `--max-rows` | `<number>` | Maximum number of rows | `16` |
| `--max-cols` | `<number>` | Maximum number of columns | `12` |
| `--levels` | `<number>` | Number of levels to generate | `7999` |
| `--min-length` | `<number>` | Minimum word length | `4` |
| `--easy-ratio` | `<number>` | Ratio of easy words (0.0-1.0) | `0.7` |

## Running

```sh
# Build and generate boards (requires --seed parameter)
npm run boards -- --seed myCustomSeed

# Show help
npm run boards -- --help

# Custom configuration examples
npm run boards -- --seed myCustomSeed --langs EN --levels 100
npm run boards -- --seed myCustomSeed --easy-ratio 0.5 --levels 1000
npm run boards -- --seed myCustomSeed --max-rows 20 --max-cols 15 --min-length 5
```

This will invoke [generate-boards](./src/generate-boards.ts) which generates word search puzzle boards.

### Word Selection

Words are selected from three categories in the dictionary files:
- **common**: Easy, frequently used words
- **hard**: More difficult, less common words
- **all**: Fallback when specific categories are exhausted

The `--easy-ratio` parameter controls the distribution. For example, `0.7` means 70% of levels will use words from the "common" category and 30% from "hard". This mix is randomized throughout all levels (using the provided seed), rather than having all easy levels followed by all hard levels.

### Hashed Word List Generation

All dictionaries are read and a list of 20-byte SHA1 hashes is built for each word in each language of a supported length using the format `hash(lang+word+wordlength)` (e.g., "ENHELLO5").
- The list of possible word hashes is stored in `./output/GeneratedHashes.bytes`
- This is loaded at runtime and used instead of having the actual dictionaries be a part of the app

### Board Generation Process

1. Each board is initialized with random letters
2. A word length is chosen that fits in the board size
3. A word of that length is selected from the dictionary based on the easy/hard ratio
4. The word is placed at a random valid position and direction
5. A brute force search finds all other dictionary words that exist in the board
6. A board structure is created containing:
   - Board dimensions (rows, cols)
   - Letter grid (concatenated string)
   - All dictionary words found in the board with their positions and directions

### Output Files

The script generates two files in the `./output/` directory:
- `GeneratedBoards.json` - All board data for all languages
- `GeneratedHashes.bytes` - Binary file of SHA1 hashes for word validation

Example GeneratedBoards:
```json
{
  "EN": [
    {
      "rows": 5,
      "cols": 5,
      "letters": "STWVFBIJIYEPOSTGATBCORFFG",
      "contains": {
        "POST": [
          {
            "x": 1,
            "y": 2,
            "dx": 1,
            "dy": 0
          }
        ]
      }
    },
    ...
  ],
  "ES": [
    {
      "rows": 5,
      "cols": 5, 
      "letters": "ABCPNUKIKEWQMCNKQVKAARYVX",
      "contains": {
        "NENA": [
          {
            "x": 4,
            "y": 0,
            "dx": 0,
            "dy": 1
          }
        ]
      }
    },
    ...
  ]
}
```
## Development

```sh
# Install dependencies
npm install

# Lint code
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Build (clean, lint, and compile TypeScript)
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui

# Generate test coverage report
npm run test:coverage
```

### Project Structure

```
.
├── src/
│   ├── __tests__/            # Unit and integration tests
│   ├── board.ts              # Board iteration engine (class-based)
│   ├── board-generator.ts    # Core board generation logic
│   ├── cli.ts                # Command-line argument parsing
│   ├── easing.ts             # Easing functions for level progression
│   ├── file-writer.ts        # File I/O operations
│   ├── generate-boards.ts    # Main entry point
│   ├── random.ts             # Seeded random number generator
│   ├── types.ts              # TypeScript type definitions
│   └── word-loader.ts        # Dictionary loading logic
├── dicts/                    # Word dictionaries by language and category
├── generated/                # Generated board files (created by build)
├── dist/                     # Compiled JavaScript (created by TypeScript compiler)
└── vitest.config.ts          # Test configuration
```

### Testing

The project includes comprehensive unit and integration tests using Vitest:

- **41 test cases** covering all core functionality
- Tests for deterministic random generation
- Board placement logic validation
- Integration tests for complete workflows
- See [src/__tests__/README.md](src/__tests__/README.md) for details
