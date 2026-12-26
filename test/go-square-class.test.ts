import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

const forms = [
  ['split', 1],
  ['nonsplit', -1],
] as const;
const one = a.symbolicConstant(1);
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 1 });
const square = { multiplier: mu, scalarRoot: c };
const reflection = {
  kind: 'odd-field',
  cycles: [],
  plusOne: { rank: 1 },
  minusOne: { rank: 0 },
  minusDiscriminant: 1,
} as const;
const tensorAxis: a.OrthogonalJordanCharacter = {
  factors: [],
  residual: { rank: 2, characterIndex: 1 },
};

function trivial(rank: number, form: OrthogonalForm): a.OrthogonalCharacterCore {
  const characterIndex = a
    .unipotentCharacters(goOuterDatum(rank, form))
    .characters.findIndex((x) => x.degree.equals(1));
  return { rank, form, characterIndex };
}

it('uses either marked regular SO frame and enforces its primitive orbit at q=3', () => {
  for (const [form, sign] of forms) {
    for (const rank of [3, 17]) {
      const group = goOuterDatum(rank, form);
      const catalog = a.evenOrthogonalClassTypes(group);
      for (const orientation of ['even', 'odd'] as const) {
        const { parameter } = catalog.classInfo({
          primary: [{ degree: rank, sign }],
          plusOne: 'absent',
          minusOne: 'absent',
          orientation,
        });
        const marked = a.goSquareClass(group, { scalarRoot: one, orthogonal: parameter });
        expect(marked.kind).toBe('connected');
        expect(marked.class.kind).toBe('square');
        expect(marked.class.orthogonal).toEqual(parameter);
        expect(marked.class.multiplier).toEqual(one);
        if (rank === 3) {
          const [row] = a.goCharacterParameters(
            group,
            { factors: [], residual: trivial(rank, form) },
            'omega',
          ).characters;
          const value = a.goCharacterExpression(group, row, marked);
          const options = {
            fieldSize: 3,
            character: [0],
            eigenvalues: { x1: new a.Rational(1, 27 - sign) },
          };
          expect(value.specialize(options).value.equals(1)).toBe(true);
          expect(() => value.specialize({ ...options, eigenvalues: { x1: 0 } })).toThrow();
        }
      }
    }
  }
});

it('retains the two connected very-even tensor marks that fuse in GO', () => {
  const G = goOuterDatum(2, 'split');
  const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
  const family = a.goCharacterParameters(G, tensorAxis, 'omega');
  for (const [unipotentLabel, orientation] of [
    ['11,2', 'even'],
    ['2,11', 'odd'],
  ] as const) {
    const { parameter } = catalog.classInfo({
      primary: [],
      plusOne: { rank: 2, form: 'split', unipotentLabel },
    });
    const point = a.goClass(G, { ...square, orthogonal: parameter });
    expect(point.class.orthogonal.orientation).toBe(orientation);
    expect(point.class.orthogonal.plusOne?.unipotentLabel).toBe(unipotentLabel);
    const connected = a.gsoCharacterExpression(G, family.connected[0], point.class);
    // St(I) = q on the first tensor factor. After exchanging factors St(J2) = 0.
    if (orientation === 'even') {
      expect(connected.terms[0].coefficient.equals(a.q)).toBe(true);
    } else {
      expect(connected.terms).toEqual([]);
    }
    const full = a.goCharacterExpression(G, family.characters[0], point);
    expect(full.terms).toHaveLength(1);
    expect(full.terms[0].coefficient.equals(a.q)).toBe(true);
    expect(full.terms[0].theta.argument).toEqual([mu.expression]);
  }
});

