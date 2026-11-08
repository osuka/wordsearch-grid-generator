# Generated vocabulary review

Baseline review of the former `group-validation` output: 6,000 boards in 606 groups per language. This is an editorial review of examples and a complete structural inventory, not a claim that every word has received individual human review.

## Findings

- Both languages have 5,793 boards (96.5%) with word lengths of at least 10, and 5,672 (94.5%) with lengths of at least 12. The new progression resolves the initial four-letter plateau but creates a much longer plateau of unusually long words.
- English has 5,585 boards (93.1%) with no recorded word from EN_common.txt. Spanish has 5,621 (93.7%) with no recorded word from ES_common.txt. Category membership is a diagnostic, not a definitive measure of familiarity.
- The English hard list comes from SAT vocabulary lists. Bosses prefer it, so even early groups test formal vocabulary rather than just visual search skill.
- The length curve eventually demands 14–16 letters. Combined with no target reuse and broad-dictionary fallback, this makes specialist and obscure words inevitable.
- dicts/source.txt explicitly states that the broad English source preferred British spellings and deleted American versions. The current selection inherits that editorial choice.
- The Spanish lists also contain abbreviations, proper-name forms, specialist terms and uncommon variants. Fixing English spellings alone will not address vocabulary quality.
- `contains` records all dictionary matches of the selected length, including accidental filler matches. The output does not identify the originally placed target, so an inventory cannot reliably distinguish that target from incidental matches.

## Familiar alternatives

English candidates already present in the broad dictionary include ELEPHANT, MOUNTAIN, BIRTHDAY, SANDWICH, NOTEBOOK, COMPUTER, SUNSHINE, KANGAROO, ADVENTURE and BUTTERFLY. Spanish candidates include VENTANA, ESTRELLA, CAMISETA, AVENTURA, CHOCOLATE, MARIPOSA, ELEFANTE and BIBLIOTECA. These can provide a visual search challenge without requiring specialist vocabulary.

SUNSHINE and KANGAROO are absent from EN_common.txt; MARIPOSA and ELEFANTE are absent from ES_common.txt. Consequently, treating existing common-category membership as a complete definition of familiar vocabulary would discard useful targets. A curated target list should add these back explicitly.

## Recommended generation policy

1. Separate an approved target vocabulary from the broad acceptance dictionary. Preserve acceptance of legitimate incidental words, including VAPE.
2. Select ordinary, familiar words for normal boards. Use only reviewed familiar words for bosses; increase search difficulty through grid size and placement rather than SAT vocabulary.
3. Keep normal word lengths mostly around 4–8 letters, with occasional familiar 9–10-letter challenges. Do not increase length indefinitely. Longer familiar exceptions can be curated deliberately.
4. Prefer internationally familiar English vocabulary and US spellings for region-sensitive targets, while continuing to accept valid British spellings. Do not mechanically replace every -ise or -our spelling; review the whole word.
5. Keep editable per-language target allowlists and exclusions outside the externally sourced lists. Exclude proper names, abbreviations, malformed compounds, archaic forms and specialist terms from targets.
6. Choose explicitly between a smaller campaign with unique familiar targets and a 6,000-board campaign with spaced repeats. Never silently fall back to obscure dictionary entries to meet a board count.
7. Consider recording the intended target separately if the consumer needs to distinguish a curated goal from incidental valid words.

## Implemented policy and verification

The default is now 3,000 boards per language, with no repeated targets. Targets and recorded board goals use common words plus local EXTRA additions, after applying REMOVED. Unreviewed broad-dictionary entries cannot enter via fallback. The broad dictionary still validates legitimate discoveries unless explicitly removed.

- [English removals](../dicts/EN_removed.txt): 289 editorial entries.
- [Spanish removals](../dicts/ES_removed.txt): 120 editorial entries.
- Normal boards stay within 4–8 letters; occasional bosses use 9–10.
- Scarcity-aware length selection preserves variety through the end of the run.
- Both output pipelines use the same normalization and removal rules. Removals win over EXTRA additions and are absent from validation hashes and compact lists.

Regenerated with seed `group-validation`. Verified 3,000 unique placed targets in 306 groups per language, all recorded word paths, and hash/compact-list agreement. Both languages have 2,706 boards (90.2%) with 4–8-letter words and 294 (9.8%) with 9–10-letter words. The final 100 boards in each language still cover every length from 4 to 10. The external source dictionaries are unchanged.

