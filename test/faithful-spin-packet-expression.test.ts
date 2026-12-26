import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const {
  faithfulSpinPacketExpression: expression,
  spinPacket,
  Rational,
  CyclotomicHalfPolynomial: Polynomial,
  CyclotomicNumber,
  symbolicElement,
  q,
} = api;
const one = new Polynomial([1]);
const zero = new Polynomial([]);
const quarter = new Rational(1, 4);
const split = { symbol: [[2], [0]] } as const;
const cyclic = { symbol: [[0, 1], []], exceptional: [1] } as const;
const regular = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
} as const;
const options = (fieldSize: number) => ({ fieldSize, eigenvalues: {} });

function constants(packet: api.FaithfulSpinPacketExpression): api.CyclotomicHalfPolynomial[] {
  return packet.rows.map(({ terms }) => {
    expect(terms).toHaveLength(1);
    expect(terms[0].theta).toEqual({ kind: 'theta', powers: [] });
    return terms[0].coefficient;
  });
}

// CTblLib 1.3.11, ctoorth2.tbl. The degree-1456 quartet on the
// centralizer-81 classes over O8+(3) has multiset {−2,1,1,1}.
// The order here comes from the marked first reference and proper lift.
it('reconstructs each D4 row at formal q, including its spinor and kernel translates', () => {
  const packet = expression(split, regular, 3);
  const a = Polynomial.of(q.add(1)).scale(quarter);
  const b = a.add(Polynomial.of(q.neg()));
  expect(packet.differences).toEqual([Polynomial.of(q.neg()), zero]);
  expect(constants(packet)).toEqual([b, a, a, a]);
  expect(constants(expression(split, { ...regular, spinor: -1 }, 3))).toEqual([a, b, a, a]);
  expect(constants(expression(split, { ...regular, lift: -1 }, 3))).toEqual(
    [b, a, a, a].map((v) => v.scale(-1)),
  );
  expect(constants(expression({ symbol: [[0], [2]] }, regular, 3))).toEqual([a, a, b, a]);
  const actual = packet.specialize(options(3));
  expect(actual.degree).toBe(1456n);
  expect(actual.values.map((v) => v.toBigInt())).toEqual([-2n, 1n, 1n, 1n]);
  expect(packet.polynomialValues(options(27))).toEqual([b, a, a, a]);
  expect(() => packet.specialize(options(5))).toThrow(/modulo 8/);
});

// Theorem 33.5 uses u rather than su for the congruence. On this
// D8 column both differences vanish, so the assignment cannot be
// inferred from the values of the signed terms on the requested class.
it('retains the source and attachment congruences at defect four even on zero support', () => {
  const label = { symbol: [[0, 1, 2, 3], []] } as const;
  const point = {
    ...regular,
    primary: [{ eigenvalue: 1, partition: [7, 5, 3, 1], signs: [1, -1, 1, -1] }],
  } as const;
  const packet = expression(label, point, 3);
  expect(packet.differences).toEqual([zero, zero]);
  const terms = packet.rows[0].terms;
  const attachment = terms.find((t) => t.theta.attachment !== undefined)?.theta.attachment;
  const signed = api.signedSpinPacketExpression(label, point, 3);
  expect(signed.rows).toEqual(packet.rows);
  expect(signed.differences).toEqual([[], []]);
  expect(attachment?.modulus).toBe(4n);
  expect(terms.find((t) => t.theta.sourceSign !== undefined)?.theta.sourceSign?.height).toBe(2);
  const common = Polynomial.of(q.pow(6).mul(3).add(q.pow(10))).scale(new Rational(1, 8));
  const correction = Polynomial.of(q.pow(7)).scale(new Rational(1, 2));
  const first = common.add(correction.scale(-1));
  const second = common.add(correction);
  for (const field of [3, 11, 27]) {
    const values = packet.polynomialValues(options(field));
    expect(values).toEqual([first, first, second, second]);
    expect(signed.polynomialValues(options(field))).toEqual(values);
    const actual = spinPacket(field, {
      kind: 'paired',
      ...label,
      multiplier: new Rational(1, field - 1),
    });
    expect(values).toEqual(actual.values(point));
  }
});

