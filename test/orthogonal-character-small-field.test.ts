import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import type { OrthogonalValueParameter } from '../src/index.js';

it('agrees on all seven SO3(5) classes with the S5 standard and exterior-square characters', () => {
  const G = a.rootdatum('so', 3),
    catalog = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  const fixed = catalog.classInfo({ primary: [], plusOne: { rank: 1 } }).parameter;
  const unipotent = catalog.classInfo({
    primary: [],
    plusOne: { rank: 1, unipotentLabel: '2' },
  }).parameter;
  const involution = (form: 'split' | 'nonsplit') =>
    catalog.classInfo({
      primary: [],
      plusOne: { rank: 0 },
      minusOne: { rank: 1, form },
    }).parameter;
  const split: OrthogonalValueParameter = {
    kind: 'odd-orthogonal',
    stratum: 'semisimple-cycles',
    cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }],
    plusOne: { rank: 0 },
  };
  const nonsplit: OrthogonalValueParameter = {
    ...split,
    cycles: [{ length: 1, sign: -1, multiplicity: 1, element: z }],
  };
  // SO3(5)=PGL2(5)=S5. Orders and centralizers distinguish the two involutions.
  // For the standard S5 row χ(g)=#fixed letters−1. For its exterior square
  // the value is (χ(g)^2−χ(g^2))/2. No evaluator value builds these expectations.
  const classes: readonly {
    parts: readonly number[];
    parameter: OrthogonalValueParameter;
    eigenvalues: Readonly<Record<string, a.Rational | number>>;
  }[] = [
    { parts: [1, 1, 1, 1, 1], parameter: fixed, eigenvalues: {} },
    { parts: [5], parameter: unipotent, eigenvalues: {} },
    { parts: [2, 2, 1], parameter: involution('split'), eigenvalues: {} },
    { parts: [2, 1, 1, 1], parameter: involution('nonsplit'), eigenvalues: {} },
    { parts: [4, 1], parameter: split, eigenvalues: { x: new a.Rational(1, 4) } },
    { parts: [3, 1, 1], parameter: nonsplit, eigenvalues: { z: new a.Rational(1, 3) } },
    { parts: [3, 2], parameter: nonsplit, eigenvalues: { z: new a.Rational(1, 6) } },
  ];
  for (const { parts, parameter, eigenvalues } of classes) {
    const c = parts.filter((n) => n === 1).length - 1;
    const c2 = parts.reduce((s, n) => s + (n <= 2 ? n : 0), 0) - 1;
    const odd = parts.filter((n) => n % 2 === 0).length % 2;
    for (const [sign, exponent, expected] of [
      [1, 1, (c * c - c2) / 2],
      [-1, 1, c],
      [-1, 2, (-1) ** odd * c],
    ] as const) {
      const character = { factors: [{ degree: 1, sign, partition: [1], character: 'eta' }] };
      const f = a.orthogonalCharacterExpression(G, character, parameter);
      expect(
        f.specialize({ fieldSize: 5, eigenvalues, character: [exponent] }).value.equals(expected),
      ).toBe(true);
    }
  }
});
