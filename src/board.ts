export interface Increment {
  dy: number;
  dx: number;
  c: string;
}

export interface Iteration {
  row: number;
  col: number;
  dy: number;
  dx: number;
  len: number;
  c: string;
}

// possible directions
const increments: Increment[] = [
  { dy: 0, dx: 1, c: '→' },
  { dy: 0, dx: -1, c: '←' },
  { dy: 1, dx: 0, c: '↑' },
  { dy: -1, dx: 0, c: '↓' },

  { dy: -1, dx: -1, c: '↖' },
  { dy: -1, dx: 1, c: '↗' },
  { dy: 1, dx: -1, c: '↙' },
  { dy: 1, dx: 1, c: '↘' }
];

const boardModule = {
  rows: 0 as number,
  cols: 0 as number,
  minLength: 0 as number,
  board: new Uint8Array(0) as Uint8Array,
  total: 0 as number,
  totalPerLength: [] as number[],
  prepare: function (_rows: number, _cols: number, _minLength: number): void { },
  iterate: function (_foundCallback: (iter: Iteration) => void): boolean { return false; }
};

// we build a list of all possible iterations to try
let iterations: Iteration[] = [];
let currentIteration = 0;

boardModule.prepare = function prepare(rows: number, cols: number, minLength: number): void {
  boardModule.rows = rows;
  boardModule.cols = cols;
  boardModule.minLength = minLength;
  iterations = [];
  currentIteration = 0;
  boardModule.total = 0;
  boardModule.totalPerLength = [];

  for (let x = 0; x < increments.length; x++) {
    for (let i = 0; i < boardModule.rows; i++) {
      for (let j = 0; j < boardModule.cols; j++) {
        for (let len = minLength; len <= Math.max(boardModule.rows, boardModule.cols); len++) {
          const inc = increments[x];
          // discard obvious ones
          if (i + inc.dy * len > boardModule.rows || i + inc.dy * len < -1 ||
            j + inc.dx * len > boardModule.cols || j + inc.dx * len < -1) {
            continue;
          }
          // schedule possible sequences that need to be further verified as valid
          iterations.push({ row: i, col: j, dy: inc.dy, dx: inc.dx, len: len, c: inc.c });
        }
      }
    }
  }
};

// processes the next iteration until something is found or there are no more iterations
// returns true there are more or false if it's finished
//
// every time a valid sequence is found, foundCallback is called with {row, col, dx, dy, len, c}
// (c can be used for drawing, it's a unicode arrow in the direction (dy,dx))
//
boardModule.iterate = function iterate(foundCallback: (iter: Iteration) => void): boolean {
  let found = false;

  while (!found && currentIteration < iterations.length) {
    // Test this iteration
    const iter = iterations[currentIteration];
    let row = iter.row;
    let col = iter.col;
    boardModule.board = new Uint8Array(boardModule.rows! * boardModule.cols!);

    let len = 0;
    while (col >= 0 && row >= 0 && col < boardModule.cols! && row < boardModule.rows!) {
      boardModule.board[row * boardModule.cols! + col] = 1;
      len++;
      col += iter.dx;
      row += iter.dy;
      if (len === iter.len) {
        found = true;
        boardModule.total!++;
        boardModule.totalPerLength[len] = boardModule.totalPerLength[len] ? boardModule.totalPerLength[len] + 1 : 1;
        foundCallback(iter);
        break;
      }
    }

    currentIteration++;
  }

  return currentIteration < iterations.length;
};

export default boardModule;