it('uses a single difference on equal D rows and keeps both covering signs', () => {
  const label = { symbol: [[1], [1]] } as const;
  const point = {
    ...regular,
    primary: [{ eigenvalue: 1, partition: [3, 2, 2, 1], signs: [1, 1] }],
  } as const;
  const packet = expression(label, point, 3);
  expect(packet.differences).toEqual([Polynomial.of(q.pow(4).neg())]);
  const rows = constants(packet);
  expect(rows.map((v) => v.evaluate(3).toBigInt())).toEqual([-36n, 45n]);
  expect(constants(expression(label, { ...point, lift: -1 }, 3))).toEqual(
    rows.map((v) => v.scale(-1)),
  );
});

it('transports the order-four volume on the negative space with both dual orientations', () => {
  for (const residue of [3, 5] as const) {
    for (const volume of [0, 1] as const) {
      for (const orientation of [1, -1] as const) {
        const label = { ...cyclic, volume, orientation };
        const positive = expression(
          label,
          { ...regular, primary: [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }] },
          residue,
        );
        const point = {
          ...regular,
          primary: [{ eigenvalue: -1, partition: [5, 1], signs: [1, 1] }],
        } as const;
        const negative = expression(label, point, residue);
        if (positive.beta === undefined) {
          throw new Error('Missing D volume');
        }
        const beta = positive.beta;
        expect(beta.mul(beta).toBigInt()).toBe(-1n);
        expect(constants(negative)).toEqual(constants(positive).map((v) => v.scale(beta)));
        const row = spinPacket(residue, {
          kind: 'paired',
          ...label,
          multiplier: new Rational(1, residue - 1),
        });
        expect(negative.polynomialValues(options(residue))).toEqual(row.values(point));
      }
    }
  }
});

it('retains both relative cycle alphabets beyond the starting vertex', () => {
  const label = { symbol: [[0, 3], []], exceptional: [3] } as const;
  const point = {
    ...regular,
    primary: [{ eigenvalue: 1, partition: [17, 1], signs: [1, 1] }],
  } as const;
  for (const residue of [3, 5] as const) {
    const packet = expression(label, point, residue);
    expect(packet.differences).toEqual([Polynomial.of(q.pow(3)), zero]);
    const actual = spinPacket(residue, {
      kind: 'paired',
      ...label,
      multiplier: new Rational(1, residue - 1),
    });
    expect(constants(packet)).toEqual(actual.values(point));
  }
});

// A degree-two unitary return has four oriented starts. Its quadratic
// character enters only the c scalar. Keep the original exponents in
// the ordinary sum, including the half determinants on F(z).
it('retains all four regular transports on a mixed unitary primary', () => {
  const element = symbolicElement('z', {
    fieldDegree: 4,
    norm: api.symbolicConstant(1),
    normToDegree: 2,
  });
  const label = { symbol: [[2], []], exceptional: [1] } as const;
  const plus = { eigenvalue: 1, partition: [3], signs: [1] } as const;
  const free = { degree: 2, sign: -1, element, partition: [2], quadratic: -1 } as const;
  const starts = new Set<string>();
  const point: api.FaithfulSpinPacketPoint = {
    primary: [plus, free],
    spinor: 1,
    lift: 1,
    column: { plusOne: '2' },
    transportTuple({
      primaries,
    }: api.MixedSpinPosition<api.SpinPacketStart>): api.PairedSpinTransport {
      const [start] = primaries;
      starts.add(String(start.power) + String(start.inverse));
      return { sign: 1 };
    },
  };
  const packet = expression(label, point, 3);
  const orientations = new Set(['0false', '0true', '1false', '1true']);
  expect(starts).toEqual(orientations);
  starts.clear();
  const signed = api.signedSpinPacketExpression(
    label,
    {
      ...point,
      transportTuple(
        tuple: api.MixedSpinPosition<api.ExchangedSpinStart>,
      ): api.PairedSpinTransport {
        const [start] = tuple.primaries;
        expect([start.block, start.primary, start.degree, start.size]).toEqual([0, 1, 1, 1]);
        starts.add(String(start.power) + String(start.inverse));
        return { sign: 1 };
      },
    },
    3,
  );
  expect(starts).toEqual(orientations);
  expect(signed.rows).toEqual(packet.rows);
  expect(signed.differences[0].map((t) => t.coefficient)).toEqual(packet.differences);
  const i = CyclotomicNumber.rootOfUnity(4);
  expect(packet.differences).toEqual([new Polynomial([i.mul(-1)], 1.5)]);
  expect(
    packet.rows[0].terms.some((t) => t.theta.powers.some((p) => p.argument.kind === 'frobenius')),
  ).toBe(true);
  for (const field of [3, 11, 27]) {
    const phase = new Rational(1, field ** 2 + 1);
    const row = spinPacket(field, {
      kind: 'paired',
      ...label,
      multiplier: new Rational(1, field - 1),
    });
    const values = packet.polynomialValues({ fieldSize: field, eigenvalues: { z: phase } });
    const actual = row.values({
      primary: [plus, { ...free, phase }],
      spinor: 1,
      lift: 1,
      column: { plusOne: '2' },
      transport: 1,
    });
    expect(values).toEqual(actual);
    expect(signed.polynomialValues({ fieldSize: field, eigenvalues: { z: phase } })).toEqual(
      values,
    );
  }
});

