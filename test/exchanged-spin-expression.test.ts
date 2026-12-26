import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const {
  exchangedSpinPacketExpression: expression,
  CyclotomicHalfPolynomial: Polynomial,
  CyclotomicNumber,
  Rational,
  q,
  spinPacket,
  symbolicElement,
} = api;
const vacuum = [[0], []] as const;
const gl = { degree: 1, sign: 1, partition: [1], character: 'k', exchanged: false } as const;
const gu = { ...gl, sign: -1 } as const;
const zero = new Polynomial([]);
const half = new Rational(1, 2);
const free = {
  cut: (): 1 => 1,
  transport: () => ({ sign: 1 as const, positiveFamily: 1 as const, negativeFamily: 1 as const }),
  complete: () => ({ spinor: 1 as const, family: 1 as const }),
};
const marks = { lift: 1, spinor: 1, cut: (): 1 => 1, free } as const;
const regular = {
  ...marks,
  primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
  column: { plusOne: '5' },
} as const;
const options = (fieldSize: number, k = 0) => ({ fieldSize, character: [k], eigenvalues: {} });

// CTblLib 2.U4(2), columns 27 and 5, linked by the cube map.
// The difference is G(q) at the regular class and (q²−q)G(q) on its
// marked cube. At both points the central lift acts by −1.
it('retains the normalized Gauss factor before specializing the degree-20 pair', () => {
  const label = { symbol: vacuum, blocks: [gu] };
  const row = expression(label, regular, 3);
  const point = {
    ...marks,
    spinor: -1,
    primary: [{ eigenvalue: 1, partition: [2, 2, 1], signs: [1] }],
    column: { plusOne: '221' },
  } as const;
  const cube = expression(label, point, 3);
  expect(row.differences[0]).toHaveLength(1);
  expect(row.differences[0][0].theta).toEqual({ kind: 'theta', powers: [], absoluteGauss: true });
  expect(row.differences[0][0].coefficient).toEqual(new Polynomial([1], 0.5));
  const coefficient = Polynomial.of(q.pow(2).sub(q)).shift(0.5);
  expect(cube.differences[0][0].coefficient).toEqual(coefficient);
  const i = CyclotomicNumber.rootOfUnity(4);
  const a = cube.specialize(options(3));
  expect(a.degree).toBe(20n);
  expect(a.differences).toEqual([coefficient.scale(i)]);
  const sum = Polynomial.of(q.sub(1).pow(2));
  expect(a.polynomials).toEqual([
    sum.add(coefficient.scale(i)).scale(half),
    sum.add(coefficient.scale(i.mul(-1))).scale(half),
  ]);
  const b = row.specialize(options(27));
  expect(b.differences).toEqual([new Polynomial([i.mul(-1)], 0.5)]);
  expect(expression(label, { ...point, lift: -1 }, 3).polynomialValues(options(3))).toEqual(
    a.polynomials.map((v) => v.scale(-1)),
  );
});

