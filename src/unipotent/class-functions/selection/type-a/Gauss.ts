import { isPrime } from '../../../../algebra/FiniteField.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { IntermediateTypeAExpression } from '../../irreducible/type-a/IntermediateTypeAExpression.js';
import { common } from '../../irreducible/type-a/intermediate/OrbitProfiles.js';
import { quadraticTraceUnit } from '../../irreducible/type-a/ordered/LinearTraceGauss.js';
import { powerOrbit } from './Branches.js';
import type { OrdinaryTypeAField, OrdinaryGaussCondition } from './Types.js';

type Alternative = OrdinaryGaussCondition['alternatives'][number];

// A prime is either a unit modulo 2n or a prime divisor of 2n.
// Follow its power and the exponent modulo four until both repeat.
function residuePairs(field: OrdinaryTypeAField) {
  const { modulus, characteristic, index, step } = field;
  const pairs = new Map<number, Alternative>();
  function visit(p: number) {
    const prime = (p % 4) as 1 | 3;
    for (const { power, exponent } of powerOrbit(modulus, p)) {
      if (common(modulus, power - step) === index) {
        pairs.set(prime * 4 + exponent, { prime, exponent });
      }
    }
  }
  if (characteristic === 'odd') {
    for (let p = 1; p < modulus; p += 2) {
      if (common(p, modulus) === 1 || (modulus % p === 0 && isPrime(p))) {
        visit(p);
      }
    }
  } else {
    visit(characteristic);
  }
  return [...pairs.values()];
}

interface Branch {
  readonly unit: CyclotomicNumber;
  readonly condition: OrdinaryGaussCondition;
}

function fixed(unit: CyclotomicNumber, residue: 1 | 3): Branch[] {
  return [{ unit, condition: { kind: 'gauss', residue, modulus: 4, alternatives: [] } }];
}

/** Only an odd power of the quadratic Gauss sum can distinguish p and f
 * at fixed q mod 4. Every even power is already determined by that residue. */
export function gaussBranches(
  field: OrdinaryTypeAField,
  formula: IntermediateTypeAExpression,
): Branch[] {
  const relevant = formula.components.filter((c) => c.order % 2 === 0 && !c.coefficient.isZero);
  if (relevant.length === 0) {
    return fixed(CyclotomicNumber.of(1), 1);
  }
  const residue = ((field.index + field.step) % 4) as 1 | 3;
  if (
    !relevant.some(
      (c) =>
        ('gauss' in c && c.gauss !== undefined && c.gauss.power % 2 === 1) ||
        ('regularScalar' in c && c.regularScalar?.quadraticGauss === true),
    )
  ) {
    return fixed(CyclotomicNumber.rootOfUnity(4, (residue - 1) / 2), residue);
  }

  const square = formula.selection.additiveCharacterSquareClass ?? 1;
  const groups: { unit: CyclotomicNumber; alternatives: Alternative[] }[] = [];
  for (const pair of residuePairs(field)) {
    const unit = quadraticTraceUnit(pair.prime, pair.exponent, square);
    const group = groups.find((g) => g.unit.equals(unit));
    if (group === undefined) {
      groups.push({ unit, alternatives: [pair] });
    } else {
      group.alternatives.push(pair);
    }
  }
  if (groups.length === 0) {
    throw new Error('No quadratic Gauss normalization for this determinant branch');
  }
  return groups.map(({ unit, alternatives }) => ({
    unit,
    condition: { kind: 'gauss', residue, modulus: 4, alternatives },
  }));
}
