# Word search grid generator

## Inputs

### Dictionaries

Input dictionaries must be in stored in the [dicts](./dicts/) folder, named as `{LANG}_{CATEGORY}.txt`, for categories 'common', 'hard', and 'all'.

These dictionaries are built from various sources, the file [source.txt](./dicts/source.txt).txt details this

### Parameters

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `--seed` | `<string>` | Seed string for random generation (mandatory) |  |
| `--langs` | `<langs>` | Comma-separated list of languages | `EN,ES` |
| `--min-rows` | `<number>` | Minimum number of rows | `4` |
| `--min-cols` | `<number>` | Minimum number of columns | `4` |
| `--max-rows` | `<number>` | Maximum number of rows | `16` |
| `--max-cols` | `<number>` | Maximum number of columns | `12` |
| `--levels` | `<number>` | Number of levels to generate | `999` |
| `--min-length` | `<number>` | Minimum word length | `4` |
  
## Running

```sh
npm run boards

# also:
npm run -- boards --help
```

This will invoke [generate-boards](./src/generate-boards.ts) given a list of board sizes, it outputs a structure that represents a list of "boards" (grids for word search).

* Hashed word list generation
    * All dictionaries are read and a list of 20-byte hashes is built for each word in each language of a supported length (hash(lang+word+wordlength))
        * The list of possible word hashes is stored in a binary file called `GeneratedHashes.bytes`
        * This is loaded at runtime and used instead of having the actual dictionaries be a part of the app

* Board generation
    * Each boards is randomized with letters
    * A "word length" is chosen that fits in the board size
    * A word of that length is selected from the dictionary
    * Word is added to the grid, writing over the random letters
    * A brute force search is performed of all possible words in the board to find any other words that may exist in it in addition to the one we just added
    * A "board" structure is formed that will hold
        * board size, word length
        * an array of letters in ASCII (Uint8Array)
        * all the words that it contains of the given length
            * The first one will be the target one, but any other one found will be added too
            * For each word the actual word is given and then the start point in the grid and the direction (in +1, -1, 0 for each axis)

The output of this script is intended to be the basis for the game.
* GeneratedHashes_{LANG}.bytes
* GeneratedBoards_{LANG}.json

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
## Experiments

To help with quickly verifying when a word selected is an actual word from the accepted ones, I found the loading of dictionaries in traditional structures very slow. I wanted also to somewhat hide the list of words in use.

```sh
npm run packwords
npm run packbloom
npm run packtrie
npm run packregex
```

[generate-compact-wordlists](./src/generate-compact-wordlists.ts) creates a file called `in_game_wordlist_${lang}.txt` that contains in upper case all the known words between 4 and 16 characters, using as source dictionary files placed in the folder [dicts](./dicts/).

[generate-bloom](./src/generate-bloom.ts) generates a bloom filter structure populated with the known words created by generate-compact-wordlists.

[generate-regex](./src/generate-regex.ts) and [generate-trie](./src/generate-trie.ts) generate prefix trees to do the lookup, one using a trie structure and one dumping the trie as a regex.