// One GL2 orbit and the two exceptional slots on the same split
// primary. The determinant cut changes just the signed contribution.
it('separates the two determinant phases and both signed cycle lists in mixed B', () => {
  const label = { symbol: [[1], []], exceptional: [3], blocks: [gl] } as const;
  const element = symbolicElement('z', { fieldDegree: 1 });
  const plus = { eigenvalue: 1, partition: [3], signs: [1] } as const;
  const primary = { degree: 1, sign: 1, element, partition: [6], quadratic: 1 } as const;
  const point = {
    ...marks,
    primary: [plus, primary],
    column: { plusOne: '2' },
    transport: 1,
  } as const;
  const row = expression(label, point, 3);
  const terms = row.differences[0];
  expect(terms).toHaveLength(2);
  expect(
    terms.every((t) => t.coefficient.toCanonical(4).length === 1 && t.theta.absoluteGauss),
  ).toBe(true);
  expect(
    terms
      .flatMap((t) =>
        t.theta.powers.filter((p) => p.coordinate === 0).map((p) => p.exponent.toString()),
      )
      .sort(),
  ).toEqual(['-2', '2']);
  const input = { fieldSize: 11, character: [0], eigenvalues: { z: new Rational(1, 5) } };
  const z = CyclotomicNumber.rootOfUnity(5);
  const theta = z.add(z.conjugate());
  const expected = new Polynomial([theta], 2);
  const sum = new Polynomial([theta.mul(5).add(2)]);
  expect(row.specialize(input).differences[0].toCanonical(20)).toEqual(expected.toCanonical(20));
  const values = row.polynomialValues(input);
  expect(values[0].add(values[1]).toCanonical(20)).toEqual(sum.toCanonical(20));
  expect(expression(label, { ...point, cut: () => -1 }, 3).polynomialValues(input)).toEqual(
    [...values].reverse(),
  );
  const specialized = spinPacket(11, {
    ...label,
    kind: 'paired',
    multiplier: new Rational(1, 10),
    blocks: [{ ...gl, phase: new Rational(0), extension: new Rational(3, 10) }],
  });
  expect(values.map((v) => v.toCanonical(20))).toEqual(
    specialized
      .values({ ...point, primary: [plus, { ...primary, phase: new Rational(1, 5) }] })
      .map((v) => v.toCanonical(20)),
  );
});

it('uses the signed Frobenius period and unitary reversal for an exchanged four-set', () => {
  for (const sign of [1, -1] as const) {
    const block = { ...gl, sign, exchanged: true };
    const label = { symbol: vacuum, blocks: [block] };
    const row = expression(label, regular, 5);
    for (const field of [13, 29]) {
      const mu = new Rational(1, field - 1);
      let phase = half.add(1);
      if (sign === -1) {
        phase = phase.add(mu);
      }
      phase = phase.div(field - sign);
      const pair = api.pairedSpinCharacter(field, {
        dimension: 5,
        multiplier: mu,
        blocks: [{ ...block, phase }],
      });
      const trace = pair.trace({ ...regular, ...free });
      expect(row.specialize(options(field, 1)).differences).toEqual([trace.difference]);
      expect(Polynomial.of(row.degree)).toEqual(Polynomial.of(pair.ordinary.constituentDegree));
    }
  }
});

// CTblLib 1.3.9, S4(5) and S4(9), mixed columns 17 and 16. The
// second lift exchanges the two local A1 factors on the negative space.
it('transports both Levi lifts of a positive-covering pair', () => {
  for (const [field, residue, degree] of [
    [5, 5, 208n],
    [9, 1, 2624n],
  ] as const) {
    const label = { symbol: vacuum, blocks: [gu], coveringSign: 1 } as const;
    const point: api.ExchangedSpinPacketPoint = {
      ...marks,
      primary: [
        { eigenvalue: 1, partition: [1], signs: [1] },
        { eigenvalue: -1, partition: [2, 2], signs: [] },
      ],
      column: { plusOne: '1', minusOne: '2,11' },
      free: {
        ...free,
        transport: ({ opposite }) => {
          if (opposite) {
            return { sign: 1, negativeFamily: -1 };
          }
          return { sign: 1, negativeFamily: 1 };
        },
      },
    };
    const row = expression(label, point, residue);
    const result = row.specialize(options(field, 1));
    expect(result.degree).toBe(degree);
    expect(result.differences).toEqual([Polynomial.of(q.neg().add(1)).shift(0.5)]);
    expect(
      expression(label, { ...point, lift: -1 }, residue).polynomialValues(options(field, 1)),
    ).toEqual(result.polynomials);
  }
});

