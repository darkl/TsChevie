import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { signedCharacterData } from '../src/unipotent/classical/characters/SignedCharacters.js';
import { springerSymbols } from '../src/unipotent/classical/springer/ClassicalSpringer.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';
import { springerGreenBlock } from '../src/unipotent/green/SpringerGreen.js';

// Reproduce the principal comparison in docs/outer-principal-comparison.md
// using public rational marks. No ordinary extension sign is included.
function principal(n: number) {
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 2 * n));
  const series = data.springerSeries[0],
    r = n - 1,
    weyl = signedCharacterData(r);
  expect(series.defect).toBe(1);
  expect(series.parameters).toEqual(weyl.partitions);
  const block = springerGreenBlock({
    rank: r,
    positiveRoots: r * r,
    relativeRank: r,
    relativePositiveRoots: r * r,
    weyl,
    dimensions: series.localSystems.map(([c]) => data.geometricClasses[c].dimBu),
  });
  function raw(row: number, point: a.EvenOrthogonalOuterRationalClass): a.ValuePolynomial {
    const table = data.geometricClasses[point.geometricClass].componentCharacters;
    return polynomialCombination(
      series.localSystems.flatMap(([c, k], i) =>
        c === point.geometricClass
          ? [[block.green[row][i], table[k][point.componentClass]] as const]
          : [],
      ),
    );
  }
  function point(length: number, marked: boolean = false): a.EvenOrthogonalOuterRationalClass {
    const form = marked ? 'nonsplit' : 'split';
    return data.classInfo({
      kind: 'even-field',
      cycles: [],
      fixed: [
        { kind: 'cyclic', length, form },
        ...Array.from(
          { length: n - length / 2 },
          (_, i): a.OrthogonalOuterSummand => ({
            kind: 'paired',
            length: 1,
            form: i === 0 ? form : 'split',
          }),
        ),
      ],
    });
  }
  return { data, series, block, raw, point };
}

it('reproduces both raw four-cycle coefficients on the two marked V(4) + 3 W(1) columns', () => {
  const { data, series, block, raw, point } = principal(5);
  const origin = point(4),
    twist = point(4, true);
  const factor = a.q.pow(2).sub(1).mul(a.q.pow(4).sub(1));
  const negative = series.parameters.findIndex(([p, m]) => !p.length && m.join(',') === '4');
  const positive = series.parameters.findIndex(([p, m]) => !m.length && p.join(',') === '4');
  for (const [k, coefficient] of [factor, factor.mul(a.q.pow(3)).neg()].entries()) {
    const index = series.localSystems.findIndex(([c, e]) => c === origin.geometricClass && e === k);
    expect(block.green[negative][index].equals(coefficient)).toBe(true);
  }
  // Check the sign converting the raw trace into the extension
  // positive at a symmetry. The public evaluator already covers this class.
  for (const [cycle, row, form] of [
    [1, positive, 'split'],
    [-1, negative, 'nonsplit'],
  ] as const) {
    const ordinary = a.evenOrthogonalOuterCharacterExpression(
      data.group,
      {
        characteristic: 2,
        factors: [{ degree: 4, sign: cycle, partition: [1], character: 'xi' }],
        residual: { rank: 1, form, characterIndex: 0 },
      },
      point(2).parameter,
      1,
    );
    expect(ordinary.terms).toHaveLength(1);
    const value = ordinary.terms[0].coefficient;
    expect(
      polynomialCombination([
        [value, 1],
        [raw(row, point(2)), cycle],
      ]).equals(0),
    ).toBe(true);
  }
  // The positive cycle has a separate singular-subspace calculation.
  for (const [p, sign, atTwo] of [
    [origin, -1, -315],
    [twist, 1, 405],
  ] as const) {
    const expected = factor.mul(a.q.pow(3).mul(sign).add(1));
    expect(raw(negative, p).equals(expected)).toBe(true);
    expect(raw(positive, p).equals(expected)).toBe(true);
    expect(raw(negative, p).evaluate(2).equals(atTwo)).toBe(true);
  }
});

