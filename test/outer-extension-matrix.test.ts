import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const { q, Rational, rootdatum, evenOrthogonalOuterExtensionData: expansion } = a;

type Form = 'split' | 'nonsplit';

function vector(rank: number, form: Form): a.RootDatum | a.RootDatumCoset {
  if (form === 'nonsplit') {
    return rootdatum('so-', 2 * rank);
  }
  return rootdatum('so', 2 * rank);
}

function unipotent(
  rank: number,
  form: Form,
  characterIndex: number,
): a.EvenOrthogonalCharacteristicTwoCharacter {
  return { characteristic: 2, factors: [], residual: { rank, form, characterIndex } };
}

function sourceIndex(rank: number = 9): number {
  return a
    .unipotentCharacters(vector(rank, 'nonsplit'))
    .characters.findIndex(
      (c) =>
        c.parameter.kind === 'symbol' &&
        c.parameter.symbol.rows.some((row) => row.length === 6 && row[5] === rank - 4) &&
        c.parameter.symbol.rows.some((row) => row.length === 0),
    );
}

function point(...sizes: number[]): a.EvenFieldOrthogonalOuterClass {
  const fixed = sizes.map((size): a.OrthogonalOuterSummand => {
    let form: Form = 'split';
    if (size < 0) {
      form = 'nonsplit';
    }
    if (Math.abs(size) === 1) {
      return { kind: 'paired', length: 1, form };
    }
    return { kind: 'cyclic', length: Math.abs(size), form };
  });
  return { kind: 'even-field', cycles: [], fixed };
}

it.each(['split', 'nonsplit'] as const)(
  'has the complete orthogonal extension matrix on the six singles in %s rank nine',
  (form) => {
    const G = vector(9, form);
    const family = a.unipotentCharacters(G).characters.flatMap((c, i) => {
      if (c.parameter.kind !== 'symbol') {
        return [];
      }
      const singles = c.parameter.symbol.rows.flat();
      if (singles.length !== 6 || new Set(singles).size !== 6) {
        return [];
      }
      return [expansion(G, unipotent(9, form, i))];
    });
    expect(family).toHaveLength(16);
    const heights = family[0].columns.map((c) => c.defect);
    expect(heights.filter((h) => h === 3)).toHaveLength(1);
    expect(heights.filter((h) => h === 1)).toHaveLength(15);
    const keys = family[0].columns.map((c) => JSON.stringify([c.defect, c.parameter]));
    expect(new Set(keys).size).toBe(16);
    const matrix = family.map((row) => {
      const source = row.columns.find((c) => c.defect === 3)!;
      expect(source.parameter).toEqual([[], []]);
      const [x, y] = row.symbol;
      if (form === 'nonsplit' && x.length === 4) {
        // The independent nonsplit flag projection, Theorem 5.1.
        expect(source.coefficient.equals(new Rational((-1) ** (y[0] + y[1] - 1), 4))).toBe(true);
      }
      if (x.length === 6) {
        expect(source.coefficient.equals(new Rational(-1, 4))).toBe(true);
      }
      expect(row.columns.map((c) => JSON.stringify([c.defect, c.parameter]))).toEqual(keys);
      return row.columns.map((c) => c.coefficient);
    });
    for (const [i, x] of matrix.entries()) {
      for (const [j, y] of matrix.entries()) {
        const inner = x.reduce((v, c, k) => v.add(c.mul(y[k])), new Rational(0));
        expect(inner.equals(Number(i === j))).toBe(true);
      }
    }
  },
);

it('keeps the two signed colors in the split non-flag row', () => {
  const core = unipotent(4, 'split', 13);
  const data = expansion(vector(4, 'split'), core);
  expect(data.symbol).toEqual([[0, 1, 2, 3], []]);
  expect(data.columns.map((c) => [c.parameter, String(c.coefficient)])).toEqual([
    [[[], [3]], '1/2'],
    [[[1], [2]], '-1/2'],
    [[[1, 1], [1]], '1/2'],
    [[[1, 1, 1], []], '-1/2'],
  ]);
  expect(() => expansion(vector(4, 'split'), core, 3)).toThrow(/maximumTerms/);
  expect(() => expansion(vector(4, 'split'), unipotent(4, 'split', 0))).toThrow(/induced/);
});

it.each(['split', 'nonsplit'] as const)(
  'uses the local %s component frame and one Green shift at defect three',
  (form) => {
    const catalog = a.evenOrthogonalOuterSpringerData(vector(10, form));
    const [first, second] = catalog.springerSeries[1].localSystems;
    for (const [support, component] of [first, second]) {
      const c = catalog.geometricClasses[support];
      for (const label of catalog.rationalClasses.filter((p) => p.geometricClass === support)) {
        const sign = c.componentCharacters[component][label.componentClass];
        const positive = catalog.generalizedGreenValue(3, [[1], []], label.parameter, 4);
        const negative = catalog.generalizedGreenValue(3, [[], [1]], label.parameter, 4);
        if (c.partition[0] === 12) {
          expect(positive.equals(q.pow(8).mul(sign))).toBe(true);
          expect(negative.equals(q.pow(8).mul(sign))).toBe(true);
        } else {
          expect(c.partition).toEqual([10, 6, 2, 1, 1]);
          expect(positive.equals(q.pow(10).mul(q.add(1)).mul(sign))).toBe(true);
          expect(negative.equals(q.pow(10).mul(q.neg().add(1)).mul(sign))).toBe(true);
        }
      }
    }
    const other = { kind: 'even-field', cycles: [], fixed: 'regular' } as const;
    expect(catalog.generalizedGreenValue(3, [[], [1]], other).isZero).toBe(true);
    expect(() => catalog.generalizedGreenValue(3, [[1], []], other, 3)).toThrow(/maximumTerms/);
    expect(() => catalog.generalizedGreenValue(3, [[], []], other)).toThrow(/torus/);
    for (const d of [0, 2, 5, -3, 1.5]) {
      expect(() => catalog.generalizedGreenValue(d, [[1], []], other)).toThrow(/defect/);
    }
  },
);

