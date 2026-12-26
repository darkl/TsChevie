import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Polynomial,
  CyclotomicNumber,
  q,
  signedSpinStartingPair,
  spinGreenTerm,
  spinLocalGreen,
  type SpinGreenFlag,
  type SpinGreenParameter,
} from '../src/index.js';

type Sign = 1 | -1;
const i = CyclotomicNumber.rootOfUnity(4);
const reference = {
  spinor: 1,
  complete: (_flag: SpinGreenFlag): Sign => 1,
} as const;

function normalized(value: Polynomial): ReturnType<Polynomial['toCanonical']> {
  return value.toCanonical(4);
}

it('uses the primitive SL2 and SL4 or SU4 marks before any hyperbolic steps', () => {
  const short = spinLocalGreen(9, {
    ...reference,
    residualDimension: 3,
    partition: [3],
    signs: [1],
    spinor: -1,
  });
  expect(short.relativeRank).toBe(0);
  expect(normalized(short.twist([[], []]).value)).toEqual([[0, ['-1', '0']]]);
  for (const [field, form] of [
    [3, 'nonsplit'],
    [5, 'split'],
    [9, 'split'],
    [27, 'nonsplit'],
  ] as const) {
    for (const primitive of [1, -1] as const) {
      const block = spinLocalGreen(field, {
        ...reference,
        residualDimension: 6,
        form,
        primitive,
        cutZeroSign: 1,
        partition: [5, 1],
        signs: [-1, -1],
      });
      const term = block.twist([[], []], 1);
      expect(normalized(block.untwisted)).toEqual([[0, ['0', String(primitive)]]]);
      expect(term.regularValue.equals(i.mul(primitive))).toBe(true);
      expect(normalized(term.value)).toEqual([[0, ['-1', '0']]]);
      expect(normalized(term.normalized)).toEqual(normalized(block.untwisted));
    }
  }
});

it('distinguishes the two reversal signs on the first determinant columns', () => {
  // One line in a symplectic plane. There are q+1 choices. The two
  // higher-chain graphs contribute q². The extra residual line in
  // dimension six adds one more q in the second complement.
  for (const field of [3, 9, 25, 27]) {
    const b = spinLocalGreen(field, {
      ...reference,
      residualDimension: 3,
      partition: [3, 2, 2],
      signs: [1],
    });
    expect(b.untwisted.toCanonical(1)).toEqual([
      [4, ['1']],
      [6, ['1']],
    ]);
    const reversal = b.twist([[], [1]]);
    expect(reversal.correction).toBe(1);
    expect(reversal.value.toCanonical(1)).toEqual([
      [4, ['1']],
      [6, ['-1']],
    ]);

    let form: 'nonsplit' | 'split' = 'split';
    if (field % 4 === 3) {
      form = 'nonsplit';
    }
    const d = spinLocalGreen(field, {
      ...reference,
      residualDimension: 6,
      form,
      cutZeroSign: 1,
      primitive: 1,
      partition: [5, 2, 2, 1],
      signs: [-1, -1],
      complete(flag: SpinGreenFlag): Sign {
        expect(flag.residual.partition).toEqual([5, 1]);
        expect(flag.columns).toHaveLength(1);
        return -1;
      },
    });
    expect(normalized(d.untwisted)).toEqual([
      [6, ['0', '-1']],
      [8, ['0', '-1']],
    ]);
    const negative = d.twist([[], [1]]);
    expect(negative.correction).toBe(-1);
    expect(normalized(negative.value)).toEqual([
      [6, ['0', '1']],
      [8, ['0', '-1']],
    ]);
    expect(normalized(negative.normalized)).toEqual(normalized(negative.value.scale(-1)));
  }
});

