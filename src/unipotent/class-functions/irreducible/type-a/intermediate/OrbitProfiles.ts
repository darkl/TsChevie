import { q } from '../../../../../algebra/LaurentPolynomial.js';
import { gcd, modularInverse, integer, Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { divisors } from '../../../catalogs/DeterminantCounts.js';
import { comparePrimaryPartitions, primaryBlockSize } from '../../../catalogs/PrimaryProfiles.js';
import { scalarStabilizer } from '../../../catalogs/projective/ScalarStabilizer.js';
import { linearClassEntries, linearPrimaryProfiles } from '../../../GeneralLinearClasses.js';
import type {
  GeneralLinearClassType,
  GeneralLinearPrimaryType,
} from '../../../DeligneLusztigTypes.js';
import { mod } from './CentralKernel.js';
import type {
  IntermediateTypeARowFamily,
  IntermediateTypeADomain as Domain,
  IntermediateTypeAPrimary as Primary,
  IntermediateTypeAProfile as Profile,
} from './CatalogTypes.js';

/** Common order of two subgroups of a cyclic group. */
export function common(a: number, b: number): number {
  return Number(gcd(integer(a), integer(b)));
}

function compare(a: Primary, b: Primary): number {
  if (a.degree !== b.degree) {
    return a.degree - b.degree;
  }
  const partitions = comparePrimaryPartitions(a, b);
  if (partitions !== 0) {
    return partitions;
  }
  return a.residue - b.residue;
}

/** Canonical compressed profile, one slot for each orbit of h times the spectrum. */
export function checkedProfile(domain: Domain, profile: Profile): Profile {
  const { dimension: n, fieldIndex } = domain;
  const { order: h, primary } = profile;
  if (!Number.isSafeInteger(h) || h < 1 || n % h !== 0 || fieldIndex % h !== 0) {
    throw new RangeError('The rational scalar stabilizer must divide n and q−ε');
  }

  const entries = linearClassEntries(n / h, primary).map((p, i) => {
    const { residue } = primary[i];
    if (!Number.isSafeInteger(residue) || residue < 0 || residue >= h) {
      throw new RangeError('Supply a compressed residue modulo the scalar order');
    }
    return { ...p, residue };
  });
  return { order: h, primary: entries.sort(compare) };
}

function* decorate(
  primary: GeneralLinearClassType,
  order: number,
  current: Primary[],
): Generator<Profile, void, undefined> {
  const i = current.length;
  if (i === primary.length) {
    yield { order, primary: current.slice() };
    return;
  }
  const p = primary[i],
    previous = current[i - 1];
  let first = 0;
  if (previous && previous.degree === p.degree && comparePrimaryPartitions(previous, p) === 0) {
    first = previous.residue;
  }
  for (let residue = first; residue < order; residue++) {
    current.push({ ...p, residue });
    yield* decorate(primary, order, current);
    current.pop();
  }
}

/** Visit translation types on the compressed dimension, without enumerating permutations. */
export function* profiles(domain: Domain, selected?: Profile): Generator<Profile, void, undefined> {
  if (selected) {
    yield checkedProfile(domain, selected);
    return;
  }
  for (const order of divisors(common(domain.dimension, domain.fieldIndex))) {
    for (const primary of linearPrimaryProfiles(domain.dimension / order)) {
      yield* decorate(primary, order, []);
    }
  }
}

// After e arrows the lift of k is translated by εk/h. Hence translation
// through all c=gcd(h,k) copies is F^(e·(εk/c)^−1) on the first orbit.
/** Recover the full primary slots and the translation permutation for a compressed profile. */
export function spectrum(domain: Domain, profile: Profile) {
  const { order: h } = profile;
  const expanded: GeneralLinearPrimaryType[] = [];
  const permutation: number[] = [];
  const { step } = domain;
  const coordinates = profile.primary.map((p) => {
    const { degree: e, residue: k, partition } = p;
    const copies = common(h, k);
    const period = e * (h / copies);
    const inverse = modularInverse(BigInt((step * k) / copies), BigInt(h / copies));
    const rotation = Number(inverse) * e;
    const modulus = q.pow(e).sub(step ** e);
    const full = q.pow(period).sub(step ** period);
    const slope = new RationalLaurentPolynomial(
      full.divExact(modulus).mul(step ** (period - e)),
      h,
    );
    const stride = new RationalLaurentPolynomial(full.mul(step ** (period - 1)), h);

    const offset = permutation.length;
    for (let i = 0; i < copies; i++) {
      expanded.push({ degree: period, partition });
      for (let j = 0; j < period; j++) {
        if (i + 1 === copies) {
          permutation.push(offset + ((j + rotation) % period));
        } else {
          permutation.push(offset + (i + 1) * period + j);
        }
      }
    }
    return { ...p, copies, period, rotation, modulus, slope, stride };
  });
  return { domain, profile, coordinates, expanded, permutation };
}

type Spectrum = Pick<IntermediateTypeARowFamily, 'profile' | 'domain' | 'coordinates' | 'expanded'>;

function modulus(step: number, field: bigint, degree: number): bigint {
  return field ** BigInt(degree) - BigInt(step ** degree);
}

/** Signed cyclic phase. The determinant exponent of an orbit is k for either form. */
export function phase(step: number, field: bigint, degree: number, k: bigint): Rational {
  return moduloOne(new Rational(BigInt(step ** (degree - 1)) * k, modulus(step, field, degree)));
}

/** Determinant exponent of a decorated full-group spectrum. */
export function exponent(primary: GeneralLinearClassType, exponents: readonly bigint[]): bigint {
  return primary.reduce((s, p, i) => s + exponents[i] * BigInt(primaryBlockSize(p)), 0n);
}

/** Recover the expanded residues without reducing the h roots to one common orbit. */
export function expand(s: Spectrum, field: bigint, starts: readonly (number | bigint)[]): bigint[] {
  const {
    domain: { step },
    profile: { order },
    coordinates,
  } = s;
  const h = BigInt(order);
  if (starts.length !== coordinates.length) {
    throw new RangeError('Supply one cyclic start per compressed primary');
  }

  return coordinates.flatMap(
    ({ period, copies, residue, slope, stride, modulus: compressed }, i) => {
      const k = integer(starts[i]),
        base = compressed.evaluate(field).toBigInt();
      if (k < 0n || k >= base || k % h !== BigInt(residue)) {
        throw new RangeError('A compressed start is outside its modulus or has the wrong residue');
      }

      const m = modulus(step, field, period);
      const first = slope.evaluate(field).mul(k).toBigInt();
      const increment = stride.evaluate(field).toBigInt();
      return Array.from({ length: copies }, (_, j) => mod(first + BigInt(j) * increment, m));
    },
  );
}

function least(k: bigint, m: bigint, d: number, F: bigint): bigint {
  let best = k,
    x = k;
  for (let j = 1; j < d; j++) {
    x = mod(x * F, m);
    if (x < best) {
      best = x;
    }
  }
  return best;
}

interface Entry extends Primary {
  readonly start: bigint;
}

function sort(a: Entry, b: Entry): number {
  const cmp = compare(a, b);
  if (cmp !== 0 || a.start === b.start) {
    return cmp;
  }
  if (a.start < b.start) {
    return -1;
  }
  return 1;
}

/** Validate exact periods and disjointness, and find the rational decorated stabilizer.
 * A canonical tuple can use this test without compressing its primaries a second time. */
export function scalarOrder(
  step: 1 | -1,
  field: bigint,
  entries: GeneralLinearClassType,
  values: readonly (number | bigint)[],
): number {
  const F = BigInt(step) * field;
  if (values.length !== entries.length) {
    throw new RangeError('Supply one exponent per full-group primary');
  }
  const phases: Rational[] = [],
    labels: string[] = [];
  for (const [i, p] of entries.entries()) {
    let x = phase(step, field, p.degree, integer(values[i]));
    for (let j = 0; j < p.degree; j++) {
      phases.push(x);
      labels.push(p.partition.join(','));
      x = moduloOne(x.mul(F));
    }
  }
  if (new Set(phases.map(String)).size !== phases.length) {
    throw new RangeError('Use disjoint primaries of exact signed Frobenius period');
  }

  return scalarStabilizer(phases, field, labels, step).rationalOrder;
}

/** Recover the exact stabilizer and compress any decorated GL/GU lift. */
export function compress(
  domain: Domain,
  field: bigint,
  primary: GeneralLinearClassType,
  values: readonly (number | bigint)[],
) {
  const entries = linearClassEntries(domain.dimension, primary);
  const { step } = domain;
  const F = BigInt(step) * field;
  const order = scalarOrder(step, field, entries, values);
  const h = BigInt(order);
  const seen = new Set<string>();
  const blocks: Entry[] = [];
  for (const [i, p] of entries.entries()) {
    const x = phase(step, field, p.degree, integer(values[i])).mul(h);
    const key = moduloOne(x).toString();
    if (seen.has(key)) {
      continue;
    }
    let degree = 0,
      y = moduloOne(x);
    do {
      seen.add(y.toString());
      y = moduloOne(y.mul(F));
      degree++;
    } while (y.toString() !== key);

    const m = modulus(step, field, degree);
    const k = mod(x.mul(BigInt(step ** (degree - 1)) * m).toBigInt(), m);
    blocks.push({
      degree,
      partition: p.partition,
      residue: Number(k % h),
      start: least(k, m, degree, F),
    });
  }

  blocks.sort(sort);
  const profile = {
    order,
    primary: blocks.map(({ degree, partition, residue }) => ({ degree, partition, residue })),
  };
  return { profile, starts: blocks.map((b) => b.start) };
}

/** Return all canonical compressed tuples of a profile, prior to central translation. */
export function* startsFor(
  s: Spectrum,
  field: bigint,
): Generator<readonly bigint[], void, undefined> {
  const {
    coordinates,
    domain: { step },
  } = s;
  const h = BigInt(s.profile.order);
  const F = BigInt(step) * field;
  const starts: bigint[] = [];

  function* visit(i: number): Generator<readonly bigint[], void, undefined> {
    if (i === coordinates.length) {
      yield starts.slice();
      return;
    }
    const p = coordinates[i],
      m = modulus(step, field, p.degree);
    let first = BigInt(p.residue);
    if (i > 0 && compare(p, coordinates[i - 1]) === 0) {
      first = starts[i - 1] + h;
    }
    for (let x = first; x < m; x += h) {
      let j = 1,
        y = mod(x * F, m);
      while (j < p.degree && y > x) {
        y = mod(y * F, m);
        j++;
      }
      if (j !== p.degree || starts.some((z, l) => coordinates[l].degree === p.degree && z === x)) {
        continue;
      }
      starts.push(x);
      yield* visit(i + 1);
      starts.pop();
    }
  }
  yield* visit(0);
}

/** Translate by a rational scalar in turns, taking least Frobenius starts in each pool. */
export function translated(
  s: Spectrum,
  field: bigint,
  starts: readonly bigint[],
  shift: Rational,
): bigint[] {
  const {
    domain: { step },
    profile: { order },
  } = s;
  const F = BigInt(step) * field;
  const blocks = s.coordinates.map((c, i) => {
    const m = modulus(step, field, c.degree);
    const k =
      starts[i] +
      shift
        .mul(order)
        .mul(m)
        .mul(step ** (c.degree - 1))
        .toBigInt();
    return { ...c, start: least(mod(k, m), m, c.degree, F) };
  });
  return blocks.sort(sort).map((b) => b.start);
}
