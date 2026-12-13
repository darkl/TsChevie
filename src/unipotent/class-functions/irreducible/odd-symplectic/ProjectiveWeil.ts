import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { ONE, ZERO, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import {
  prepareSymplecticValueClass,
  specializeSymplecticValueClass,
} from '../SymplecticValueForms.js';
import { involutionBlock } from '../SymplecticInvolution.js';
import type {
  SymplecticJordanValueData,
  SymplecticJordanValueParameter,
  SymplecticUnipotentValueSpecialization,
} from './OddTypes.js';

/** Coefficients on one residue class of q. The nonsquare multiplier value is always zero. */
export interface ProjectiveWeilBranch {
  readonly qMod4: 1 | 3;
  readonly degree: LaurentPolynomial;
  /** Multiply by the quadratic characters of the normalized primary arguments. */
  readonly squareCoefficient: LaurentPolynomial;
}

/** Actual PGSp Weil row, or its inflation to GSp. The parameter retains the supplied class marks. */
export interface ProjectiveSymplecticWeilExpression
  extends Pick<
    SymplecticJordanValueData,
    'group' | 'coset' | 'parameter' | 'projectiveParameter' | 'classInfo' | 'selfDualUnipotentOrbit'
  > {
  readonly conditions: readonly SymbolicClassCondition[];
  readonly multiplierSquareClass: 'square' | 'nonsquare' | 'either';
  readonly branches: readonly ProjectiveWeilBranch[];
  /** On the square coset, normalize by this root, or either base-field root if no block fixes it. */
  readonly multiplierRoot?: EigenvalueExpression;
  /** For each odd multiplicity take the quadratic character of eigenvalue / multiplierRoot. */
  readonly quadraticArguments: readonly {
    readonly eigenvalue: EigenvalueExpression;
    readonly order: LaurentPolynomial;
  }[];
  /** Validate all marks, including projective stabilizers, before selecting the multiplier branch. */
  specialize(options: SymplecticUnipotentValueSpecialization): {
    readonly fieldSize: bigint;
    readonly degree: bigint;
    readonly value: bigint;
  };
}

/** Free primary factors shared by the oscillator and the induced projective row. */
export function weilPrimaries(parameter: SymplecticJordanValueData['parameter']) {
  const freeRank = parameter.cycles.reduce((sum, c) => sum + c.length * c.multiplicity, 0);
  const odd = parameter.cycles.filter((c) => c.multiplicity % 2 === 1);
  const sign = odd.reduce((prod, c) => prod * c.sign, 1);
  const quadraticArguments = Object.freeze(
    odd.map((c) =>
      Object.freeze({
        eigenvalue: c.element.expression,
        order: q.pow(c.length).sub(c.sign),
      }),
    ),
  );
  return { freeRank, sign, quadraticArguments };
}

/**
 * The two diagonal-conjugate Weil characters average to the even-rank Wall trace.
 * On a unipotent block it is the coordinate-sign almost character E. On a free
 * signed primary it is sign times the quadratic character of the normalized
 * eigenvalue. The two terms here use the two opposite square roots of mu.
 * See Ladisch, Theorems B–C, and Pan, Proposition 4.9 and Corollary 4.11.
 */
export function projectiveSymplecticWeilExpression(
  input: RootDatum | RootDatumCoset,
  parameter: SymplecticJordanValueParameter,
): ProjectiveSymplecticWeilExpression {
  const prepared = prepareSymplecticValueClass(input, parameter, { characteristic: 0 });
  const { data, form, projective } = prepared;
  if (!form.similitude) {
    throw new RangeError('The induced Weil row requires PGSp or GSp');
  }
  const blocks = data.parameter.selfDualBlocks ?? [];
  const rank = form.group.semisimpleRank;
  const { freeRank, sign, quadraticArguments } = weilPrimaries(data.parameter);
  let multiplierSquareClass: ProjectiveSymplecticWeilExpression['multiplierSquareClass'] = 'either';
  if (projective?.kind === 'mixed') {
    multiplierSquareClass = projective.parameter.profile.multiplierSquareClass;
  } else if (projective?.kind === 'regular') {
    multiplierSquareClass = projective.parameter.multiplierSquareClass;
  } else if (blocks[0]?.element.field.degree === 2) {
    multiplierSquareClass = 'nonsquare';
  } else if (
    blocks.length > 0 ||
    (data.multiplier.expression.kind === 'constant' && data.multiplier.expression.value === 1)
  ) {
    multiplierSquareClass = 'square';
  }
  const extra: {
    coset?: RootDatumCoset;
    projectiveParameter?: NonNullable<SymplecticJordanValueData['projectiveParameter']>;
    classInfo?: NonNullable<SymplecticJordanValueData['classInfo']>;
    selfDualUnipotentOrbit?: NonNullable<SymplecticJordanValueData['selfDualUnipotentOrbit']>;
    multiplierRoot?: EigenvalueExpression;
  } = {};
  if (form.coset !== undefined) {
    extra.coset = form.coset;
  }
  if (projective !== undefined) {
    extra.projectiveParameter = projective.parameter;
    extra.classInfo = projective.classInfo;
  }
  if (data.selfDualUnipotentOrbit !== undefined) {
    extra.selfDualUnipotentOrbit = data.selfDualUnipotentOrbit;
  }
  if (blocks[0]?.element.field.degree === 1) {
    extra.multiplierRoot = blocks[0].element.expression;
  }
  const local = (i: number): LaurentPolynomial => {
    const block = blocks[i];
    if (block === undefined) {
      return ONE;
    }
    if (block.unipotentClass === undefined) {
      throw new Error('Missing rational Weil class');
    }
    return involutionBlock({ rank: block.rank, unipotentLabel: block.unipotentClass.label }).E;
  };
  const branches = Object.freeze(
    ([1, 3] as const).map((qMod4) => {
      let kappa = 1;
      if (qMod4 === 3) {
        kappa = -1;
      }
      let squareCoefficient = ZERO;
      if (multiplierSquareClass !== 'nonsquare') {
        const a = blocks[0]?.rank ?? 0,
          b = blocks[1]?.rank ?? 0;
        const direct = local(0).mul(sign * kappa ** b);
        const opposite = local(1).mul(kappa ** (a + freeRank));
        squareCoefficient = direct.add(opposite);
      }
      return Object.freeze({ qMod4, degree: q.pow(rank).add(kappa ** rank), squareCoefficient });
    }),
  );
  const specialize: ProjectiveSymplecticWeilExpression['specialize'] = (options) => {
    const { q: fieldSize, values } = specializeSymplecticValueClass(prepared, options);
    const branch = branches.find((b) => BigInt(b.qMod4) === fieldSize % 4n);
    if (!branch) {
      throw new Error('A Weil branch requires an odd field');
    }
    const degree = branch.degree.evaluate(fieldSize).toBigInt();
    const multiplier = eigenvaluePhase(data.multiplier.expression, fieldSize, values);
    if (!moduloOne(multiplier.mul((fieldSize - 1n) / 2n)).equals(0)) {
      return Object.freeze({ fieldSize, degree, value: 0n });
    }
    let root = multiplier.div(2);
    if (extra.multiplierRoot !== undefined) {
      root = eigenvaluePhase(extra.multiplierRoot, fieldSize, values);
    }
    let value = branch.squareCoefficient.evaluate(fieldSize).toBigInt();
    for (const arg of quadraticArguments) {
      const normalized = eigenvaluePhase(arg.eigenvalue, fieldSize, values).sub(root);
      const exponent = normalized.mul(arg.order.evaluate(fieldSize)).toBigInt();
      if (exponent % 2n !== 0n) {
        value = -value;
      }
    }
    return Object.freeze({ fieldSize, degree, value });
  };
  return Object.freeze({
    group: form.group,
    parameter: data.parameter,
    ...extra,
    conditions: Object.freeze([
      { kind: 'characteristic-not', prime: 2 } as const,
      ...data.conditions,
    ]),
    branches,
    multiplierSquareClass,
    quadraticArguments,
    specialize,
  });
}
