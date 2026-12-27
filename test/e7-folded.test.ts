import { it, expect } from 'vitest';
import {
  oddE7Catalog,
  oddE7Comparison,
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
  type OddE7Character,
  type OddE7Column,
} from '../src/index.js';
import {
  foldedData,
  pureProjection,
} from '../src/unipotent/class-functions/irreducible/e7/odd/restriction/Folded.js';

function cover() {
  return oddE7Catalog({ form: 'simply-connected', qMod12: 3 });
}
function splitRows() {
  return cover().characters.filter((r) => r.constituent === 1);
}

// §7, after averaging over the full parabolic and then reducing modulo two.
it('recovers the local parabolic tests and signed column Gram matrices', () => {
  const types = new Set<string>();
  const regular = oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
  const rows = [
    ...splitRows(),
    ...regular.characters.filter((r) => r.constituent === 1 && r.domain.type === 'A2+A2+A2'),
  ];
  for (const d of new Set(rows.map((r) => r.domain))) {
    const { columns, coefficients, tests } = foldedData(d);
    types.add(d.type);
    const expected = new Map([
      ['A3', 10],
      ['A5', 26],
      ['A7', 67],
      ['D4', 26],
      ['E6', 75],
    ]).get(d.type);
    if (expected !== undefined) {
      expect(tests, d.id).toBe(expected);
    }
    const vectors = rows.filter((r) => r.domain === d).map((r) => coefficients(r.indices));
    for (const [j, x] of columns.entries()) {
      for (const [k] of columns.entries()) {
        const product = vectors.reduce((s, v) => s + v[j] * v[k], 0);
        expect(product, d.id).toBe(j === k ? x.denominator : 0);
      }
    }
  }
  expect(splitRows().some((r) => r.domain.type === 'A2+A2+A2')).toBe(false);
  expect(types.size).toBe(20);
}, 180000);

it('recovers the eight oriented projections independently of the formulas for the two fibres', () => {
  const classes = cover().columns.filter((c) => c.domain.type === 'E7');
  for (const r of splitRows().filter((r) => r.domain.type === 'E6')) {
    const slot = ([3, 6, 17, 18, 19, 28, 29, 30] as const).find((i) => i === r.indices[0] + 1);
    if (slot === undefined) {
      continue;
    }
    const delta = ([1, -1] as const)[Number(r.domain.centralizer.phi[0] !== 0)];
    const { coefficients, columns } = foldedData(r.domain);
    const v = coefficients(r.indices);
    if (slot === 29 || slot === 30) {
      expect(v.filter((x) => x !== 0).sort()).toEqual([-3, -3, 1]);
    }
    const norm = v.reduce(
      (s, x, j) => s.add(new Rational(x * x, columns[j].denominator)),
      new Rational(0),
    );
    expect(norm).toEqual(
      new Rational([8, 9, 9, 9, 8, 9, 4, 4][[3, 6, 17, 18, 19, 28, 29, 30].indexOf(slot)], 12),
    );
    for (const [i, order] of ([1, 2, 3] as const).entries()) {
      const a = oddE7Comparison({ slot, qMod12: 3, delta }, { fibre: 'E7(a5)', order, lift: 0 });
      expect(pureProjection(r, classes[43 + i], 1, 0), r.label).toEqual(a.projection);
      const b = oddE7Comparison(
        { slot, qMod12: 3, delta },
        { fibre: 'regular-six', cubic: ([0, 1, 2] as const)[i], lift: 0 },
      );
      expect(pureProjection(r, classes[61 + i], 1, 0), r.label).toEqual(b.projection);
    }
  }
}, 180000);

function value(r: OddE7Character, c: OddE7Column, lift: 0 | 1) {
  return Array.from(r.expression(c, { lift }).terms).reduce(
    (s, t) => s.add(t.coefficient),
    new Value([]),
  );
}
it('orders the regular unipotent values of every semisimple split pair including at three', () => {
  const group = cover(),
    c = group.columns.find((c) => c.domain.type === 'E7' && c.label === 'E7:0')!;
  const cube = new Value([Cyc.rootOfUnity(4, 3)], 1.5);
  const rows = splitRows().filter((r) =>
    r.degree.numerator.mul(2).equals(r.domain.semisimpleDegree.mul(r.degree.denominator)),
  );
  expect(rows).toHaveLength(new Set(splitRows().map((r) => r.domain)).size);
  for (const r of rows) {
    expect(value(r, c, 0).add(value(r, c, 1).scale(-1))).toEqual(cube);
  }
}, 180000);
