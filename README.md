# Word search grid generator

## Inputs

### Dictionaries

Input dictionaries must be in stored in the [dicts](./dicts/) folder, named as `{LANG}_{CATEGORY}.txt`, for categories 'common', 'hard', and 'all'.

These dictionaries are built from various sources, the file [source.txt](./dicts/source.txt) details this

### Local word overrides

Keep the externally sourced dictionaries unchanged. Maintain editorial changes in:

- `dicts/{LANG}_extra.txt`: familiar additions, such as `vape` in English.
- `dicts/{LANG}_removed.txt`: exact words to exclude, such as `obdurate` or `esplenomegalia`.

Both files are optional. Use one word per line; blank lines and lines starting with `#` are ignored. Case and accents are normalized. Entries containing ñ or non-letter characters are excluded. Lists are deduplicated. Removals take precedence over additions and apply to every dictionary category, targets, recorded board matches, validation hashes and compact word lists. Removing a word means the game will no longer accept it after its validation data is refreshed.

The initial removal lists are editorial seed lists, not an exhaustive classification of the external dictionaries. Add more entries as the vocabulary is reviewed. The target policy below also prevents unreviewed broad-dictionary entries from being selected just because they are not explicitly banned.

After editing either file, regenerate both outputs and copy the updated data into the game:

```sh
npm run boards -- --seed group-validation
npm run packwords
```

### Parameters

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `--seed` | `<string>` | Seed string for random generation (mandatory) |  |
| `--langs` | `<langs>` | Comma-separated list of languages | `EN,ES` |
| `--min-rows` | `<number>` | Minimum number of rows | `4` |
| `--min-cols` | `<number>` | Minimum number of columns | `4` |
| `--max-rows` | `<number>` | Maximum number of rows | `16` |
| `--max-cols` | `<number>` | Maximum number of columns | `12` |
| `--levels` | `<number>` | Number of levels to generate | `3000` |
| `--min-length` | `<number>` | Minimum word length | `4` |
| `--easy-ratio` | `<number>` | Ratio of easy words (0.0-1.0) | `0.7` |

## Running

### Generate Boards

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

### Generate Compact Wordlists

```sh
# Generate simplified wordlist files for in-game use
npm run packwords
```

This will invoke [generate-compact-wordlists](./src/generate-compact-wordlists.ts) which creates consolidated text files containing all valid words from the dictionaries. These files can be used for in-game word validation or other purposes where a simple list of all valid words is needed.

### Word Selection

Targets are selected only from the existing `common` dictionary plus local `EXTRA` additions, after applying `REMOVED`. The harder target pool is the intersection of these familiar words with the external `hard` list. `--easy-ratio` biases selection within these pools; it never enables an unreviewed broad-dictionary fallback. Bosses favor the harder familiar pool, falling back to other familiar words where necessary.

The broad `all` dictionary remains available for accepting valid player discoveries, minus removals. Board `contains` lists only familiar eligible matches of the selected length; incidental obscure words are not presented as goals. All nonremoved valid words remain in the validation hashes and compact word lists, including legitimate discoveries not listed in `contains`.

Targets are never reused within a language/run. The default is 3,000 boards. Generation checks vocabulary capacity and fails with guidance to reduce `--levels` or add reviewed extra words if the requested number cannot be met. It never fills a quota with obscure targets.

### Groups and progression

Each language contains an ordered array of group entities. Each group has a 1-based `group` number and a `boards` array. Boards include `isBoss` and the actual `wordLength`, alongside dimensions, letters and word positions.

Groups have 3, 3, 4, 4, 5, 5, ... boards, capped at 10. `--levels` still counts individual boards; a partial final group contains only the remaining boards and ends with a boss. Derive group size from `group.boards.length` and display progress as `(boardIndex + 1) / group.boards.length`. Group metadata is not repeated on individual boards.

This replaces the previous flat board arrays. Consumers should read `data[language][groupIndex].boards[boardIndex]`.

The first default group is 4×4 with four-letter words, 5×5 with five-letter words, then a 6×6 boss with six-letter words. Group openings cycle between short and medium lengths instead of permanently drifting upward. Normal boards use 4–8-letter targets; bosses occasionally reach 9–10 letters. Grid peaks still grow every two groups, bounded by the configured dimensions, and late groups retain easier openings.

