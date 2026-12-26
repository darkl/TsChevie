import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const one = a.symbolicConstant(1);
const row = {
  orthogonal: { factors: [], residual: { rank: 2, characterIndex: 1 } },
  multiplierCharacter: 'omega',
  extension: 1,
} as const;

it('induces the two split GSO4 tensor axes with exact mixed and semisimple coefficients', () => {
  const G = a.rootdatum('so', 4);
  for (const [partition, expected] of [
    [[2], a.q.pow(0)],
    [[1, 1], a.q.add(1)],
  ] as const) {
    for (const orientation of ['even', 'odd'] as const) {
      const formula = a.goInducedCharacterExpression(G, row, {
        kind: 'connected',
        class: {
          kind: 'nonsquare',
          multiplier: mu,
          scalarRoot: c,
          orientation,
          cycles: [
            {
              length: 1,
              sign: 1,
              multiplicity: 2,
              unipotentPartition: partition,
              element: one,
            },
          ],
        },
      });
      // GSO4 = (GL2 x GL2)/opposite scalars.
      // For A=diag(1,mu), B=J2 or I2, the two tensor axes
      // give St(A)+St(B) = 1 or 1+q before the common multiplier twist.
      expect(formula.degree.equals(a.q.mul(2))).toBe(true);
      expect(formula.terms).toHaveLength(1);
      expect(formula.terms[0].coefficient.equals(expected)).toBe(true);
      expect(formula.terms[0].theta.argument).toEqual([mu.expression]);
      const value = formula.specialize({
        fieldSize: 5,
        character: [1],
        eigenvalues: {
          mu: new a.Rational(1, 4),
          c: new a.Rational(1, 8),
        },
      });
      expect(value.value.equals(a.CyclotomicNumber.rootOfUnity(4).mul(expected.evaluate(5)))).toBe(
        true,
      );
    }
  }
});

it('cancels the opposite split GSO4 connected nonsquare marks', () => {
  const formula = a.goInducedCharacterExpression(a.rootdatum('so', 4), row, {
    kind: 'connected',
    class: {
      kind: 'nonsquare',
      multiplier: mu,
      scalarRoot: c,
      orientation: 'even',
      cycles: [],
      exchanged: { rank: 1, form: 'split' },
    },
  });
  expect(
    formula.sources.map((s) => s.parameter.kind === 'nonsquare' && s.parameter.orientation),
  ).toEqual(['even', 'odd']);
  expect(formula.sources.map((s) => s.terms[0].coefficient.equals(1))).toEqual([true, false]);
  expect(formula.terms).toEqual([]);
});

it('validates odd-field outer classes and central descent even on a zero induced value', () => {
  const parameter = {
    kind: 'nonsquare-outer',
    multiplier: mu,
    scalarRoot: c,
    cycles: [{ length: 1, sign: 1, multiplicity: 1, element: one }],
    exchanged: { rank: 0 },
  } as const;
  const f = a.goInducedCharacterExpression(a.rootdatum('so', 4), row, parameter);
  expect(f.terms).toEqual([]);
  const options = {
    fieldSize: 5,
    character: [2],
    eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
  };
  expect(f.specialize(options).value.equals(0)).toBe(true);
  expect(() => f.specialize({ ...options, eigenvalues: { mu: 0, c: 0 } })).toThrow();
  const projective = a.projectiveOrthogonalInducedCharacterExpression(
    a.rootdatum('pso', 4),
    row,
    parameter,
  );
  expect(projective.specialize(options).value.equals(0)).toBe(true);
  expect(() => projective.specialize({ ...options, character: [1] })).toThrow(/scalar/);
});

