// Root datum conventions and weights follow Chevie.jl (MIT),
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { IntegerLattice, integerKernel, rowHermite, smithNormalForm } from '../algebra/lattice.js';
import {
  blockDiagonal,
  fractions,
  freezeMatrix,
  identity,
  bigInverse,
  bigMultiply,
  toBig,
  inverse,
  multiply,
  rationalMultiply,
  toNumbers,
  transpose,
  validateMatrix,
  type Matrix,
  type RationalMatrix,
} from '../algebra/matrix.js';
import { Rational, lcm, safeNumber } from '../algebra/rational.js';
import {
  cartanmat,
  family,
  identifyComponents,
  validateCartan,
  type CartanComponent,
} from '../coxeter/families.js';

export interface RootDatumOptions {
  readonly rank?: number;
}
export class RootDatum {
  readonly rank: number;
  readonly semisimpleRank: number;
  readonly simpleroots: Matrix;
  readonly simplecoroots: Matrix;
  readonly cartan: Matrix;
  /** Coefficients in the simple root basis: positives, then their negatives. */
  readonly rootdec: Matrix;
  /** Actual roots and coroots in the full dual integral ambient lattices. */
  readonly roots: Matrix;
  readonly coroots: Matrix;
  readonly N: number;
  readonly reflectionMatrices: readonly Matrix[];
  readonly generators: Matrix;
  readonly components: readonly CartanComponent[];
  readonly degrees: readonly number[];
  readonly orderBigInt: bigint;
  readonly rootLattice: IntegerLattice;
  readonly corootLattice: IntegerLattice;
  readonly centralCharacters: IntegerLattice;
  readonly centralCocharacters: IntegerLattice;

  constructor(simpleRoots: Matrix, simpleCoroots: Matrix, options: RootDatumOptions = {}) {
    const r = options.rank ?? simpleRoots[0]?.length ?? simpleCoroots[0]?.length ?? 0;
    identity(r);
    validateMatrix(simpleRoots, r);
    validateMatrix(simpleCoroots, r);
    if (simpleRoots.length !== simpleCoroots.length || simpleRoots.length > r)
      throw new RangeError(
        'Root and coroot matrices must have the same independent rows and ambient rank',
      );
    this.rank = r;
    this.semisimpleRank = simpleRoots.length;
    this.simpleroots = freezeMatrix(simpleRoots);
    this.simplecoroots = freezeMatrix(simpleCoroots);
    this.cartan = freezeMatrix(multiply(simpleCoroots, transpose(simpleRoots, r)));
    validateCartan(this.cartan);
    this.components = Object.freeze(
      identifyComponents(this.cartan).map((c) =>
        Object.freeze({ type: c.type, indices: Object.freeze([...c.indices]) }),
      ),
    );
    const { decompositions, coroots } = generateRoots(this.cartan, simpleRoots, simpleCoroots);
    this.rootdec = freezeMatrix(decompositions);
    this.roots = freezeMatrix(decompositions.length ? multiply(decompositions, simpleRoots) : []);
    this.coroots = freezeMatrix(coroots);
    this.N = this.roots.length / 2;
    this.reflectionMatrices = Object.freeze(
      simpleRoots.map((alpha, k) =>
        freezeMatrix(
          identity(r).map((row, i) =>
            row.map((x, j) =>
              safeNumber(BigInt(x) - BigInt(simpleCoroots[k][i]) * BigInt(alpha[j])),
            ),
          ),
        ),
      ),
    );
    const positions = new Map(this.roots.map((root, i) => [root.join(','), i]));
    this.generators = freezeMatrix(
      this.reflectionMatrices.map((m) =>
        multiply(this.roots, m).map((root) => {
          const p = positions.get(root.join(','));
          if (p === undefined) throw new Error('Reflection failed to preserve roots');
          return p;
        }),
      ),
    );
    this.degrees = Object.freeze([
      ...Array(r - this.semisimpleRank).fill(1),
      ...this.components.flatMap((c) => family(c.type, c.indices.length).degrees(c.indices.length)),
    ]);
    this.orderBigInt = this.degrees.reduce((p, d) => p * BigInt(d), 1n);
    this.rootLattice = new IntegerLattice(this.simpleroots, r);
    this.corootLattice = new IntegerLattice(this.simplecoroots, r);
    this.centralCharacters = integerKernel(this.simplecoroots, r);
    this.centralCocharacters = integerKernel(this.simpleroots, r);
    Object.freeze(this);
  }

  get order(): number {
    return safeNumber(this.orderBigInt);
  }

