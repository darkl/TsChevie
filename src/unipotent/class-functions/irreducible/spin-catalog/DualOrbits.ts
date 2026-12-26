import { q, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational, integer } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { bipartitions, type Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { integerPartitions } from '../../../classical/characters/SymmetricCharacters.js';
import { mobius, primaryMultiplicity } from '../../catalogs/PrimaryCounting.js';
import { dualFourSet, fourSetPhase } from '../paired/PairedSpectrum.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

/** Return of a Frobenius orbit of {y,−y,μ/y,−μ/y} after degree steps. */
export interface SpinOrbitType {
  readonly degree: number;
  /** +1 returns to y and −1 to μ/y, up to the exchange bit. */
  readonly sign: Sign;
  /** Negate the return, joining the two sides into one primary. */
  readonly exchanged: boolean;
}

/** One cyclic parameter k with partitions on the marked side and its negative.
 * Empty sides are allowed on separate returns. An exchange repeats the first partition. */
export interface SpinDualCoordinate extends SpinOrbitType {
  readonly modulus: LaurentPolynomial;
  readonly first: readonly number[];
  readonly second: readonly number[];
}

/** Realizability requires available(q) ≥ required in each pool. */
export interface SpinOrbitCapacity extends SpinOrbitType {
  readonly available: RationalLaurentPolynomial;
  readonly required: number;
}

const signs = [1, -1] as const;

function* types(rank: number): Generator<SpinOrbitType, void, undefined> {
  for (let degree = 1; degree <= rank; degree++) {
    for (const sign of signs) {
      yield { degree, sign, exchanged: false };
      if (2 * degree <= rank) {
        yield { degree, sign, exchanged: true };
      }
    }
  }
}

/** Sort orbit types, then sort actual starts within each type. The ordered
 * decorations on those starts are free, even when two partitions agree. */
export function* coordinateLists(
  rank: number,
): Generator<readonly SpinDualCoordinate[], void, undefined> {
  const pools = [...types(rank)];
  function* visit(
    remaining: number,
    start: number,
  ): Generator<readonly SpinDualCoordinate[], void, undefined> {
    if (remaining === 0) {
      yield [];
      return;
    }
    for (let i = start; i < pools.length; i++) {
      const type = pools[i];
      const { degree, sign, exchanged } = type;
      if (degree > remaining) {
        break;
      }
      const step = degree * (1 + Number(exchanged));
      const modulus = q.pow(degree).sub(sign);
      for (let size = 1; step * size <= remaining; size++) {
        let pairs: readonly Bipartition[];
        if (exchanged) {
          pairs = integerPartitions(size).map((p) => [p, p] as const);
        } else {
          pairs = bipartitions(size);
        }
        for (const tail of visit(remaining - step * size, i)) {
          for (const [first, second] of pairs) {
            yield [{ ...type, modulus, first, second }, ...tail];
          }
        }
      }
    }
  }
  yield* visit(rank, 0);
}

// Möbius inversion with return in the Klein four group. An even
// iterate sends every return to the identity. Remove c²=μ and x²=−μ
// before inversion, since their four-sets have only two points.
function available(type: SpinOrbitType, cover: Sign, minus: Sign): RationalLaurentPolynomial {
  const { degree, sign, exchanged } = type;
  let count = ZERO;
  const side = 1 - 2 * Number(exchanged);
  for (let l = 1; l <= degree; l++) {
    if (degree % l !== 0) {
      continue;
    }
    const d = degree / l;
    const Q = q.pow(d);
    if (l % 2 === 1) {
      const fixed = Number(cover ** d === side);
      const opposite = Number((cover * minus) ** d === sign * side);
      count = count.add(Q.sub(sign + 2 * (fixed + opposite)).mul(mobius(l)));
    } else if (sign === 1 && !exchanged) {
      count = count.add(Q.sub(2).mul(4 * mobius(l)));
    }
  }
  return new RationalLaurentPolynomial(count, 4 * degree);
}

function same(a: SpinOrbitType, b: SpinOrbitType): boolean {
  return a.degree === b.degree && a.sign === b.sign && a.exchanged === b.exchanged;
}

/** Count choices of increasing starts independently for each return type. */
export function orbitCounts(
  coords: readonly SpinDualCoordinate[],
  cover: Sign,
  minus: Sign,
): {
  readonly capacities: readonly SpinOrbitCapacity[];
  readonly multiplicity: RationalLaurentPolynomial;
} {
  const capacities: SpinOrbitCapacity[] = [];
  for (let i = 0; i < coords.length; ) {
    const type = coords[i];
    let j = i + 1;
    while (j < coords.length && same(type, coords[j])) {
      j++;
    }
    const { degree, sign, exchanged } = type;
    capacities.push({
      degree,
      sign,
      exchanged,
      required: j - i,
      available: available(type, cover, minus),
    });
    i = j;
  }
  const multiplicity = primaryMultiplicity(
    capacities.map(({ available, required }) => ({
      count: available,
      decorations: Array<string>(required).fill(''),
    })),
  );
  return { capacities, multiplicity };
}

function canonical(c: SpinDualCoordinate, field: bigint, multiplier: Rational, k: bigint): boolean {
  const modulus = c.modulus.evaluate(field).toBigInt();
  if (k < 0n || k >= modulus) {
    return false;
  }
  const start = fourSetPhase(k, modulus, multiplier, c.sign, c.exchanged);
  let y = start;
  for (let i = 0; i < c.degree; i++) {
    for (const [j, x] of dualFourSet(y, multiplier).entries()) {
      if ((i !== 0 || j !== 0) && x.sub(start).numerator <= 0n) {
        return false;
      }
    }
    y = moduloOne(y.mul(field));
  }
  return true;
}

/** The least turn in each primitive orbit gives one origin, without
 * enumerating earlier parameters to test a supplied tuple. */
export function verifyStarts(
  coords: readonly SpinDualCoordinate[],
  field: bigint,
  multiplier: Rational,
  values: readonly (number | bigint)[],
): readonly bigint[] {
  if (values.length !== coords.length) {
    throw new RangeError('Supply one residue for each free four-set');
  }
  const ks = values.map((k) => integer(k));
  for (const [i, c] of coords.entries()) {
    if (
      !canonical(c, field, multiplier, ks[i]) ||
      (i > 0 && same(coords[i - 1], c) && ks[i - 1] >= ks[i])
    ) {
      throw new RangeError(
        'Choose increasing canonical residues on primitive four-sets of each type',
      );
    }
  }
  return ks;
}

/** Iterate distinct cyclic choices in the same order as the symbolic binomial factors. */
export function* orbitStarts(
  coords: readonly SpinDualCoordinate[],
  field: bigint,
  multiplier: Rational,
): Generator<readonly bigint[], void, undefined> {
  const chosen: bigint[] = [];
  function* visit(i: number): Generator<readonly bigint[], void, undefined> {
    if (i === coords.length) {
      yield chosen.slice();
      return;
    }
    const c = coords[i];
    let start = 0n;
    if (i > 0 && same(coords[i - 1], c)) {
      start = chosen[i - 1] + 1n;
    }
    const upper = c.modulus.evaluate(field).toBigInt();
    for (let k = start; k < upper; k++) {
      if (canonical(c, field, multiplier, k)) {
        chosen.push(k);
        yield* visit(i + 1);
        chosen.pop();
      }
    }
  }
  yield* visit(0);
}
