import { q } from '../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Count } from '../../../algebra/RationalLaurentPolynomial.js';
import { rationalValue, valueProduct } from '../../green/factorization/GreenPolynomials.js';
import { comparePrimary } from '../catalogs/PrimaryProfiles.js';
import { traceOrbitCount } from '../catalogs/TraceOrbitCounts.js';
import { traceOrbitMultiplicity } from '../catalogs/TraceOrbits.js';
import {
  addClassCounts,
  fixedTracePool,
  scaleClassCount,
} from '../catalogs/projective/ProjectiveTraceCounts.js';
import { scalarCharacterExponent } from '../irreducible/even-symplectic/EvenCharacterSpecialization.js';
import type { EigenvalueExpression } from '../symbolic/ExpressionTypes.js';
import type { OrdinaryCapacity } from './Types.js';
import type { OrdinarySymplecticSlot, OrdinaryMultiplierSolution } from './symplectic/Types.js';
import { capacity } from './Primary.js';
import { polynomial, type NativePoint } from './Exact.js';

type Sign = 1 | -1;
const signs = [1, -1] as const;

// Squaring in the signed torus takes a primitive orbit and its negative
// to one primitive even orbit unless negation fixes the source. In that
// case the square has shorter orbit. These are all fibres of squaring.
function countByParity(degree: number, sign: Sign, residue: 1 | 3, quadratic: Sign) {
  const total = traceOrbitCount(degree, sign, 'square');
  const fixed = fixedTracePool(degree, sign, 'square', residue);
  return scaleClassCount(addClassCounts(total, scaleClassCount(fixed, -quadratic)), 1, 2);
}

interface Assignment {
  readonly slots: readonly OrdinarySymplecticSlot[];
  readonly capacities: readonly OrdinaryCapacity[];
  readonly multiplicity: Count;
}

/** Sort parity only within an identical decoration. Different partitions distinguish the slots. */
export function* assignments(
  group: { characteristic: 2 } | { characteristic: 0; qMod4: 1 | 3 },
  separate: boolean,
  slots: readonly OrdinarySymplecticSlot[],
): Generator<Assignment, void, undefined> {
  if (group.characteristic === 2 || !separate) {
    const { multiplicity, conditions } = traceOrbitMultiplicity(slots, (degree, sign) =>
      traceOrbitCount(degree, sign, 'square', group.characteristic),
    );
    yield { slots, capacities: conditions.map(capacity), multiplicity };
    return;
  }
  const { qMod4 } = group;
  const path: OrdinarySymplecticSlot[] = [];
  function* visit(i: number): Generator<Assignment, void, undefined> {
    if (i < slots.length) {
      const previous = path[i - 1];
      for (const quadratic of signs) {
        if (
          quadratic === 1 &&
          previous?.quadratic === -1 &&
          comparePrimary(slots[i], previous) === 0
        ) {
          continue;
        }
        path.push({ ...slots[i], quadratic });
        yield* visit(i + 1);
        path.pop();
      }
      return;
    }

    const capacities: OrdinaryCapacity[] = [];
    const counts = signs.map((quadratic) => {
      const { conditions, multiplicity } = traceOrbitMultiplicity(
        path.filter((s) => s.quadratic === quadratic),
        (d, s) => countByParity(d, s, qMod4, quadratic),
      );
      capacities.push(...conditions.map((c) => ({ ...capacity(c), quadratic })));
      return multiplicity;
    });
    yield { slots: path.slice(), capacities, multiplicity: rationalValue(valueProduct(counts)) };
  }
  yield* visit(0);
}

export function parityLabel(slots: readonly OrdinarySymplecticSlot[]) {
  return slots.map((s) => (s.quadratic === 1 ? 'even' : 'odd')).join(',');
}

export function validateStarts(
  qMod4: 1 | 3,
  slots: readonly OrdinarySymplecticSlot[],
  { fieldSize: size, character }: NativePoint,
): void {
  if (size < 3n || size % 4n !== BigInt(qMod4)) {
    throw new RangeError('Field size lies outside the selected residue modulo four');
  }
  for (const [i, slot] of slots.entries()) {
    const k = character[i];
    if (slot.quadratic !== undefined && (k % 2n === 0n) !== (slot.quadratic === 1)) {
      throw new RangeError('Determinant exponent has the wrong parity for this orbit pool');
    }
    if (slot.degree === 1 && (2n * k) % (size - BigInt(slot.sign)) === 0n) {
      throw new RangeError(
        'A free reciprocal orbit excludes trivial and isolated quadratic characters',
      );
    }
  }
}

/** Keep the unreduced solution on the selected lift, also for negative unitary starts. */
export function multiplierExponent(
  multiplier: OrdinaryMultiplierSolution,
  offset: Count,
  { fieldSize: size, character }: NativePoint,
): bigint {
  const weight = scalarCharacterExponent(
    {
      kind: 'scalar-trivial',
      weights: multiplier.weights,
      modulus: q.sub(1),
      offset,
    },
    size,
    character,
  );
  const numerator = BigInt(multiplier.solution) * (size - 1n) - weight;
  if (numerator % 2n !== 0n) {
    throw new RangeError('No scalar-trivial multiplier twist on the marked row');
  }

  return numerator / 2n;
}

export function multiplierSolution(
  solution: 0 | 1,
  weights: readonly number[],
  offset: Count,
): OrdinaryMultiplierSolution {
  const constant = addClassCounts(new Count(q.sub(1).mul(solution)), scaleClassCount(offset, -1));
  return { solution, weights, constant: polynomial(constant) };
}

/** Eliminate the final theta coordinate and keep the argument of its dependent character. */
export function descendTerm<T extends { theta: { argument: readonly EigenvalueExpression[] } }>(
  term: T,
  multiplier: OrdinaryMultiplierSolution,
) {
  const args = term.theta.argument;
  const argument = args.at(-1);
  if (argument === undefined) {
    throw new Error('Missing multiplier argument');
  }
  return {
    ...term,
    theta: { ...term.theta, argument: args.slice(0, -1) },
    multiplier: { ...multiplier, argument },
  };
}