  get weights(): RationalMatrix {
    return rationalMultiply(
      transpose(inverse(fractions(this.cartan))),
      fractions(this.simpleroots),
    );
  }
  get coweights(): RationalMatrix {
    return rationalMultiply(inverse(fractions(this.cartan)), fractions(this.simplecoroots));
  }
  dual(): RootDatum {
    return new RootDatum(this.simplecoroots, this.simpleroots, { rank: this.rank });
  }
  product(other: RootDatum): RootDatum {
    return new RootDatum(
      blockDiagonal(this.simpleroots, other.simpleroots, this.rank, other.rank),
      blockDiagonal(this.simplecoroots, other.simplecoroots, this.rank, other.rank),
      { rank: this.rank + other.rank },
    );
  }
}

function generateRoots(
  cartan: Matrix,
  simpleRoots: Matrix,
  simpleCoroots: Matrix,
): { decompositions: number[][]; coroots: number[][] } {
  const n = cartan.length;
  const positive = identity(n);
  const paired = simpleCoroots.map((row) => [...row]);
  const positions = new Map(positive.map((root, i) => [root.join(','), i]));
  for (let k = 0; k < positive.length; k++) {
    const root = positive[k],
      coroot = paired[k];
    for (let i = 0; i < n; i++) {
      const p = cartan[i].reduce((sum, x, j) => sum + x * root[j], 0);
      const next = [...root];
      next[i] -= p;
      if (next.some((x) => x < 0)) continue;
      const key = next.join(',');
      if (positions.has(key)) continue;
      if (positive.length >= 100_000)
        throw new RangeError('Root system exceeds the supported resource limit');
      const cp = simpleRoots[i].reduce((sum, x, j) => sum + BigInt(x) * BigInt(coroot[j]), 0n);
      positions.set(key, positive.length);
      positive.push(next);
      paired.push(coroot.map((x, j) => safeNumber(BigInt(x) - cp * BigInt(simpleCoroots[i][j]))));
    }
  }
  const order = positive
    .map((_, i) => i)
    .sort((i, j) => {
      const height =
        positive[i].reduce((a, b) => a + b, 0) - positive[j].reduce((a, b) => a + b, 0);
      if (height) return height;
      for (let k = 0; k < n; k++)
        if (positive[i][k] !== positive[j][k]) return positive[j][k] - positive[i][k];
      return 0;
    });
  const roots = order.map((i) => positive[i]),
    coroots = order.map((i) => paired[i]);
  return {
    decompositions: [...roots, ...roots.map((row) => row.map((x) => (x === 0 ? 0 : -x)))],
    coroots: [...coroots, ...coroots.map((row) => row.map((x) => (x === 0 ? 0 : -x)))],
  };
}

/** CHEVIE defaults to the adjoint form; sc uses the transposed Cartan matrix. */
export function coxgroup(
  type: string,
  rank: number,
  options: { readonly sc?: boolean } = {},
): RootDatum {
  const c = cartanmat(type, rank),
    id = identity(rank);
  return options.sc ? new RootDatum(transpose(c), id) : new RootDatum(id, c);
}

/** Saturate the coroot span inside Y before taking the derived datum. */
export function derivedDatum(g: RootDatum): RootDatum {
  const v = smithNormalForm(g.simplecoroots, g.rank).right,
    s = g.semisimpleRank;
  const dual = transpose(bigInverse(v));
  const r = toNumbers(bigMultiply(toBig(g.simpleroots), dual).map((row) => row.slice(0, s)));
  const cr = toNumbers(bigMultiply(toBig(g.simplecoroots), v).map((row) => row.slice(0, s)));
  return new RootDatum(r, cr, { rank: s });
}
export const derived_datum = derivedDatum;

/** Indices are zero based. No indices constructs the simply connected form. */
export function intermediateGroup(
  g: RootDatum,
  ...indices: readonly (number | readonly number[])[]
): RootDatum {
  if (g.rank !== g.semisimpleRank)
    throw new RangeError('Intermediate groups require semisimple root data');
  const n = g.semisimpleRank,
    cInv = inverse(fractions(g.cartan));
  const generators = fractions(identity(n));
  for (const entry of indices) {
    const list = typeof entry === 'number' ? [entry] : entry;
    let row = Array.from({ length: n }, () => new Rational(0));
    for (const i of list) {
      if (!Number.isSafeInteger(i) || i < 0 || i >= n)
        throw new RangeError('Coweight index out of range');
      row = row.map((x, j) => x.add(cInv[i][j]));
    }
    generators.push(row);
  }
  const d = generators.flat().reduce((d, x) => lcm(d, x.denominator), 1n);
  const h = rowHermite(
    generators.map((row) => row.map((x) => safeNumber(x.mul(d).toBigInt()))),
    n,
  );
  const basis = h.map((row) => row.map((x) => new Rational(x, d)));
  const r = transpose(rationalMultiply(basis, fractions(g.cartan))).map((row) =>
    row.map((x) => safeNumber(x.toBigInt())),
  );
  const cr = inverse(basis).map((row) => row.map((x) => safeNumber(x.toBigInt())));
  return new RootDatum(r, cr);
}
export const intermediate_group = intermediateGroup;
