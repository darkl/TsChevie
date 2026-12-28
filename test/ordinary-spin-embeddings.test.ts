import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Polynomial,
  CyclotomicNumber,
  ordinaryCharacterSelector,
  q,
  Rational,
  type OrdinaryFamily,
} from '../src/index.js';
import { polynomial } from '../src/unipotent/class-functions/selection/Exact.js';

const ambient = { form: 'split', dimension: 8, sector: 'split', qMod8: 3 } as const;

function mixed(column: OrdinaryFamily): boolean {
  const d = column.domain;
  return (
    d.kind === 'four-sets' &&
    d.orderFour === true &&
    d.primaries?.[0]?.partition.join() === '2' &&
    column.marks.some(
      (m) => m.kind === 'cayley' && m.partition.join() === '2,2' && m.eigenvalue === 1,
    )
  );
}

function packet(row: OrdinaryFamily): boolean {
  return row.marks.some((m) => m.kind === 'packet' && m.label.exceptional?.join() === '2,2');
}

// CTblLib O8+(3), rows 68–71. The two regular supports switch
// under the Cayley mark. The external triality numbering remains free.
it('orders all four graph rows by the two disjoint marked supports', () => {
  const p = ordinaryCharacterSelector({ ...ambient, kind: 'omega' });
  const rows = p
    .characters({ limit: 1000 })
    .items.filter((r) =>
      r.marks.some((m) => m.kind === 'packet' && m.label.symbol.join('|') === '2|0'),
    );
  expect(rows).toHaveLength(4);
  const columns = p
    .classes({ limit: 5000 })
    .items.filter(
      (c) =>
        c.marks.some(
          (m) => m.kind === 'cayley' && m.eigenvalue === 1 && m.partition.join() === '7,1',
        ) && c.marks.some((m) => m.kind === 'lift' && m.spinor === 1),
    );
  expect(columns).toHaveLength(2);
  for (const c of columns) {
    const mark = c.marks.find((m) => m.kind === 'cayley')!;
    const active = 1 - mark.signs[0];
    for (const [i, r] of rows.entries()) {
      const pair = { characterId: r.id, classId: c.id };
      const { value } = p.expression(pair);
      if (value.kind !== 'generic') {
        throw new Error('Expected a single frame');
      }
      const expected = Polynomial.of(q.add(1)).scale(new Rational(1, 4));
      let coefficient = expected;
      if (i === active) {
        coefficient = coefficient.add(Polynomial.of(q.neg()));
      }
      expect(value.terms.items).toEqual([
        { coefficient: polynomial(coefficient), phase: { kind: 'spin', powers: [] } },
      ]);
      expect(p.specialize(pair, { fieldSize: 3 }).a).toEqual(
        CyclotomicNumber.of(coefficient.evaluate(3).toBigInt()).toJSON(),
      );
    }
  }
}, 20000);

// CTblLib 1.3.11, ctoorth2.tbl, O8+(3). The six order-nine classes
// with centralizer 2916 are columns 58–63. Use the triality ordering
// 60,63,58,61,59,62 and degree-23400 rows 33,30,34,31. The table
// alone does not distinguish simultaneous permutations of the pairs.
it('evaluates the two very-even ends and their spinor translates on the projective image', () => {
  const p = ordinaryCharacterSelector({ ...ambient, kind: 'pomega' });
  const rows = p.characters({ limit: 64 }).items.filter(packet);
  const columns = p
    .classes({ limit: 5000 })
    .items.filter((c) =>
      c.marks.some(
        (m) =>
          m.kind === 'cayley' &&
          m.eigenvalue === 1 &&
          ['4,4', '5,1,1,1'].includes(m.partition.join()),
      ),
    );
  expect(rows).toHaveLength(4);
  expect(columns).toHaveLength(6);
  const table = [
    [0, 0, -9, 18, 0, 0],
    [0, 0, 18, -9, 0, 0],
    [0, 0, 0, 0, -9, 18],
    [0, 0, 0, 0, 18, -9],
  ];
  for (const [i, row] of rows.entries()) {
    for (const [j, column] of columns.entries()) {
      const pair = { characterId: row.id, classId: column.id };
      const { value } = p.expression(pair);
      if (value.kind !== 'generic') {
        throw new Error('Expected a single frame');
      }
      const expected = table[i][j];
      expect(p.specialize(pair, { fieldSize: 3 }).a).toEqual(
        CyclotomicNumber.of(expected).toJSON(),
      );
      if (expected === 0) {
        expect(value.terms.items).toEqual([]);
      } else {
        // The two by two block has sum q² and difference q³.
        const sign = Math.sign(expected);
        const coefficient = Polynomial.of(q.pow(2).add(q.pow(3).mul(sign))).scale(
          new Rational(1, 2),
        );
        expect(value.terms.items).toEqual([
          { coefficient: polynomial(coefficient), phase: { kind: 'spin', powers: [] } },
        ]);
      }
    }
  }
}, 20000);