it('uses the two quadratic characters of the residual four-space on both Witt forms', () => {
  // On (3,1³) the surviving lines form a conic in the three-space.
  // Each has q graphs into the three-chain. The long chain keeps its sign.
  for (const [field, form, determinant] of [
    [3, 'split', -1],
    [3, 'nonsplit', 1],
    [9, 'split', 1],
    [9, 'nonsplit', -1],
  ] as const) {
    const block = spinLocalGreen(field, {
      residualDimension: 4,
      form,
      referenceSign: 1,
      partition: [3, 1, 1, 1],
      signs: [1, determinant],
    });
    expect(block.untwisted.toCanonical(1)).toEqual([
      [2, ['1']],
      [4, ['1']],
    ]);
    const h = block.twist([[], [1]]);
    expect(h.correction).toBe(-1);
    expect(h.value.toCanonical(1)).toEqual([
      [2, ['-1']],
      [4, ['1']],
    ]);
    expect(h.normalized.toCanonical(1)).toEqual([
      [2, ['1']],
      [4, ['-1']],
    ]);
  }
});

it('keeps the signed Weyl correction independent of the field square class', () => {
  for (const [residual, partition, signs, expected] of [
    [3, [35], [1], [-1, 1]],
    [4, [19, 1], [1, 1], [1, -1]],
    [6, [37, 1], [1, 1], [-1, -1]],
  ] as const) {
    const common = { ...reference, partition, signs };
    let parameter: SpinGreenParameter;
    if (residual === 6) {
      parameter = {
        ...common,
        residualDimension: 6,
        form: 'nonsplit',
        cutZeroSign: 1,
        primitive: 1,
      };
    } else if (residual === 4) {
      parameter = { ...common, residualDimension: 4, form: 'split', referenceSign: 1 };
    } else {
      parameter = { ...common, residualDimension: 3 };
    }
    const family = spinLocalGreen(3, parameter);
    expect(family.relativeRank).toBe(8);
    const swap = family.twist([[2, 1, 1, 1, 1, 1, 1], []]);
    const flip = family.twist([[1, 1, 1, 1, 1, 1, 1], [1]]);
    expect([swap.correction, flip.correction]).toEqual(expected);
    for (const term of [swap, flip]) {
      expect(term.value.toCanonical(1)).toEqual([[0, [String(term.correction)]]]);
      expect(term.normalized.toCanonical(1)).toEqual([[0, ['1']]]);
    }
  }
});

it('normalizes a mixed intersection once and separates the semisimple and regular signs', () => {
  const ambient = spinLocalGreen(3, {
    ...reference,
    residualDimension: 3,
    partition: [7],
    signs: [1],
  }).twist([[], [1]], 1);
  expect(ambient.groupRankSign).toBe(-1);
  expect(ambient.centreRankSign).toBe(1);
  expect(ambient.regularValue.toBigInt()).toBe(-1n);
  const local = spinLocalGreen(3, {
    ...reference,
    residualDimension: 3,
    partition: [3],
    signs: [1],
  }).untwisted;
  const term = spinGreenTerm(ambient, {
    gaussProduct: q,
    centralizerRankSign: -1,
    points: [
      { theta: i, transport: 1, factors: [local, q.sub(1)] },
      { theta: i.neg(), transport: -1, factors: [local] },
    ],
  });
  expect(normalized(term.localSum)).toEqual([[2, ['0', '1']]]);
  expect(normalized(term.normalized)).toEqual([[4, ['0', '1']]]);
  expect(normalized(term.semisimple)).toEqual(normalized(term.normalized));
  expect(normalized(term.regular)).toEqual([[4, ['0', '-1']]]);
});

it('checks class marks before vanishing and validates the actual return', () => {
  const noFrame = (): never => {
    throw new Error('No regular residual quotient');
  };
  const parameter = {
    ...reference,
    residualDimension: 6,
    form: 'nonsplit',
    cutZeroSign: 1,
    primitive: 1,
    partition: [7, 3],
    signs: [1, 1],
    complete: noFrame,
  } as const;
  const zero = spinLocalGreen(3, parameter);
  expect(zero.twist([[1], []]).value.isZero).toBe(true);
  expect(() => zero.twist([[2], []])).toThrow(/rank/);
  expect(() => zero.twist([[], [1]], 4)).toThrow(/power/);
  expect(() => spinLocalGreen(4, parameter)).toThrow(/odd/);
  expect(() => spinLocalGreen(9, parameter)).toThrow(/form/);
  expect(() => spinLocalGreen(3, { ...parameter, signs: [1] })).toThrow(/sign/);
  expect(() => spinLocalGreen(3, { ...parameter, partition: [6, 3, 1] })).toThrow(/multiplicity/);
  expect(() => spinLocalGreen(3, { ...parameter, signs: [-1, 1] })).toThrow(/determinant/);
});

