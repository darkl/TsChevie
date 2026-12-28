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

function lift(c: OrdinaryFamily) {
  return c.marks.find((m) => m.kind === 'lift')!;
}

function seven(qMod8: 1 | 3 | 5 | 7) {
  const p = ordinaryCharacterSelector({
    kind: 'spin',
    dimension: 7,
    form: 'split',
    sector: 'split',
    qMod8,
  });
  const rows = p.characters({ limit: 100 }).items;
  const classes = p.classes({ limit: 1200 }).items;
  function pair(symbol: string, core: string) {
    return rows.filter(
      (r) =>
        r.inputs.length === 0 &&
        r.marks.some(
          (m) =>
            m.kind === 'packet' &&
            m.coveringSign === -1 &&
            m.label.symbol.join('|') === symbol &&
            m.label.exceptional?.join() === core,
        ),
    );
  }
  function columns(positive: string, negative: string) {
    return classes.filter((c) => {
      if (c.inputs.length > 0 || c.domain.kind !== 'four-sets') {
        return false;
      }
      const plus = c.marks.find((m) => m.kind === 'cayley' && m.eigenvalue === 1);
      const minus = c.marks.find((m) => m.kind === 'cayley' && m.eigenvalue === -1);
      if (plus?.kind !== 'cayley' || plus.partition.join() !== positive || plus.signs[0] !== 1) {
        return false;
      }
      if (negative === 'i') {
        return c.domain.orderFour && c.domain.primaries?.[0].partition.join() === '2';
      }
      if (negative === '') {
        return positive === '7';
      }
      return (
        minus?.kind === 'cayley' && minus.partition.join() === negative && !minus.signs.includes(1)
      );
    });
  }
  return {
    p,
    rows: [pair('0|', '3'), pair('1|', '1'), pair('0,1|1', '1'), pair('0|', '1,1,1')],
    columns,
  };
}

// In the three-space the positive regular class has norm one. On a
// negative (2,2) the two opposite ends have opposite covering lifts.
// The linear and dual singletons give q and q², after the regular
// Gauss products. The first SO fork fixes the negative orientation.
it('places the faithful residual three-space and the empty negative end in every residue', () => {
  for (const residue of [1, 3, 5, 7] as const) {
    const { p, rows, columns } = seven(residue);
    const delta = (-1) ** ((residue - 1) / 2);
    const a = Polynomial.of(q);
    const b = Polynomial.of(q.pow(2));
    const sums = [a.scale(delta), a, a, a];
    const differences = [a.scale(delta), b, a, b.scale(delta)];
    const fixed = columns('3', '2,2');
    expect(fixed).toHaveLength(4);
    for (const [j, packet] of rows.entries()) {
      expect(packet).toHaveLength(2);
      for (const [i, r] of packet.entries()) {
        for (const c of fixed) {
          const { lift: z, spinor } = lift(c);
          const pair = { characterId: r.id, classId: c.id };
          const signed = differences[j].scale(spinor * (-1) ** i);
          const expected = sums[j].add(signed).scale(new Rational(z, 2));
          const { value } = p.expression(pair);
          if (value.kind !== 'generic') {
            throw new Error('Expected a single frame');
          }
          expect(value.terms.items).toEqual(
            expected.isZero
              ? []
              : [{ coefficient: polynomial(expected), phase: { kind: 'spin', powers: [] } }],
          );
          const external = { ...pair, spin: { leviFrame: 'external' as const } };
          expect(p.nextComparison(external)?.kind).toBe('transport');
        }
      }
    }
  }
}, 30000);

// CTblLib 1.3.11 ctoorth1.tbl, O7(3) projectives 3/2, 5/6,
// 19/20, 22/23. Fix the simultaneous choice of generators by
// columns 38,47 and the first lift on 32. Columns 69 and 71 in
// 2.O7(3) square to 39 and 41, projecting to 28 and 29.
// The row and column orders below are kept across all four pairs.
it('matches the ordered mixed Spin₇(3) values and the two squares of the order-twelve classes', () => {
  const { p, rows, columns } = seven(3);
  const table = [
    [-1, 2, -1, 2, -3, 0, -3],
    [2, -1, 2, -1, 0, -3, 3],
    [-2, 1, 2, -1, 6, -3, 0],
    [1, -2, -1, 2, -3, 6, 0],
    [0, 0, -1, 2, 3, 0, 3],
    [0, 0, 2, -1, 0, 3, -3],
    [0, 0, 1, -2, -3, 6, 0],
    [0, 0, -2, 1, 6, -3, 0],
  ];
  const classes = [
    ...columns('7', ''),
    ...columns('3', 'i'),
    ...columns('3', '2,2'),
    ...columns('3', '3,1'),
  ].filter((c) => lift(c).lift === 1);
  expect(classes.map((c) => lift(c).spinor)).toEqual([1, -1, 1, -1, 1, -1, 1]);
  const actual = rows.flat().map((r) =>
    classes.map((c) => {
      const pair = { characterId: r.id, classId: c.id };
      expect(p.nextComparison(pair)).toBeNull();
      return p.specialize(pair, { fieldSize: 3 }).a.coefficients;
    }),
  );
  expect(actual).toEqual(table.map((row) => row.map((x) => [String(x)])));
}, 30000);

