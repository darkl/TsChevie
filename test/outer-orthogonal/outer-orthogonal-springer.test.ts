import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { rationalValue } from '../../src/unipotent/green/factorization/GreenPolynomials.js';

const sum = (fixed: readonly a.OrthogonalOuterSummand[]): a.EvenFieldOrthogonalOuterClass => ({
  kind: 'even-field',
  cycles: [],
  fixed,
});
const V = (length: number, marked = false): a.OrthogonalOuterSummand => ({
  kind: 'cyclic',
  length,
  form: marked ? 'nonsplit' : 'split',
});
const W = (length: number, marked = false): a.OrthogonalOuterSummand => ({
  kind: 'paired',
  length,
  form: marked ? 'nonsplit' : 'split',
});

// Lusztig, Character sheaves on disconnected groups II, 12.8(d), 13.8–13.11.
it.each([
  [5, 20],
  [9, 186],
  [10, 302],
  [13, 1185],
])('enumerates the complete outer Springer data in split rank %i', (rank, count) => {
  const G = a.rootdatum('so', 2 * rank);
  const data = a.evenOrthogonalOuterSpringerData(G);
  expect(data.group).toBe(G);
  expect(data.characteristic).toBe(2);
  expect(data.rationalClasses).toHaveLength(count);
  expect(data.geometricClasses.reduce((n, c) => n + c.componentGroupOrder, 0)).toBe(count);
  const systems = data.springerSeries.flatMap((s) => s.localSystems);
  expect(systems).toHaveLength(count);
  expect(new Set(systems.map((s) => s.join(':'))).size).toBe(count);
  expect(data.springerSeries.map((s) => [s.defect, s.relativeType, s.relativeRank])).toEqual(
    rank < 9
      ? [[1, 'B', rank - 1]]
      : [
          [1, 'B', rank - 1],
          [3, 'B', rank - 9],
        ],
  );
  for (const c of data.rationalClasses) {
    expect(data.classInfo(c.parameter)).toBe(c);
    const fixed = c.parameter.fixed;
    if (typeof fixed === 'string') {
      throw new Error('Expected actual rational summands');
    }
    expect(fixed.filter((b) => b.kind === 'cyclic').length % 2).toBe(1);
    expect(fixed.filter((b) => b.form === 'nonsplit').length % 2).toBe(0);
  }
});

// Complete 4X^0_{3,2N+1} example in Lusztig, 13.2. Same natural
// partitions with different epsilon-zero marks are different classes.
it('retains the eight D4 geometric supports and their full component groups', () => {
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 8));
  const records = data.geometricClasses.map((c) => [
    c.partition.join(','),
    c.epsilonZeroParts.join(','),
    c.componentGroupOrder,
  ]);
  expect(records).toHaveLength(8);
  expect(records.sort()).toEqual(
    [
      ['8', '', 1],
      ['6,1,1', '', 2],
      ['4,2,2', '', 1],
      ['4,2,2', '2', 1],
      ['3,3,2', '', 1],
      ['4,1,1,1,1', '', 2],
      ['2,2,2,1,1', '', 1],
      ['2,1,1,1,1,1,1', '', 1],
    ].sort(),
  );
  const principal = data.springerSeries[0];
  const system = (parameter: a.Bipartition) => {
    const i = principal.parameters.findIndex(
      (p) => JSON.stringify(p) === JSON.stringify(parameter),
    );
    expect(i).toBeGreaterThanOrEqual(0);
    return principal.localSystems[i];
  };
  const [regular, regularCharacter] = system([[3], []]);
  expect(data.geometricClasses[regular].partition).toEqual([8]);
  expect(regularCharacter).toBe(0);
  const [c0, chi0] = system([[2], [1]]);
  const [c1, chi1] = system([[2, 1], []]);
  expect(c0).toBe(c1);
  expect(data.geometricClasses[c0].partition).toEqual([6, 1, 1]);
  expect([chi0, chi1]).toEqual([0, 1]);
});

// GLO Theorem 3.1, Prop. 3.2(ii). These are genuine rational marks,
// with alpha defined by irreducibility of t^2+t+alpha over the chosen field.
it('pins both rank-five V8 plus W1 classes without choosing a numerical alpha', () => {
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 10));
  const split = data.classInfo(sum([V(8), W(1)]));
  const marked = data.classInfo(sum([V(8, true), W(1, true)]));
  expect(split.geometricClass).toBe(marked.geometricClass);
  expect([split.componentClass, marked.componentClass]).toEqual([0, 1]);
  expect(split.parameter).not.toEqual(marked.parameter);
  const c = data.geometricClasses[split.geometricClass];
  expect(c.partition).toEqual([8, 1, 1]);
  expect(c.componentGroupOrder).toBe(2);
  expect(c.componentGenerators).toEqual([[0, 1]]);
  expect(c.componentCharacters).toEqual([
    [1n, 1n],
    [1n, -1n],
  ]);
});

it('orders the four rank-nine cusp-support marks and the extra Springer character', () => {
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 18));
  const points = [
    [V(10), V(6), V(2)],
    [V(10, true), V(6, true), V(2)],
    [V(10, true), V(6), V(2, true)],
    [V(10), V(6, true), V(2, true)],
  ].map((fixed) => data.classInfo(sum(fixed)));
  expect(points.map((p) => p.componentClass)).toEqual([0, 1, 2, 3]);
  expect(new Set(points.map((p) => p.geometricClass)).size).toBe(1);
  const c = data.geometricClasses[points[0].geometricClass];
  expect(c.partition).toEqual([10, 6, 2]);
  expect(c.componentGroupOrder).toBe(4);
  expect(c.componentGenerators).toEqual([
    [0, 2],
    [1, 2],
  ]);
  const cusp = data.springerSeries.find((s) => s.defect === 3);
  expect(cusp?.relativeRank).toBe(0);
  expect(cusp?.cuspidalPartition).toEqual([10, 6, 2]);
  expect(cusp?.parameters).toEqual([[[], []]]);
  expect(cusp?.localSystems).toEqual([[points[0].geometricClass, 1]]);
  expect(c.componentCharacters[1]).toEqual([1n, -1n, 1n, -1n]);
});