it('covers a nonsplit full GO row and retains its dual-orbit conditions on the outer coset', () => {
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
  const f = a.goInducedCharacterExpression(
    a.rootdatum('so-', 4),
    {
      orthogonal: { factors: [{ degree: 2, sign: -1, partition: [1], character: 'eta' }] },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare-outer',
      multiplier: mu,
      scalarRoot: c,
      cycles: [{ length: 1, sign: -1, multiplicity: 1, element: z }],
      exchanged: { rank: 0 },
    },
  );
  expect(f.degree.equals(a.q.pow(2).sub(1).mul(2))).toBe(true);
  const options = {
    fieldSize: 3,
    character: [1, 0],
    eigenvalues: {
      mu: new a.Rational(1, 2),
      c: new a.Rational(1, 4),
      z: new a.Rational(1, 8),
    },
  };
  expect(f.specialize(options).value.equals(0)).toBe(true);
  expect(() => f.specialize({ ...options, character: [0, 0] })).toThrow(/orbit|regular|dual/);
});

it('rejects invariant source rows outside the Clifford-induced family', () => {
  expect(() =>
    a.goInducedCharacterExpression(
      a.rootdatum('so', 4),
      {
        ...row,
        orthogonal: { factors: [], residual: { rank: 2, characterIndex: 3 } },
      },
      {
        kind: 'nonsquare-outer',
        multiplier: mu,
        scalarRoot: c,
        cycles: [{ length: 1, sign: 1, multiplicity: 1, element: one }],
        exchanged: { rank: 0 },
      },
    ),
  ).toThrow(/noninvariant|degenerate/);
});

it('recovers the full split D4 degenerate-pair column through an independent unipotent table', () => {
  const G = a.rootdatum('so', 8);
  const records = a.unipotentCharacters(G).characters;
  const indices = records.flatMap((record, index) => {
    if (
      record.parameter.kind === 'symbol' &&
      record.parameter.symbol.rows.every((row) => row.length === 1 && row[0] === 2)
    ) {
      return [index];
    }
    return [];
  });
  expect(indices).toHaveLength(2);
  const table = a.unipotentValues(a.unipotentClasses(G, 3));
  const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
  for (const [j, label] of table.columnNames.entries()) {
    const parameter = catalog.classInfo({
      primary: [],
      plusOne: { rank: 4, form: 'split', unipotentLabel: label },
    }).parameter;
    const f = a.goInducedCharacterExpression(
      G,
      {
        orthogonal: { factors: [], residual: { rank: 4, characterIndex: indices[0] } },
        multiplierCharacter: 'omega',
        extension: 1,
      },
      {
        kind: 'connected',
        class: { kind: 'square', multiplier: one, scalarRoot: one, orthogonal: parameter },
      },
    );
    const expected = polynomialCombination(indices.map((i) => [table.scalar[i][j], 1]));
    const actual = polynomialCombination(f.terms.map((t) => [t.coefficient, 1]));
    expect(
      polynomialCombination([
        [actual, 1],
        [expected, -1],
      ]).isZero,
    ).toBe(true);
    expect(f.sources).toHaveLength(2);
  }
});

it('keeps an arbitrary-rank nonsplit free-primary row and validates square outer data', () => {
  const G = a.rootdatum('so-', 6);
  const parameter = a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 3, form: 'nonsplit' },
  }).parameter;
  const f = a.goInducedCharacterExpression(
    G,
    {
      orthogonal: { factors: [{ degree: 3, sign: -1, partition: [1], character: 'eta' }] },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'connected',
      class: { kind: 'square', multiplier: one, scalarRoot: one, orthogonal: parameter },
    },
  );
  const degree = a.q.pow(2).sub(1).mul(a.q.pow(4).sub(1)).mul(2);
  expect(f.degree.equals(degree)).toBe(true);
  expect(polynomialCombination(f.terms.map((t) => [t.coefficient, 1])).equals(degree)).toBe(true);
  const root = a.symbolicElement('root', { fieldDegree: 1 });
  const zero = a.goInducedCharacterExpression(a.rootdatum('so', 4), row, {
    kind: 'square-outer',
    multiplier: mu,
    scalarRoot: root,
    orthogonal: {
      kind: 'odd-field',
      cycles: [],
      plusOne: { rank: 1 },
      minusOne: { rank: 0 },
      minusDiscriminant: 1,
    },
  });
  expect(
    zero
      .specialize({
        fieldSize: 5,
        character: [0],
        eigenvalues: { mu: new a.Rational(1, 2), root: new a.Rational(1, 4) },
      })
      .value.equals(0),
  ).toBe(true);
  expect(() =>
    zero.specialize({
      fieldSize: 5,
      character: [0],
      eigenvalues: { mu: new a.Rational(1, 2), root: 0 },
    }),
  ).toThrow();
});

