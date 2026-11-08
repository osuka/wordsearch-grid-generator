# Test Suite

This directory contains comprehensive unit and integration tests for the word search board generator.

## Test Structure

### Unit Tests

- **random.test.ts** - Tests for SeededRandom class
  - Deterministic sequence generation
  - Seed uniqueness
  - Value range validation
  - Consistent output for known seeds

- **board.test.ts** - Tests for Board class
  - Initialization and preparation
  - Iteration logic
  - Valid placement detection
  - Edge cases (small boards, rectangular boards, different lengths)

- **easing.test.ts** - Tests for easing functions
  - Boundary values (start, end)
  - Smooth progression
  - Range validation

- **cli.test.ts** - Tests for command-line argument parsing
  - Parameter parsing
  - Default values
  - Error handling
  - Help message

- **board-generator.test.ts** - Tests for board generation logic
  - Board dimensions
  - Word placement
  - Category selection
  - Deterministic output
  - Used word tracking

- **extra-words.test.ts** - Local editorial overlays and target eligibility
  - Optional lists, case/accent normalization and deduplication
  - REMOVED precedence over categories and EXTRA, including hashes
  - Broad dictionary validation kept separate from familiar target pools

- **level-progression.test.ts** - Groups and vocabulary distribution
  - 3,000-board progression with short normal words and occasional longer bosses
  - Inventory-aware word lengths and unique-target fallback

### Integration Tests

- **integration.test.ts** - End-to-end workflow tests
  - Complete board generation pipeline
  - Level generation with easing
  - Category distribution
  - Reproducibility across components

## Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

## Test Coverage

The test suite aims for high coverage of:
- Pure functions (100%)
- Class methods (>90%)
- Integration workflows (key paths)

Excluded from coverage:
- Main entry point (generate-boards.ts) - tested via integration
- Configuration files
- Build artifacts

## Writing New Tests

Follow these patterns:

```typescript
import { describe, it, expect } from 'vitest';

describe('MyModule', () => {
  it('should do something specific', () => {
    // Arrange
    const input = 'test';

    // Act
    const result = myFunction(input);

    // Assert
    expect(result).toBe('expected');
  });
});
```

### Best Practices

1. **One assertion per test** - Keep tests focused
2. **Descriptive names** - Test names should explain what they verify
3. **Deterministic** - Tests should not rely on randomness (except when testing randomness with seeds)
4. **Fast** - Unit tests should run in milliseconds
5. **Isolated** - No dependencies between tests
6. **AAA Pattern** - Arrange, Act, Assert

## Debugging Tests

```bash
# Run specific test file
npx vitest run src/__tests__/random.test.ts

# Run tests matching a pattern
npx vitest run -t "should generate deterministic"

# Run with verbose output
npx vitest run --reporter=verbose
```