// CTblLib 1.3.9, 2.O8+(3), cube map 112 → 22 with the chosen
// end family. The two partitions separate already in Q[q].
it('inverts the determinant matrix on repeated unitary factors in split D', () => {
  const point: api.ExchangedSpinPacketPoint = {
    ...marks,
    primary: [{ eigenvalue: 1, partition: [3, 2, 2, 1], signs: [1, 1] }],
    free: {
      ...free,
      complete: ({ columns }) => {
        const direction = columns
          .flatMap((c) => c.second.map((t) => t.direction))
          .find((x) => x !== 0);
        if (direction === -1) {
          return { spinor: 1, family: 1 };
        }
        return { spinor: 1, family: -1 };
      },
    },
  };
  const first = Polynomial.of(q.pow(3).sub(q.pow(4)));
  for (const [partition, degree, delta] of [
    [[2], 18200n, first],
    [[1, 1], 163800n, first.mul(q).scale(-1)],
  ] as const) {
    const label = { symbol: [[], []], blocks: [{ ...gu, partition }] } as const;
    const row = expression(label, point, 3);
    expect(row.differences[0]).toEqual([
      { theta: { kind: 'theta', powers: [] }, coefficient: delta },
    ]);
    const result = row.specialize(options(3));
    expect(result.degree).toBe(degree);
    expect(result.polynomials[0].add(result.polynomials[1].scale(-1))).toEqual(delta);
  }
});

