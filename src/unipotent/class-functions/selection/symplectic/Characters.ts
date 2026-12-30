import { dualModel } from './DualPoints.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Count } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rationalValue, valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { assignments, parityLabel, multiplierSolution } from '../ReciprocalDescent.js';
import {
  dualCharacterDomain,
  orthogonalScalarExponent,
} from '../../irreducible/even-symplectic/DualCharacterDomain.js';
import type { SymplecticValueForm } from '../../irreducible/SymplecticValueForms.js';
import { polynomial } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { dualDescription, reciprocalProfiles, type Dual } from '../Reciprocal.js';
import type { Entry } from '../Selection.js';
import type { OrdinaryCharacterCondition } from '../Types.js';
import type { OrdinarySymplecticDual, OrdinarySymplecticGroup } from './Types.js';

export interface Row extends Dual {
  readonly domain: OrdinarySymplecticDual;
  readonly offset: Count;
  readonly conditions: readonly OrdinaryCharacterCondition[];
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
    for (const supply of assignments(group, oddQuotient, slotsWithPowers)) {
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
              multiplier: multiplierSolution(solution, weights, offset),
            }),
          };
          yield {
            model: dualModel(group, domain),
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
