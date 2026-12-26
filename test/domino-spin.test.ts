import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Polynomial,
  CyclotomicNumber,
  Rational,
  dominoSpinCharacter,
  type DominoSpinCharacter,
  type DominoSpinClass,
  type SignedSpinPrimary,
} from '../src/index.js';

type Sign = 1 | -1;
const zero = new Rational(0);
const quarter = new Rational(1, 4);
const i = CyclotomicNumber.rootOfUnity(4);

function pure(field: number, partition: readonly number[]): DominoSpinCharacter {
  return dominoSpinCharacter(field, {
    dimension: 1 + 2 * partition.reduce((a, b) => a + b, 0),
    multiplier: zero,
    blocks: [],
    exceptional: { phase: quarter, partition },
  });
}

function reference(primary: readonly SignedSpinPrimary[], spinor: Sign = 1): DominoSpinClass {
  return { primary, spinor, lift: 1, complete: () => ({ spinor: 1, family: 1 }) };
}

function positive(partition: readonly number[], spinor: Sign = 1): DominoSpinClass {
  return reference([{ eigenvalue: 1, partition, signs: [1] }], spinor);
}

function exact(value: Polynomial): ReturnType<Polynomial['toCanonical']> {
  return value.toCanonical(4);
}

// In A1 the split dual torus gives epsilon_C = -1 and the nonsplit
// torus +1. In both cases c_a is the absolute-trace quadratic sum.
it('starts at the pinned semisimple character, including the two rank-one returns', () => {
  for (const [q, scalar] of [
    [3, i],
    [5, -1],
    [7, i],
    [9, -1],
    [25, 1],
  ] as const) {
    const row = pure(q, [1]);
    const u = positive([3]);
    expect(row.quotient).toEqual([[], []]);
    expect(row.ordinary.kind).toBe('sum');
    expect(exact(row.trace(u).difference)).toEqual(exact(new Polynomial([scalar], 0.5)));
    expect(exact(row.trace(positive([3], -1)).difference)).toEqual(
      exact(new Polynomial([scalar], 0.5).scale(-1)),
    );
  }
});

it('uses the local three-space coefficients on every odd return field branch', () => {
  for (const [field, sign] of [
    [3, -1],
    [5, 1],
    [7, -1],
    [9, 1],
    [27, -1],
  ] as const) {
    const first = pure(field, [3]);
    const second = pure(field, [1, 1, 1]);
    const point: DominoSpinClass = {
      ...positive([3, 2, 2]),
      complete: (flag) => {
        expect(flag.columns).toHaveLength(1);
        expect(flag.residual?.partition).toEqual([3]);
        return { spinor: 1 };
      },
    };
    expect(first.trace(positive([7])).difference.toCanonical(1)).toEqual([[2, [String(sign)]]]);
    expect(first.trace(point).difference.toCanonical(1)).toEqual([[6, [String(sign)]]]);
    expect(second.trace(point).difference.toCanonical(1)).toEqual([[8, [String(sign)]]]);
    expect(first.rankSign).toBe(first.ordinary.rankSign);
  }
});

it('keeps both lifts in the mixed square, with the other A₁ family on the opposite lift', () => {
  for (const [field, scale] of [
    [3, -1],
    [5, -1],
    [7, 1],
    [9, 1],
  ] as const) {
    const mixed: DominoSpinClass = {
      ...reference([
        { eigenvalue: 1, partition: [1], signs: [1] },
        { eigenvalue: -1, partition: [2, 2], signs: [] },
      ]),
      transport: ({ opposite }) => {
        if (opposite) {
          return { sign: 1, negativeFamily: -1 };
        }
        return { sign: 1, negativeFamily: 1 };
      },
    };
    const row = pure(field, [2]);
    const other = pure(field, [1, 1]);
    const square = positive([2, 2, 1], scale);
    const x = row.trace(mixed);
    expect(x.terms).toHaveLength(2);
    expect(exact(x.difference.scale(scale))).toEqual(exact(row.trace(square).difference));
    expect(exact(other.trace(mixed).difference.shift(2).scale(scale))).toEqual(
      exact(other.trace(square).difference),
    );
    expect(() => row.trace(reference(mixed.primary))).toThrow(/transport/);
  }
});

it('keeps the primary indices on the regular three-space frame across opposite lifts', () => {
  const row = pure(5, [5]);
  const plus: SignedSpinPrimary = { eigenvalue: 1, partition: [7], signs: [1] };
  const minus: SignedSpinPrimary = { eigenvalue: -1, partition: [2, 2], signs: [] };

  function at(primary: readonly SignedSpinPrimary[]): Polynomial {
    const frames: number[] = [];
    const trace = row.trace({
      ...reference(primary),
      transport: ({ opposite }) => {
        if (opposite) {
          return { sign: 1, negativeFamily: -1 };
        }
        return { sign: 1, negativeFamily: 1 };
      },
      complete: (flag) => {
        if (flag.residual !== undefined) {
          expect(flag.residual.partition).toEqual([3]);
          expect(flag.columns.map((column) => column.primary)).toEqual([flag.primary]);
          frames.push(flag.primary);
        }
        return { spinor: 1, family: 1 };
      },
    });
    expect(frames).toEqual([primary.indexOf(plus)]);
    return trace.difference;
  }

  expect(exact(at([minus, plus]))).toEqual(exact(at([plus, minus])));
});