it('quotients rational marks by the component relations without collapsing epsilon', () => {
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 10));
  // A pair of alpha marks on neighboring lengths cancels in the full
  // component group, by GLO's rational conjugacies and Lusztig 13.4.
  expect(data.classInfo(sum([V(4), V(2), V(2), W(1)]))).toBe(
    data.classInfo(sum([V(4, true), V(2, true), V(2), W(1)])),
  );
  const paired = data.classInfo(sum([V(6), W(2)]));
  const cyclic = data.classInfo(sum([V(6), V(2), V(2)]));
  expect(paired.geometricClass).not.toBe(cyclic.geometricClass);
  expect(data.geometricClasses[paired.geometricClass].epsilonZeroParts).toEqual([2]);
  expect(data.geometricClasses[cyclic.geometricClass].epsilonZeroParts).toEqual([]);
});

it('preserves the proved D4 value and resolves higher principal toral traces', () => {
  const G = a.rootdatum('so', 8);
  const data = a.evenOrthogonalOuterSpringerData(G);
  const point = data.classInfo(sum([V(4), W(1), W(1)]));
  const row = {
    characteristic: 2,
    factors: [{ degree: 3, sign: 1, partition: [1], character: 'xi' }],
    residual: { rank: 1, characterIndex: 0 },
  } as const;
  expect(
    a
      .evenOrthogonalOuterCharacterExpression(G, row, point.parameter, 1)
      .terms[0].coefficient.equals(new a.LaurentPolynomial([1, 0, -2, 0, 1])),
  ).toBe(true);
  const bigger = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 10));
  const higher = bigger.classInfo(sum([V(6), W(1), W(1)]));
  const higherRow = { ...row, factors: [{ ...row.factors[0], degree: 4 }] };
  const value = a.evenOrthogonalOuterCharacterExpression(
    bigger.group,
    higherRow,
    higher.parameter,
    1,
  );
  const raw = bigger.greenValue([[4], []], higher.parameter);
  expect(value.terms).toHaveLength(1);
  const coefficient = rationalValue(value.terms[0].coefficient);
  expect(
    new a.RationalLaurentPolynomial(coefficient.numerator.neg(), coefficient.denominator).equals(
      raw,
    ),
  ).toBe(true);
});

it('rejects the wrong lattice, Witt form, component and nonunipotent inputs', () => {
  expect(() => a.evenOrthogonalOuterSpringerData(a.rootdatum('sp', 10))).toThrow();
  const minus = a.evenOrthogonalOuterSpringerData(a.rootdatum('so-', 10));
  expect(() => minus.classInfo(sum([V(8), W(1)]))).toThrow(/Witt/);
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 10));
  expect(() => data.classInfo(sum([V(8, true), W(1)]))).toThrow(/Witt/);
  expect(() => data.classInfo(sum([V(8), V(2)]))).toThrow(/Dickson/);
  expect(() =>
    data.classInfo({
      kind: 'even-field',
      fixed: 'regular',
      cycles: [
        {
          length: 1,
          sign: 1,
          multiplicity: 1,
          element: a.symbolicElement('z', { fieldDegree: 1 }),
        },
      ],
    }),
  ).toThrow(/unipotent/);
});

// Independent enumeration from natural Jordan partitions and GLO 3.2(ii).
// It does not use two-row symbols or the production component relations.
function* naturalPartitions(
  total: number,
  largest: number = total,
): Generator<number[], void, undefined> {
  if (total === 0) {
    yield [];
    return;
  }
  for (let part = Math.min(total, largest); part >= 1; part--) {
    for (const rest of naturalPartitions(total - part, part)) {
      yield [part, ...rest];
    }
  }
}

it('matches the independent partition and rational-component classification through rank ten', () => {
  for (let rank = 2; rank <= 10; rank++) {
    const expected = new Map<string, number>();
    for (const partition of naturalPartitions(2 * rank)) {
      if (partition.length % 2 === 0) {
        continue;
      }
      const sizes = [...new Set(partition)];
      const multiplicity = (size: number) => partition.filter((p) => p === size).length;
      if (sizes.some((size) => size % 2 === 1 && multiplicity(size) % 2 === 1)) {
        continue;
      }
      const choices = sizes.filter((size) => size % 2 === 0 && multiplicity(size) % 2 === 0);
      for (let mask = 0; mask < 2 ** choices.length; mask++) {
        const epsilon = choices
          .filter((_, i) => Math.floor(mask / 2 ** i) % 2 === 1)
          .sort((a, b) => a - b);
        const v = sizes
          .filter((size) => size % 2 === 0 && !epsilon.includes(size))
          .sort((a, b) => a - b);
        const s = sizes.filter(
          (size) => size % 2 === 1 && !v.some((even) => Math.abs(size - even) === 1),
        ).length;
        const t = v.filter((size, i) => i > 0 && size - v[i - 1] >= 4).length;
        expected.set(JSON.stringify([partition, epsilon]), 2 ** (s + t));
      }
    }
    const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 2 * rank));
    const actual = new Map(
      data.geometricClasses.map((c) => [
        JSON.stringify([c.partition, c.epsilonZeroParts]),
        c.componentGroupOrder,
      ]),
    );
    expect([...actual].sort()).toEqual([...expected].sort());
  }
});
