import { q } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { OrthogonalCharacterPower } from '../even-symplectic/EvenCharacterTypes.js';
import type { OddFieldOrthogonalOuterClass } from '../full-orthogonal/OuterTypes.js';
import type { OrthogonalValueParameter } from './OrthogonalCharacterTypes.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { reciprocalCyclePhases } from '../../symbolic/signed-cycles/SignedCycleMatching.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';

/** Combine the optional spinor norm and prescribed quadratic cycles on the same primary basis. */
export function orthogonalSpinorPhase(
  parameter: OrthogonalValueParameter | OddFieldOrthogonalOuterClass,
  selected: boolean,
  cycles: readonly EvenTorusCycle[] = [],
  point: readonly SymbolicElement[] = [],
): {
  readonly sign: 1 | -1;
  readonly quadraticMinusOne: boolean;
  readonly powers: readonly OrthogonalCharacterPower[];
} {
  if (!selected && cycles.length === 0) {
    return { sign: 1, quadraticMinusOne: false, powers: [] };
  }
  const odd = new Set<number>();
  const minus = parameter.minusOne;
  let rank = 0;
  let nonsplit = false;
  if (selected && typeof minus === 'string') {
    rank = Number(minus !== 'absent');
    nonsplit = minus === 'nonsplit';
  } else if (selected && typeof minus === 'object') {
    rank = minus.rank;
    if ('minusDiscriminant' in parameter) {
      nonsplit = parameter.minusDiscriminant === -1;
    } else {
      nonsplit = 'form' in minus && minus.form === 'nonsplit';
    }
  }
  // The negative dual cycles (factor -1) carry quadratic characters.
  // Restrict to the matched primary. An even return length kills the
  // character. Inversion and Frobenius leave its square class unchanged.
  if (cycles.length !== 0) {
    const indices = new Map<string, number>();
    for (const [i, c] of parameter.cycles.entries()) {
      for (const phase of reciprocalCyclePhases(c, symbolicConstant(1))) {
        indices.set(expressionKey(phase.expression), i);
      }
    }
    for (const [i, c] of cycles.entries()) {
      if (c.factor !== -1) {
        continue;
      }
      const argument = point[i].expression;
      if (argument.kind === 'constant') {
        if (argument.value === -1) {
          rank += c.length;
          nonsplit = nonsplit !== (c.sign === -1);
        }
        continue;
      }
      const j = indices.get(expressionKey(argument));
      if (j === undefined) {
        throw new Error('Unmatched primary for the negative dual character');
      }
      if ((c.length / parameter.cycles[j].length) % 2 === 1 && !odd.delete(j)) {
        odd.add(j);
      }
    }
  }
  const powers: OrthogonalCharacterPower[] = [];
  for (const [i, c] of parameter.cycles.entries()) {
    let multiplicity = 1;
    if (parameter.kind === 'odd-field' || parameter.stratum === 'semisimple-cycles') {
      multiplicity = parameter.cycles[i].multiplicity;
    }
    if (odd.has(i) === (selected && multiplicity % 2 === 1)) {
      continue;
    }
    powers.push(
      Object.freeze({
        argument: c.element.expression,
        exponent: new RationalLaurentPolynomial(q.pow(c.length).sub(c.sign), 2),
      }),
    );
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
