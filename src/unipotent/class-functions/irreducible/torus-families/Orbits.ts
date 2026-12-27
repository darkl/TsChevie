import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { integer } from '../../../../algebra/Rational.js';
import {
  freezePolynomialMatrix,
  torusEvaluation,
  type TorusEvaluation,
} from '../../symbolic/TorusPhase.js';

type Matrix = readonly (readonly Value[])[];
type Digits = readonly bigint[];
type Residues = readonly (number | bigint)[];

/** Coordinate conditions for a cyclic torus, a pair of cyclic tori or a fixed label. */
export interface TorusOrbitDomain {
  /** Least nonnegative residues in these moduli, or [] when the label is fixed. */
  readonly moduli: readonly Value[];
  /** Matrices acting on digit columns, starting with the identity. */
  readonly actions: readonly Matrix[];
  /** When present, exclude the kernel of this row modulo the first modulus. */
  readonly excludeKernel: readonly Value[] | undefined;
  /** Number of orbits. A zero specialization means this family is absent. */
  readonly multiplicity: Value;
  /** Check the field and parameters and return all equivalent tuples in action order. */
  orbit(fieldSize: number | bigint, residues?: Residues): readonly Digits[];
  /** Iterate the lexicographically least tuple of each orbit in order. */
  representatives(fieldSize: number | bigint): Generator<Digits, void, void>;
}

function less(a: Digits, b: Digits) {
  const i = a.findIndex((x, j) => x !== b[j]);
  return i >= 0 && a[i] < b[i];
}

function* tuples(bounds: Digits, prefix: bigint[] = []): Generator<bigint[], void, void> {
  if (prefix.length === bounds.length) {
    yield prefix;
    return;
  }
  for (let x = 0n; x < bounds[prefix.length]; x++) {
    yield* tuples(bounds, [...prefix, x]);
  }
}

/** Define the action on a family where the same orbit law applies to points and characters. */
export function orbitDomain(
  validate: (size: number | bigint) => void,
  moduli: readonly Value[],
  actions: readonly Matrix[],
  multiplicity: Value,
  excludeKernel?: readonly Value[],
): TorusOrbitDomain {
  function at(size: number | bigint) {
    validate(size);
    const evaluate = (p: Value) => p.evaluate(size).toBigInt();
    const bounds = moduli.map(evaluate);
    const matrices = actions.map((A) => A.map((row) => row.map(evaluate)));
    const exclusion = excludeKernel?.map(evaluate);
    function dot(row: Digits, k: Digits) {
      return row.reduce((s, x, j) => s + x * k[j], 0n);
    }
    function excluded(k: Digits) {
      return exclusion !== undefined && dot(exclusion, k) % bounds[0] === 0n;
    }
    function images(k: Digits) {
      return matrices.map((A) =>
        Object.freeze(
          A.map((row, j) => {
            const n = bounds[j];
            return ((dot(row, k) % n) + n) % n;
          }),
        ),
      );
    }
    return { bounds, excluded, images };
  }

  function orbit(size: number | bigint, residues: Residues = []): readonly Digits[] {
    const { bounds, excluded, images } = at(size);
    const k = residues.map(integer);
    if (k.length !== bounds.length || k.some((x, i) => x < 0n || x >= bounds[i])) {
      throw new RangeError('Expected one residue in range for each torus modulus');
    }
    if (excluded(k)) {
      throw new RangeError('The tuple belongs to an excluded torus kernel');
    }
    return Object.freeze(images(k));
  }

  function* representatives(size: number | bigint): Generator<Digits, void, void> {
    const { bounds, excluded, images } = at(size);
    for (const k of tuples(bounds)) {
      if (!excluded(k) && !images(k).some((j) => less(j, k))) {
        yield Object.freeze(k);
      }
    }
  }

  if (excludeKernel !== undefined) {
    Object.freeze(excludeKernel);
  }
  return Object.freeze({
    moduli: Object.freeze(moduli),
    actions: Object.freeze(actions.map((A) => freezePolynomialMatrix(A))),
    multiplicity,
    excludeKernel,
    orbit,
    representatives,
  });
}

/** A Green or Clifford coefficient times exp(2πi kᵀNj/d), with empty tuples represented by [1]. */
export interface TorusOrbitTerm {
  readonly coefficient: Value;
  readonly theta: {
    readonly numerator: Matrix;
    readonly denominator: Value;
  };
}

/** Exact sum of torus terms on the given row and column domains. */
export interface TorusOrbitExpression extends TorusEvaluation {
  readonly kind: 'irreducible' | 'uniform-projection';
  readonly characterDomain: TorusOrbitDomain;
  readonly classDomain: TorusOrbitDomain;
  /** Empty for zero. Both parameter domains still apply. */
  readonly terms: readonly TorusOrbitTerm[];
}

export const zero = new Value([]);
export const one = new Value([1]);

/** Retain the common cyclic denominator to make the two generator conventions explicit. */
export function orbitTerm(
  coefficient: Value,
  numerator: Matrix,
  denominator: Value,
): TorusOrbitTerm {
  const theta = Object.freeze({ numerator: freezePolynomialMatrix(numerator), denominator });
  return Object.freeze({ coefficient, theta });
}

/** Attach both orbit checks even to zero and constant expressions. */
export function orbitExpression(
  characterDomain: TorusOrbitDomain,
  classDomain: TorusOrbitDomain,
  terms: readonly TorusOrbitTerm[],
  kind: TorusOrbitExpression['kind'] = 'irreducible',
): TorusOrbitExpression {
  return Object.freeze({
    kind,
    characterDomain,
    classDomain,
    terms: Object.freeze(terms),
    ...torusEvaluation(terms, (size, k, j) => {
      characterDomain.orbit(size, k);
      classDomain.orbit(size, j);
    }),
  });
}

/** Select one family in catalog order. */
export function familyByLabel<T extends { readonly label: string }>(
  families: readonly T[],
  label: string,
): T {
  const entry = families.find((f) => f.label === label);
  if (entry === undefined) {
    throw new RangeError('Unknown family label: ' + label);
  }
  return entry;
}
