import { q } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Count } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rationalValue, valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { comparePrimary, primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { traceOrbitCount } from '../../catalogs/TraceOrbitCounts.js';
import { traceOrbitMultiplicity } from '../../catalogs/TraceOrbits.js';
import {
  addClassCounts,
  fixedTracePool,
  scaleClassCount,
} from '../../catalogs/projective/ProjectiveTraceCounts.js';
import {
  dualCharacterDomain,
  orthogonalScalarExponent,
} from '../../irreducible/even-symplectic/DualCharacterDomain.js';
import type { SymplecticValueForm } from '../../irreducible/SymplecticValueForms.js';
import { polynomial } from '../Exact.js';
import { capacity, coordinate } from '../Primary.js';
import { dualDescription, reciprocalProfiles, type Dual } from '../Reciprocal.js';
import type { Entry } from '../Selection.js';
import type { OrdinaryCapacity, OrdinaryCharacterCondition } from '../Types.js';
import type {
  OrdinarySymplecticDual,
  OrdinarySymplecticGroup,
  OrdinarySymplecticSlot,
} from './Types.js';

export interface Row extends Dual {
  readonly domain: OrdinarySymplecticDual;
  readonly offset: Count;
  readonly conditions: readonly OrdinaryCharacterCondition[];
}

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
function* assignments(
  group: OrdinarySymplecticGroup,
  slots: readonly OrdinarySymplecticSlot[],
): Generator<Assignment, void, undefined> {
  if (group.characteristic === 2 || group.kind === 'gsp') {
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

function negativeFactor({ negative }: Pick<Dual, 'negative'>) {
  if (negative === undefined) {
    return { offset: new Count(0), stabilizer: 1 as const };
  }
  const { core, witt, degenerate } = negative;
  if (core === undefined) {
    throw new Error('Expected a positive-rank negative factor');
  }
  const factor = { rank: core.rank, sign: witt, degenerate };
  let stabilizer: 1 | 2 = 1;
  if (!degenerate) {
    stabilizer = 2;
  }
  return {
    negative: factor,
    offset: orthogonalScalarExponent({ ...core, sign: witt }),
    stabilizer,
  };
}

function parityLabel(slots: readonly OrdinarySymplecticSlot[]) {
  return slots.map((s) => (s.quadratic === 1 ? 'even' : 'odd')).join(',');
}

/** Freeze the multiplier equation before constructing the phase sum.
 * PGSp takes one solution for a self-twist, two otherwise. PSp retains
 * each ordered individual symbol and tests only its central sign. */
export function* rows(
  group: OrdinarySymplecticGroup,
  form: SymplecticValueForm,
): Generator<Entry<Row>, void, undefined> {
  const oddQuotient = group.characteristic === 0 && group.kind !== 'gsp';
  const oddAdjoint = group.characteristic === 0 && group.kind === 'pgsp';
  for (const { slots, factors, labels } of reciprocalProfiles(group)) {
    const { coordinates, conditions } = dualCharacterDomain(form, {
      characteristic: group.characteristic,
      factors,
    });
    // The plane is a fixed symbol of its own. The remaining determinants are free.
    const free: OrdinaryCharacterCondition[] = [];
    for (const c of conditions) {
      if (c.kind === 'full-or-isolated-quadratic') {
        free.push({ ...c, kind: 'full-reciprocal-orbit' });
      } else if (c.kind !== 'scalar-trivial') {
        free.push(c);
      }
    }
    const weights = slots.map(primaryBlockSize);
    if (group.characteristic === 2) {
      weights.fill(0);
    }
    const slotsWithPowers = slots.map((s, i) => {
      const { multiplierPower } = coordinates[i];
      return { ...s, ...(multiplierPower !== undefined && { multiplierPower }) };
    });
    for (const supply of assignments(group, slotsWithPowers)) {
      const parity = supply.slots.reduce(
        (sum, s, i) => sum + weights[i] * Number(s.quadratic === -1),
        0,
      );
      for (const fixed of labels()) {
        const { negative, offset, stabilizer } = negativeFactor(fixed);
        if (oddQuotient && (offset.evaluate(group.qMod4).toBigInt() + BigInt(parity)) % 2n !== 0n) {
          continue;
        }
        const description = dualDescription(fixed, slots);
        const inputs = coordinates.map(coordinate);
        let multiplicity = supply.multiplicity;
        if (group.kind === 'gsp') {
          const modulus = new Count(q.sub(1), stabilizer);
          inputs.push(coordinate({ name: 'omega', modulus }));
          multiplicity = rationalValue(valueProduct([multiplicity, modulus]));
        }

        const solutions: (0 | 1)[] = [0];
        if (oddAdjoint && stabilizer === 1) {
          solutions.push(1);
        }
        for (const solution of solutions) {
          const parts = [description.label];
          if (oddQuotient && slots.length > 0) {
            parts.push(parityLabel(supply.slots));
          }
          const constant = addClassCounts(
            new Count(q.sub(1).mul(solution)),
            scaleClassCount(offset, -1),
          );
          if (solutions.length === 2) {
            parts.push('twist ' + solution);
          }
          const domain: OrdinarySymplecticDual = {
            kind: 'symplectic-dual',
            slots: supply.slots,
            weights,
            offset: polynomial(offset),
            ...(negative !== undefined && { negative }),
            ...(group.kind !== 'psp' && { twistStabilizer: stabilizer }),
            ...(oddAdjoint && {
              multiplier: { solution, constant: polynomial(constant), weights },
            }),
          };
          yield {
            native: { ...fixed, factors, offset, domain, conditions: free },
            domain,
            series: group.kind,
            label: parts.join(' '),
            marks: description.marks,
            inputs,
            capacities: supply.capacities,
            multiplicity: polynomial(multiplicity),
          };
        }
      }
    }
  }
}
