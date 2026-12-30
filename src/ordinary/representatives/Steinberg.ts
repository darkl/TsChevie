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
  mixed: boolean,
): OrdinaryMatrixRepresentative {
  const tower = fields(q, false),
    b = tower.base,
    a = matrices(b);
  const data = spectralData(model, x, tower);
  const digits = parameters(b, data);
  const { matrix: section, gram } = naturalStrings(model, b).section(digits);
  checkSpectrum(b, section, data.e);
  const n = section.length;
  function power(g: Matrix, e: bigint) {
    let t = g,
      w = identity(n);
    while (e > 0n) {
      if (e % 2n === 1n) {
        w = a.times(w, t);
      }
      e /= 2n;
      if (e > 0n) {
        t = a.times(t, t);
      }
    }
    return w;
  }
  // Raise to a q-power large enough to kill the unipotent part and
  // congruent to one on the full splitting torus.
  let e = BigInt(data.period) + 1n;
  while (e < BigInt(n)) {
    e *= BigInt(data.period) + 1n;
  }
  const semisimple = power(section, e);
  let matrix: Matrix = semisimple,
    exponent = String(e);
  if (mixed) {
    matrix = section;
    exponent = '1';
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
    equal(unipotent, unit) === mixed ||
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