it('evaluates linear and unitary scalar weights on a mixed class with the exceptional residual', () => {
  // The exponent of the doubled scalar is 4 in GL₂(11) and −3
  // in GU₂(7). Each meets the orbit in the two inverse points.
  for (const [field, u, phase, slot, sign, order, power] of [
    [11, new Rational(1, 10), zero, new Rational(3, 10), 1, 5, 4],
    [7, new Rational(1, 6), new Rational(1, 48), new Rational(1, 3), -1, 8, -3],
  ] as const) {
    const row = dominoSpinCharacter(field, {
      dimension: 7,
      multiplier: u,
      exceptional: { phase: slot, partition: [1] },
      blocks: [{ degree: 1, sign, phase, partition: [1] }],
    });
    expect(row.coveringSign).toBe(-1);
    expect(row.ordinary.rankSign).toBe(row.rankSign);
    const phases: string[] = [];
    const point: DominoSpinClass = {
      ...reference([
        { degree: 1, sign, phase: new Rational(1, order), partition: [2] },
        { eigenvalue: 1, partition: [3], signs: [1] },
      ]),
      transport: ({ primaries, twist }) => {
        expect(twist.cycles[0].weight).toBe(BigInt(power));
        phases.push(String(primaries[0].phase));
        return { sign: 1 };
      },
    };
    const z = CyclotomicNumber.rootOfUnity(order, power);
    const expected = new Polynomial([z.add(z.conjugate()).neg()], 1);
    expect(row.trace(point).difference.toCanonical(order)).toEqual(expected.toCanonical(order));
    expect(phases).toEqual(['1/' + order, order - 1 + '/' + order]);
    expect(row.trace({ ...point, lift: -1 }).difference.toCanonical(order)).toEqual(
      expected.scale(-1).toCanonical(order),
    );
    expect(row.trace({ ...point, spinor: -1 }).difference.toCanonical(order)).toEqual(
      expected.scale(-1).toCanonical(order),
    );
  }
});

it('uses each rational scalar once on a return of degree two', () => {
  const row = dominoSpinCharacter(5, {
    dimension: 11,
    multiplier: zero,
    exceptional: { phase: quarter, partition: [1] },
    blocks: [{ degree: 2, sign: 1, phase: new Rational(1, 24), partition: [1] }],
  });
  const point: DominoSpinClass = {
    ...reference([
      { eigenvalue: 1, partition: [3], signs: [1] },
      { degree: 2, sign: 1, phase: new Rational(1, 24), partition: [2] },
    ]),
    transport: () => ({ sign: 1 }),
  };
  const z = CyclotomicNumber.rootOfUnity(24, 14);
  const expected = new Polynomial([z.add(z.conjugate()).add(z.pow(5)).add(z.pow(-5))], 1.5);
  expect(row.twists[0].cycles[0].weight).toBe(14n);
  expect(row.trace(point).difference.toCanonical(24)).toEqual(expected.toCanonical(24));
});

it('retains the exceptional fork interchange at both ends of D', () => {
  for (const end of [1, -1] as const) {
    const row = dominoSpinCharacter(5, {
      dimension: 4,
      form: 'split',
      end,
      multiplier: zero,
      exceptional: { phase: quarter, partition: [2] },
      blocks: [],
    });
    // The two opposite x coordinates use one inversion. The two
    // scalar orientations with a=±1/4 contribute to the positive twist.
    const point: DominoSpinClass = {
      ...reference([{ degree: 1, sign: 1, phase: quarter, partition: [2] }]),
      orientation: 'odd',
      transport: () => ({ sign: 1 }),
    };
    const odd = row.trace(point);
    const even = row.trace({ ...point, orientation: 'even' });
    if (end === 1) {
      expect(odd.difference.toCanonical(1)).toEqual([[1, ['-1']]]);
      expect(even.difference.isZero).toBe(true);
    } else {
      expect(even.difference.toCanonical(1)).toEqual([[1, ['-1']]]);
      expect(odd.difference.isZero).toBe(true);
    }
    expect(row.ordinary.kind).toBe('sum');
    expect(row.ordinary.constituentDegree.evaluate(5).toBigInt()).toBe(3n);
  }
});

