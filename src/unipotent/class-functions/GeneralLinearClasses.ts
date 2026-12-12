import { ONE, q, ZERO, LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { integerPartitions } from '../classical/characters/SymmetricCharacters.js';
import { mobius, primaryMultiplicity } from './catalogs/PrimaryCounting.js';
import { comparePrimaryPartitions, primaryBlockSize } from './catalogs/PrimaryProfiles.js';
import { typeAOrderProduct } from '../type-a/TypeAProducts.js';
import type {
  GeneralLinearClassInfo,
  GeneralLinearClassType,
  GeneralLinearPrimaryType,
} from './DeligneLusztigTypes.js';

function compare(a: GeneralLinearPrimaryType, b: GeneralLinearPrimaryType): number {
  if (a.degree !== b.degree) {
    return a.degree - b.degree;
  }
  return comparePrimaryPartitions(a, b);
}

/** The d-th return of x ↦ x^(−q) is split for even d and unitary for odd d. */
export function unitaryReturnSign(degree: number): 1 | -1 {
  if (degree % 2 === 0) {
    return 1;
  }
  return -1;
}

/** Normalize partitions in input order so named eigenvalues retain their assigned Jordan data. */
export function linearClassEntries(
  n: number,
  parameter: GeneralLinearClassType,
  family: 'GL' | 'U' = 'GL',
): GeneralLinearClassType {
  const supplied = parameter;
  if (!Array.isArray(supplied)) {
    throw new RangeError('Expected a list of primary types');
  }
  const result = Array.from(parameter, (p: GeneralLinearPrimaryType): GeneralLinearPrimaryType => {
    const partition = p?.partition;
    if (
      !Number.isSafeInteger(p?.degree) ||
      p.degree <= 0 ||
      !Array.isArray(partition) ||
      partition.length === 0 ||
      Array.from(p.partition).some((v) => !Number.isSafeInteger(v) || v <= 0)
    ) {
      throw new RangeError(
        `A ${family} primary type requires a positive degree and a nonempty positive partition`,
      );
    }
    return Object.freeze({
      degree: p.degree,
      partition: Object.freeze([...p.partition].sort((a, b) => b - a)),
    });
  });
  if (result.reduce((m, p) => m + p.degree * primaryBlockSize(p), 0) !== n) {
    throw new RangeError(`The primary type must have the ${family} natural dimension`);
  }
  return Object.freeze(result);
}

/** Catalog entries use a canonical order independent of the supplied orbit names. */
export function generalLinearClassParameter(
  n: number,
  parameter: GeneralLinearClassType,
  family: 'GL' | 'U' = 'GL',
): GeneralLinearClassType {
  return Object.freeze([...linearClassEntries(n, parameter, family)].sort(compare));
}

/**
 * Exact length-d orbits of x ↦ x^(sign*q) on nonzero eigenvalues.
 * The e-th iterate fixes q^e − sign^e elements. Möbius inversion
 * removes shorter orbits before division by the orbit length.
 */
export function linearOrbitCount(d: number, sign: 1 | -1): RationalLaurentPolynomial {
  if (!Number.isSafeInteger(d) || d < 1) {
    throw new RangeError('A primary orbit needs a positive integer degree');
  }
  return new RationalLaurentPolynomial(linearOrbitNumerator(d, sign), d);
}

/**
 * Weighted fixed-point inversion, before division by the period. An
 * orbit of length e contributes its determinant d/e times. Summing the
 * indicated power of a determinant character kills nontrivial powers.
 */
export function linearOrbitNumerator(
  d: number,
  sign: 1 | -1,
  characterOrder: number = 1,
  power: number = 1,
): LaurentPolynomial {
  let numerator = new LaurentPolynomial([]);
  for (let e = 1; e <= d; e++) {
    if (d % e === 0 && (power * (d / e)) % characterOrder === 0) {
      numerator = numerator.add(
        q
          .pow(e)
          .sub(sign ** e)
          .mul(mobius(d / e)),
      );
    }
  }
  return numerator;
}

/**
 * Class counts through dimension n for GL (sign 1) and U (sign −1).
 * Wall's product has a factor (1−sign·t^d)/(1−q t^d) per Jordan size d.
 * Multiply downwards and divide upwards to obtain all coefficients in
 * one pass over the sizes, independently of the primary catalog.
 */
export function linearClassCounts(n: number, sign: 1 | -1): readonly LaurentPolynomial[] {
  const counts = Array<LaurentPolynomial>(n + 1).fill(ZERO);
  counts[0] = ONE;
  for (let d = 1; d <= n; d++) {
    for (let j = n; j >= d; j--) {
      counts[j] = counts[j].sub(counts[j - d].mul(sign));
    }
    for (let j = d; j <= n; j++) {
      counts[j] = counts[j].add(counts[j - d].shift(1));
    }
  }
  return Object.freeze(counts);
}

/** Full order of GL_n(q), including its defining-characteristic part. */
export function generalLinearOrder(n: number): LaurentPolynomial {
  return typeAOrderProduct(n).shift((n * (n - 1)) / 2);
}

/**
 * Centralizer order on a degree-d GL or unitary Jordan block. For a unitary
 * return, a multiplicity space of size m contributes factors r^k−(−1)^k,
 * r=q^d. The unipotent radical has the same dimension in both forms.
 */
export function linearCentralizerOrder(
  primary: GeneralLinearPrimaryType,
  sign: 1 | -1 = 1,
): LaurentPolynomial {
  const p = primary.partition;
  const counts = new Map<number, number>();
  for (const r of p) {
    counts.set(r, (counts.get(r) ?? 0) + 1);
  }
  let squares = 0;
  for (let j = 1; j <= p[0]; j++) {
    squares += p.filter((v) => v >= j).length ** 2;
  }
  let exponent = squares;
  let product = ONE;
  for (const count of counts.values()) {
    exponent -= (count * (count + 1)) / 2;
    for (let k = 1; k <= count; k++) {
      product = product.mul(q.pow(primary.degree * k).sub(sign ** k));
    }
  }
  return product.shift(primary.degree * exponent);
}

/**
 * Each degree has its own pool of distinct orbits. The partition of a
 * single orbit affects its stabilizer, never how many orbits it consumes.
 */
export function linearPrimaryPools(
  parameter: GeneralLinearClassType,
  count: (degree: number) => RationalLaurentPolynomial,
) {
  const byDegree = new Map<number, GeneralLinearPrimaryType[]>();
  for (const entry of parameter) {
    const entries = byDegree.get(entry.degree) ?? [];
    entries.push(entry);
    byDegree.set(entry.degree, entries);
  }
  return [...byDegree].map(([degree, entries]) => ({
    degree,
    count: count(degree),
    decorations: entries.map((entry) => entry.partition.join(',')),
    sizes: entries.map(primaryBlockSize),
  }));
}

/** Share the exact-period supply across all profiles of one catalog. */
export function linearOrbitCounter(sign: 1 | -1): (degree: number) => RationalLaurentPolynomial {
  const orbits = new Map<number, RationalLaurentPolynomial>();
  return (degree: number) => {
    let count = orbits.get(degree);
    if (count === undefined) {
      count = linearOrbitCount(degree, sign);
      orbits.set(degree, count);
    }
    return count;
  };
}

/** Record orbit supplies before imposing a determinant relation on the spectrum. */
export function linearProfileData(
  primary: GeneralLinearClassType,
  orbitCount: (degree: number) => RationalLaurentPolynomial,
) {
  const profile = Object.freeze({ primary });
  const pools = linearPrimaryPools(primary, orbitCount);
  const conditions = Object.freeze(
    pools.map(({ degree, count, decorations }) =>
      Object.freeze({
        kind: 'orbit-capacity' as const,
        degree,
        required: decorations.length,
        available: count,
      }),
    ),
  );
  return { profile, pools, conditions };
}

/** Format the canonical primary list in the GL and U class catalogs. */
export function linearProfileName(parameter: GeneralLinearClassType): string {
  return parameter.map((p) => `${p.degree}:[${p.partition.join(',')}]`).join(' | ');
}

/** Multiply the full GL centralizers of distinct primary summands. */
export function generalLinearCentralizerOrder(primary: GeneralLinearClassType): LaurentPolynomial {
  return primary.reduce((p, c) => p.mul(linearCentralizerOrder(c)), ONE);
}

/** Cardinalities of all actual classes sharing one rational Jordan type. */
export function generalLinearClassInfo(
  n: number,
  input: GeneralLinearClassType,
): GeneralLinearClassInfo {
  const parameter = generalLinearClassParameter(n, input);
  const centralizerOrder = generalLinearCentralizerOrder(parameter);
  return Object.freeze({
    name: linearProfileName(parameter),
    parameter,
    centralizerOrder,
    classSize: generalLinearOrder(n).divExact(centralizerOrder),
    classMultiplicity: primaryMultiplicity(
      linearPrimaryPools(parameter, (d: number) => linearOrbitCount(d, 1)),
    ),
  });
}

/**
 * Stream the primary multisets shared by GL and U. The minimum entry
 * removes permutations of identical factors while retaining repetitions.
 * Increasing partitions in each size agree with the GL table row order.
 */
export function* linearPrimaryProfiles(
  remaining: number,
  minimum?: GeneralLinearPrimaryType,
  regularOnly: boolean = false,
): Generator<GeneralLinearClassType, void, undefined> {
  if (remaining === 0) {
    yield Object.freeze([]);
    return;
  }
  for (let degree = minimum?.degree ?? 1; degree <= remaining; degree++) {
    let firstSize = 1;
    if (minimum?.degree === degree) {
      firstSize = primaryBlockSize(minimum);
    }
    let lastSize = Math.floor(remaining / degree);
    if (regularOnly) {
      lastSize = 1;
    }
    for (let count = firstSize; count <= lastSize; count++) {
      for (const partition of integerPartitions(count)) {
        const block = Object.freeze({ degree, partition });
        if (minimum !== undefined && compare(block, minimum) < 0) {
          continue;
        }
        for (const rest of linearPrimaryProfiles(remaining - degree * count, block, regularOnly)) {
          yield Object.freeze([block, ...rest]);
        }
      }
    }
  }
}

const catalogs = new Map<number, readonly GeneralLinearClassInfo[]>();

/** Complete primary-type catalog, independent of q; unrealizable small-field types have multiplicity zero. */
export function generalLinearClassTypes(n: number): readonly GeneralLinearClassInfo[] {
  const cached = catalogs.get(n);
  if (cached !== undefined) {
    return cached;
  }
  const frozen = Object.freeze(
    Array.from(linearPrimaryProfiles(n), (primary) => generalLinearClassInfo(n, primary)),
  );
  catalogs.set(n, frozen);
  return frozen;
}
