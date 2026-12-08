// Original mathematical expectations, licensed under MIT. A shorter orbit in
// N_(4/2)(a)=mu satisfies a^2=mu. Scalar signed degree is
// (q^2-1)(q^4-1)/(q^2+1)=(q^2-1)^2. In odd characteristic the other
// branch has F(a)=-a: exchanged A1 factors with anisotropic return give
// 1-q^2 at identity and 1 at regular unipotence, at both distinct points.
import type {
  CanonicalCyclotomicTerm,
  EigenvalueExpression,
  SymbolicClassCondition,
} from '../../src/index.js';

export interface QuarticStratumCase {
  readonly name: string;
  readonly form: 'sp' | 'csp';
  readonly word: readonly number[];
  readonly relation: 'scalar' | 'square-multiplier';
  readonly unipotent: 'identity' | 'regular';
  readonly coefficient: readonly CanonicalCyclotomicTerm[];
  readonly arguments: readonly (readonly EigenvalueExpression[])[];
  readonly conditions: readonly SymbolicClassCondition[];
}

const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 4 };
const Fa: EigenvalueExpression = { kind: 'frobenius', value: a, power: 1 };
const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
const square: EigenvalueExpression = { kind: 'power', value: a, exponent: 2 };
const minusA: EigenvalueExpression = {
  kind: 'product',
  factors: [{ kind: 'constant', value: -1 }, a],
};
const cases: QuarticStratumCase[] = [];
for (const word of [
  [0, 1],
  [1, 0],
]) {
  for (const form of ['sp', 'csp'] as const) {
    let multiplier: EigenvalueExpression = { kind: 'constant', value: 1 };
    let argument = [a];
    if (form === 'csp') {
      multiplier = mu;
      argument = [a, mu];
    }
    cases.push({
      name: `${form}-quartic-scalar-${word}`,
      form,
      word,
      relation: 'scalar',
      unipotent: 'identity',
      coefficient: [
        [0, ['1']],
        [4, ['-2']],
        [8, ['1']],
      ],
      arguments: [argument],
      conditions: [
        { kind: 'equal', left: square, right: multiplier },
        { kind: 'equal', left: Fa, right: a },
      ],
    });
  }
  for (const unipotent of ['identity', 'regular'] as const) {
    let coefficient: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
    if (unipotent === 'identity') {
      coefficient = [
        [0, ['1']],
        [4, ['-1']],
      ];
    }
    cases.push({
      name: `csp-quartic-square-${unipotent}-${word}`,
      form: 'csp',
      word,
      relation: 'square-multiplier',
      unipotent,
      coefficient,
      arguments: [
        [a, mu],
        [minusA, mu],
      ],
      conditions: [
        { kind: 'characteristic-not', prime: 2 },
        { kind: 'equal', left: square, right: mu },
        { kind: 'not-equal', left: a, right: Fa },
        { kind: 'equal', left: Fa, right: minusA },
      ],
    });
  }
}

/** Both negative-two-cycle orientations and all shorter-orbit semisimple branches. */
export const quarticStratumCases: readonly QuarticStratumCase[] = cases;
