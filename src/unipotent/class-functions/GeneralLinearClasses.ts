import { ONE, q, LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { integerPartitions } from '../classical/characters/SymmetricCharacters.js';
import { mobius, primaryMultiplicity } from './catalogs/PrimaryCounting.js';
import { typeAOrderProduct } from '../type-a/TypeAProducts.js';
import type {
  GeneralLinearClassInfo,
  GeneralLinearClassType,
  GeneralLinearPrimaryType,
} from './DeligneLusztigTypes.js';

function size(p: readonly number[]): number {
  return p.reduce((n, v) => n + v, 0);
}

function compare(a: GeneralLinearPrimaryType, b: GeneralLinearPrimaryType): number {
  if (a.degree !== b.degree) {
    return a.degree - b.degree;
  }
  const first = size(a.partition) - size(b.partition);
  if (first !== 0) {
    return first;
  }
  for (let i = 0; i < Math.max(a.partition.length, b.partition.length); i++) {
    const difference = (a.partition[i] ?? 0) - (b.partition[i] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
}

/** Validate the primary decomposition and canonicalize component and Jordan-block order. */
export function generalLinearClassParameter(
  n: number,
  parameter: GeneralLinearClassType,
): GeneralLinearClassType {
  const result = Array.from(parameter, (p: GeneralLinearPrimaryType): GeneralLinearPrimaryType => {
    if (
      p === undefined ||
      !Number.isSafeInteger(p.degree) ||
      p.degree <= 0 ||
      p.partition.length === 0 ||
      Array.from(p.partition).some((v) => !Number.isSafeInteger(v) || v <= 0)
    ) {
      throw new RangeError(
        'A GL primary type requires a positive degree and a nonempty positive partition',
      );
    }
    return Object.freeze({
      degree: p.degree,
      partition: Object.freeze([...p.partition].sort((a, b) => b - a)),
    });
  });
  if (result.reduce((m, p) => m + p.degree * size(p.partition), 0) !== n) {
    throw new RangeError('The primary type must have the GL natural dimension');
  }
  return Object.freeze(result.sort(compare));
}

/** Number of nonzero monic irreducible polynomials of degree d over F_q. */
export function generalLinearIrreducibleCount(d: number): RationalLaurentPolynomial {
  let numerator = new LaurentPolynomial([]);
  for (let k = 1; k <= d; k++) {
    if (d % k === 0) {
      numerator = numerator.add(q.pow(d / k).mul(mobius(k)));
    }
  }
  if (d === 1) {
    numerator = numerator.sub(1);
  }
  return new RationalLaurentPolynomial(numerator, d);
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

function multiplicity(parameter: GeneralLinearClassType): RationalLaurentPolynomial {
  return primaryMultiplicity(
    [...new Set(parameter.map((p) => p.degree))].map((degree) => ({
      count: generalLinearIrreducibleCount(degree),
      decorations: parameter.filter((p) => p.degree === degree).map((p) => p.partition.join(',')),
    })),
  );
}

/** Cardinalities of all actual classes sharing one rational Jordan type. */
export function generalLinearClassInfo(
  n: number,
  input: GeneralLinearClassType,
): GeneralLinearClassInfo {
  const parameter = generalLinearClassParameter(n, input);
  const centralizerOrder = parameter.reduce((p, c) => p.mul(linearCentralizerOrder(c)), ONE);
  return Object.freeze({
    name: parameter.map((p) => `${p.degree}:[${p.partition.join(',')}]`).join(' | '),
    parameter,
    centralizerOrder,
    classSize: generalLinearOrder(n).divExact(centralizerOrder),
    classMultiplicity: multiplicity(parameter),
  });
}

const catalogs = new Map<number, readonly GeneralLinearClassInfo[]>();

/** Complete primary-type catalog, independent of q; unrealizable small-field types have multiplicity zero. */
export function generalLinearClassTypes(n: number): readonly GeneralLinearClassInfo[] {
  const cached = catalogs.get(n);
  if (cached !== undefined) {
    return cached;
  }
  const entries: GeneralLinearPrimaryType[] = [];
  for (let d = 1; d <= n; d++) {
    for (let m = 1; m * d <= n; m++) {
      for (const partition of integerPartitions(m)) {
        entries.push({ degree: d, partition });
      }
    }
  }
  const result: GeneralLinearClassInfo[] = [];
  const visit = (remaining: number, start: number, prefix: GeneralLinearClassType): void => {
    if (remaining === 0) {
      result.push(generalLinearClassInfo(n, prefix));
      return;
    }
    for (let i = start; i < entries.length; i++) {
      const p = entries[i];
      const weight = p.degree * size(p.partition);
      if (weight <= remaining) {
        visit(remaining - weight, i, [...prefix, p]);
      }
    }
  };
  visit(n, 0, []);
  const frozen = Object.freeze(result);
  catalogs.set(n, frozen);
  return frozen;
}
