import { expect, it } from 'vitest';
import * as a from '../src/index.js';

type Witt = 'split' | 'nonsplit';
const group = (rank: number, form: Witt) =>
  form === 'split' ? a.rootdatum('so', 2 * rank) : a.rootdatum('so-', 2 * rank);
const index = (rank: number, form: Witt, name: string) => {
  const j = a.unipotentCharacters(group(rank, form)).characters.findIndex((c) => c.name === name);
  expect(j).toBeGreaterThanOrEqual(0);
  return j;
};

// Compute the whole Schewe contraction independently of the symbol-removal
// code. The second word changes signs in coordinates 1 and 5, twisting
// the D4 return diagram and the complementary plane at the same time.
it.each([
  ['split', 'split', 1],
  ['split', 'nonsplit', -1],
  ['nonsplit', 'split', -1],
  ['nonsplit', 'nonsplit', 1],
] as const)('compares every D5 %s row to the preferred D4 %s Levi matrix', (form, local, sign) => {
  const G = group(5, form),
    H = group(4, local);
  const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const { parameter } = C.classInfo({
    primary: [{ degree: 1, sign, partition: [1] }],
    plusOne: { rank: 4, form: local, unipotentLabel: '62(11)' },
  });
  const T = a.lusztigInduction(G, [0, 1, 2, 3], sign === 1 ? [] : [4, 3, 2, 0, 1, 2, 3, 4]);
  expect(T.sourceCharacters.map((c) => c.name)).toEqual(
    a.unipotentCharacters(H).characters.map((c) => c.name + '\\otimes Id'),
  );
  const U = a.unipotentValues(a.unipotentClasses(H, 2));
  const j = U.columnNames.indexOf('62(11)');
  expect(j).toBeGreaterThanOrEqual(0);
  for (const [i, row] of T.targetCharacters.entries()) {
    const f = a.orthogonalCharacterExpression(
      G,
      {
        characteristic: 2,
        factors: [],
        residual: { rank: 5, form, characterIndex: i },
      },
      parameter,
    );
    expect(f.terms.length).toBeLessThanOrEqual(1);
    const value = f.terms[0]?.coefficient ?? new a.RationalLaurentPolynomial(0);
    const column = U.scalar.map((r) => r[j]);
    const max = Math.max(value.degree, ...column.map((v) => v.degree));
    for (let k = 0; k <= max; k++) {
      const expected = column.reduce(
        (sum, v, l) => sum.add(a.Rational.of(v.coefficient(k)).mul(T.scalar[l][i])),
        new a.Rational(0),
      );
      expect(a.Rational.of(value.coefficient(k)), row.name + ' at exponent ' + k).toEqual(expected);
    }
  }
});

// On the pinned mark the +2 and (-1,-1) restrictions are e*q²/2
// and e*q²/2 - 2. The other mark negates only the quadratic term.
// Average with the U2 Green rows (1+q,1-q) or (1,1), respectively.
it.each([
  ['split', 'D4:2.', 1],
  ['nonsplit', '.5', -1],
] as const)('keeps the residual U2 Green combination on the %s D6 form', (form, name, epsilon) => {
  const G = group(6, form);
  const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  for (const [j, unipotentLabel] of ['62(11)', '62(2)'].entries()) {
    for (const partition of [[1, 1], [2]]) {
      const { parameter } = C.classInfo({
        primary: [{ degree: 1, sign: -1, partition }],
        plusOne: { rank: 4, form, unipotentLabel },
      });
      const f = a.orthogonalCharacterExpression(
        G,
        {
          characteristic: 2,
          factors: [],
          residual: { rank: 6, form, characterIndex: index(6, form, name) },
        },
        parameter,
      );
      const signed = a.q.pow(2).mul(j ? -epsilon : epsilon);
      const twice = signed.add(partition.length === 2 ? a.q.mul(2) : 0).sub(2);
      expect(f.terms).toEqual([
        {
          coefficient: new a.RationalLaurentPolynomial(twice, 2),
          theta: { kind: 'theta', argument: [] },
        },
      ]);
    }
  }
});

// The negative determinant slot can only meet the fixed space. In rank
// six a positive restriction first takes D4:2 to the D4 cuspidal row.
// The adjoint negative restriction into D5-minus then gives the same
// column in both ranks, including the second D5 comparison sign.
it.each(['82', '6211'])(
  'transports the twisted D5 %s marks through both Levi operations',
  (label) => {
    const twice = label === '82' ? a.q.pow(2).neg() : a.q.pow(4).sub(a.q.pow(3));
    for (const rank of [5, 6]) {
      const G = group(rank, 'nonsplit');
      const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
      const characterIndex = index(rank - 1, 'split', rank === 5 ? 'D4' : 'D4:2');
      for (const [j, mark] of ['11', '2'].entries()) {
        const { parameter } = C.classInfo({
          primary: rank === 5 ? [] : [{ degree: 1, sign: 1, partition: [1] }],
          plusOne: { rank: 5, form: 'nonsplit', unipotentLabel: label + '(' + mark + ')' },
        });
        const f = a.orthogonalCharacterExpression(
          G,
          {
            characteristic: 2,
            factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
            residual: { rank: rank - 1, characterIndex },
          },
          parameter,
        );
        expect(f.terms).toEqual([
          {
            coefficient: new a.RationalLaurentPolynomial(j ? twice.neg() : twice, 2),
            theta: { kind: 'theta', argument: [{ kind: 'constant', value: 1 }] },
          },
        ]);
      }
    }
  },
);
