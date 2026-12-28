import { expect, it } from 'vitest';
import {
  oddE7Catalog,
  oddE7Comparison,
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber,
  greenTable,
  rootdatum,
  spinLocalGreen,
  unipotentClasses,
  q,
} from '../src/index.js';
import { mixedProjection } from '../src/unipotent/class-functions/irreducible/e7/odd/restriction/Triple.js';
import { tripleComparison } from '../src/unipotent/class-functions/selection/transport/E7Triples.js';
import {
  centralPairing,
  evaluation,
} from '../src/unipotent/class-functions/irreducible/e7/odd/Pairing.js';

function cover() {
  return oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
}

// At the isolated order-three point the parent and projected difference
// can be evaluated independently, by the 672-point count in (28).
it('recovers both E₆ projection signs on regular A₅A₂ by the actual relative transport', () => {
  const c = cover().columns.find((c) => c.domain.type === 'A2+A5' && c.regularSix)!;
  expect(c.triples).toHaveLength(1);
  const y = c.domain;
  for (const slot of [3, 6, 17, 18, 19, 28, 29, 30] as const) {
    const rows = cover().characters.filter(
      (r) => r.domain.type === 'E6' && r.constituent === 1 && r.indices[0] === slot - 1,
    );
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      const x = r.domain;
      const delta = ([1, -1] as const)[Number(x.centralizer.phi[0] !== 0)];
      const pair = oddE7Comparison(
        { slot, delta, qMod12: 5 },
        { fibre: 'regular-six', lift: 0, cubic: 0 },
      );
      const phase = centralPairing(x.charts[0], y.charts[0]);
      const terms = Array.from(mixedProjection(r, c, {}), ({ coefficient, D, A }) => ({
        coefficient,
        theta: phase(D, A),
      }));
      const p = evaluation(terms, r.form, x, y, 0, 0);
      expect(p.polynomialValue(5, [x.defect(5)], [0]), r.label + ' ' + delta).toEqual(
        pair.projection,
      );
      const difference = r.expression(c, { projection: 'difference' });
      expect(difference.polynomialValue(5, [x.defect(5)], [0])).toEqual(pair.difference);
    }
  }
}, 180000);

it('orders mixed semisimple restrictions and keeps the fourth-order comparison separate', () => {
  const rows = cover().characters.filter((r) => r.constituent === 1);
  const r = rows.find((r) => r.domain.type === 'E6' && r.label === 'χ1')!;
  const d = r.domain;
  const c = cover().columns.find((c) => c.domain.type === 'A2+A5' && c.regularSix)!;
  const x = [d.defect(5)];
  const halves = ([0, 1] as const).map((lift) =>
    r.expression(c, { lift }).polynomialValue(5, x, [0]),
  );
  const sum = r.expression(c, { projection: 'parent' }).polynomialValue(5, x, [0]);
  expect(halves[0].add(halves[1])).toEqual(sum);
  expect(halves[0]).not.toEqual(halves[1]);
  const zero = rows.find((r) => r.domain.type === 'A5' && r.label === '321')!;
  const special = cover().columns.find((c) => c.coxeter === 0)!;
  expect(() => zero.expression(special)).toThrow(/half-spin/);
  expect(zero.expression(c).kind).toBe('irreducible');
}, 180000);

// The diagonal anti-invariant space has dimension 2 F₀ by §10.
it('counts the split fibres including those supported only by primitive fourth roots', () => {
  const split = cover().columns.filter((c) => c.split);
  const denominator = 2903040n;
  let count = q.mul(0);
  for (const c of split) {
    const m = c.domain.liftingMultiplicity;
    const divisor = m.denominator * BigInt(c.domain.componentOrder);
    count = count.add(m.numerator.mul((2n * denominator) / divisor));
  }
  const F = q.pow(4).add(q.pow(3).mul(2)).add(q.pow(2).mul(6)).add(q.mul(13)).add(24);
  expect(count).toEqual(F.mul(2n * denominator));
  expect(split.some((c) => c.domain.type === 'A7' && c.label === '44+')).toBe(true);
}, 180000);

// At the identity return each position contributes one Gauss cube.
// For the two inequivalent triples of D₆A₁ the stabilizers have types
// B₄ and B₃ × A₁. This tests the relative sign before phase evaluation.
it('retains both rational triple origins and all split torus positions', () => {
  const g = cover();
  const r = g.characters.find(
    (r) =>
      r.constituent === 1 && r.domain.type === 'T' && r.domain.centralizer.twistWord.length === 0,
  )!;
  const triple = g.columns.find(
    (c) =>
      c.domain.type === 'A1+A1+A1' &&
      c.triples.length === 1 &&
      c.domain.centralizer.twistWord.length === 0,
  )!;
  const pair = g.columns.find(
    (c) => c.domain.type === 'A1+D6' && c.triples.length === 2 && c.label === '(11,1),2+',
  )!;
  expect(() => r.expression(pair, { tripleComparison: -1 })).toThrow(/quadratic mark/);
  const sum = (c: typeof pair) =>
    Array.from(mixedProjection(r, c, {})).reduce((v, t) => v.add(t.coefficient), new Value([]));
  expect(sum(triple)).toEqual(new Value([1152], 1.5));
  for (const c of [
    pair,
    g.columns.find((c) => c.domain === pair.domain && c.label === '(11,1),2-')!,
  ]) {
    expect(r.expression(c).kind).toBe('irreducible');
    expect(sum(c)).toEqual(new Value([3 + c.quadratic! * 12], 1.5));
  }
}, 180000);