it('separates the new-cycle sign from the placement sign, including on a marked return', () => {
  const row = {
    ...unipotent(9, 'nonsplit', sourceIndex()),
    factors: [{ degree: 1, sign: -1, character: 'xi', partition: [1] }],
  } as const;
  const data = expansion(vector(10, 'split'), row);
  expect(data.inductionSign).toBe(1);
  expect(data.extension).toBe(-1);
  const atOne = data.termsAtDefect(3, point(10, 6, 2, 1));
  expect(atOne).toHaveLength(1);
  expect(
    new a.RationalLaurentPolynomial(q.pow(10).mul(q.neg().add(1)), 4).equals(atOne[0].coefficient),
  ).toBe(true);
  expect(atOne[0].coefficient.evaluate(2).equals(-256)).toBe(true);
  const y = a.symbolicElement('y', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  for (const [support, mark] of [
    [point(-10, -6, -2), 1],
    [point(10, 6, -2), -1],
  ] as const) {
    const p = {
      ...support,
      cycles: [{ length: 1, sign: -1, multiplicity: 1, element: y }],
    } as const;
    const terms = data.termsAtDefect(3, p);
    expect(terms.map((t) => t.theta.argument)).toEqual([
      [y.expression],
      [{ kind: 'power', value: y.expression, exponent: -1 }],
    ]);
    for (const term of terms) {
      expect(new a.RationalLaurentPolynomial(q.pow(8).mul(-mark), 4).equals(term.coefficient)).toBe(
        true,
      );
    }
    // The order-three phases have sum −1, giving the projected 64 or −64.
    expect(terms[0].coefficient.evaluate(2).equals(-64 * mark)).toBe(true);
  }
  expect(data.termsAtDefect(3, point(20))).toEqual([]);
  expect(() => data.termsAtDefect(2, point(20))).toThrow(/defect/);
});

it('keeps the source sign at relative rank zero in either Witt form', () => {
  const split = a.evenOrthogonalOuterSpringerData(vector(9, 'split'));
  const twisted = a.evenOrthogonalOuterSpringerData(vector(9, 'nonsplit'));
  expect(split.generalizedGreenValue(3, [[], []], point(10, 6, 2), 1).equals(q.pow(8))).toBe(true);
  expect(
    twisted.generalizedGreenValue(3, [[], []], point(10, 6, -2), 1).equals(q.pow(8).neg()),
  ).toBe(true);
  const row = expansion(vector(9, 'nonsplit'), unipotent(9, 'nonsplit', sourceIndex()));
  const expected = new a.RationalLaurentPolynomial(q.pow(8), 4);
  expect(expected.equals(row.termsAtDefect(3, point(10, 6, -2))[0].coefficient)).toBe(true);
});

// A = (01234x | ∅) for x=5+r. The unique d=3 column has coefficient
// −1/4 and trivial relative character. At the first support its all-
// positive multiplicity trace is q^8, q^10, q^12 for r = 0, 1, 2.
it('uses the relative character at positive rank and allows an old cycle to leave', () => {
  for (const rank of [10, 11]) {
    const row = expansion(vector(rank, 'nonsplit'), unipotent(rank, 'nonsplit', sourceIndex(rank)));
    const h = rank - 9;
    const relative = row.columns.filter((c) => c.defect === 3);
    expect(relative.map((c) => c.parameter)).toEqual([[[h], []]]);
    const origin = point(-10, -6, -2, ...Array<number>(h).fill(1));
    const unmarked = row.termsAtDefect(3, origin);
    const expected = new a.RationalLaurentPolynomial(q.pow(8 + 2 * h).neg(), 4);
    expect(unmarked).toHaveLength(1);
    expect(expected.equals(unmarked[0].coefficient)).toBe(true);

    const z = a.symbolicElement('z', {
      fieldDegree: 2 * h,
      normToDegree: h,
      norm: a.symbolicConstant(1),
    });
    const mixed = {
      ...point(10, 6, 2),
      cycles: [{ length: h, sign: -1, multiplicity: 1, element: z }],
    } as const;
    const terms = row.termsAtDefect(3, mixed);
    // The 2h starts cancel the signed centralizer. δ₃ reverses the sign.
    expect(terms.map((t) => t.theta.argument)).toEqual([[]]);
    expect(new a.RationalLaurentPolynomial(q.pow(8), 4).equals(terms[0].coefficient)).toBe(true);
  }
});

it('evaluates the nonsplit source sparsely at larger odd defects', () => {
  for (const defect of [3, 5, 7, 11]) {
    const source = a.evenOrthogonalOuterCuspidalSource(defect);
    const marked = point(...Array.from({ length: defect }, (_, i) => 4 * i + 2).slice(1), -2);
    const expected = q.pow((defect ** 3 - defect) / 3).mul((-1) ** ((defect - 1) / 2));
    expect(source.unitNormalizedTrace(marked, 'nonsplit').equals(expected)).toBe(true);
  }
});