it.each([2, 3, 4, 5])(
  'checks independent cyclic, symmetry and fixed-plane formulas in rank %i',
  (n) => {
    const { series, raw, point } = principal(n);
    const r = n - 1,
      cyclic = point(2 * n),
      symmetry = point(2);
    const one = new a.LaurentPolynomial([1]);
    let numerator = one;
    for (let j = 1; j <= r; j++) numerator = numerator.mul(a.q.pow(2 * j).sub(1));
    for (const [i, [positive, negative]] of series.parameters.entries()) {
      let order = one;
      for (const j of positive) order = order.mul(a.q.pow(j).sub(1));
      for (const j of negative) order = order.mul(a.q.pow(j).add(1));
      const sign = (r - positive.length) % 2 ? -1 : 1;
      expect(raw(i, cyclic).equals(1)).toBe(true);
      expect(raw(i, symmetry).equals(numerator.divExact(order).mul(sign))).toBe(true);
      if (r < 2) continue;
      for (const [cycles, tau] of [
        [positive, 1],
        [negative, -1],
      ] as const) {
        const singles = cycles.filter((j) => j === 1).length;
        const expected = a.q.mul(tau * (2 * singles - 1)).add(1);
        expect(raw(i, point(2 * r, tau === -1)).equals(expected)).toBe(true);
      }
    }
  },
);

it('distinguishes epsilon on the two (4,2,2) columns by positive-cycle descent', () => {
  const { data, series, raw } = principal(4);
  const row = series.parameters.findIndex(([p, m]) => !m.length && p.join(',') === '3');
  const four = { kind: 'cyclic', length: 4, form: 'split' } as const;
  const two = { kind: 'cyclic', length: 2, form: 'split' } as const;
  const cyclic = data.classInfo({ kind: 'even-field', cycles: [], fixed: [four, two, two] });
  const paired = data.classInfo({
    kind: 'even-field',
    cycles: [],
    fixed: [four, { ...two, kind: 'paired' }],
  });
  expect(raw(row, cyclic).equals(1)).toBe(true);
  expect(raw(row, paired).equals(a.q.pow(2).neg().add(1))).toBe(true);
});

it('keeps the defect-three line out of every principal trace on (10,6,2)', () => {
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 18));
  const c = data.geometricClasses.findIndex((g) => g.partition.join(',') === '10,6,2');
  const table = data.geometricClasses[c].componentCharacters;
  const principalMarks = data.springerSeries[0].localSystems
    .flatMap(([i, k]) => (c === i ? [k] : []))
    .sort();
  expect(principalMarks).toEqual([0, 2, 3]);
  const cusp = [1n, -1n, 1n, -1n];
  for (const k of principalMarks) {
    expect(table[k].reduce((s, x, i) => s + x * cusp[i], 0n)).toBe(0n);
  }
});

// Finite check of the geometric proof's choice of a single branching step.
// The previous rank includes every principal local system, on both row assignments.
it('removes one box with the expected line-stratum dimension through rank 12', () => {
  let previous = new Map<string, number>();
  for (let n = 1; n <= 12; n++) {
    const current = new Map<string, number>();
    for (const { symbol, dimBu } of springerSymbols('outer-D', n - 1, 2).flat()) {
      if (symbol[0].length - symbol[1].length !== 1) continue;
      current.set(JSON.stringify(symbol), dimBu);
      if (n === 1) continue;
      const entries = symbol
        .flatMap((r, row) => r.map((x, k) => ({ x, row, k })))
        .sort((a, b) => a.x - b.x);
      let j = 0;
      while (
        j < entries.length &&
        entries[j].x === 4 * j &&
        entries[j].row === entries[0].row &&
        (j + 1 === entries.length || entries[j + 1].x - entries[j].x >= 2)
      )
        j++;
      let chosen = entries[j],
        dimension = entries.length - 1 - j;
      const next = entries[j + 1],
        prior = entries[j - 1];
      if (next?.x === chosen.x) {
        if (prior?.row === chosen.row) chosen = next;
      } else if (next?.x === chosen.x + 1 && prior?.x !== chosen.x - 3) {
        chosen = next;
        dimension--;
      }
      const smaller = symbol.map((r) => [...r]);
      smaller[chosen.row][chosen.k]--;
      // A deleted W(1) removes a common initial zero in both rows.
      const target = smaller.every((r) => r[0] === 0)
        ? smaller.map((r) => r.slice(1).map((x) => x - 4))
        : smaller;
      expect(previous.get(JSON.stringify(target))).toBe(dimBu - dimension);
    }
    previous = current;
  }
});
