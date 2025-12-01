export class BloomFilter {
  m: number;
  k: number;
  buckets: Uint32Array | number[];
  _locations: Uint8Array | Uint16Array | Uint32Array | number[];

  constructor(m: number | ArrayLike<number>, k: number);

  locations(v: string): Uint8Array | Uint16Array | Uint32Array | number[];
  add(v: string): void;
  test(v: string): boolean;
  size(): number;
}

export function fnv_1a(v: string, seed?: number): number;
