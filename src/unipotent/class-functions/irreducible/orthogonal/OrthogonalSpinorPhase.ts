import { q } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { OrthogonalCharacterPower } from '../even-symplectic/EvenCharacterTypes.js';
import type { OrthogonalValueParameter } from './OrthogonalCharacterTypes.js';

/** Semisimple primary formula for the quadratic spinor norm; unipotents have odd order. */
export function orthogonalSpinorPhase(
  parameter: OrthogonalValueParameter,
  selected: boolean,
): {
  readonly sign: 1 | -1;
  readonly quadraticMinusOne: boolean;
  readonly powers: readonly OrthogonalCharacterPower[];
} {
  if (!selected) {
    return { sign: 1, quadraticMinusOne: false, powers: [] };
  }
  const powers: OrthogonalCharacterPower[] = [];
  for (const c of parameter.cycles) {
    let multiplicity = 1;
    if ('multiplicity' in c) {
      multiplicity = c.multiplicity;
    }
    if (multiplicity % 2 === 0) {
      continue;
    }
    powers.push(
      Object.freeze({
        argument: c.element.expression,
        exponent: new RationalLaurentPolynomial(q.pow(c.length).sub(c.sign), 2),
      }),
    );
  }
  const minus = parameter.minusOne;
  let rank = 0;
  let nonsplit = false;
  if (typeof minus === 'string') {
    rank = Number(minus !== 'absent');
    nonsplit = minus === 'nonsplit';
  } else if (minus !== undefined) {
    rank = minus.rank;
    nonsplit = minus.form === 'nonsplit';
  }
  let sign: 1 | -1 = 1;
  if (nonsplit) {
    sign = -1;
  }
  return {
    sign,
    quadraticMinusOne: rank % 2 === 1,
    powers: Object.freeze(powers),
  };
}
