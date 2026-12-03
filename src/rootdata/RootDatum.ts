// Root datum conventions and weights follow Chevie.jl (MIT),
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import {
  IntegerLattice,
  integerKernel,
  rowHermite,
  smithNormalForm,
} from '../algebra/IntegerLattice.js';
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
} from '../algebra/Matrix.js';
import { Rational, lcm, safeNumber } from '../algebra/Rational.js';
import {
  cartanmat,
  family,
  identifyComponents,
  validateCartan,
  type CartanComponent,
} from '../coxeter/CartanFamilies.js';

/**
 * Ambient-lattice options for root data, especially empty root systems.
 */
export interface RootDatumOptions {
  /**
   * Full ambient rank; required to distinguish a positive-dimensional torus from rank zero.
   */
  readonly rank?: number;
}

/**
 * Immutable finite crystallographic root datum with separate paired integral lattices.
 * Rows are characters/cocharacters, matrices act on the right, and indices are zero based.
 * The paired simple-root matrices specify the isogeny form and central torus.
 */
export class RootDatum {
  /**
   * Rank of the full character/cocharacter lattice, including central-torus directions.
   */
  readonly rank: number;
  /**
   * Number of independent simple roots; it can be smaller than rank.
   */
  readonly semisimpleRank: number;
  /**
   * Simple-root rows in X, with semisimpleRank rows and rank columns.
   */
  readonly simpleroots: Matrix;
  /**
   * Paired simple-coroot rows in Y, dual to the ambient character basis.
   */
  readonly simplecoroots: Matrix;
  /**
   * Coroot-by-root pairings: simplecoroots * transpose(simpleroots).
   */
  readonly cartan: Matrix;
  /** Coefficients in the simple root basis: positives, then their negatives. */
  readonly rootdec: Matrix;
  /** Actual roots and coroots in the full dual integral ambient lattices. */
  readonly roots: Matrix;
  /**
   * All paired coroots in Y, with the same root indices and positive/negative order as roots.
   */
  readonly coroots: Matrix;
  /**
   * Number of positive roots; the full roots and coroots arrays each have 2*N rows.
   */
  readonly N: number;
  /**
   * Integral row-action matrices I-transpose(coroot_i)*root_i for the simple reflections.
   */
  readonly reflectionMatrices: readonly Matrix[];
  /**
   * Simple-reflection permutations of all roots, in zero-based root indices.
   */
  readonly generators: Matrix;
  /**
   * Finite Cartan components with indices in the input simple-root order. The canonical
   * family orientation can permute those indices, notably for the B2/C2 conventions.
   */
  readonly components: readonly CartanComponent[];
  /**
   * Reflection degrees of the semisimple components, preceded by 1 for each central direction.
   */
  readonly degrees: readonly number[];
  /**
   * Exact Weyl-group order, the product of degrees, with unrestricted integer precision.
   */
  readonly orderBigInt: bigint;
  /**
   * Integral root lattice Q inside X, including the quotient X/Q and its torsion.
   */
  readonly rootLattice: IntegerLattice;
  /**
   * Integral coroot lattice Q^vee inside Y, including the quotient Y/Q^vee.
   */
  readonly corootLattice: IntegerLattice;
  /**
   * Saturated character sublattice annihilating every coroot: characters of G/G_der.
   */
  readonly centralCharacters: IntegerLattice;
  /**
   * Saturated cocharacter sublattice annihilating every root: cocharacters of the connected center.
   */
  readonly centralCocharacters: IntegerLattice;

  /**
   * Construct paired simple roots in X=Z^r and simple coroots in Y=Hom(X,Z).
   * Both inputs contain one row per simple root and r columns; rectangular matrices retain central tori.
   * The Cartan matrix is simpleCoroots * transpose(simpleRoots).
   * @param options - Supply rank for empty root matrices, for example a pure torus.
   * @throws RangeError for nonintegral/unsafe entries, incompatible dimensions or invalid finite Cartan data.
   */
  constructor(simpleRoots: Matrix, simpleCoroots: Matrix, options: RootDatumOptions = {}) {
    const r = options.rank ?? simpleRoots[0]?.length ?? simpleCoroots[0]?.length ?? 0;
    identity(r);
    validateMatrix(simpleRoots, r);
    validateMatrix(simpleCoroots, r);

    if (simpleRoots.length !== simpleCoroots.length || simpleRoots.length > r) {
      throw new RangeError(
        'Root and coroot matrices must have the same independent rows and ambient rank',
      );
    }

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
    let roots: Matrix = [];

    if (decompositions.length !== 0) {
      roots = multiply(decompositions, simpleRoots);
    }

    this.roots = freezeMatrix(roots);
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

          if (p === undefined) {
            throw new Error('Reflection failed to preserve roots');
          }

          return p;
        }),
      ),
    );
    this.degrees = Object.freeze([
      ...Array<number>(r - this.semisimpleRank).fill(1),
      ...this.components.flatMap((c) => family(c.type, c.indices.length).degrees(c.indices.length)),
    ]);
    this.orderBigInt = this.degrees.reduce((p, d) => p * BigInt(d), 1n);
    this.rootLattice = new IntegerLattice(this.simpleroots, r);
    this.corootLattice = new IntegerLattice(this.simplecoroots, r);
    this.centralCharacters = integerKernel(this.simplecoroots, r);
    this.centralCocharacters = integerKernel(this.simpleroots, r);
    Object.freeze(this);
  }

  /**
   * Return the Weyl-group order as a safe number.
   * @throws RangeError on overflow; orderBigInt always retains the exact integer.
   */
  get order(): number {
    return safeNumber(this.orderBigInt);
  }

  /**
   * Fundamental weights as exact rational rows in the ambient character space.
   * They lie in the rational root span and pair as the identity with the simple coroots;
   * they need not belong to the integral character lattice of this isogeny form.
   */
  get weights(): RationalMatrix {
    return rationalMultiply(
      transpose(inverse(fractions(this.cartan))),
      fractions(this.simpleroots),
    );
  }

  /**
   * Fundamental coweights as exact rational rows in the ambient cocharacter space.
   * They lie in the rational coroot span and pair as the identity with the simple roots.
   */
  get coweights(): RationalMatrix {
    return rationalMultiply(inverse(fractions(this.cartan)), fractions(this.simplecoroots));
  }

  /**
   * Return the dual root datum by interchanging roots and coroots, retaining the ambient rank.
   */
  dual(): RootDatum {
    return new RootDatum(this.simplecoroots, this.simpleroots, { rank: this.rank });
  }

  /**
   * Return the direct product root datum using block-diagonal ambient lattices.
   * Both central-torus directions and the order of simple-root components are retained.
   */
  product(other: RootDatum): RootDatum {
    return new RootDatum(
      blockDiagonal(this.simpleroots, other.simpleroots, this.rank, other.rank),
      blockDiagonal(this.simplecoroots, other.simplecoroots, this.rank, other.rank),
      { rank: this.rank + other.rank },
    );
  }
}

