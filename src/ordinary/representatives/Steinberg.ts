import type { Rational } from '../../algebra/Rational.js';
import type { OrdinaryFamilyPoint } from '../index.js';
import { fields, type Field } from './Field.js';
import { identity, equal, matrices, type Matrix } from './Matrix.js';
import { naturalStrings, type NaturalModel } from './NaturalStrings.js';
import { checkSpectrum, spectralData } from './Spectrum.js';
import type { OrdinaryMatrixRepresentative } from './Types.js';

/** Invert the exterior traces on the Steinberg section in long-first
 * node order. In F4 the adjoint trace separates the first two long
 * nodes from the exterior-square trace. All coefficients are integral. */
function parameters(b: Field, { e, adjoint }: ReturnType<typeof spectralData>) {
  const { add, neg, mul } = b;
  const z = neg(add(1, e[1]));
  if (e.length === 8) {
    return [add(z, neg(e[2])), z];
  }
  const x = add(z, neg(adjoint));
  const w = add(add(1, add(z, z)), neg(e[2]));
  const y = add(add(x, w), neg(add(add(z, z), add(mul(z, z), e[3]))));
  return [x, y, w, z];
}

/** Take the semisimple part of a section of the adjoint quotient.
 * Retain the regular element itself only for a local class whose
 * rational orbit is unique. */
export function steinbergRepresentative(
  model: NaturalModel,
  x: readonly Rational[],
  point: OrdinaryFamilyPoint,
  q: number,
  localPower: number,
): OrdinaryMatrixRepresentative {
  const tower = fields(q, false),
    b = tower.base,
    a = matrices(b);
  const data = spectralData(model, x, tower);
  const digits = parameters(b, data);
  const { matrix: section, gram } = naturalStrings(model, b).section(digits);
  checkSpectrum(b, section, data.e);
  const n = section.length;
  const { power } = a;
  // Raise to a q-power large enough to kill the unipotent part and
  // congruent to one on the full splitting torus.
  let e = BigInt(data.period) + 1n;
  while (e < BigInt(n)) {
    e *= BigInt(data.period) + 1n;
  }
  const semisimple = power(section, e);
  let matrix: Matrix = semisimple,
    exponent = String(e);
  if (localPower === 1) {
    matrix = section;
    exponent = '1';
  } else if (localPower > 1) {
    // Keep the semisimple factor, and raise only the unipotent
    // to characteristic p. The displayed exponent reproduces both.
    const p = BigInt(localPower);
    matrix = a.times(semisimple, power(a.times(section, a.solve(semisimple).inverse), p));
    exponent = String(p + e * (BigInt(data.period) + 1n - p));
  }
  if (!equal(power(semisimple, BigInt(data.period)), identity(n))) {
    throw new Error('Wrong semisimple period');
  }
  const unipotent = a.times(matrix, a.solve(semisimple).inverse);
  const determinant = a.solve(matrix).determinant;
  const unit = identity(n);
  if (
    determinant !== 1 ||
    !equal(matrix, a.times(semisimple, unipotent)) ||
    equal(unipotent, unit) === localPower > 0 ||
    !equal(power(unipotent, e), unit)
  ) {
    throw new Error('Incorrect regular Jordan factors');
  }
  if (gram !== undefined) {
    a.checkForm(semisimple, gram);
    a.checkForm(unipotent, gram);
  }
  return {
    kind: 'matrix',
    field: b.data,
    matrix,
    semisimple,
    unipotent,
    point,
    primary: [],
    determinant,
    ...(gram !== undefined && { gram }),
    natural: {
      model: model.model,
      weights: model.weights.map((w) => w.slice()),
      word: [],
      steinberg: digits,
      exponent,
    },
  };
}
