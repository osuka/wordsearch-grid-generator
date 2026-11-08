export interface Increment {
  readonly dy: number;
  readonly dx: number;
  readonly c: string;
}

export interface Iteration {
  readonly row: number;
  readonly col: number;
  readonly dy: number;
  readonly dx: number;
  readonly len: number;
  readonly c: string;
}

export interface WordPosition {
  readonly x: number;
  readonly y: number;
  readonly dx: number;
  readonly dy: number;
}

export interface BoardOutput {
  readonly rows: number;
  readonly cols: number;
  readonly letters: string;
  readonly contains: Record<string, readonly WordPosition[]>;
}

export type Category = 'common' | 'hard' | 'all';

export interface GroupProgress {
  readonly group: number;
  readonly groupBoard: number;
  readonly groupSize: number;
  readonly isBoss: boolean;
}

export interface GroupBoardOutput extends BoardOutput {
  readonly isBoss: boolean;
  readonly wordLength: number;
}

export interface GroupOutput {
  readonly group: number;
  readonly boards: readonly GroupBoardOutput[];
}

export interface Level extends GroupProgress {
  readonly wordLength: number;
  readonly rows: number;
  readonly cols: number;
  readonly cat: Exclude<Category, 'all'>;
}

export interface Config {
  readonly langs: readonly string[];
  readonly seedString: string;
  readonly minRows: number;
  readonly minCols: number;
  readonly maxRows: number;
  readonly maxCols: number;
  readonly desiredLevels: number;
  readonly minLength: number;
  readonly easyRatio: number;
}

export interface WordsByCategory {
  readonly [category: string]: {
    readonly [length: number]: string[];
  };
}

export interface Dictionary {
  readonly [word: string]: number;
}
