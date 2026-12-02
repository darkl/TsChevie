import { freezeMatrix, identity, multiply, rowTimes, type Matrix } from '../algebra/matrix.js';
import { RootDatum } from '../rootdata/datum.js';
import { cartanmat } from './families.js';

export type Word = readonly number[];
export type Permutation = readonly number[];
/** Compatibility facade: words and root permutations use zero-based indices. */
export class Coxeter {
  readonly datum: RootDatum;
  readonly rank: readonly number[];
  readonly N: number;
  readonly roots: Matrix;
  readonly cartan: Matrix;
  readonly degrees: readonly number[];
  readonly orderBigInt: bigint;
  readonly permgens: Matrix;
  readonly matgens: readonly Matrix[];
  readonly cartantype: readonly (readonly [string, readonly number[]])[];
  readonly #positions: ReadonlyMap<string, number>;

  constructor(type: string, rank: number);
  constructor(cartan: Matrix);
  constructor(input: string | Matrix, rank?: number) {
    const c = typeof input === 'string' ? cartanmat(input, rank!) : input;
    this.datum = new RootDatum(identity(c.length), c);
    this.rank = Object.freeze(Array.from({ length: c.length }, (_, i) => i));
    this.N = this.datum.N;
    this.roots = this.datum.roots;
    this.cartan = this.datum.cartan;
    this.degrees = this.datum.degrees;
    this.orderBigInt = this.datum.orderBigInt;
    this.permgens = this.datum.generators;
    this.matgens = this.datum.reflectionMatrices;
    this.cartantype = Object.freeze(
      this.datum.components.map((c) => Object.freeze([c.type, c.indices] as const)),
    );
    this.#positions = new Map(this.roots.map((r, i) => [r.join(','), i]));
    Object.freeze(this);
  }

  get order(): number {
    return this.datum.order;
  }

  wordtoperm(word: Word): number[] {
    let p = Array.from({ length: 2 * this.N }, (_, i) => i);
    for (const i of word) {
      this.#generator(i);
      p = p.map((x) => this.permgens[i][x]);
    }
    return p;
  }
  wordtocoxelm(word: Word): number[] {
    return this.wordtoperm(word).slice(0, this.rank.length);
  }
  wordtomat(word: Word): number[][] {
    let m = identity(this.rank.length);
    for (const i of word) {
      this.#generator(i);
      m = multiply(m, this.matgens[i]);
    }
    return m;
  }
  permtoword(permutation: Permutation): number[] {
    this.#permutation(permutation);
    const p = [...permutation],
      letters: number[] = [];
    // Remove a left descent. For row-vector permutations s_i*w acts as p[gen_i[x]].
    for (let count = 0; ; count++) {
      const i = p.slice(0, this.rank.length).findIndex((x) => x >= this.N);
      if (i < 0) break;
      if (count >= this.N)
        throw new RangeError('Permutation is not an element of this Coxeter group');
      letters.push(i);
      const next = this.permgens[i].map((x) => p[x]);
      p.splice(0, p.length, ...next);
    }
    if (p.some((x, i) => x !== i))
      throw new RangeError('Permutation is not an element of this Coxeter group');
    return letters;
  }
  coxelmtoperm(element: readonly number[]): number[] {
    if (
      element.length !== this.rank.length ||
      element.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= 2 * this.N)
    )
      throw new RangeError('Invalid compact Coxeter element');
    if (element.length === 0) return [];
    const images = element.map((i) => this.roots[i]);
    const p = multiply(this.roots, images).map((r) => {
      const i = this.#positions.get(r.join(','));
      if (i === undefined) throw new RangeError('Compact element does not preserve roots');
      return i;
    });
    this.permtoword(p);
    return p;
  }
  coxelmtoword(element: readonly number[]): number[] {
    return this.permtoword(this.coxelmtoperm(element));
  }
  coxelmtomat(element: readonly number[]): number[][] {
    this.coxelmtoperm(element);
    return element.map((i) => [...this.roots[i]]);
  }
  #generator(i: number): void {
    if (!Number.isSafeInteger(i) || i < 0 || i >= this.rank.length)
      throw new RangeError('Generator index out of range');
  }
  #permutation(p: Permutation): void {
    if (
      p.length !== 2 * this.N ||
      new Set(p).size !== p.length ||
      p.some((x) => !Number.isSafeInteger(x) || x < 0 || x >= p.length)
    )
      throw new RangeError('Invalid root permutation');
  }
}

/** Compute the longest element without enumerating the group. */
export function longestperm(W: Coxeter): number[] {
  let p = Array.from({ length: 2 * W.N }, (_, i) => i);
  for (let k = 0; k < W.N; k++) {
    const i = p.slice(0, W.rank.length).findIndex((x) => x < W.N);
    if (i < 0) throw new Error('Longest element construction ended too early');
    p = W.permgens[i].map((x) => p[x]);
  }
  return p;
}

/** Enumerate reduced words breadth first, with an explicit size guard. */
export function allwords(W: Coxeter, maximumElements = 100_000): number[][] {
  if (
    !Number.isSafeInteger(maximumElements) ||
    maximumElements < 1 ||
    W.orderBigInt > BigInt(maximumElements)
  )
    throw new RangeError('Group exceeds the enumeration limit');
  const words: number[][] = [[]],
    perms = [W.wordtoperm([])],
    seen = new Set([perms[0].join(',')]);
  for (let k = 0; k < words.length; k++)
    for (const i of W.rank) {
      const p = perms[k].map((x) => W.permgens[i][x]),
        key = p.join(',');
      if (!seen.has(key)) {
        seen.add(key);
        perms.push(p);
        words.push([...words[k], i]);
      }
    }
  return words;
}

/** Bruhat order on compact root-image elements, using the lifting property. */
export function bruhat(W: Coxeter, y: readonly number[], w: readonly number[]): boolean {
  let u = W.coxelmtoperm(y);
  const target = W.permtoword(W.coxelmtoperm(w));
  const length = (p: readonly number[]) => p.slice(0, W.N).filter((x) => x >= W.N).length;
  if (length(u) > target.length) return false;
  for (let k = target.length - 1; k >= 0; k--) {
    const i = target[k],
      next = u.map((x) => W.permgens[i][x]);
    if (length(next) < length(u)) u = next;
  }
  return u.every((x, i) => x === i);
}