// On (31) with square primitives, the two allowed flags have
// spinor +. The difference has size q and V₀ acts by the end.
// At i the uniform phase is 1. Its exponent up to sign is
// ((q+1)/2)² for q ≡ 3 and ((q+1)/2)²−1 for q ≡ 1 modulo four.
it('translates the faithful (31) position by the volume on both ends', () => {
  for (const qMod8 of [1, 3, 5, 7] as const) {
    const p = ordinaryCharacterSelector({ ...ambient, kind: 'spin', qMod8 });
    const rows = p
      .characters({ limit: 350 })
      .items.filter(
        (r) =>
          packet(r) &&
          r.marks.some((m) => m.kind === 'packet' && m.coveringSign === -1 && m.spinor === 1),
      );
    const columns = p
      .classes({ limit: 5500 })
      .items.filter(
        (c) =>
          c.domain.kind === 'four-sets' &&
          c.domain.orderFour === true &&
          c.domain.primaries?.[0]?.partition.join() === '2' &&
          c.marks.some(
            (m) => m.kind === 'cayley' && m.partition.join() === '3,1' && m.signs[0] === 1,
          ) &&
          c.marks.some((m) => m.kind === 'lift' && m.lift === 1),
      );
    expect(rows).toHaveLength(2);
    expect(columns).toHaveLength(4);
    const linear = qMod8 % 4 === 1;
    let exponent = q.add(1).pow(2).neg();
    let degree = 2;
    if (linear) {
      degree = 1;
      exponent = exponent.neg().sub(4);
    }
    const i = { kind: 'eigenvalue', name: 'i', degree };
    for (const r of rows) {
      const mark = r.marks.find((m) => m.kind === 'packet');
      if (mark?.kind !== 'packet' || mark.label.orientation === undefined) {
        throw new Error('Missing end');
      }
      for (const c of columns) {
        const lift = c.marks.find((m) => m.kind === 'lift');
        if (lift?.kind !== 'lift') {
          throw new Error('Missing lift');
        }
        const pair = { characterId: r.id, classId: c.id };
        const { value } = p.expression(pair);
        if (value.kind !== 'generic') {
          throw new Error('Expected one signed position');
        }
        let sign = 1;
        let argument: unknown = i;
        if (lift.side === 1) {
          sign = mark.label.orientation;
          argument = { kind: 'product', factors: [{ kind: 'constant', value: -1 }, i] };
        }
        const terms = [1, -1].map((d) => ({
          coefficient: polynomial(new Polynomial([new Rational(sign, 4)])),
          phase: {
            kind: 'spin',
            powers: [
              { argument, exponent: polynomial(Polynomial.of(exponent).scale(new Rational(d, 4))) },
            ],
          },
        }));
        expect(value.terms.items).toEqual([
          ...terms,
          {
            coefficient: polynomial(Polynomial.of(q).scale(new Rational(sign * lift.spinor, 2))),
            phase: { kind: 'spin', powers: [] },
          },
        ]);
      }
    }
  }
}, 20000);

// CTblLib 1.3.11 ctoorth2.tbl O8+(3), rows 33,30,34,31 in the
// same triality convention as the order-nine test. Columns 78,81,79,82
// have order twelve and centralizer 432. Both external pair names
// may be permuted simultaneously.
it('locates the nonuniform order-twelve entries in both fixed-space orientations', () => {
  const p = ordinaryCharacterSelector({ ...ambient, kind: 'pomega' });
  const rows = p.characters({ limit: 64 }).items.filter(packet);
  const columns = p.classes({ limit: 4000 }).items.filter(mixed);
  expect(rows).toHaveLength(4);
  expect(columns).toHaveLength(4);
  const values = rows.map((r) =>
    columns.map((c) => {
      const pair = { characterId: r.id, classId: c.id };
      expect(p.nextComparison(pair)).toBeNull();
      return p.specialize(pair, { fieldSize: 3 }).a.coefficients[0];
    }),
  );
  expect(values).toEqual([
    ['-2', '4', '-2', '-2'],
    ['4', '-2', '-2', '-2'],
    ['-2', '-2', '-2', '4'],
    ['-2', '-2', '4', '-2'],
  ]);
});

it('keeps the spinor translates separated precisely on the extending end', () => {
  for (const quotient of [0, 1] as const) {
    const p = ordinaryCharacterSelector({
      ...ambient,
      kind: 'half-spin',
      quotient,
      volume: 0,
      coveringSign: 1,
    });
    const rows = p
      .characters({ limit: 64 })
      .items.filter(packet)
      .filter((r) => r.marks.some((m) => m.kind === 'clifford' && m.label.kind === 'extension'));
    const columns = p
      .classes({ limit: 3000 })
      .items.filter(mixed)
      .filter((c) => c.marks.some((m) => m.kind === 'lift' && m.lift === 1));
    expect(rows).toHaveLength(4);
    expect(columns).toHaveLength(3);
    const ends = columns.filter((c) =>
      c.marks.some((m) => m.kind === 'image' && m.diagonal === 'stable'),
    );
    expect(ends).toHaveLength(2);
    for (const c of ends) {
      expect(c.marks.find((m) => m.kind === 'lift')).toMatchObject({
        orientation: ['even', 'odd'][quotient],
      });
    }
    for (const [i, r] of rows.entries()) {
      const values = ends.map(
        (c) =>
          p.specialize({ characterId: r.id, classId: c.id }, { fieldSize: 3 }).a.coefficients[0],
      );
      expect(values).toEqual(
        [
          ['-2', '4'],
          ['4', '-2'],
        ][Math.floor(i / 2)],
      );
    }
  }
});
