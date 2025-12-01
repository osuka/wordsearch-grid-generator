declare module 'compact-prefix-tree/cjs/index.js' {
  export class CompactPrefixTree {
    T: any;
    constructor();
    add(word: string): Promise<void>;
    has(word: string): Promise<boolean>;
  }
}