// The (5,1) seed has centralizer dimension three. One more
// regular factor gives 2q² in the difference. V₀ has value
// i or −i on the translated column according to the c rank.
// The other primitive pattern is the inverse V₀ pullback.
// Here l+m=1, so H acts with the sign δ^l=1 in this frame.
it('transports the positive-defect D difference and its empty-end flag together', () => {
  const p = ordinaryCharacterSelector({
    kind: 'spin',
    dimension: 10,
    form: 'split',
    qMod8: 5,
    sector: 'split',
  });
  const rows = p
    .characters({ limit: 500 })
    .items.filter(
      (r) =>
        r.inputs.length === 0 &&
        r.marks.some(
          (m) =>
            m.kind === 'packet' &&
            m.coveringSign === -1 &&
            m.label.orientation === 1 &&
            m.label.symbol[0].length === 2 &&
            m.label.symbol[1].length === 0 &&
            ['1', '1,1,1'].includes(m.label.exceptional?.join() ?? ''),
        ),
    );
  const columns = p
    .classes({ limit: 26000 })
    .items.filter(
      (c) =>
        c.marks.some((m) => m.kind === 'cayley' && m.partition.join() === '5,1') &&
        c.marks.some((m) => m.kind === 'cayley' && m.partition.join() === '3,1') &&
        lift(c).lift === 1,
    );
  expect(rows).toHaveLength(8);
  let count = 0;
  for (const c of columns) {
    const a = c.marks.find((m) => m.kind === 'cayley' && m.partition[0] === 5);
    const b = c.marks.find((m) => m.kind === 'cayley' && m.partition[0] === 3);
    if (a?.kind !== 'cayley' || b?.kind !== 'cayley' || a.signs[0] === b.signs[0]) {
      continue;
    }
    count++;
    for (const r of rows) {
      const m = r.marks.find((s) => s.kind === 'packet')!;
      const pair = { characterId: r.id, classId: c.id };
      const { value } = p.expression(pair);
      if (value.kind !== 'generic') {
        throw new Error('Expected one return');
      }
      if (m.pair !== Number(a.signs[0] === -1)) {
        expect(value.terms.items).toEqual([]);
        continue;
      }
      let z = CyclotomicNumber.of(m.spinor);
      if (a.eigenvalue === -1) {
        z = z.mul(CyclotomicNumber.rootOfUnity(4, m.label.exceptional?.length === 1 ? 1 : 3));
      }
      expect(value.terms.items).toEqual([
        {
          coefficient: polynomial(new Polynomial([z], 2)),
          phase: { kind: 'spin', powers: [] },
        },
      ]);
    }
  }
  expect(count).toBe(4);
}, 45000);

// For r=1 and x² of multiplicity two the core is empty. The
// determinant-one model on each inserted plane changes the lift
// twice, so j is the initial sector bit. On i[2] + (22) the
// commuting similitude gives V_o for the displayed end o. Hence
// the signed terms survive the quotient precisely at o=ρ.
it('selects the unequal return on a mixed x word and on a free unitary word', () => {
  for (const quotient of [0, 1] as const) {
    const p = ordinaryCharacterSelector({
      kind: 'half-spin',
      dimension: 8,
      form: 'split',
      qMod8: 3,
      sector: 'split',
      volume: 0,
      quotient,
      coveringSign: -1,
    });
    const rows = p
      .characters({ limit: 300 })
      .items.filter((r) =>
        r.marks.some(
          (m) =>
            m.kind === 'packet' &&
            m.label.symbol.join('|') === '1|0' &&
            (m.label.exceptional?.join() === '2' ||
              (m.label.blocks?.[0]?.sign === -1 && !m.label.blocks[0].exchanged)),
        ),
      );
    const classes = p
      .classes({ limit: 3000 })
      .items.filter(
        (c) =>
          c.domain.kind === 'four-sets' &&
          c.domain.orderFour === true &&
          c.domain.primaries?.[0].partition.join() === '2' &&
          lift(c).lift === 1 &&
          c.marks.some(
            (m) => m.kind === 'cayley' && m.eigenvalue === 1 && m.partition.join() === '2,2',
          ),
      );
    expect(rows).toHaveLength(4);
    expect(classes).toHaveLength(3);
    for (const r of rows) {
      const m = r.marks.find((s) => s.kind === 'packet')!;
      expect(m.label.diagonalCocycle).toBe(quotient);
      const word = r.inputs.length === 0;
      for (const c of classes) {
        const pair = { characterId: r.id, classId: c.id };
        expect(p.nextComparison(pair)).toBeNull();
        const active = Number(lift(c).orientation === 'odd') === quotient;
        let expected = 2;
        if (active) {
          expected = -4;
          if (word) {
            expected = 2 + 6 * lift(c).spinor * m.spinor;
          }
        }
        const result = p.specialize(pair, { fieldSize: 3, character: word ? [] : [0] });
        expect(result.a.coefficients).toEqual([String(expected)]);
        const external = { ...pair, spin: { leviFrame: 'external' as const } };
        expect(p.nextComparison(external)?.kind).toBe('diagonal-cocycle');
        expect(() =>
          p.expression({ ...pair, spin: { diagonalCocycle: quotient === 0 ? 1 : 0 } }),
        ).toThrow(/cocycle/);
        if (word && active) {
          const { value } = p.expression(pair);
          if (value.kind !== 'generic') {
            throw new Error('Expected one source');
          }
          const sign = lift(c).spinor * m.spinor;
          const signed = Polynomial.of(q.pow(2).add(q)).scale(new Rational(sign, 4));
          expect(
            value.terms.items
              .filter((t) => t.phase.kind === 'spin' && t.phase.powers.length === 0)
              .map((t) => t.coefficient),
          ).toEqual([polynomial(signed), polynomial(signed)]);
        }
      }
    }
  }
}, 30000);
