import { expect, it } from 'vitest';
import * as a from '../src/index.js';
const coeff = (p: a.ValuePolynomial) =>
  Array.from({ length: p.degree + 1 }, (_, i) => String(p.coefficient(i)));

it('uses certified uniform orthogonal cores on rational mixed classes', () => {
  for (const [dimension, split] of [
    [5, true],
    [4, true],
    [4, false],
    [6, false],
  ] as const) {
    const G = split ? a.rootdatum('so', dimension) : a.rootdatum('so-', dimension);
    const n = Math.floor(dimension / 2);
    const records = a.unipotentCharacters(G).characters;
    const trivial = records.findIndex((c) => c.degree.equals(1));
    const roots = dimension % 2 ? n * n : n * (n - 1);
    const steinberg = records.findIndex((c) => c.degree.equals(a.q.pow(roots)));
    let p: a.OrthogonalValueParameter;
    if (dimension % 2) {
      p = a.oddOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
        primary: [],
        plusOne: { rank: 0 },
        minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
      }).parameter;
    } else {
      const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
      const label = a.greenTable(a.unipotentClasses(G, 0)).columnNames.at(-1)!;
      p = catalog.classInfo({
        primary: [],
        plusOne: { rank: n, form: split ? 'split' : 'nonsplit', unipotentLabel: label },
      }).parameter;
    }
    for (const [index, value] of [
      [trivial, 1],
      [steinberg, 0],
    ] as const) {
      const char = {
        factors: [],
        residual: {
          rank: n,
          form: split ? ('split' as const) : ('nonsplit' as const),
          characterIndex: index,
        },
      };
      const f = a.orthogonalCharacterExpression(G, char, p);
      expect(coeff(f.degree)).toEqual(coeff(records[index].degree));
      const expected = value === 1 ? a.q.pow(0) : a.q.mul(0);
      const terms = f.terms;
      if (value === 0) {
        expect(terms).toHaveLength(0);
      } else {
        expect(terms).toHaveLength(1);
        expect(terms[0].coefficient.equals(expected)).toBe(true);
      }
    }
  }
});

// The primitive exterior square identifies the norm of the one-chain with bd.
// Deshpande's sign projection gives (q kappa(bd)-1)/2 independently of
// the SO Green calculation. See docs/orthogonal-character-values.md.
it('orders the two split SO5 regular negative labels even though every torus agrees', () => {
  const G = a.rootdatum('so', 5);
  const cusp = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'B2');
  const classes = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  const projective = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 4), { scope: 'all' });
  const parameters: a.OddOrthogonalJordanParameter[] = [];
  for (const [label, d, sign] of [
    ['2,2(11)', '2(11)', 1],
    ['2,2(2)', '2(2)', -1],
  ] as const) {
    const p = classes.classInfo({
      primary: [],
      plusOne: { rank: 0 },
      minusOne: { rank: 2, form: 'split', unipotentLabel: label },
    }).parameter;
    parameters.push(p);
    const expected = new a.RationalLaurentPolynomial(a.q.mul(sign).sub(1), 2);
    const lift = projective.classInfo({
      primary: [],
      selfDual: [
        { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
        { root: 'minus', rank: 1, unipotentLabel: d },
      ],
      multiplierSquareClass: 'square',
      scalarOrder: 2,
    });
    const image = a.unipotentCharacterValues(projective.group, lift.parameter);
    expect(image.scalar[image.characters.findIndex((c) => c.name === 'B2')]).toEqual(expected);
    const f = a.orthogonalCharacterExpression(
      G,
      {
        factors: [],
        residual: { rank: 2, characterIndex: cusp },
      },
      p,
    );
    expect(f.terms).toEqual([{ coefficient: expected, theta: { kind: 'theta', argument: [] } }]);
    expect(f.parameter).toEqual(p);
    expect(
      f
        .specialize({ fieldSize: 3, eigenvalues: {}, character: [] })
        .value.equals(sign === 1 ? 1 : -2),
    ).toBe(true);
  }
  expect(parameters[0]).not.toEqual(parameters[1]);
  for (const torus of a.twistings(G, [])) {
    const left = a.deligneLusztigExpression(G, torus.twistWord, parameters[0]);
    const right = a.deligneLusztigExpression(G, torus.twistWord, parameters[1]);
    expect(left.terms).toEqual(right.terms);
  }
});

