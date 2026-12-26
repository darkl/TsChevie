import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  CyclotomicHalfPolynomial,
  type CyclotomicRadicalValue,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { ONE, ZERO, q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import { involutionBlock } from '../SymplecticInvolution.js';
import {
  prepareSymplecticValueClass,
  specializeSymplecticValueClass,
} from '../SymplecticValueForms.js';
import type { SymplecticUnipotentValueSpecialization } from './OddTypes.js';
import { weilPrimaries, type ProjectiveSymplecticWeilExpression } from './ProjectiveWeil.js';

/** One oscillator constituent of Sp over an odd field, optionally descended to its central quotient. */
export interface SymplecticWeilCharacter {
  /** Even and odd functions have dimensions (q^n + 1)/2 and (q^n − 1)/2 respectively. */
  readonly parity: 'even' | 'odd';
  /** The full oscillator on the split Sp2 transvection has trace phase times sqrt(κ(−1)q), with positive real or imaginary square root. */
  readonly phase: 1 | -1;
  /** Use a lift to Sp and require the central sign to be +1 at specialization. */
  readonly descent?: 'psp';
}

/** Coefficient multiplying the common product of primary quadratic characters on one odd residue class. */
export interface SymplecticWeilBranch {
  readonly qMod4: 1 | 3;
  /** Action of −I. Only branches with sign +1 descend to PSp. */
  readonly centralSign: 1 | -1;
  readonly coefficient: CyclotomicHalfPolynomial;
}

/** Symbolic value of an individual Weil character at a marked rational Jordan class. */
export interface SymplecticWeilExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: SymplecticWeilCharacter;
  readonly parameter: SymplecticSemisimpleCycleParameter;
  readonly degree: RationalLaurentPolynomial;
  readonly conditions: readonly SymbolicClassCondition[];
  /** Evaluate the unique order-two character of each indicated cyclic group at its eigenvalue. */
  readonly quadraticArguments: ProjectiveSymplecticWeilExpression['quadraticArguments'];
  readonly branches: readonly SymplecticWeilBranch[];
  /** Select the field and quadratic phases while retaining the polynomial in sqrt(q). */
  polynomialValue(options: SymplecticUnipotentValueSpecialization): CyclotomicHalfPolynomial;
  /** Validate the class and the requested descent before evaluating in the exact radical field. */
  specialize(options: SymplecticUnipotentValueSpecialization): {
    readonly fieldSize: bigint;
    readonly degree: bigint;
    readonly value: CyclotomicRadicalValue;
  };
}

function localBlock(parameter: SymplecticSemisimpleCycleParameter, sign: 1 | -1) {
  for (const block of parameter.selfDualBlocks ?? []) {
    const x = block.element.expression;
    if (x.kind !== 'constant') {
      throw new RangeError('Mark the two Sp eigenspaces explicitly by +1 and −1');
    }
    if (x.value === sign) {
      if (block.unipotentClass === undefined) {
        throw new Error('Missing rational Weil class');
      }
      return {
        rank: block.rank,
        ...involutionBlock({ rank: block.rank, unipotentLabel: block.unipotentClass.label }),
      };
    }
  }
  return { rank: 0, E: ONE, O: ZERO };
}

/**
 * Evaluate a single even or odd Weil constituent on Sp, or on a lift of a PSp class.
 * Mark any self-dual eigenvalues by constant +1 or −1. The two phases are
 * distinguished by the rational transvection label even when q is a square.
 * Uses the Wall trace and the parity idempotents (Ladisch, Theorems B–C).
 */
export function symplecticWeilExpression(
  input: RootDatum | RootDatumCoset,
  character: SymplecticWeilCharacter,
  parameter: SymplecticSemisimpleCycleParameter,
): SymplecticWeilExpression {
  const prepared = prepareSymplecticValueClass(input, parameter, { characteristic: 0 });
  const { form, data } = prepared;
  if (form.kind !== 'sp') {
    throw new RangeError(
      'Individual Weil characters require an Sp datum, including for PSp descent',
    );
  }
  const { parity, phase, descent } = character;
  if (
    (phase !== 1 && phase !== -1) ||
    (parity !== 'even' && parity !== 'odd') ||
    (descent !== undefined && descent !== 'psp')
  ) {
    throw new RangeError('Choose an even or odd Weil character with phase +1 or −1');
  }
  const rank = form.group.semisimpleRank;
  const epsilon = (-1) ** Number(parity === 'odd');
  const degree = new RationalLaurentPolynomial(q.pow(rank).add(epsilon), 2);
  const plus = localBlock(data.parameter, 1),
    minus = localBlock(data.parameter, -1);
  const { freeRank, sign, quadraticArguments } = weilPrimaries(data.parameter);
  const branches = Object.freeze(
    ([1, 3] as const).map((qMod4): SymplecticWeilBranch => {
      const delta = (-1) ** Number(qMod4 === 3);
      let centralSign: 1 | -1 = 1;
      if (epsilon * delta ** rank === -1) {
        centralSign = -1;
      }
      const gauss = CyclotomicNumber.rootOfUnity(4, Number(qMod4 === 3)).mul(phase);
      // Projection uses the traces at g and −g. The signed primary
      // discriminants interchange, while their common quadratic part remains.
      const direct = sign * delta ** minus.rank;
      const opposite = centralSign * delta ** (plus.rank + freeRank);
      const even = plus.E.mul(direct).add(minus.E.mul(opposite));
      const odd = plus.O.mul(direct).add(minus.O.mul(opposite));
      const coefficient = CyclotomicHalfPolynomial.of(even)
        .add(CyclotomicHalfPolynomial.of(odd).shift(0.5).scale(gauss))
        .scale(new Rational(1, 2));
      return Object.freeze({ qMod4, centralSign, coefficient });
    }),
  );
  function selected(options: SymplecticUnipotentValueSpecialization) {
    const { q: fieldSize, values } = specializeSymplecticValueClass(prepared, options);
    const branch = branches.find((b) => BigInt(b.qMod4) === fieldSize % 4n);
    if (!branch) {
      throw new RangeError('Weil characters require odd q');
    }
    if (descent === 'psp' && branch.centralSign !== 1) {
      throw new RangeError('This Weil character does not descend to PSp for this field');
    }
    let scalar = 1;
    for (const arg of quadraticArguments) {
      const x = eigenvaluePhase(arg.eigenvalue, fieldSize, values);
      if (x.mul(arg.order.evaluate(fieldSize)).toBigInt() % 2n !== 0n) {
        scalar = -scalar;
      }
    }
    return { fieldSize, polynomial: branch.coefficient.scale(scalar) };
  }
  const specialize: SymplecticWeilExpression['specialize'] = (options) => {
    const { fieldSize, polynomial } = selected(options);
    return Object.freeze({
      fieldSize,
      degree: degree.evaluate(fieldSize).toBigInt(),
      value: polynomial.evaluate(fieldSize),
    });
  };
  const frame: { coset?: RootDatumCoset } = {};
  if (form.coset !== undefined) {
    frame.coset = form.coset;
  }
  return Object.freeze({
    group: form.group,
    ...frame,
    parameter: data.parameter,
    character: Object.freeze({ ...character }),
    degree,
    branches,
    quadraticArguments,
    conditions: Object.freeze([
      Object.freeze({ kind: 'characteristic-not', prime: 2 } as const),
      ...data.conditions,
    ]),
    polynomialValue: (options: SymplecticUnipotentValueSpecialization): CyclotomicHalfPolynomial =>
      selected(options).polynomial,
    specialize,
  });
}