it('recovers the stored nonsplit SO8 row on every rational unipotent mark through PGO', () => {
  const fixture = readFixture(
    'twisted-d-values.json',
    new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
  );
  const table = requiredFixture(
    fixture.cases.find((t) => t.family === 'so-' && t.rank === 4 && t.characteristic === 0),
  );
  const symbol = '(1,3|)';
  const values = requiredFixture(table.unipotent?.[table.unipotentRowNames.indexOf(symbol)]);
  const V = goOuterDatum(4, 'nonsplit');
  const P = goOuterDatum(4, 'nonsplit', true);
  const catalog = a.evenOrthogonalClassTypes(V, { scope: 'all' });
  const characterIndex = a
    .unipotentCharacters(V)
    .characters.findIndex(
      (row) => row.parameter.kind === 'symbol' && String(row.parameter.symbol) === symbol,
    );
  const [lift] = a
    .goCharacterParameters(
      V,
      { factors: [], residual: { rank: 4, form: 'nonsplit', characterIndex } },
      'omega',
    )
    .projectiveCharacters(3);
  expect(table.columnNames).toHaveLength(14);
  for (const [column, unipotentLabel] of table.columnNames.entries()) {
    const { parameter } = catalog.classInfo({
      primary: [],
      plusOne: { rank: 4, form: 'nonsplit', unipotentLabel },
    });
    const point = a.goClass(V, { scalarRoot: one, orthogonal: parameter });
    expect(point.class.orthogonal.plusOne?.unipotentLabel).toBe(unipotentLabel);
    const f = a.pgoCharacterExpression(P, lift.character, point);
    expect(f.terms.length).toBeLessThanOrEqual(1);
    // The stored variable is v with q = v².
    expect(canonicalHalfPolynomial(f.terms[0]?.coefficient ?? a.q.mul(0))).toEqual(values[column]);
  }
});

it('preserves rational Jordan labels on both determinants and the signed O discriminant', () => {
  const G = goOuterDatum(4, 'nonsplit');
  const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
  for (const unipotentLabel of ['2,2(11)', '2,2(2)']) {
    const { parameter } = catalog.classInfo({
      primary: [],
      plusOne: { rank: 2, form: 'split', unipotentLabel: '11,2' },
      minusOne: { rank: 2, form: 'nonsplit', unipotentLabel },
    });
    const { class: lift } = a.goSquareClass(G, { ...square, orthogonal: parameter });
    expect(lift.orthogonal.minusOne?.unipotentLabel).toBe(unipotentLabel);
    expect(lift.orthogonal.orientation).toBe('unique');
  }
  for (const [form] of forms) {
    const group = goOuterDatum(4, form);
    const spinor = { residual: trivial(4, form), factors: [], spinorTwist: true };
    const [row] = a.goCharacterParameters(group, spinor, 'omega').characters;
    for (const minusDiscriminant of [1, -1] as const) {
      const positive = { rank: 2, unipotentLabel: '311(11)' };
      const negative = { rank: 1, unipotentLabel: '2' };
      const outer = a.goSquareClass(group, {
        ...square,
        orthogonal: { ...reflection, plusOne: positive, minusOne: negative, minusDiscriminant },
      });
      positive.unipotentLabel = '311(2)';
      expect(outer.kind).toBe('square-outer');
      expect(outer.orthogonal.plusOne.unipotentLabel).toBe('311(11)');
      expect(outer.orthogonal.minusOne.unipotentLabel).toBe('2');
      // The spinor norm separates O classes. Induction vanishes on their GO class.
      const source = a.evenOrthogonalOuterCharacterExpression(group, spinor, outer.orthogonal, 1);
      expect(source.terms[0].quadraticMinusOne).toBe(true);
      expect(source.terms[0].coefficient.equals(minusDiscriminant)).toBe(true);
      const projective = a.pgoCharacterExpression(goOuterDatum(4, form, true), row, outer);
      expect(projective.terms).toEqual([]);
      const options = { fieldSize: 5, character: [0], eigenvalues: { c: 0, mu: 0 } };
      expect(() => projective.specialize({ ...options, character: [1] })).toThrow(/scalar/);
      if (form === 'split') {
        expect(projective.specialize(options).value.equals(0)).toBe(true);
        expect(() =>
          projective.specialize({ ...options, eigenvalues: { c: 0, mu: new a.Rational(1, 4) } }),
        ).toThrow();
      }
    }
  }
});

