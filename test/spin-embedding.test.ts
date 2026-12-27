import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, CyclotomicNumber, regularSpinValue, stableHalfSpinValues, halfSpinObstruction } =
  api;
const zero = new Rational(0);
const half = new Rational(1, 2);

it('detects opposite kernel obstructions on the very same volume coset', () => {
  for (const q of [3, 5, 9, 27]) {
    for (const sign of [1, -1] as const) {
      for (const degree of [1, 2, 3]) {
        const order = sign * q ** degree - 1;
        for (const volume of [0, 1] as const) {
          for (const kernel of [0, 1] as const) {
            const determinant = new Rational(kernel + volume * (degree % 2), order);
            const factor = { degree, sign, dimension: 2, determinant };
            expect(halfSpinObstruction(q, volume, [factor])).toEqual({ volume, kernel });
            expect(halfSpinObstruction(q, volume, [factor, factor])).toEqual({ volume, kernel: 0 });
          }
        }
      }
    }
  }
});

it('transports the nonsplit centre on the CTblLib degree-224 restrictions in D3', () => {
  const expression = api.regularSpinExpression({
    kind: 'induced',
    coset: 'inside',
    group: api.rootdatum('so-', 6),
    character: {
      symbol: [[0, 1], []],
      factors: [{ degree: 1, sign: 1, partition: [1], character: 'k' }],
      multiplierCharacter: 'm',
    },
    point: {
      vector: {
        kind: 'even-orthogonal',
        stratum: 'semisimple-cycles',
        cycles: [],
        orientation: 'unique',
        plusOne: { rank: 3, form: 'nonsplit', unipotentLabel: '4(11)' },
      },
      lift: 1,
    },
  });
  expect(expression.central.frobenius).toEqual([
    [1, -1],
    [0, -1],
  ]);
  const options = { fieldSize: 3, character: [1, 1], eigenvalues: {} };
  expect(expression.sources.map((r) => r.specialize(options).value.toBigInt())).toEqual([-2n, 1n]);
  const digits = [0, 1];
  const at = (weight: number[]) =>
    expression.polynomialValue({ ...options, central: { digits, weight } });
  // Adding the first row of qF−I changes the required parity of the second weight.
  expect(at([3, -2])).toEqual(at([1, 1]));
  expect(() => at([3, 1])).toThrow(/volume/);
  // (3F−I)⁻¹(0,1) = (−3/8,−1/4). Include the sum −2 + 1 of the two rows.
  expect(expression.central.point(3, digits)).toEqual([new Rational(5, 8), new Rational(3, 4)]);
  expect(at([1, 1]).evaluate(3).a.equals(CyclotomicNumber.rootOfUnity(8, -1))).toBe(true);
});

it('uses the ordinary total on CJ, the marked central torus on both coordinates and zero on its complement', () => {
  const row = api.generalSpinCharacter(3, {
    kind: 'faithful',
    multiplier: half,
    symbol: [[2], [0]],
    factors: [],
  });
  const point = {
    primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
    lift: 1,
  } as const;
  const c = { phases: [zero, half], weights: [1, 2] } as const;
  expect(regularSpinValue({ kind: 'induced', row, coset: 'outside' }).isZero).toBe(true);
  const x = regularSpinValue({ kind: 'induced', row, coset: 'inside', central: c, point });
  expect(x.toCanonical(1)).toEqual([[0, ['1']]]);
  expect(
    regularSpinValue({
      kind: 'induced',
      row,
      coset: 'inside',
      central: { ...c, phases: [half, half] },
      point,
    }),
  ).toEqual(x.scale(-1));
  expect(() =>
    regularSpinValue({
      kind: 'induced',
      row,
      coset: 'inside',
      central: { ...c, weights: [0, 1] },
      point,
    }),
  ).toThrow(/scalar/);
});

it('evaluates the common cover through the nonsplit GSO4 Hermitian model', () => {
  const expression = api.gsoCharacterExpression(
    api.rootdatum('so-', 4),
    {
      orthogonal: { factors: [], residual: { rank: 2, form: 'nonsplit', characterIndex: 0 } },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare',
      multiplier: api.symbolicElement('mu', { fieldDegree: 1 }),
      scalarRoot: api.symbolicElement('c', { fieldDegree: 2 }),
      cycles: [],
      orientation: 'even',
      exchanged: { rank: 1, form: 'nonsplit' },
    },
  );
  const specialization = {
    fieldSize: 3,
    character: [1],
    eigenvalues: { mu: half, c: new Rational(1, 4) },
  };
  const inverse = {
    phases: [zero, new Rational(1, 4)],
    weights: [0, 1],
    frobenius: [
      [1, 0],
      [0, -1],
    ],
  } as const;
  const x = regularSpinValue({ kind: 'vector', expression, specialization, twist: inverse });
  expect(x.toCanonical(4)).toEqual([[0, ['0', '1']]]);
  const formal = api.regularSpinExpression({
    kind: 'vector',
    expression,
    twist: { frobenius: inverse.frobenius },
  });
  expect(formal.sources[0]).toBe(expression);
  expect(formal.central.theta.denominator).toEqual(api.q.pow(2).sub(1));
  const digits = formal.central.digits(3, inverse.phases);
  expect(digits).toEqual([0n, -1n]);
  expect(
    formal.polynomialValue({ ...specialization, central: { weight: inverse.weights, digits } }),
  ).toEqual(x);
  expect(() => formal.polynomialValue(specialization)).toThrow(/central/);
});