it('uses arbitrary partitions on simultaneous exchanges without a lower field bound', () => {
  const row = dominoSpinCharacter(9, {
    dimension: 31,
    multiplier: zero,
    exceptional: { phase: quarter, partition: [5] },
    blocks: [
      { degree: 1, sign: 1, phase: new Rational(1, 8), partition: [2, 1] },
      { degree: 1, sign: -1, phase: new Rational(1, 10), partition: [2] },
    ],
  });
  // Five signed classes, two nonzero values of [21], two of [2].
  expect(row.twists).toHaveLength(20);
  expect(row.twists.some((t) => t.returns[0].join(',') === '2,1')).toBe(false);
  expect(row.trace(positive([31])).difference.isZero).toBe(true);
});

it('checks the self-opposite phase, core, rationality, form and term budget', () => {
  const label = {
    dimension: 5,
    multiplier: zero,
    exceptional: { phase: quarter, partition: [2] },
    blocks: [],
  } as const;
  expect(() =>
    dominoSpinCharacter(3, { ...label, exceptional: { phase: zero, partition: [2] } }),
  ).toThrow(/self-opposite/);
  expect(() => dominoSpinCharacter(3, { ...label, multiplier: quarter })).toThrow(/rational over/);
  expect(() => dominoSpinCharacter(3, { ...label, dimension: 6, form: 'split', end: 1 })).toThrow(
    /even rank/,
  );
  expect(() => dominoSpinCharacter(3, { ...label, dimension: 4, form: 'split' })).toThrow(
    /end node/,
  );
  expect(() => dominoSpinCharacter(4, label)).toThrow(/odd field/);
  expect(() => dominoSpinCharacter(3, { ...label, maximumTerms: 1 }).twists).toThrow(
    /maximumTerms/,
  );
  expect(() => pure(3, [2]).values(positive([5]), 'missing')).toThrow(/column/);
  expect(() => pure(3, [2]).values(positive([5]), '221(1)')).toThrow(/same vector/);
  expect(pure(3, [2]).trace(positive([1, 1, 1, 1, 1])).difference.isZero).toBe(true);
});

// In W1 the two Fourier rows are (1,1) and (1,-1). The normalized
// Green values at 221 are q(q+1) and -q(q-1). A unitary return
// changes the rank sign, never the Fourier row of the exceptional pair.
it('orders both Spin5 differences before the based reversal and distinguishes Cayley scalings', () => {
  for (const [q, scalar, two, minus] of [
    [3, i, -1, -1],
    [5, -1, -1, 1],
    [7, i, 1, -1],
    [9, -1, 1, 1],
  ] as const) {
    const first = pure(q, [2]);
    const second = pure(q, [1, 1]);
    const regular = positive([5]);
    const gauss = new Polynomial([scalar], 0.5);
    expect(first.quotient).toEqual([[1], []]);
    expect(second.quotient).toEqual([[], [1]]);
    expect(exact(first.trace(regular).difference)).toEqual(exact(gauss));
    expect(second.trace(regular).difference.isZero).toBe(true);

    // Scaling the shift on a five-chain is conjugation by
    // diag(b²,b,1,b⁻¹,b⁻²), of spinor sign η(b). In a two-chain
    // frame changing L to bL likewise multiplies its determinant by b.
    for (const spinor of [1, two, minus] as const) {
      expect(exact(first.trace(positive([5], spinor)).difference)).toEqual(
        exact(gauss.scale(spinor)),
      );
      const point = positive([2, 2, 1], spinor);
      expect(exact(first.trace(point).difference)).toEqual(exact(gauss.shift(1).scale(spinor)));
      expect(exact(second.trace(point).difference)).toEqual(exact(gauss.shift(2).scale(spinor)));
    }
    for (const row of [first, second]) {
      expect(row.ordinary.rankSign).toBe(row.rankSign);
      const pair = row.values(positive([2, 2, 1]), '221(1)');
      const sum = row.ordinary.unipotent;
      const a = sum.values[sum.columnNames.indexOf('221(1)')];
      expect(exact(pair[0].add(pair[1]))).toEqual(exact(a));
      expect(row.values(positive([2, 2, 1], -1), '221(1)').map(exact)).toEqual([
        exact(pair[1]),
        exact(pair[0]),
      ]);
    }
  }
});

it('keeps the raw runners at rank two and rejects every larger core', () => {
  for (const [partition, quotient] of [
    [[4], [[2], []]],
    [
      [3, 1],
      [[], [2]],
    ],
    [
      [2, 2],
      [[1], [1]],
    ],
    [
      [2, 1, 1],
      [[1, 1], []],
    ],
    [
      [1, 1, 1, 1],
      [[], [1, 1]],
    ],
    [[3], [[1], []]],
    [
      [1, 1, 1],
      [[], [1]],
    ],
  ] as const) {
    expect(pure(3, partition).quotient).toEqual(quotient);
  }
  expect(() => pure(5, [2, 1])).toThrow(/core/);
  expect(() => pure(9, [3, 2, 1])).toThrow(/core/);
  expect(() => pure(3, [3, 1, 2])).toThrow(/partition/);
});