it('counts fixed singular lines, distinguishes the central sign and descends exactly once', () => {
  const n = 4;
  const count = a.q
    .pow(2 * n - 2)
    .sub(1)
    .divExact(a.q.sub(1));
  for (const [form, epsilon] of forms) {
    const G = goOuterDatum(n, form);
    const P = goOuterDatum(n, form, true);
    const family = a.goCharacterParameters(
      G,
      {
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'k' }],
        residual: trivial(n - 1, form),
      },
      'omega',
    );
    // At q=7 the positive odd mirror has signed discriminant -epsilon.
    const left = a.goClass(G, {
      ...square,
      orthogonal: { ...reflection, plusOne: { rank: n - 1 } },
    });
    const oppositeDiscriminant = -epsilon as 1 | -1;
    const right = a.goClass(G, {
      ...square,
      orthogonal: {
        ...reflection,
        plusOne: { rank: 0 },
        minusOne: { rank: n - 1 },
        minusDiscriminant: oppositeDiscriminant,
      },
    });
    const [row] = family.characters;
    const f = a.goCharacterExpression(G, row, left);
    const g = a.goCharacterExpression(G, row, right);
    expect(f.terms[0].coefficient.equals(count)).toBe(true);
    expect(g.terms[0].coefficient.equals(count)).toBe(true);
    expect(f.terms[0].theta.argument).toEqual([c.expression, mu.expression]);
    expect(g.terms[0].theta.argument).toEqual([
      { kind: 'product', factors: [a.symbolicConstant(-1).expression, c.expression] },
      mu.expression,
    ]);
    const options = {
      fieldSize: 7,
      character: [1, 0],
      eigenvalues: { c: new a.Rational(1, 6), mu: new a.Rational(1, 3) },
    };
    const opposite = {
      ...options,
      eigenvalues: { ...options.eigenvalues, c: new a.Rational(2, 3) },
    };
    const expected = a.CyclotomicNumber.rootOfUnity(6).mul(count.evaluate(7));
    expect(f.specialize(options).value.equals(expected)).toBe(true);
    expect(g.specialize(options).value.equals(expected.neg())).toBe(true);
    expect(g.specialize(opposite).value.equals(expected)).toBe(true);
    expect(family.projectiveCharacters(7, [1])).toEqual([]);
    const [lift] = family.projectiveCharacters(7, [2]);
    expect(lift.exponents).toEqual([2n, 2n]);
    const projected = a.pgoCharacterExpression(P, lift.character, left);
    expect(
      projected
        .specialize({ ...options, character: lift.exponents })
        .value.equals(count.evaluate(7)),
    ).toBe(true);
    expect(
      projected
        .specialize({ ...options, character: lift.exponents, eigenvalues: { c: 0, mu: 0 } })
        .value.equals(count.evaluate(7)),
    ).toBe(true);
    expect(() => projected.specialize(options)).toThrow(/scalar/);
  }
});

it('derives the square from the marked scalar and accepts all four components uniformly', () => {
  const G = goOuterDatum(2, 'split');
  const h = a.evenOrthogonalClassTypes(G).classInfo({
    primary: [],
    plusOne: 'split',
    minusOne: 'split',
    orientation: 'unique',
  }).parameter;
  const quadratic = { multiplier: mu, scalarRoot: a.symbolicElement('r', { fieldDegree: 2 }) };
  const inputs: readonly a.GOClassInput[] = [
    { scalarRoot: c, orthogonal: h },
    { scalarRoot: c, orthogonal: reflection },
    { ...quadratic, cycles: [] },
    { ...quadratic, cycles: [{ length: 1, sign: 1, element: one, multiplicity: 1 }] },
  ];
  const parameters = inputs.map((input) => a.goClass(G, input));
  expect(parameters.map((p) => p.kind)).toEqual([
    'connected',
    'square-outer',
    'connected',
    'nonsquare-outer',
  ]);
  const family = a.goCharacterParameters(
    G,
    { factors: [], residual: trivial(2, 'split') },
    'omega',
  );
  const row = family.characters[1];
  const values = parameters.map((p) => a.goCharacterExpression(G, row, p));
  for (const [i, f] of values.entries()) {
    expect(f.terms[0].coefficient.equals((-1) ** i)).toBe(true);
    if (i < 2) {
      expect(f.terms[0].theta.argument).toEqual([
        { kind: 'power', value: c.expression, exponent: 2 },
      ]);
      expect(
        f
          .specialize({ fieldSize: 5, character: [1], eigenvalues: { c: new a.Rational(1, 4) } })
          .value.equals(-((-1) ** i)),
      ).toBe(true);
    }
  }
});