it('preserves both marked centre directions of the uniform row', () => {
  const row = api.faithfulSpinCharacter(api.rootdatum('gpin', 8), 3, {
    logarithm: [half, half, 0, 0, 0, 0],
  });
  const input = { kind: 'uniform', row, column: 0 } as const;
  const x = regularSpinValue(input);
  expect(x).toEqual(row.unipotent.values[0]);
});

it('orders the extensions of the split GSO4 multiplier on the nonlifting coset by (34.1)', () => {
  const expression = api.gsoCharacterExpression(
    api.rootdatum('so', 4),
    {
      orthogonal: { factors: [], residual: { rank: 2, form: 'split', characterIndex: 3 } },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare',
      multiplier: api.symbolicElement('mu', { fieldDegree: 1 }),
      scalarRoot: api.symbolicElement('c', { fieldDegree: 2 }),
      cycles: [],
      orientation: 'even',
      exchanged: { rank: 1, form: 'split' },
    },
  );
  const specialization = {
    fieldSize: 3,
    character: [1],
    eigenvalues: { mu: half, c: new Rational(1, 4) },
  };
  const input = { kind: 'vector', expression, specialization } as const;
  const mark = { volume: 1, gamma: zero, square: CyclotomicNumber.of(1) } as const;
  const [a, b] = stableHalfSpinValues(input, mark);
  expect(a.toCanonical(1)).toEqual([[0, ['-1']]]);
  expect(b).toEqual(a.scale(-1));
  expect(stableHalfSpinValues(input, { ...mark, gamma: half })).toEqual([b, a]);
  const source = api.regularSpinExpression({ kind: 'vector', expression });
  for (const quotient of [0, 1] as const) {
    const fixed = { quotient, volume: 1 } as const;
    const square = { digits: [quotient, 1], weight: [0, 2] };
    const positive = api.stableHalfSpinExpression(source, { ...fixed, rootSign: 1 });
    const negative = api.stableHalfSpinExpression(source, { ...fixed, rootSign: -1 });
    expect(positive.square.theta.denominator).toEqual(api.q.sub(1));
    expect(positive.polynomialValues(specialization, square)).toEqual([a, b]);
    expect(negative.polynomialValues(specialization, square)).toEqual([b, a]);
    expect(() =>
      positive.polynomialValues(specialization, { ...square, digits: [1 - quotient, 1] }),
    ).toThrow(/cocycle/);
    expect(() => positive.polynomialValues(specialization, { ...square, weight: [0, 1] })).toThrow(
      /volume/,
    );
  }
  expect(() => stableHalfSpinValues(input, { ...mark, gamma: new Rational(1, 4) })).toThrow(
    /square/,
  );
});

it('retains both GSpin sources, the scalar congruence and the second central generator on CJ', () => {
  const point = {
    vector: {
      kind: 'even-orthogonal',
      stratum: 'semisimple-cycles',
      cycles: [],
      orientation: 'unique',
      minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
    },
    lift: 1,
  } as const;
  const input = {
    kind: 'induced',
    group: api.rootdatum('so', 4),
    character: { factors: [], symbol: [[1], [0]], multiplierCharacter: 'm', normCharacter: 'a' },
    point,
  } as const;
  const row = api.regularSpinExpression({ ...input, coset: 'inside' });
  const outside = api.regularSpinExpression({ ...input, coset: 'outside' });
  expect(row.sources.map((s) => s.character.constituent)).toEqual(['+', '-']);
  expect(row.central.theta.denominator).toEqual(api.q.sub(1));
  expect(row.restriction.scalarWeights).toEqual([1, 2]);
  expect(row.restriction.branches.map((c) => c.residue)).toEqual([1, 3, 5, 7]);
  expect(outside.terms).toHaveLength(0);
  for (const fieldSize of [3, 5, 7, 9]) {
    const options = { fieldSize, character: [1, 1], eigenvalues: {} };
    const eta = (-1) ** ((fieldSize - 1) / 2);
    const v = Number(eta === 1);
    const central = { weight: [3, v], digits: [1, 0] };
    const value = row.polynomialValue({ ...options, central });
    expect(value).toEqual(
      new api.CyclotomicHalfPolynomial([CyclotomicNumber.rootOfUnity(fieldSize - 1, 3).mul(-eta)]),
    );
    expect(() =>
      row.polynomialValue({ ...options, central: { ...central, weight: [4, v] } }),
    ).toThrow(/scalar/);
    expect(() =>
      row.polynomialValue({ ...options, central: { ...central, weight: [3, 1 - v] } }),
    ).toThrow(/volume/);
    expect(outside.polynomialValue(options).isZero).toBe(true);
  }
});