it('retains a Steinberg core through induction on a nonidentity rational mixed class', () => {
  const G = a.rootdatum('so', 5);
  const r = a
    .unipotentCharacters(a.rootdatum('so', 3))
    .characters.findIndex((c) => c.degree.equals(a.q));
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  for (const [sign, element, expected] of [
    [1, x, 1],
    [-1, z, -1],
  ] as const) {
    const p = {
      kind: 'odd-orthogonal' as const,
      stratum: 'semisimple-cycles' as const,
      cycles: [{ length: 1, sign, multiplicity: 1, element }],
      plusOne: { rank: 1, unipotentLabel: '2' },
    };
    const f = a.orthogonalCharacterExpression(
      G,
      {
        residual: { rank: 1, characterIndex: r },
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
      },
      p,
    );
    expect(f.terms).toHaveLength(1);
    expect(f.terms[0].theta.argument).toEqual([{ kind: 'constant', value: 1 }]);
    expect(f.terms[0].coefficient.equals(expected)).toBe(true);
  }
});

it('recovers the exact unipotent input tables, including the two D4 degenerate rows', () => {
  for (const split of [true, false]) {
    let G: a.RootDatum | a.RootDatumCoset;
    if (split) {
      G = a.rootdatum('so', 8);
    } else {
      G = a.rootdatum('so-', 8);
    }
    const classes = a.unipotentClasses(G, 0);
    const table = a.unipotentValues(classes);
    const records = a.unipotentCharacters(G).characters;
    const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
    for (const [index, record] of records.entries()) {
      for (const [j, label] of table.columnNames.entries()) {
        const p = catalog.classInfo({
          primary: [],
          plusOne: {
            rank: 4,
            form: split ? 'split' : 'nonsplit',
            unipotentLabel: label,
          },
        }).parameter;
        const f = a.orthogonalCharacterExpression(
          G,
          {
            factors: [],
            residual: {
              rank: 4,
              characterIndex: index,
              form: split ? 'split' : 'nonsplit',
            },
          },
          p,
        );
        const value = f.terms[0]?.coefficient ?? a.q.mul(0);
        expect(f.terms.length).toBeLessThanOrEqual(1);
        expect(coeff(value), record.name + ' on ' + label).toEqual(coeff(table.scalar[index][j]));
      }
    }
  }
});

it('transports the nonsplit origin through the two Frobenius-exchanged symplectic planes', () => {
  const G = a.rootdatum('so', 5);
  const classes = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  const projective = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 4), { scope: 'all' });
  const cusp = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'B2');
  for (const [label, b, sign] of [
    ['2,2(11)', '2(2)', -1],
    ['2,2(2)', '2(11)', 1],
  ] as const) {
    const p = classes.classInfo({
      primary: [],
      plusOne: { rank: 0 },
      minusOne: { rank: 2, form: 'nonsplit', unipotentLabel: label },
    }).parameter;
    const exchanged = projective.classInfo({
      primary: [],
      selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel: b }],
      multiplierSquareClass: 'nonsquare',
      scalarOrder: 2,
    });
    const image = a.unipotentCharacterValues(projective.group, exchanged.parameter);
    const expected = new a.RationalLaurentPolynomial(a.q.mul(sign).add(1), 2);
    expect(image.scalar[image.characters.findIndex((c) => c.name === 'B2')]).toEqual(expected);
    const f = a.orthogonalCharacterExpression(
      G,
      { factors: [], residual: { rank: 2, characterIndex: cusp } },
      p,
    );
    expect(f.terms).toEqual([{ coefficient: expected, theta: { kind: 'theta', argument: [] } }]);
  }
});