it('checks the original field constraints after repeated primary representatives coalesce', () => {
  const element = a.symbolicElement('x', { fieldDegree: 1 });
  const restricted: a.SymbolicElement = {
    ...element,
    constraints: [{ kind: 'characteristic-not', prime: 5 }],
  };
  const partition = [2];
  const cycles: a.SignedJordanCycle[] = [
    { length: 1, sign: 1, multiplicity: 2, unipotentPartition: partition, element },
    { length: 1, sign: 1, multiplicity: 1, element: restricted },
  ];
  const proper = a.goSquareClass(goOuterDatum(3, 'split'), {
    scalarRoot: one,
    orthogonal: {
      kind: 'even-orthogonal',
      stratum: 'semisimple-cycles',
      cycles,
      orientation: 'even',
    },
  });
  const outer = a.goSquareClass(goOuterDatum(4, 'split'), {
    scalarRoot: one,
    orthogonal: { ...reflection, plusOne: { rank: 0 }, cycles },
  });
  partition[0] = 1;
  cycles.pop();
  for (const [rank, parameter] of [
    [3, proper],
    [4, outer],
  ] as const) {
    const G = goOuterDatum(rank, 'split');
    const row = a.goCharacterParameters(
      G,
      { factors: [], residual: trivial(rank, 'split') },
      'omega',
    ).characters[0];
    const f = a.goCharacterExpression(G, row, parameter);
    expect(f.terms[0].coefficient.equals(1)).toBe(true);
    const normalized = f.parameter;
    if (normalized.kind === 'connected') {
      expect(normalized.class).toMatchObject({
        orthogonal: { cycles: [{ unipotentPartition: [2, 1] }] },
      });
    } else {
      expect(normalized).toMatchObject({
        orthogonal: { cycles: [{ unipotentPartition: [2, 1] }] },
      });
    }
    expect(() =>
      f.specialize({ fieldSize: 5, character: [0], eigenvalues: { x: new a.Rational(1, 4) } }),
    ).toThrow(/characteristic/);
    expect(
      f
        .specialize({ fieldSize: 7, character: [0], eigenvalues: { x: new a.Rational(1, 6) } })
        .value.equals(1),
    ).toBe(true);
  }
});

it('checks both multiplier fields and each isometry stratum before selecting a character', () => {
  const G = goOuterDatum(2, 'split');
  const quadratic = a.symbolicElement('d', { fieldDegree: 2 });
  const regular = a.evenOrthogonalClassTypes(G).classInfo({
    primary: [],
    plusOne: 'split',
    minusOne: 'split',
    orientation: 'unique',
  }).parameter;
  const jordan = a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 2, form: 'split', unipotentLabel: '11,2' },
  }).parameter;
  const make = (orthogonal: a.GOSquareClassInput['orthogonal']): a.GOSquareClass =>
    a.goSquareClass(G, { ...square, orthogonal });
  expect(() => make({ ...regular, orientation: 'odd' })).toThrow(/orientation/);
  expect(() => make({ ...regular, plusOne: 'absent' })).toThrow(/rank/);
  expect(() => make({ ...regular, minusOne: 'nonsplit' })).toThrow(/Witt/);
  expect(() => make({ ...jordan, orientation: 'odd' })).toThrow(/orientation/);
  expect(() => make({ ...jordan, characteristic: 2 })).toThrow(/odd/);
  expect(() => make({ ...reflection, plusOne: { rank: 2 } })).toThrow();
  expect(() => make({ ...reflection, minusOne: { rank: 0, unipotentLabel: 'unknown' } })).toThrow();
  expect(() =>
    make({ ...reflection, cycles: [{ length: 1, sign: 1, multiplicity: 1, element: c }] }),
  ).toThrow(/rank/);
  for (const orthogonal of [regular, jordan, reflection]) {
    expect(() => a.goSquareClass(G, { scalarRoot: quadratic, orthogonal })).toThrow(/base-field/);
    expect(() => a.goSquareClass(G, { scalarRoot: c, multiplier: quadratic, orthogonal })).toThrow(
      /base-field/,
    );
    expect(() =>
      a.goSquareClass(goOuterDatum(2, 'split', true), { ...square, orthogonal }),
    ).toThrow();
    expect(() => a.goClass(G, { ...square, orthogonal, cycles: [] })).toThrow(/isometry/);
  }
});
