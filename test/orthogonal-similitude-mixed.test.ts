import { expect, it } from 'vitest';
import * as a from '../src/index.js';

type Form = 'split' | 'nonsplit';
const scalar = a.symbolicElement('c', { fieldDegree: 1 });
const multiplier = a.symbolicElement('mu', { fieldDegree: 1 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const half = (value: a.LaurentPolynomial) => new a.RationalLaurentPolynomial(value, 2);
function vector(form: Form) {
  if (form === 'split') {
    return a.rootdatum('so', 6);
  }
  return a.rootdatum('so-', 6);
}

it('retains the nonuniform mixed coefficient and rational sign on square GSO6 classes', () => {
  const residualIndex = a
    .unipotentCharacters(a.rootdatum('so', 4))
    .characters.findIndex((c) => c.degree.equals(1));
  for (const form of ['split', 'nonsplit'] as const)
    for (const [label, mark] of [
      ['2,2(11)', 1],
      ['2,2(2)', -1],
    ] as const)
      for (const [constituent, sign] of [
        ['+', 1],
        ['-', -1],
      ] as const) {
        const epsilon = form === 'split' ? 1 : -1;
        const p: a.EvenOrthogonalJordanParameter = {
          kind: 'even-orthogonal',
          stratum: 'semisimple-cycles',
          orientation: 'unique',
          cycles: [{ element: x, sign: 1, length: 1, multiplicity: 1, unipotentPartition: [1] }],
          plusOne: { rank: 2, form, unipotentLabel: label },
        };
        const row: a.OrthogonalJordanCharacter = {
          factors: [],
          residual: { rank: 2, characterIndex: residualIndex },
          negative: { rank: 1, form, characterIndex: 0 },
          constituent,
        };
        const f = a.evenOrthogonalSimilitudeCharacterExpression(
          { kind: 'gso', specialOrthogonal: vector(form) },
          { orthogonal: row, scalarCharacter: 'sigma' },
          { orthogonal: p, multiplier, scalarRoot: scalar },
        );
        const theta: a.OrthogonalCharacterTerm['theta'] = {
          kind: 'theta',
          argument: [scalar.expression],
        };
        const expected: a.OrthogonalCharacterTerm[] = [
          { coefficient: half(a.q.pow(0)), theta },
          ...(epsilon === 1
            ? [
                {
                  coefficient: new a.RationalLaurentPolynomial(1),
                  theta,
                  orthogonalPhase: [{ argument: x.expression, exponent: half(a.q.sub(1)) }],
                },
              ]
            : []),
          { coefficient: half(a.q.mul(epsilon * sign * mark)), quadraticMinusOne: true, theta },
        ];
        // Ordered SO6 localization, calibrated by the SO4 tensor-transvection check.
        expect(f.terms).toEqual(expected);
        const value = f.specialize({
          fieldSize: 7,
          eigenvalues: {
            x: new a.Rational(1, 6),
            mu: new a.Rational(1, 3),
            c: new a.Rational(1, 6),
          },
          character: [Number(form === 'split')],
        });
        const raw = (1 - 7 * epsilon * sign * mark) / 2 - Number(epsilon === 1);
        const phase = a.CyclotomicNumber.rootOfUnity(6, Number(form === 'split'));
        expect(value.value.equals(phase.mul(raw))).toBe(true);
      }
});

it('keeps all six Frobenius and inverse arguments of an odd-field induced O row', () => {
  const S = a.rootdatum('so', 6);
  const p = a.evenOrthogonalClassTypes(S, { scope: 'all' }).classInfo({
    primary: [{ degree: 3, sign: 1, partition: [1] }],
    orientation: 'even',
  }).parameter;
  const row = { factors: [{ degree: 3, sign: 1, partition: [1], character: 'eta' }] } as const;
  const f = a.evenOrthogonalSimilitudeCharacterExpression(
    { kind: 'go', specialOrthogonal: S },
    { orthogonal: row, extension: 'induced', scalarCharacter: 'sigma' },
    { orthogonal: p, multiplier, scalarRoot: scalar },
  );
  const z = a.symbolicElement('x1', { fieldDegree: 3 }).expression;
  const forward: readonly a.EigenvalueExpression[] = [
    z,
    { kind: 'frobenius', value: z, power: 1 },
    { kind: 'frobenius', value: z, power: 2 },
  ];
  expect(f.terms.map((t) => String(t.coefficient))).toEqual(Array<string>(6).fill('1'));
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    ...forward.map((v) => [v, scalar.expression]),
    ...forward.map((v) => [{ kind: 'power', value: v, exponent: -1 }, scalar.expression]),
  ]);
  expect(() =>
    a.evenOrthogonalSimilitudeCharacterExpression(
      { kind: 'go', specialOrthogonal: S },
      { orthogonal: row, extension: 'induced', scalarCharacter: 'sigma' },
      { orthogonal: p, multiplier, scalarRoot: scalar },
      5,
    ),
  ).toThrow(/maximumTerms/);
});
