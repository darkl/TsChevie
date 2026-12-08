// Original exact Weyl-orbit and rank-one Green formulas, licensed under MIT.
// Weyl(C2) independently permutes reciprocal pairs and interchanges them.
// In the quadratic chart t(a,mu)=(a,mu/F(a)), imposing N(a)=mu makes
// the two eigenvalues equal. Its split A1 centralizer has Green values
// q+1 at the identity and 1 at a regular unipotent element.
import type { CanonicalCyclotomicTerm } from '../../src/index.js';

type FormalNode =
  | { readonly kind: 'eigenvalue'; readonly name: string; readonly degree: number }
  | { readonly kind: 'constant'; readonly value: 1 | -1 }
  | { readonly kind: 'power'; readonly value: FormalNode; readonly exponent: number }
  | { readonly kind: 'frobenius'; readonly value: FormalNode; readonly power: number }
  | {
      readonly kind: 'norm';
      readonly value: FormalNode;
      readonly fromDegree: number;
      readonly toDegree: number;
    }
  | { readonly kind: 'product'; readonly factors: readonly FormalNode[] };

type ClassCondition =
  | { readonly kind: 'not-equal'; readonly left: FormalNode; readonly right: FormalNode }
  | { readonly kind: 'characteristic-not'; readonly prime: number };

export interface SymplecticSymbolicCase {
  readonly name: string;
  readonly form: 'sp' | 'csp';
  readonly word: readonly number[];
  readonly stratum: 'regular-split' | 'mixed-involution' | 'quadratic';
  readonly norm: boolean;
  readonly unipotent: 'identity' | 'regular';
  readonly conditions: readonly ClassCondition[];
  readonly terms: readonly {
    readonly coefficient: readonly CanonicalCyclotomicTerm[];
    readonly argument: readonly FormalNode[];
  }[];
}

function variable(name: string, degree: number): FormalNode {
  return { kind: 'eigenvalue', name, degree };
}

function inverse(value: FormalNode): FormalNode {
  return { kind: 'power', value, exponent: -1 };
}

function product(...factors: readonly FormalNode[]): FormalNode {
  const remaining = factors.filter((factor) => factor.kind !== 'constant' || factor.value !== 1);
  if (remaining.length === 1) {
    return remaining[0];
  }
  return {
    kind: 'product',
    factors: [...remaining].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
  };
}

function different(left: FormalNode, right: FormalNode): ClassCondition {
  return { kind: 'not-equal', left, right };
}

const one: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
const positive: readonly CanonicalCyclotomicTerm[] = [
  [0, ['1']],
  [2, ['1']],
];
const negative: readonly CanonicalCyclotomicTerm[] = [
  [0, ['1']],
  [2, ['-1']],
];
const unit: FormalNode = { kind: 'constant', value: 1 };
const minusUnit: FormalNode = { kind: 'constant', value: -1 };

function cases(form: 'sp' | 'csp'): SymplecticSymbolicCase[] {
  let mu: FormalNode = unit;
  if (form === 'csp') {
    mu = variable('mu', 1);
  }
  const a = variable('a', 1),
    b = variable('b', 1);
  const aDual = product(mu, inverse(a)),
    bDual = product(mu, inverse(b));
  const splitArguments = [
    [a, b],
    [aDual, b],
    [a, bDual],
    [aDual, bDual],
    [b, a],
    [bDual, a],
    [b, aDual],
    [bDual, aDual],
  ].map((argument) => {
    if (form === 'csp') {
      return [...argument, mu];
    }
    return argument;
  });
  let mixedArguments: readonly (readonly FormalNode[])[] = [
    [unit, minusUnit],
    [minusUnit, unit],
  ];
  if (form === 'csp') {
    mixedArguments = [
      [unit, unit, minusUnit],
      [minusUnit, minusUnit, unit],
    ];
  }
  const result: SymplecticSymbolicCase[] = [
    {
      name: `${form}-split-regular`,
      form,
      word: [],
      stratum: 'regular-split',
      norm: false,
      unipotent: 'identity',
      conditions: [
        different(a, b),
        different(product(a, b), mu),
        different({ kind: 'power', value: a, exponent: 2 }, mu),
        different({ kind: 'power', value: b, exponent: 2 }, mu),
      ],
      terms: splitArguments.map((argument) => ({ coefficient: one, argument })),
    },
    {
      name: `${form}-mixed-two-weights`,
      form,
      word: [0],
      stratum: 'mixed-involution',
      norm: false,
      unipotent: 'regular',
      conditions: [{ kind: 'characteristic-not', prime: 2 }],
      terms: [
        { coefficient: negative, argument: mixedArguments[0] },
        { coefficient: positive, argument: mixedArguments[1] },
      ],
    },
  ];
  const x = variable('a', 2);
  const Fx: FormalNode = { kind: 'frobenius', value: x, power: 1 };
  const xDual = product(mu, inverse(x));
  for (const branch of ['regular', 'norm-semisimple', 'norm-unipotent'] as const) {
    let argumentValues: readonly FormalNode[] = [x, Fx, xDual, product(mu, inverse(Fx))];
    let conditions: readonly ClassCondition[] = [
      different(x, Fx),
      different({ kind: 'power', value: x, exponent: 2 }, mu),
      different({ kind: 'norm', value: x, fromDegree: 2, toDegree: 1 }, mu),
    ];
    let coefficient = one;
    if (branch !== 'regular') {
      argumentValues = [x, xDual];
      conditions = [different({ kind: 'power', value: x, exponent: 2 }, mu)];
      if (branch === 'norm-semisimple') {
        coefficient = positive;
      }
    }
    result.push({
      name: `${form}-quadratic-${branch}`,
      form,
      word: [0, 1, 0],
      stratum: 'quadratic',
      norm: branch !== 'regular',
      unipotent: branch === 'norm-unipotent' ? 'regular' : 'identity',
      conditions,
      terms: argumentValues.map((value) => {
        let argument = [value];
        if (form === 'csp') {
          argument = [value, mu];
        }
        return { coefficient, argument };
      }),
    });
  }
  return result;
}

/** Complete independent formal terms and stratum conditions for this milestone. */
export const symplecticSymbolicCases: readonly SymplecticSymbolicCase[] = [
  ...cases('sp'),
  ...cases('csp'),
];
