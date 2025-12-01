export class RadixTree extends Map<string, any> {
  root: any;
  size: number;

  constructor(iterable?: Iterable<[string, any]> | string | string[]);

  set(word: string, value?: any): this;
  get(word: string): any;
  has(word: string): boolean;
  delete(word: string): boolean;
  clear(): void;

  startsWith(prefix: string): [string, any] | undefined;

  keys(prefix?: string): IterableIterator<string>;
  values(prefix?: string): IterableIterator<any>;
  entries(prefix?: string): IterableIterator<[string, any]>;

  toString(): string;
  toRegExp(opts?: string): RegExp;

  forEach(func: (value: any, key: string, tree: this) => void, that?: any, prefix?: string): void;
}