/**
 * Generate positive roots and paired coroots together by simple reflections.
 * Root coordinates start in the simple-root basis, but coroot coordinates stay in the
 * full ambient lattice; this preserves pairings for rectangular or non-simply-laced data.
 * Sort by height then reverse lexicographic coordinates, and append the negatives.
 */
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

      if (next.some((x) => x < 0)) {
        continue;
      }

      const key = next.join(',');

      if (positions.has(key)) {
        continue;
      }

      if (positive.length >= 100_000) {
        throw new RangeError('Root system exceeds the supported resource limit');
      }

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

      if (height !== 0) {
        return height;
      }

      for (let k = 0; k < n; k++) {
        if (positive[i][k] !== positive[j][k]) {
          return positive[j][k] - positive[i][k];
        }
      }

      return 0;
    });
  const roots = order.map((i) => positive[i]),
    coroots = order.map((i) => paired[i]);

  return {
    decompositions: [...roots, ...roots.map((row) => row.map((x) => (x === 0 ? 0 : -x)))],
    coroots: [...coroots, ...coroots.map((row) => row.map((x) => (x === 0 ? 0 : -x)))],
  };
}

/**
 * Construct a semisimple root datum from a finite crystallographic type and rank.
 * The default is adjoint, with simple roots I and coroots C.
 * With {sc:true}, roots are transpose(C) and coroots I (the simply connected form).
 * @throws RangeError for unsupported finite types or ranks.
 */
export function coxgroup(
  type: string,
  rank: number,
  options: { readonly sc?: boolean } = {},
): RootDatum {
  const c = cartanmat(type, rank),
    id = identity(rank);

  if (options.sc) {
    return new RootDatum(transpose(c), id);
  } else {
    return new RootDatum(id, c);
  }
}

/**
 * Return the root datum of the derived subgroup, removing connected central directions.
 * The coroot span is saturated inside Y before choosing its dual character basis;
 * the induced paired bases preserve the isogeny form.
 */
export function derivedDatum(g: RootDatum): RootDatum {
  const v = smithNormalForm(g.simplecoroots, g.rank).right,
    s = g.semisimpleRank;
  const dual = transpose(bigInverse(v));
  const r = toNumbers(bigMultiply(toBig(g.simpleroots), dual).map((row) => row.slice(0, s)));
  const cr = toNumbers(bigMultiply(toBig(g.simplecoroots), v).map((row) => row.slice(0, s)));

  return new RootDatum(r, cr, { rank: s });
}

/**
 * CHEVIE-style alias for derivedDatum; computes the derived subgroup with integral lattice data.
 */
export const derived_datum = derivedDatum;

/**
 * Construct a semisimple isogeny form using selected fundamental coweights.
 * Each zero-based index adds one coweight; an index array adds their sum as one generator.
 * No indices gives the simply connected form. The Cartan type comes from g.
 * @throws RangeError for a datum with a central torus or an out-of-range index.
 */
export function intermediateGroup(
  g: RootDatum,
  ...indices: readonly (number | readonly number[])[]
): RootDatum {
  if (g.rank !== g.semisimpleRank) {
    throw new RangeError('Intermediate groups require semisimple root data');
  }

  const n = g.semisimpleRank,
    cInv = inverse(fractions(g.cartan));
  const generators = fractions(identity(n));

  for (const entry of indices) {
    let list: readonly number[];

    if (typeof entry === 'number') {
      list = [entry];
    } else {
      list = entry;
    }

    let row = Array.from({ length: n }, () => new Rational(0));

    for (const i of list) {
      if (!Number.isSafeInteger(i) || i < 0 || i >= n) {
        throw new RangeError('Coweight index out of range');
      }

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

/**
 * CHEVIE-style alias for intermediateGroup, with zero-based fundamental-coweight indices.
 */
export const intermediate_group = intermediateGroup;
