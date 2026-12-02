import { freezeMatrix, identity, multiply, rowTimes, type Matrix } from '../algebra/Matrix.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { cartanmat } from './CartanFamilies.js';

/**
 * A word in zero-based simple-reflection indices, multiplied in written order.
 */
export type Word = readonly number[];
/**
 * Images of all roots, using zero-based indices; positive roots precede their negatives.
 */
export type Permutation = readonly number[];

/**
 * Finite crystallographic Weyl group with word, matrix and root-permutation operations.
 * The compatibility facade uses zero-based indices and an adjoint RootDatum.
 * Its rank property is the array of simple-generator indices, unlike RootDatum.rank.
 */
export class Coxeter {
  readonly datum: RootDatum;
  /**
   * Simple-generator indices [0,...,semisimpleRank-1]; use rank.length for their number.
   */
  readonly rank: readonly number[];
  /**
   * Number of positive roots, also the Coxeter length of the longest element.
   */
  readonly N: number;
  readonly roots: Matrix;
  readonly cartan: Matrix;
  readonly degrees: readonly number[];
  readonly orderBigInt: bigint;
  /**
   * One permutation of all 2*N roots for each simple generator.
   */
  readonly permgens: Matrix;
  /**
   * Simple reflections acting on row vectors in the simple-root coordinate basis.
   */
  readonly matgens: readonly Matrix[];
  readonly cartantype: readonly (readonly [string, readonly number[]])[];
  readonly #positions: ReadonlyMap<string, number>;

  /**
   * Construct the adjoint finite crystallographic Coxeter group of the given type and rank.
   * Generators and all root indices are zero based.
   * @throws RangeError for an unsupported type or invalid rank.
   * @example new Coxeter("A", 2).order; // 6
   */
  constructor(type: string, rank: number);

  /**
   * Construct a finite crystallographic Coxeter group from an integral Cartan matrix.
   * The matrix may be reducible; roots use the simple-root coordinate basis.
   * @throws RangeError if the Cartan matrix is invalid or not of supported finite type.
   */
  constructor(cartan: Matrix);

  constructor(input: string | Matrix, rank?: number) {
    let c: Matrix;

    if (typeof input === 'string') {
      c = cartanmat(input, rank!);
    } else {
      c = input;
    }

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

  /**
   * Weyl-group order as a safe number.
   * @throws RangeError on overflow; use orderBigInt for the unrestricted exact order.
   */
  get order(): number {
    return this.datum.order;
  }

  /**
   * Return the permutation of all 2*N roots induced by a word of zero-based generators.
   * Generators act from left to right on row vectors; the empty word is the identity.
   * @throws RangeError for an invalid generator index.
   */
  wordtoperm(word: Word): number[] {
    let p = Array.from({ length: 2 * this.N }, (_, i) => i);

    for (const i of word) {
      this.#generator(i);
      p = p.map((x) => this.permgens[i][x]);
    }

    return p;
  }

  /**
   * Return the compact element: images of the simple roots as zero-based full-root indices.
   * The input word need not be reduced; the result has rank.length entries.
   */
  wordtocoxelm(word: Word): number[] {
    return this.wordtoperm(word).slice(0, this.rank.length);
  }

  /**
   * Return the matrix of a word acting on row vectors in the simple-root basis.
   * Matrix multiplication follows word order; invalid generator indices raise RangeError.
   */
  wordtomat(word: Word): number[][] {
    let m = identity(this.rank.length);

    for (const i of word) {
      this.#generator(i);
      m = multiply(m, this.matgens[i]);
    }

    return m;
  }

  /**
   * Recover a reduced word from a permutation of all roots by removing left descents.
   * @throws RangeError if the array is not a root permutation belonging to this group.
   */
  permtoword(permutation: Permutation): number[] {
    this.#permutation(permutation);
    const p = [...permutation],
      letters: number[] = [];

    // Remove a left descent. For row-vector permutations s_i*w acts as p[gen_i[x]].
    for (let count = 0; ; count++) {
      const i = p.slice(0, this.rank.length).findIndex((x) => x >= this.N);

      if (i < 0) {
        break;
      }

      if (count >= this.N) {
        throw new RangeError('Permutation is not an element of this Coxeter group');
      }

      letters.push(i);
      const next = this.permgens[i].map((x) => p[x]);
      p.splice(0, p.length, ...next);
    }

    if (p.some((x, i) => x !== i)) {
      throw new RangeError('Permutation is not an element of this Coxeter group');
    }

    return letters;
  }

  /**
   * Expand compact simple-root images into a permutation of all roots.
   * @throws RangeError if the indices are invalid or do not describe a Weyl-group element.
   */
  coxelmtoperm(element: readonly number[]): number[] {
    if (
      element.length !== this.rank.length ||
      element.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= 2 * this.N)
    ) {
      throw new RangeError('Invalid compact Coxeter element');
    }

    if (element.length === 0) {
      return [];
    }

    const images = element.map((i) => this.roots[i]);
    const p = multiply(this.roots, images).map((r) => {
      const i = this.#positions.get(r.join(','));

      if (i === undefined) {
        throw new RangeError('Compact element does not preserve roots');
      }

      return i;
    });
    this.permtoword(p);

    return p;
  }