it('transports the multiplier spin phase along graph conjugation', () => {
  for (const [partition, count] of [
    [[2], 1],
    [[1, 1], 2],
  ] as const) {
    const f = a.goInducedCharacterExpression(
      a.rootdatum('so', 4),
      {
        ...row,
        orthogonal: { ...row.orthogonal, spinorTwist: true },
      },
      {
        kind: 'connected',
        class: {
          kind: 'nonsquare',
          multiplier: mu,
          scalarRoot: c,
          orientation: 'even',
          cycles: [
            {
              length: 1,
              sign: 1,
              multiplicity: 2,
              unipotentPartition: partition,
              element: one,
            },
          ],
        },
      },
    );
    // On the split tensor torus, the positive spin lift is the quadratic
    // character of det B. The two induced terms are
    // St(A)*eta(det B) + St(B)*eta(det A).
    // A=diag(1,mu), B=J2 or I2, with mu nonsquare.
    expect(f.terms).toHaveLength(count);
    expect(
      f.terms.every(
        (term) =>
          term.theta.argument.length === 1 &&
          term.theta.argument[0].kind === 'eigenvalue' &&
          term.theta.argument[0].name === 'mu',
      ),
    ).toBe(true);
    expect(f.terms[0].coefficient.equals(1)).toBe(true);
    expect(f.terms[0].orthogonalPhase).toBeUndefined();
    if (count === 2) {
      expect(f.terms[1].coefficient.equals(a.q)).toBe(true);
      expect(f.terms[1].orthogonalPhase).toEqual([
        {
          argument: mu.expression,
          exponent: new a.RationalLaurentPolynomial(a.q.sub(1), 2),
        },
      ]);
    }
    for (const q of [3, 5, 7]) {
      let expected = 1;
      if (count === 2) {
        expected = 1 - q;
      }
      expect(
        f
          .specialize({
            fieldSize: q,
            character: [0],
            eigenvalues: {
              mu: new a.Rational(1, q - 1),
              c: new a.Rational(1, 2 * (q - 1)),
            },
          })
          .value.equals(expected),
      ).toBe(true);
    }
  }
});

it('descends a nonzero induced PGO value and preserves scalar relifting', () => {
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  for (const [partition, expected, value] of [
    [[1, 1], a.q.add(1), -6],
    [[2], a.q.pow(0), -1],
  ] as const) {
    const f = a.projectiveOrthogonalInducedCharacterExpression(a.rootdatum('pso', 4), row, {
      kind: 'connected',
      class: {
        kind: 'nonsquare',
        multiplier: mu,
        scalarRoot: c,
        orientation: 'even',
        cycles: [
          {
            length: 1,
            sign: 1,
            multiplicity: 2,
            unipotentPartition: partition,
            element: x,
          },
        ],
      },
    });
    expect(f.terms).toHaveLength(1);
    expect(f.terms[0].coefficient.equals(expected)).toBe(true);
    expect(f.terms[0].theta.argument).toEqual([mu.expression]);
    const atOrigin = f.specialize({
      fieldSize: 5,
      character: [2],
      eigenvalues: { x: 0, mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
    }).value;
    const relifted = f.specialize({
      fieldSize: 5,
      character: [2],
      eigenvalues: {
        x: new a.Rational(1, 4),
        mu: new a.Rational(3, 4),
        c: new a.Rational(3, 8),
      },
    }).value;
    expect(atOrigin.equals(value)).toBe(true);
    expect(relifted.equals(atOrigin)).toBe(true);
  }
});