it('keeps the disjoint determinant residues and the D volume on both Witt forms', () => {
  const symbol = [[0, 1], []] as const;
  const element = symbolicElement('z', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  const a = { eigenvalue: 1, partition: [5, 1], signs: [1, 1] } as const;
  const b = { degree: 1, sign: -1, partition: [2], element, quadratic: -1 } as const;
  const point = { ...marks, primary: [a, b], transport: 1 } as const;
  for (const [field, residue, form] of [
    [5, 5, 'split'],
    [11, 3, 'nonsplit'],
    [9, 1, 'split'],
    [27, 3, 'nonsplit'],
  ] as const) {
    const block = { ...gu, exchanged: true };
    const label = { symbol, exceptional: [1], volume: 1, blocks: [block] } as const;
    const row = expression(label, point, residue);
    expect(row.form).toBe(form);
    expect(row.differences.map((t) => t.length)).toEqual([2, 0]);
    const phase = new Rational(1, field + 1);
    const multiplier = new Rational(1, field - 1);
    const dual = multiplier.add(new Rational(3, 2)).div(field + 1);
    const actual = spinPacket(field, {
      ...label,
      kind: 'paired',
      multiplier,
      blocks: [{ ...block, phase: dual }],
    });
    const result = row.specialize({ fieldSize: field, character: [1], eigenvalues: { z: phase } });
    expect(result.differences[0].isZero).toBe(false);
    expect(result.differences[1]).toEqual(zero);
    expect(result.polynomials).toEqual(actual.values({ ...point, primary: [a, { ...b, phase }] }));
    const fixed = { ...marks, primary: [{ ...a, partition: [9, 1] }], transport: 1 } as const;
    const negative = { ...fixed, primary: [{ ...fixed.primary[0], eigenvalue: -1 }] } as const;
    const positive = expression(label, fixed, residue);
    const beta = row.beta;
    if (beta === undefined) {
      throw new Error('Missing volume on the even-dimensional return');
    }
    expect(beta.mul(beta).toBigInt()).toBe(-1n);
    expect(expression(label, negative, residue).polynomialValues(options(field, 1))).toEqual(
      positive.polynomialValues(options(field, 1)).map((p) => p.scale(beta)),
    );
  }
});

it('retains degree-two relative multiplicities on a GU3 staircase in dimension 25', () => {
  const block = { ...gu, degree: 2, partition: [2, 1] } as const;
  const label = { symbol: vacuum, coveringSign: 1, blocks: [block] } as const;
  const element = symbolicElement('z', {
    fieldDegree: 4,
    norm: api.symbolicConstant(1),
    normToDegree: 2,
  });
  const a = { eigenvalue: 1, partition: [1], signs: [1] } as const;
  const b = { degree: 2, sign: -1, partition: [2, 2, 2], element, quadratic: -1 } as const;
  const point = { ...marks, column: { plusOne: '1' }, primary: [a, b] } as const;
  const row = expression(label, point, 3);
  expect(row.characterCoordinates[0].modulus).toEqual(q.pow(2).add(1));
  expect(row.differences[0]).toHaveLength(16);
  expect(row.differences[0].every((t) => t.theta.absoluteGauss === undefined)).toBe(true);
  const phase = new Rational(1, 10);
  const expected = Polynomial.of(q.pow(11).sub(q.pow(13)));
  expect(row.specialize({ ...options(3, 1), eigenvalues: { z: phase } }).differences).toEqual([
    expected,
  ]);
  const direct = api.pairedSpinCharacter(3, {
    dimension: 25,
    multiplier: new Rational(0),
    blocks: [{ ...block, phase }],
  });
  expect(direct.trace({ ...point, ...free, primary: [a, { ...b, phase }] }).difference).toEqual(
    expected,
  );
});

it('tensors separate GL and U determinants before applying either additive scale', () => {
  const a = { eigenvalue: 1, partition: [1], signs: [1] } as const;
  const b = {
    degree: 1,
    sign: 1,
    partition: [2],
    element: symbolicElement('z', { fieldDegree: 1 }),
    quadratic: -1,
  } as const;
  const c = {
    ...b,
    sign: -1,
    element: symbolicElement('w', { fieldDegree: 2, norm: api.symbolicConstant(1) }),
  } as const;
  const point = { ...marks, column: { plusOne: '1' }, primary: [a, b, c] } as const;
  const second = { ...gu, character: 'l' };
  const row = expression({ symbol: vacuum, blocks: [gl, second] }, point, 7);
  expect(row.characterCoordinates.map((r) => r.modulus)).toEqual([q.sub(1), q.add(1)]);
  expect(row.differences[0]).toHaveLength(4);
  const z = new Rational(1, 6),
    w = new Rational(1, 8);
  const input = { fieldSize: 7, character: [0, 0], eigenvalues: { z, w } };
  // The four starts give q(ζ₆²+ζ₆⁻²)(ζ₈⁵+ζ₈⁻⁵) = q√2.
  const root = CyclotomicNumber.rootOfUnity(8);
  const expected = new Polynomial([root.add(root.conjugate())], 1);
  const values = row.specialize(input);
  expect(values.differences[0].toCanonical(24)).toEqual(expected.toCanonical(24));
  const scaled = expression(
    { symbol: vacuum, blocks: [gl, { ...second, additiveCharacterSquareClass: -1 }] },
    point,
    7,
  );
  expect(scaled.polynomialValues(input)).toEqual([...values.polynomials].reverse());
  expect(() => row.specialize({ ...input, character: [0] })).toThrow(/one character residue/);
});

it('rejects merged primaries and wrong dimensions after inserting either fixed slot', () => {
  const a = { eigenvalue: 1, partition: [1], signs: [1] } as const;
  const element = symbolicElement('z', { fieldDegree: 1 });
  const b = { degree: 1, sign: 1, element, quadratic: -1, partition: [1] } as const;
  const point = { ...marks, column: { plusOne: '1' }, primary: [a, b, b] } as const;
  for (const coveringSign of [1, -1] as const) {
    const label = { symbol: vacuum, blocks: [gl], coveringSign };
    expect(() => expression(label, point, 3)).toThrow(/single primary/);
    expect(() => expression({ ...label, exceptional: [3] }, regular, 3)).toThrow(
      /specified dimension/,
    );
  }
  expect(() =>
    expression({ symbol: [[1], []], blocks: [gl], coveringSign: 1 }, regular, 3),
  ).toThrow(/specified dimension/);
});

it('checks the orbit conditions on a zero signed column and rejects repeated four-sets', () => {
  const a = {
    ...regular,
    primary: [{ eigenvalue: 1, partition: [1, 1, 1, 1, 1], signs: [1] }],
    column: { plusOne: '11111' },
  } as const;
  const row = expression({ symbol: vacuum, blocks: [gl] }, a, 3);
  expect(row.differences).toEqual([[]]);
  expect(() => row.specialize(options(3))).toThrow(/exclude|exceptional/);
  const point = {
    ...a,
    primary: [{ eigenvalue: 1, partition: Array<number>(9).fill(1), signs: [1] }],
    column: { plusOne: '111111111' },
  } as const;
  const pair = expression({ symbol: vacuum, blocks: [gl, { ...gl, character: 'l' }] }, point, 3);
  expect(() => pair.specialize({ ...options(11), character: [0, 5] })).toThrow(/disjoint/);
});