These length bounds use the default `--min-length 4`; an explicitly higher minimum raises the ceiling as necessary, up to 16. Lengths must fit the grid. The plan is shared across languages, while actual lengths depend on remaining familiar words. Selection prefers the planned length but penalizes depleted length pools, spreading vocabulary use across the run rather than exhausting medium words early. Ties prefer longer words. A boss's word may be shorter than planned when vocabulary is limited; its grid remains the group's largest.

Seeds remain reproducible for the same inputs, dictionaries and generator version. This progression change intentionally produces different boards from earlier versions. Scoring and game presentation remain the responsibility of the consuming game.

### Hashed Word List Generation

While generating the boards, all dictionaries are read and a list of 20-byte SHA1 hashes is built for each word in each language of a supported length using the format `hash(lang+word+wordlength)` (e.g., "ENHELLO5").
- The list of possible word hashes is stored in `./generated/GeneratedHashes.bytes`
- This is loaded at runtime and used instead of having the actual dictionaries be a part of the app

> This is an alternative to using the 'compact word lists' generated by [generate-compact-wordlists](./src/generate-compact-wordlists.ts) 

### Board Generation Process

1. Plan groups with increasing grid dimensions, word lengths and final bosses.
2. Select an unused word at the planned length, falling back when the dictionary requires it.
3. Fill the grid with random letters and place the target at a valid random position.
4. Find all familiar eligible words of the selected length in the grid.
5. Write board dimensions, letters, word positions and group metadata.

### Output Files

The board generation script generates three files in the `./generated/` directory:
- `GeneratedBoards.json` - Formatted board data for inspection
- `GeneratedBoards.minimized.json` - The same board data without formatting whitespace, for consumption by the game
- `GeneratedHashes.bytes` - Binary file of SHA1 hashes for word validation

The compact wordlist generation script generates:
- `in_game_wordlist_EN.txt` - All valid English words (one per line)
- `in_game_wordlist_ES.txt` - All valid Spanish words (one per line)

Example GeneratedBoards (a one-board campaign):
```json
{
  "EN": [
    {
      "group": 1,
      "boards": [
        {
          "rows": 6,
          "cols": 6,
          "isBoss": true,
          "wordLength": 6,
          "letters": "PUZZLEABCDEFGHIJKLMNOPQRSTUVWXYZABCD",
          "contains": {
            "PUZZLE": [{ "x": 0, "y": 0, "dx": 1, "dy": 0 }]
          }
        }
      ]
    }
  ]
}
```

## Development

```sh
# Use the project Node version and install locked dependencies
nvm use
npm ci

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
│   ├── __tests__/                   # Unit and integration tests
│   ├── board.ts                     # Board iteration engine (class-based)
│   ├── board-generator.ts           # Core board generation logic
│   ├── cli.ts                       # Command-line argument parsing
│   ├── easing.ts                    # Mathematical easing utilities
│   ├── level-progression.ts         # Group planning and difficulty arcs
│   ├── file-writer.ts               # File I/O operations
│   ├── generate-boards.ts           # Main entry point for board generation
│   ├── generate-compact-wordlists.ts # Compact wordlist generator
│   ├── random.ts                    # Seeded random number generator
│   ├── types.ts                     # TypeScript type definitions
│   ├── word-loader.ts               # Dictionary and familiar-target pools
│   └── word-overrides.ts            # Local EXTRA and REMOVED word lists
├── dicts/                    # Word dictionaries by language and category
├── generated/                # Generated board files (created by build)
├── dist/                     # Compiled JavaScript (created by TypeScript compiler)
└── vitest.config.ts          # Test configuration
```

### Testing

The project includes comprehensive unit and integration tests using Vitest:

- Unit and integration tests covering core functionality and group progression
- Tests for deterministic random generation
- Board placement logic validation
- Integration tests for complete workflows
- See [src/__tests__/README.md](src/__tests__/README.md) for details

### Dependency security

Node 26 is required. The toolchain uses Vitest 5 and TypeScript 6; TypeScript 7 is currently outside the ESLint parser's supported peer range. Both lockfiles include the dependency refresh. A temporary `minimatch` override selects 11.0.1 or later because ESLint's transitive 10.x range is affected by [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249). Remove the override once upstream ranges include a patched release. Keep npm `overrides` and the overrides in `pnpm-workspace.yaml` aligned.

Run `npm audit`, `npm run build` and `npm test` when upgrading dependencies.