| Word length | English boards | Spanish boards |
|---|---:|---:|
| 4 | 542 | 207 |
| 5 | 586 | 531 |
| 6 | 588 | 674 |
| 7 | 548 | 756 |
| 8 | 442 | 538 |
| 9 | 187 | 222 |
| 10 | 107 | 72 |

The examples below are historical positions from the former 6,000-board run; they are not positions in the regenerated output. The removal lists and common-word policy remain editable editorial decisions, not a guarantee that every source word is universally familiar.

## Reviewed examples

Positions below are 1-based. These are editorial recommendations, not statements that rejected words are invalid dictionary entries.

### EN

| Word | Group / board | Review |
|---|---|---|
| ENDUE | 4 / 3 | Too uncommon for ordinary play |
| ASCETIC | 5 / 5 | Literary or specialist vocabulary; avoid as a normal target |
| AUSPICES | 7 / 6 | Formal vocabulary; avoid as an early boss target |
| OBDURATE | 8 / 6 | Obscure vocabulary; replace with a familiar challenge |
| INDEMNIFY | 11 / 8 | Legal or financial vocabulary; avoid as an early boss target |
| CONGRUITY | 12 / 8 | Abstract and uncommon; avoid as an early boss target |
| SPHYGMOMANOMETER | 109 / 10 | Specialist medical terminology; exclude from target selection |
| BIREFRINGENCE | 358 / 7 | Specialist physics terminology; exclude from target selection |
| SULPHONAMIDES | 355 / 10 | Specialist medical terminology; spelling also varies by region |
| PEREGRINATIONS | 107 / 6 | Uncommon literary vocabulary; exclude from normal targets |
| GUTTERSNIPES | 107 / 1 | Dated vocabulary; exclude from normal targets |
| NEUTRALISATION | 106 / 5 | Prefer NEUTRALIZATION if this word is retained; still long and abstract |
| DEMILITARISATION | 106 / 10 | Long, formal vocabulary; changing spelling alone does not solve difficulty |
| HYPOGLYCAEMIA | 357 / 7 | Medical vocabulary and region-sensitive spelling; exclude from normal targets |
| ANAESTHETIST | 359 / 3 | Region-sensitive medical vocabulary; prefer more everyday targets |
| CONSERVATOIRE | 359 / 4 | Less internationally accessible choice; prefer more everyday targets |
| NECROPHILIAC | 359 / 2 | Unpleasant specialist subject matter; unsuitable as a casual target |
| SELFRESPECTING | 107 / 4 | Flattened multiword or hyphenated form; exclude from normal targets |
| EVERINCREASING | 108 / 4 | Flattened multiword or hyphenated form; exclude from normal targets |
| CROSSSECTION | 358 / 2 | Flattened multiword or hyphenated form; exclude from normal targets |
| AMIR | 2 / 1 | Valid dictionary form but not an intuitive everyday target; incidental match |
| MORT | 9 / 1 | Unfamiliar dictionary form; incidental match |

### ES

| Word | Group / board | Review |
|---|---|---|
| SRTA | 2 / 1 | Abbreviation, not a full everyday word; exclude from targets |
| CELIA | 4 / 3 | Proper-name form; exclude from ordinary targets |
| ALNO | 7 / 2 | Uncommon vocabulary; incidental match |
| ORTO | 7 / 2 | Potentially confusing regional or technical meaning; avoid as a normal target |
| GEROPSIQUIATRICO | 106 / 9 | Specialist medical vocabulary; exclude from normal targets |
| ANQUIALMENDRADO | 354 / 10 | Highly obscure vocabulary; exclude from normal targets |
| ESPLENOMEGALIA | 355 / 5 | Specialist medical vocabulary; exclude from normal targets |
| FRANELOGRAFO | 107 / 2 | Specialist equipment vocabulary; exclude from normal targets |
| SUPERHETERODINO | 353 / 9 | Specialist electronics vocabulary; exclude from normal targets |
| DESCONHORTAR | 358 / 1 | Unfamiliar vocabulary; exclude from normal targets |
| DESPAVESADERAS | 358 / 4 | Highly obscure vocabulary; exclude from normal targets |
| COMPREHENDER | 356 / 3 | Unfamiliar variant; prefer standard everyday COMPRENDER |
| SUPERMERCADO | 356 / 2 | Familiar despite its length; suitable as an occasional long challenge |
| GARGANTA | 12 / 6 | Familiar vocabulary; suitable for normal play |