// Rational line parabolic. The two nonfixed eigenlines leave the SO5
// quotient above. A stable line in the negative block leaves no SO4
// negative eigenspace in the quotient, so it cannot see this label change.
it('transports a nonuniform core through a line Levi with two formal determinant arguments', () => {
  const G = a.rootdatum('so', 7);
  const cusp = a
    .unipotentCharacters(a.rootdatum('so', 5))
    .characters.findIndex((c) => c.name === 'B2');
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const rows = ['2,2(11)', '2,2(2)'].map((unipotentLabel) =>
    a.orthogonalCharacterExpression(
      G,
      {
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
        residual: { rank: 2, characterIndex: cusp },
      },
      {
        kind: 'odd-orthogonal',
        stratum: 'semisimple-cycles',
        cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }],
        plusOne: { rank: 0 },
        minusOne: { rank: 2, form: 'split', unipotentLabel },
      },
    ),
  );
  const args = [x.expression, { kind: 'power', value: x.expression, exponent: -1 }];
  for (const [i, f] of rows.entries()) {
    const coefficient = new a.RationalLaurentPolynomial(a.q.mul(1 - 2 * i).sub(1), 2);
    for (const arg of args)
      expect(f.terms).toContainEqual({ theta: { kind: 'theta', argument: [arg] }, coefficient });
    expect(f.terms).toHaveLength(2);
  }
});

// Waldspurger §§3.1, 3.3, 3.6, 5.1. Each factor has only the
// (3,1) seed. The two choices of the ordered Fourier column give
// 2/4. The extra kappa(-1) is on the positive space only.
it('pairs the two ordered D4 columns on SO in both rational forms', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const G = form === 'split' ? a.rootdatum('so', 8) : a.rootdatum('so-', 8);
    const name = form === 'split' ? 'D4' : '.3';
    const characterIndex = a.unipotentCharacters(G).characters.findIndex((c) => c.name === name);
    const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
    for (const [unipotentLabel, sign] of [
      ['2,2(11)', 1],
      ['2,2(2)', -1],
    ] as const) {
      const p = catalog.classInfo({
        primary: [],
        plusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
        minusOne: { rank: 2, form, unipotentLabel },
      }).parameter;
      const f = a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: { rank: 4, form, characterIndex } },
        p,
      );
      const s = form === 'split' ? sign : -sign;
      const theta = { kind: 'theta', argument: [] };
      expect(f.terms).toEqual([
        { coefficient: new a.RationalLaurentPolynomial(a.q.pow(0).neg(), 2), theta },
        {
          coefficient: new a.RationalLaurentPolynomial(a.q.pow(2).mul(s), 2),
          quadraticMinusOne: true,
          theta,
        },
      ]);
      for (const [fieldSize, signedSquare] of [
        [3, -9],
        [5, 25],
      ] as const) {
        const result = f.specialize({ fieldSize, eigenvalues: {}, character: [] });
        expect(result.value.equals((s * signedSquare - 1) / 2)).toBe(true);
      }
    }
  }
});

// The component character on the middle chain kills every smaller
// height in this sum. The height-two seed contributes q^4 q / 4.
it('isolates the defect-five SO13 seed with four rational labels', () => {
  const G = a.rootdatum('so', 13);
  const characterIndex = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'B6');
  const catalog = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  let value = a.q.mul(0);
  for (const i of ['11', '2'])
    for (const j of ['11', '2']) {
      const p = catalog.classInfo({
        primary: [],
        plusOne: { rank: 4, unipotentLabel: `531(${i},${j})` },
        minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
      }).parameter;
      const f = a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: { rank: 6, characterIndex } },
        p,
      );
      const contribution = f.terms[0].coefficient;
      const scaled =
        'denominator' in contribution
          ? contribution.numerator.mul(4n / contribution.denominator)
          : contribution.mul(4);
      value = value.add(scaled.mul(i === '11' ? 1 : -1));
    }
  expect(value.equals(a.q.pow(5).mul(4))).toBe(true);
});
