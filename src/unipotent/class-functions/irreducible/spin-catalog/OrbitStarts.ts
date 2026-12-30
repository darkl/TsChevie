import { integer, Rational } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { dualFourSet, fourSetPhase } from '../paired/PairedSpectrum.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { checkField, type SpinDomain } from './CatalogDomain.js';
import { samePool, type OrbitCoordinate } from './DualOrbits.js';

interface OrbitFamily extends SpinDomain {
  readonly coordinates: readonly OrbitCoordinate[];
  readonly multiplicity: RationalLaurentPolynomial;
}

/** One tuple in the marked coordinate order. The multiplier and phases are in turns. */
export interface OrbitTuple {
  readonly fieldSize: bigint;
  readonly multiplier: Rational;
  readonly residues: readonly bigint[];
  readonly phases: readonly Rational[];
}

// Classes use the trivial multiplier. On the character side normalization
// by norm twists leaves exactly one multiplier for each covering sign.
function starts(family: Pick<OrbitFamily, 'coordinates'>, field: bigint, cover: Sign) {
  const multiplier = new Rational(Number(cover === -1), field - 1n);
  const slots = family.coordinates.map((c, i) => {
    const modulus = c.modulus.evaluate(field).toBigInt();
    const repeated = i > 0 && samePool(family.coordinates[i - 1], c);
    const separate = c.quadratic !== undefined && !c.exchanged;
    const squareSide = separate && modulus % 4n === 2n;

    // When negation swaps the quadratic signs, minimize on the square
    // side only. Equality at a later step detects a shorter orbit.
    function canonical(k: bigint): Rational | undefined {
      if (k < 0n || k >= modulus) {
        return undefined;
      }
      if (separate && (k % 2n === 0n) !== (c.quadratic === 1)) {
        return undefined;
      }

      const start = fourSetPhase(k, modulus, multiplier, c.sign, c.exchanged);
      let y = start;
      for (let power = 0; power < c.degree; power++) {
        for (const [j, x] of dualFourSet(y, multiplier).entries()) {
          if (squareSide && j % 2 !== 0) {
            continue;
          }
          if ((power !== 0 || j !== 0) && x.sub(start).numerator <= 0n) {
            return undefined;
          }
        }
        y = moduloOne(y.mul(field));
      }
      return start;
    }
    return { modulus, repeated, canonical };
  });
  return { multiplier, slots };
}

/** Check one supplied tuple directly, without visiting any earlier orbits. */
export function checkedTuple(
  family: OrbitFamily,
  cover: Sign,
  size: number | bigint,
  values: readonly (number | bigint)[],
): OrbitTuple {
  const fieldSize = checkField(size, family.residue);
  return checkedStarts(family, cover, fieldSize, values);
}

/** Validate residues on the return chart after checking the field branch. */
export function checkedStarts(
  family: Pick<OrbitFamily, 'coordinates'>,
  cover: Sign,
  fieldSize: bigint,
  values: readonly (number | bigint)[],
): OrbitTuple {
  if (values.length !== family.coordinates.length) {
    throw new RangeError('Supply one residue for each free four-set');
  }

  const { multiplier, slots } = starts(family, fieldSize, cover);
  const residues = values.map((k) => integer(k));
  const phases = slots.map(({ canonical, repeated }, i) => {
    const phase = canonical(residues[i]);
    if (phase === undefined || (repeated && residues[i - 1] >= residues[i])) {
      throw new RangeError(
        'Choose increasing canonical residues on primitive four-sets of each type',
      );
    }
    return phase;
  });
  return { fieldSize, multiplier, residues, phases };
}

/** Realize the symbolic binomial factors in order, retaining each accepted phase. */
export function* orbitTuples(
  family: OrbitFamily,
  cover: Sign,
  fieldSize: bigint,
): Generator<OrbitTuple, void, undefined> {
  if (family.multiplicity.evaluate(fieldSize).toBigInt() === 0n) {
    return;
  }

  yield* orbitStarts(family, cover, fieldSize);
}

/** Stream primitive starts after checking field and capacity constraints. */
export function* orbitStarts(
  family: Pick<OrbitFamily, 'coordinates'>,
  cover: Sign,
  fieldSize: bigint,
): Generator<OrbitTuple, void, undefined> {
  const { multiplier, slots } = starts(family, fieldSize, cover);
  const residues: bigint[] = [];
  const phases: Rational[] = [];
  function* visit(i: number): Generator<OrbitTuple, void, undefined> {
    if (i === slots.length) {
      yield { fieldSize, multiplier, residues: residues.slice(), phases: phases.slice() };
      return;
    }

    const { modulus, repeated, canonical } = slots[i];
    let start = 0n;
    if (repeated) {
      start = residues[i - 1] + 1n;
    }
    for (let k = start; k < modulus; k++) {
      const phase = canonical(k);
      if (phase !== undefined) {
        residues.push(k);
        phases.push(phase);
        yield* visit(i + 1);
        phases.pop();
        residues.pop();
      }
    }
  }
  yield* visit(0);
}