it('checks rational data and the splitting sector before signed support', () => {
  expect(() => expression({ ...split, exceptional: [1] }, regular, 3)).toThrow(/Witt/);
  expect(() => expression({ symbol: [[], []] }, regular, 3)).toThrow(/rank/);
  expect(() =>
    expression(
      split,
      { ...regular, primary: [{ eigenvalue: -1, partition: [7, 1], signs: [1, -1] }] },
      3,
    ),
  ).toThrow(/kernel/);
  expect(() => expression(split, { ...regular, column: { plusOne: '71(11)' } }, 3)).toThrow(
    /Cayley/,
  );
  expect(() => expression(split, { ...regular, spinor: 0 as 1 }, 3)).toThrow(/Spinor/);
  expect(() => expression(split, regular, 2 as 3)).toThrow(/modulo 8/);
});

// CTblLib 4.U4(3), degree-224 quartet, active pair sum 1,
// complementary sum −2. The i√q factor uses the marked H action.
it('orders both cyclic pairs in both Witt forms, for all four odd residues', () => {
  for (const residue of [1, 3, 5, 7] as const) {
    const nonsplit = residue % 4 === 3;
    let phase = CyclotomicNumber.of(1);
    if (nonsplit) {
      phase = CyclotomicNumber.rootOfUnity(4);
    }
    const delta = new Polynomial([phase], 1.5);
    for (const s of [1, -1] as const) {
      const point = {
        ...regular,
        primary: [{ eigenvalue: 1, partition: [5, 1], signs: [s, s] }],
      } as const;
      const packet = expression(cyclic, point, residue);
      expect(packet.form === 'nonsplit').toBe(nonsplit);
      const differences = [delta, zero];
      if (s === -1) {
        differences.reverse();
      }
      expect(packet.differences).toEqual(differences);
      if (residue === 3) {
        const rows = constants(packet);
        expect(rows[2 * Number(s === -1)].toCanonical(4)).toEqual([
          [0, ['-1/4', '0']],
          [2, ['1/4', '0']],
          [3, ['0', '1/2']],
        ]);
        expect(packet.specialize(options(3)).degree).toBe(224n);
      }
      for (const field of [3, 5, 7, 9, 11, 13, 23, 25, 27].filter((v) => v % 8 === residue)) {
        const row = spinPacket(field, {
          kind: 'paired',
          ...cyclic,
          multiplier: new Rational(1, field - 1),
        });
        expect(packet.polynomialValues(options(field))).toEqual(row.values(point));
      }
    }
  }
});