// The extended E₇ diagram gives these five targets. Enumerate the exceptional
// partitions explicitly here, independently of the primitive-line algorithm.
it('orders both open systems from the full parent mark in every odd residue', () => {
  for (const qMod12 of [1, 3, 5, 7, 9, 11] as const) {
    const { columns, characters } = oddE7Catalog({ form: 'simply-connected', qMod12 });
    const row = characters.find(
      (r) =>
        r.constituent === 1 && r.domain.type === 'T' && r.domain.centralizer.twistWord.length === 0,
    )!;
    const counts = new Map<string, number>();
    let exceptions = 0;
    let coxeter = 0;
    for (const c of columns) {
      if (c.triples.length !== 2) {
        if (c.tripleComparison !== undefined) {
          throw new Error('Unexpected second triple on ' + c.label);
        }
        continue;
      }
      const { type } = c.domain;
      counts.set(type, (counts.get(type) ?? 0) + 1);
      const exceptional =
        (type === 'A1+A1+D4' && c.label.includes('53,')) ||
        (type === 'A1+D6' && /^(93|5322),/.test(c.label));
      exceptions += Number(exceptional);
      const tau = qMod12 % 4 === 1 ? 1 : -1;
      expect(c.quadratic).toBeDefined();
      expect(c.tripleComparison, type + ' ' + c.label).toBe((exceptional ? 1 : tau) * c.quadratic!);
      if (type === 'A1+D6' && c.label.startsWith('(11,1),2')) {
        const phase = CyclotomicNumber.rootOfUnity(4, tau === 1 ? 0 : 3);
        const expression = row.expression(c, { projection: 'difference' });
        const expected = [3, 12].flatMap((n, i) =>
          Array.from(
            { length: n },
            () => new Value([phase.mul(i === 0 ? 1 : tau * c.quadratic!)], 1.5),
          ),
        );
        expect(Array.from(expression.terms, (t) => t.coefficient)).toEqual(expected);
      }
      if (c.coxeter !== undefined) {
        coxeter++;
        // Inversion parity on the symmetric difference of the two triples.
        const [a, b] = c.triples;
        const roots = [...a, ...b]
          .filter((i) => a.includes(i) !== b.includes(i))
          .sort((x, y) => x - y);
        const image = roots.map((i) => c.domain.centralizer.phi[i]);
        const inversions = image.reduce(
          (n, x, i) => n + image.slice(i + 1).filter((y) => y < x).length,
          0,
        );
        expect(c.tripleComparison).toBe(tau * (-1) ** (inversions + c.coxeter));
      }
    }
    expect(Object.fromEntries(counts)).toEqual({
      'A1+A1+A1+A1+A1': 24,
      'A1+A1+A1+A3': 16,
      'A1+A3+A3': 10,
      'A1+A1+D4': 18,
      'A1+D6': 14,
    });
    expect([exceptions, coxeter]).toEqual([10, 4]);
  }
}, 180000);

// Independent regular projection. In 2 ⊗ 2 with form J ⊗ J, the fixed
// space of x(t) ⊗ x(1) modulo its radical is spanned by
// t e₁ ⊗ e₂ − e₂ ⊗ e₁, of norm 2t. For two pairs this plane and
// the length-three plane have the same Witt type in split dimension 8.
// Count its actual isotropic lines without using the comparison formula.
it('identifies the quartet origin by fixed lines and the two regular projections', () => {
  for (const qMod12 of [3, 5] as const) {
    const { columns } = oddE7Catalog({ form: 'simply-connected', qMod12 });
    const transvection = (t: number) => ({
      unipotent: [
        [1, t],
        [0, 1],
      ],
    });
    const plane = (t: number) => ({
      fieldSize: qMod12,
      reference: transvection(1),
      actual: transvection(t),
    });
    for (let t = 1; t < qMod12; t++) {
      const lines = Array.from({ length: qMod12 }, (_, i) => i).filter(
        (i) => (t + i * i) % qMod12 === 0,
      );
      const mark = lines.length === 2 ? 1 : -1;
      const c = columns.find(
        (c) => c.domain.type === 'A1+D6' && c.label.startsWith('(11,1),2') && c.quadratic === mark,
      )!;
      const [a, b] = c.triples;
      const moved = a.find((i) => !b.includes(i));
      const left = { planes: a.map((i) => plane(i === moved ? t : 1)) };
      const right = { planes: b.map(() => plane(1)) };
      expect(tripleComparison(c, [left, right], BigInt(qMod12))).toBe(c.tripleComparison);
    }
  }
}, 180000);

// Independently anchor the SO sign by counting isotropic flags with both
// odd primitive determinants square. Only the square class of −1 is
// specialized. The Green columns and the entire flag sum stay symbolic.
it('matches the vector open term to signed flag recursion on the complete two-odd-part support', () => {
  let checks = 0;
  for (const dimension of [8, 12]) {
    const u = unipotentClasses(rootdatum('so', dimension), 3);
    const table = greenTable(u, { exact: true });
    const row = table.scalar[u.springerSeries[0].localSystems.length];
    for (const [i, { partition }] of u.classes.entries()) {
      const odd = partition!.filter((x) => x % 2 !== 0);
      if (odd.length !== 2 || odd[0] === odd[1]) {
        continue;
      }
      const positive = row[table.classes.findIndex(([j]) => j === i)].shift(-1);
      for (const fieldSize of [3, 5]) {
        const signed = spinLocalGreen(fieldSize, {
          residualDimension: 4,
          form: 'split',
          partition: partition!,
          referenceSign: 1,
          signs: [1, 1],
        }).untwisted;
        const tau = fieldSize === 3 ? -1 : 1;
        expect(signed.add(positive.scale(-(tau ** ((Math.min(...odd) - 1) / 2)))).isZero).toBe(
          true,
        );
        checks++;
      }
    }
  }
  expect(checks).toBe(20);
});
