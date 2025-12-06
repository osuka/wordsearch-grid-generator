import type { Increment, Iteration } from './types.js';

// Possible directions for word placement
const INCREMENTS: readonly Increment[] = [
  { dy: 0, dx: 1, c: '→' },
  { dy: 0, dx: -1, c: '←' },
  { dy: 1, dx: 0, c: '↑' },
  { dy: -1, dx: 0, c: '↓' },
  { dy: -1, dx: -1, c: '↖' },
  { dy: -1, dx: 1, c: '↗' },
  { dy: 1, dx: -1, c: '↙' },
  { dy: 1, dx: 1, c: '↘' }
] as const;

export class Board {
  #rows = 0;
  #cols = 0;
  #minLength = 0;
  #board = new Uint8Array(0);
  #total = 0;
  #totalPerLength: number[] = [];
  #iterations: Iteration[] = [];
  #currentIteration = 0;

  /**
   * Prepares all possible word placements for a given board size
   */
  prepare(rows: number, cols: number, minLength: number): void {
    this.#rows = rows;
    this.#cols = cols;
    this.#minLength = minLength;
    this.#iterations = [];
    this.#currentIteration = 0;
    this.#total = 0;
    this.#totalPerLength = [];

    const maxLength = Math.max(rows, cols);

    for (const inc of INCREMENTS) {
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          for (let len = minLength; len <= maxLength; len++) {
            // Discard placements that go out of bounds
            if (i + inc.dy * len > rows || i + inc.dy * len < -1 ||
                j + inc.dx * len > cols || j + inc.dx * len < -1) {
              continue;
            }

            this.#iterations.push({
              row: i,
              col: j,
              dy: inc.dy,
              dx: inc.dx,
              len,
              c: inc.c
            });
          }
        }
      }
    }
  }

  /**
   * Processes the next iteration and calls the callback if a valid placement is found
   * @returns true if there are more iterations to process, false if finished
   */
  iterate(foundCallback: (iter: Iteration) => void): boolean {
    let found = false;

    while (!found && this.#currentIteration < this.#iterations.length) {
      const iter = this.#iterations[this.#currentIteration];
      let row = iter.row;
      let col = iter.col;
      this.#board = new Uint8Array(this.#rows * this.#cols);

      let len = 0;
      while (col >= 0 && row >= 0 && col < this.#cols && row < this.#rows) {
        this.#board[row * this.#cols + col] = 1;
        len++;
        col += iter.dx;
        row += iter.dy;

        if (len === iter.len) {
          found = true;
          this.#total++;
          this.#totalPerLength[len] = (this.#totalPerLength[len] ?? 0) + 1;
          foundCallback(iter);
          break;
        }
      }

      this.#currentIteration++;
    }

    return this.#currentIteration < this.#iterations.length;
  }

  get rows(): number { return this.#rows; }
  get cols(): number { return this.#cols; }
  get total(): number { return this.#total; }
  get totalPerLength(): readonly number[] { return this.#totalPerLength; }
  get board(): Uint8Array { return this.#board; }
}

export default new Board();