// For Spin₃ the nonidentity contribution is the whole difference. The
// split dual involution has split rank one and the Levi has finite centre.
// CTblLib 1.3.9 checks the unordered values on the two PSL₂ regular classes.
it('recovers the regular PSL₂ pair in the absolute trace convention at 9 and 25', () => {
  for (const [field, gauss, entries] of [
    [9, 1, [-1n, 2n]],
    [25, -1, [-2n, 3n]],
  ] as const) {
    const ambient = spinLocalGreen(field, {
      ...reference,
      residualDimension: 3,
      partition: [3],
      signs: [1],
    });
    const pair = signedSpinStartingPair(field, { dimension: 3, coveringSign: 1 });
    const difference = pair.residual([{ eigenvalue: 1, partition: [3], signs: [1] }], 'unique');
    // Changing only the regular source multiplies both K and K(u_*) by −1.
    for (const power of [0, 1]) {
      const term = spinGreenTerm(ambient.twist([[], []], power), {
        gaussProduct: new Polynomial([gauss], 0.5),
        centralizerRankSign: -1,
      });
      expect(term.regular.toCanonical(1)).toEqual(difference.toCanonical(1));
      expect(term.semisimple.toCanonical(1)).toEqual([[1, [String(-gauss)]]]);
      const value = term.regular.evaluate(field).toBigInt();
      const actual = [(1n - value) / 2n, (1n + value) / 2n];
      expect(actual.sort((x, y) => Number(x - y))).toEqual(entries);
    }
  }
});

it('keeps a quartic regular source separate from its transport to a mixed point', () => {
  const block = spinLocalGreen(3, {
    ...reference,
    residualDimension: 6,
    form: 'nonsplit',
    primitive: 1,
    cutZeroSign: -1,
    partition: [9, 1],
    signs: [-1, -1],
  });
  for (const power of [0, 1, 2, 3]) {
    const source = i.pow(power);
    const ambient = block.twist([[], [1]], power);
    expect(ambient.regularValue.equals(source.neg())).toBe(true);
    expect(ambient.centreRankSign).toBe(1);
    expect(ambient.groupRankSign).toBe(1);
    const data = { gaussProduct: new Polynomial([i], 1.5), centralizerRankSign: -1 } as const;
    const term = spinGreenTerm(ambient, {
      ...data,
      points: [{ theta: -1, transport: source, factors: [q] }],
    });
    expect(normalized(term.regular)).toEqual([[5, ['0', '1']]]);
    expect(normalized(term.semisimple)).toEqual([[5, ['0', '-1']]]);
    expect(spinGreenTerm(ambient, { ...data, points: [] }).localSum.isZero).toBe(true);
    expect(() => spinGreenTerm(ambient, { ...data, gaussProduct: q.sub(q) })).toThrow(/Gauss/);
  }
});

it('tracks the primitive sign when a line shortens a chain by two', () => {
  for (const [q, expected] of [
    [3, -1],
    [5, 1],
  ] as const) {
    const block = spinLocalGreen(q, {
      residualDimension: 4,
      form: 'split',
      partition: [5, 1],
      signs: [1, expected],
      referenceSign: 1,
    });
    expect(block.untwisted.toCanonical(1)).toEqual([[0, [String(expected)]]]);
    expect(block.twist([[], [1]], 1).value.toCanonical(1)).toEqual(block.untwisted.toCanonical(1));
    const zero = spinLocalGreen(q, {
      residualDimension: 4,
      form: 'split',
      partition: [3, 3],
      signs: [expected],
      referenceSign: -1,
    });
    expect(zero.twist([[], [1]]).value.isZero).toBe(true);
  }
});