  /**
   * Return a reduced word for compact simple-root images, validating group membership.
   */
  coxelmtoword(element: readonly number[]): number[] {
    return this.permtoword(this.coxelmtoperm(element));
  }

  /**
   * Return the row-action matrix whose rows are the compact element's simple-root images.
   * The compact element is validated before conversion.
   */
  coxelmtomat(element: readonly number[]): number[][] {
    this.coxelmtoperm(element);

    return element.map((i) => [...this.roots[i]]);
  }

  #generator(i: number): void {
    if (!Number.isSafeInteger(i) || i < 0 || i >= this.rank.length) {
      throw new RangeError('Generator index out of range');
    }
  }

  #permutation(p: Permutation): void {
    if (
      p.length !== 2 * this.N ||
      new Set(p).size !== p.length ||
      p.some((x) => !Number.isSafeInteger(x) || x < 0 || x >= p.length)
    ) {
      throw new RangeError('Invalid root permutation');
    }
  }
}

/**
 * Return the full root permutation of the longest element, without enumerating the group.
 * Its Coxeter length is N; the returned array has 2*N entries and sends positive roots to negatives.
 */
export function longestperm(W: Coxeter): number[] {
  let p = Array.from({ length: 2 * W.N }, (_, i) => i);

  for (let k = 0; k < W.N; k++) {
    const i = p.slice(0, W.rank.length).findIndex((x) => x < W.N);

    if (i < 0) {
      throw new Error('Longest element construction ended too early');
    }

    p = W.permgens[i].map((x) => p[x]);
  }

  return p;
}

/**
 * Enumerate one reduced word for each element, breadth first with the identity first.
 * @defaultValue maximumElements = 100000
 * @throws RangeError if the size guard is invalid or the group exceeds it.
 */
export function allwords(W: Coxeter, maximumElements: number = 100_000): number[][] {
  if (
    !Number.isSafeInteger(maximumElements) ||
    maximumElements < 1 ||
    W.orderBigInt > BigInt(maximumElements)
  ) {
    throw new RangeError('Group exceeds the enumeration limit');
  }

  const words: number[][] = [[]],
    perms = [W.wordtoperm([])],
    seen = new Set([perms[0].join(',')]);

  for (let k = 0; k < words.length; k++) {
    for (const i of W.rank) {
      const p = perms[k].map((x) => W.permgens[i][x]),
        key = p.join(',');

      if (!seen.has(key)) {
        seen.add(key);
        perms.push(p);
        words.push([...words[k], i]);
      }
    }
  }

  return words;
}

/**
 * Test y <= w in Bruhat order by the lifting property.
 * Both arguments are compact simple-root-image elements; convert words with W.wordtocoxelm.
 * @throws RangeError if either compact element is invalid.
 * @example
 * const W = new Coxeter("A", 2);
 * bruhat(W, W.wordtocoxelm([0]), W.wordtocoxelm([0, 1])); // true
 */
export function bruhat(W: Coxeter, y: readonly number[], w: readonly number[]): boolean {
  let u = W.coxelmtoperm(y);
  const target = W.permtoword(W.coxelmtoperm(w));

  const length = (p: readonly number[]) => p.slice(0, W.N).filter((x) => x >= W.N).length;

  if (length(u) > target.length) {
    return false;
  }

  for (let k = target.length - 1; k >= 0; k--) {
    const i = target[k],
      next = u.map((x) => W.permgens[i][x]);

    if (length(next) < length(u)) {
      u = next;
    }
  }

  return u.every((x, i) => x === i);
}
