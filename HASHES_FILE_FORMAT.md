# GeneratedHashes.bytes File Format

## Binary Format

Sequential SHA1 hashes, 20 bytes each, no delimiters or headers.

```
[Hash 1: 20 bytes][Hash 2: 20 bytes][Hash 3: 20 bytes]...
```

File size = Number of hashes × 20 bytes

## Hash calculation

```
SHA1(LANG + WORD + WORD_LENGTH)
```

- **LANG**: Uppercase language code (`EN`, `ES`)
- **WORD**: Uppercase ASCII word, accents removed (`HELLO`, `CAVEMAN`)
- **WORD_LENGTH**: Length as decimal string (`5`, `7`)

### Examples

- `EN` + `HELLO` + `5` → `SHA1("ENHELLO5")`
- `ES` + `HOLA` + `4` → `SHA1("ESHOLA4")`
- `EN` + `CAVEMAN` + `7` → `SHA1("ENCAVEMAN7")`

## Intended usage

1. Load all hashes into memory at startup
2. Provide a validation function to check if a word exists

## GDScript example implementation

```gdscript
extends Node

var valid_hashes: Dictionary = {}

func load_hash_file(filepath: String) -> void:
    var file = FileAccess.open(filepath, FileAccess.READ)
    if file == null:
        push_error("Cannot open hash file: " + filepath)
        return

    while file.get_position() < file.get_length():
        var hash_bytes = file.get_buffer(20)
        if hash_bytes.size() == 20:
            valid_hashes[hash_bytes.hex_encode()] = true

    file.close()
    print("Loaded ", valid_hashes.size(), " word hashes")

func is_valid_word(lang: String, word: String) -> bool:
    var word_upper = word.to_upper()
    var hash_input = lang + word_upper + str(word.length())

    var ctx = HashingContext.new()
    ctx.start(HashingContext.HASH_SHA1)
    ctx.update(hash_input.to_utf8_buffer())
    var hash_bytes = ctx.finish()

    return valid_hashes.has(hash_bytes.hex_encode())
```

```gdscript
# At game startup
func _ready():
    load_hash_file("res://data/GeneratedHashes.bytes")

# During gameplay
func check_player_word(word: String):
    if is_valid_word("EN", word):
        print("Valid word found: ", word)
        # Award points, etc.
    else:
        print("Not a valid word: ", word)
```

## Notes

- Words must be uppercase before validation
- Accents should be removed (same normalization as used in word generation)
- UTF-8 encoding is used when computing SHA1 hashes
- File size must be a multiple of 20 bytes

