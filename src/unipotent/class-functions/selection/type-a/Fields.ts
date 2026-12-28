import { finiteField } from '../../../../algebra/FiniteField.js';
import { common } from '../../../../algebra/Rational.js';
import type { OrdinaryTypeAField, OrdinaryTypeARequest } from './Types.js';

interface DeterminantCondition {
  readonly dimension: number;
  readonly step: 1 | -1;
  readonly fieldIndex: number;
  readonly requiredPrimePart: number;
}

// Odd field indices force characteristic two. A defect in the central
// attachment can also force a prime. Visit its finite power orbit modulo
// 2n without selecting a field or imposing a bound on the exponent.
export function* powerOrbit(
  modulus: number,
  p: number,
): Generator<{ power: number; exponent: 0 | 1 | 2 | 3 }, void, undefined> {
  const seen = new Set<string>();
  const period = BigInt(modulus);
  const prime = BigInt(p);
  let power = Number(prime % period);
  let exponent: 0 | 1 | 2 | 3 = 1;
  while (!seen.has(power + ',' + exponent)) {
    yield { power, exponent };
    seen.add(power + ',' + exponent);
    power = Number((BigInt(power) * prime) % period);
    exponent = ((exponent + 1) % 4) as 0 | 1 | 2 | 3;
  }
}

function attainable(modulus: number, step: number, index: number, p: number): boolean {
  for (const { power } of powerOrbit(modulus, p)) {
    if (common(modulus, power - step) === index) {
      return true;
    }
  }
  return false;
}

export function condition(d: DeterminantCondition): OrdinaryTypeAField | undefined {
  const { dimension, step, fieldIndex: index, requiredPrimePart } = d;
  const modulus = 2 * dimension;
  let characteristic: 'odd' | number = 'odd';
  if (index % 2 === 1) {
    characteristic = 2;
  }
  if (requiredPrimePart > 1) {
    const p = finiteField(requiredPrimePart, 0).characteristic;
    if ((p === 2) !== (index % 2 === 1)) {
      return undefined;
    }
    characteristic = p;
  }
  if (characteristic !== 'odd' && !attainable(modulus, step, index, characteristic)) {
    return undefined;
  }
  return Object.freeze({
    kind: 'determinant',
    characteristic,
    modulus,
    step,
    index,
    requiredPrimePart,
  });
}

/** Frobenius acts by inversion on the derived labels in unitary type. */
export function typeAForm(input: OrdinaryTypeARequest): 'linear' | 'unitary' {
  if (input.kind === 'type-a') {
    return input.form;
  }
  if (input.kind === 'su' || input.kind === 'psu' || input.kind === 'pgu') {
    return 'unitary';
  }
  return 'linear';
}