it('keeps both orders of the mixed Spin7 pair and the native SO column', () => {
  const label = { symbol: [[1], []], exceptional: [1] } as const;
  const point = {
    ...regular,
    primary: [{ eigenvalue: 1, partition: [7], signs: [1] }],
    column: { plusOne: '7' },
  } as const;
  const packet = expression(label, point, 3);
  expect(packet.differences).toEqual([Polynomial.of(q.neg())]);
  expect(constants(packet)).toEqual([
    Polynomial.of(q.neg().sub(1)).scale(new Rational(1, 2)),
    Polynomial.of(q.sub(1)).scale(new Rational(1, 2)),
  ]);
  expect(packet.specialize(options(3)).degree).toBe(1456n);
  expect(() => expression(label, { ...point, column: { plusOne: '1111111' } }, 3)).toThrow(
    /column|partition/,
  );
});

// The two triangular spaces of Theorem 23.1 at h=1 give Δ=2iq².
// Their union is outside the support of the ordinary sum.
it('recovers the faithful cuspidal pair on the two occupied fixed spaces', () => {
  const value = new Polynomial([CyclotomicNumber.rootOfUnity(4)], 2);
  const label = { symbol: [[0, 1, 2], []] } as const;
  for (const [residue, minusOne] of [
    [1, '4(2)'],
    [3, '4(2)'],
    [5, '4(11)'],
    [7, '4(11)'],
  ] as const) {
    const packet = expression(
      label,
      {
        primary: [
          { eigenvalue: 1, partition: [3], signs: [1] },
          { eigenvalue: -1, partition: [5, 1], signs: [-1, -1] },
        ],
        column: { plusOne: '2', minusOne },
        lift: 1,
        spinor: 1,
      },
      residue,
    );
    expect(packet.differences).toEqual([value.scale(2)]);
    expect(constants(packet)).toEqual([value, value.scale(-1)]);
  }
});

// The stored Julia coefficients in faithful-gspin-returns.test.ts give
// (q⁴−q²)/2 on 531(11,2). CTblLib 2.O9(3), column 119, gives
// the degree-1310400 pair on the chosen lift.
it('takes half the nonuniform B4 sum on an unsupported sign pattern', () => {
  const packet = expression(
    { symbol: [[0, 2], [1]] },
    {
      primary: [{ eigenvalue: 1, partition: [5, 3, 1], signs: [-1, 1, -1] }],
      column: { plusOne: '531(11,2)' },
      lift: 1,
      spinor: 1,
    },
    3,
  );
  const expected = Polynomial.of(q.pow(4).sub(q.pow(2))).scale(quarter);
  expect(packet.differences).toEqual([zero]);
  expect(constants(packet)).toEqual([expected, expected]);
  expect(packet.specialize(options(3)).degree).toBe(1310400n);
});

it('retains the proper frame and quadratic character of a free target return', () => {
  const element = symbolicElement('z', { fieldDegree: 1 });
  const primary = [{ degree: 1, sign: 1, partition: [6], element, quadratic: -1 }] as const;
  const label = { symbol: [[3], [0]] } as const;
  const point = { ...regular, primary, orientation: 'even', transport: 1 } as const;
  const packet = expression(label, point, 5);
  const values = packet.polynomialValues({ fieldSize: 5, eigenvalues: { z: new Rational(1, 4) } });
  expect(values[0].add(values[2])).toEqual(one.add(new Polynomial([-1], 1.5)));
  expect(values[1].add(values[3])).toEqual(one.add(new Polynomial([1], 1.5)));
  expect(() =>
    packet.specialize({ fieldSize: 13, eigenvalues: { z: new Rational(1, 6) } }),
  ).toThrow(/quadratic/i);
  for (const field of [5, 13, 29]) {
    const phase = new Rational(1, field - 1);
    const expected = spinPacket(field, { kind: 'paired', ...label, multiplier: phase });
    const actual = packet.polynomialValues({ fieldSize: field, eigenvalues: { z: phase } });
    expect(actual).toEqual(expected.values({ ...point, primary: [{ ...primary[0], phase }] }));
  }
});
