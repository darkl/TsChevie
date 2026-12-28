import { expect, it } from 'vitest';
import { ordinaryCharacterSelector, spinCliffordTransport } from '../src/index.js';

const group = {
  kind: 'half-spin',
  dimension: 16,
  form: 'split',
  qMod8: 3,
  sector: 'split',
  coveringSign: -1,
  quotient: 1,
  volume: 1,
} as const;

it('opens the nonlifting stream at a prescribed exchanged space before listing free orbits', () => {
  const page = ordinaryCharacterSelector({ ...group, fixedDimension: 6 }).classes({ limit: 12 });
  expect(page.items).toHaveLength(12);
  for (const { domain } of page.items) {
    if (domain.kind !== 'four-sets') {
      throw new Error('Expected a nonlifting half-spin class');
    }
    expect(domain.nonlifting?.fixed?.partition.reduce((n, d) => n + d, 0)).toBe(6);
  }
  for (const fixedDimension of [-2, 3, 10, 2.5]) {
    expect(() => ordinaryCharacterSelector({ ...group, fixedDimension })).toThrow(/dimension/i);
  }
  expect(() => ordinaryCharacterSelector({ ...group, volume: 0, fixedDimension: 6 })).toThrow(
    /nonlifting/,
  );
});

function staircase(quotient: 0 | 1, coveringSign: 1 | -1, qMod8: 1 | 3 | 5 | 7) {
  const p = ordinaryCharacterSelector({
    ...group,
    quotient,
    coveringSign,
    qMod8,
    fixedDimension: 6,
  });
  const rows = p
    .characters({ limit: 128 })
    .items.filter(
      (r) =>
        r.inputs.length === 0 &&
        r.marks.some((m) => m.kind === 'packet' && m.label.exceptional?.join() === '5,2,1') &&
        r.marks.some((m) => m.kind === 'clifford' && m.label.kind === 'extension'),
    );
  const columns = p.classes({ limit: 80 }).items.filter((c) => {
    if (c.domain.kind !== 'four-sets' || !c.domain.nonlifting) {
      return false;
    }
    const { fixed, orderFourPartition } = c.domain.nonlifting;
    return (
      fixed?.partition.join() === '5,1' &&
      fixed.signs[0] === -coveringSign &&
      orderFourPartition.join() === '2'
    );
  });
  expect(rows).toHaveLength(4);
  expect(columns).toHaveLength(2);
  return { p, rows, columns };
}

// The two scalar positions ±i have the same regular Green value. The
// ordered one-letter factor before transport is −1 when γ=1 and
// iω when γ=−1, times q^(7/2). The residual quotient has rank six
// so that its killed volume is opposite here.
it('transports the 51 staircase through one returning pair in both half-spin lattices', () => {
  for (const qMod8 of [1, 3, 5, 7] as const) {
    for (const quotient of [0, 1] as const) {
      for (const omega of [-1, 1] as const) {
        const { p, rows, columns } = staircase(quotient, omega, qMod8);
        const gamma = omega * (-1) ** ((qMod8 - 1) / 2);
        for (const r of rows) {
          const extension = r.marks.find((m) => m.kind === 'clifford')!.label;
          if (extension.kind !== 'extension') {
            throw new Error('Expected an extension of the spin pair');
          }
          for (const c of columns) {
            if (c.domain.kind !== 'four-sets' || !c.domain.nonlifting) {
              throw new Error('Expected an exchanged sign space');
            }
            const { lift, spinor } = c.domain.nonlifting.marks;
            const sign = (-1) ** extension.member * spinor * (lift === 1 ? 1 : omega);
            const pair = { characterId: r.id, classId: c.id };
            expect(p.nextComparison(pair)).toBeNull();
            const { value } = p.expression(pair);
            if (value.kind !== 'generic') {
              throw new Error('Expected the fixed order-four orbit');
            }
            const terms = value.terms.items.filter(
              (t) => t.phase.kind === 'half-spin' && t.phase.calibration,
            );
            expect(terms).toHaveLength(2);
            for (const term of terms) {
              let coefficient = { order: 1, coefficients: [sign + '/2'] };
              if (gamma === -1) {
                coefficient = { order: 4, coefficients: ['0', -omega * sign + '/2'] };
              }
              expect(term.coefficient.terms).toEqual([{ twicePower: 7, coefficient }]);
              expect(term.phase).toMatchObject({
                kind: 'half-spin',
                pairing: [],
                calibration: { core: 3, omega, eta: quotient, dualLift: extension.sign },
              });
            }
            if (omega === -1 && qMod8 === 3) {
              // At q=3 the Chevie.jl D₆ column 5511(11) gives 2q⁴ in
              // the lifting sum. The GL₆ 51 value supplies −dualLift q,
              // reversed on the other quotient (half-spin-core.test.ts).
              const trace = 81 - (-1) ** quotient * extension.sign * 3;
              const calibration = trace % 4 === 0 ? -1 : 1;
              expect(p.specialize(pair, { fieldSize: 3 }).b.coefficients).toEqual([
                String(27 * sign * calibration),
              ]);
            }
          }
        }
      }
    }
  }
}, 30000);

it('restricts the rank before expanding the remaining dual spectrum', () => {
  for (const dualFixedRank of [-1, 1.5, 9]) {
    expect(() => ordinaryCharacterSelector({ ...group, dualFixedRank })).toThrow(/rank/i);
  }
  const empty = ordinaryCharacterSelector({ ...group, dualFixedRank: 3 });
  expect(empty.characters().items).toEqual([]);
});

// The two ranks in the dual fixed factors sum to four. The single
// surviving positive two-cycle has two initial scalars ±1. Its
// exchanged Green value counts the q²+1 lines with q⁶ graph choices.
// The regular and staircase factors give iq⁴ before Clifford division.
it('puts the end on the matching D₂ forks and keeps the X₀ residual lift', () => {
  for (const quotient of [0, 1] as const) {
    const p = ordinaryCharacterSelector({
      ...group,
      quotient,
      dimension: 20,
      dualFixedRank: 4,
      fixedDimension: 10,
    });
    const row = p
      .characters({ limit: 380 })
      .items.find(
        (r) =>
          r.marks.some(
            (m) =>
              m.kind === 'packet' &&
              m.label.symbol.join('|') === '1|1' &&
              m.label.exceptional?.join() === '3,2,1',
          ) &&
          r.marks.some(
            (m) =>
              m.kind === 'clifford' &&
              m.label.kind === 'extension' &&
              m.label.member === 0 &&
              m.label.sign === 1,
          ),
      )!;
    const column = p.classes({ limit: 100 }).items.find((c) => {
      if (c.domain.kind !== 'four-sets' || !c.domain.nonlifting) {
        return false;
      }
      const { fixed, marks } = c.domain.nonlifting;
      return (
        fixed?.partition.join() === '5,2,2,1' &&
        fixed.signs[0] === 1 &&
        marks.spinor === 1 &&
        marks.lift === 1
      );
    })!;
    const pair = { characterId: row.id, classId: column.id };
    const { value } = p.expression(pair);
    if (value.kind !== 'generic') {
      throw new Error('Expected the positive two-cycle');
    }
    const sign = (-1) ** quotient;
    expect(value.terms.items).toHaveLength(2);
    for (const t of value.terms.items) {
      expect(t.phase).toMatchObject({
        kind: 'half-spin',
        calibration: { eta: 0, core: 3, dualLift: 1 },
      });
      expect(t.coefficient.terms).toEqual(
        [20, 24].map((twicePower) => ({
          twicePower,
          coefficient: { order: 4, coefficients: ['0', sign + '/2'] },
        })),
      );
    }
    // The scalar character at the two starts is −1 at q = 3.
    expect(p.specialize(pair, { fieldSize: 3 }).a.coefficients).toEqual([
      '0',
      String(-sign * 3 ** 10 * (1 + 3 ** 2)),
    ]);
    const external = { ...pair, spin: { leviFrame: 'external' as const } };
    expect(p.nextComparison(external)?.kind).toBe('transport');
    expect(p.expression({ ...pair, spin: { transport: quotient === 0 ? 1 : -1 } }).value).toEqual(
      value,
    );
  }
}, 30000);

it('retains the ambient volume on deleting a free four-space with a symbolic dual start', () => {
  for (const quotient of [0, 1] as const) {
    const p = ordinaryCharacterSelector({
      ...group,
      quotient,
      dualFixedRank: 0,
      fixedDimension: 6,
    });
    const row = p
      .characters({ limit: 128 })
      .items.find(
        (r) =>
          r.marks.some(
            (m) =>
              m.kind === 'packet' &&
              m.label.exceptional?.join() === '3,2,1' &&
              m.label.blocks?.[0]?.sign === 1 &&
              m.label.blocks[0].degree === 1,
          ) &&
          r.marks.some(
            (m) =>
              m.kind === 'clifford' &&
              m.label.kind === 'extension' &&
              m.label.member === 0 &&
              m.label.sign === 1,
          ),
      )!;
    expect(row.inputs).toHaveLength(1);
    const columns = p.classes({ limit: 80 }).items.filter((c) => {
      if (c.domain.kind !== 'four-sets' || !c.domain.nonlifting) {
        return false;
      }
      const { fixed, marks, orderFourPartition } = c.domain.nonlifting;
      return (
        fixed?.partition.join() === '5,1' &&
        fixed.signs[0] === 1 &&
        orderFourPartition.join() === '2' &&
        marks.spinor === 1
      );
    });
    expect(columns).toHaveLength(2);
    for (const { domain, id } of columns) {
      if (domain.kind !== 'four-sets' || !domain.nonlifting) {
        throw new Error('Expected the nonlifting coset');
      }
      const { lift } = domain.nonlifting.marks;
      const pair = { characterId: row.id, classId: id };
      const { value } = p.expression(pair);
      if (value.kind !== 'generic') {
        throw new Error('Expected the GL₂ return');
      }
      expect(value.terms.items).toHaveLength(2);
      for (const t of value.terms.items) {
        expect(t.phase).toMatchObject({
          kind: 'half-spin',
          calibration: { eta: 1 - quotient, core: 3, dualLift: 1 },
        });
        expect(t.coefficient.terms).toEqual([
          { twicePower: 7, coefficient: { order: 4, coefficients: ['0', String(lift)] } },
        ]);
      }
    }
  }
});

// First multiplicity plane on the 5-chain, repeated five times.
// At q=3 the two rotation orders are 2 and 4. In the split plane
// the square of the lifted generator is z. In the anisotropic plane
// conjugation carries the five negative axes onto the positive ones.
it('checks the rotation on the ordered all-reflection Clifford lift', () => {
  const basis = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 12 }, (_, j) => Number(i === j)),
  );
  for (const omega of [-1, 1]) {
    const gram = basis.map((v, i) => v.map((x) => (i % 2 === 1 ? omega * x : x)));
    const matrix = basis.map((v, i) => {
      if (i >= 10) {
        return v;
      }
      if (omega === -1) {
        return v.map((x) => -x);
      }
      return i % 2 === 0 ? basis[i + 1] : basis[i - 1].map((x) => -x);
    });
    const reference = { vectors: basis.filter((_, i) => i % 2 === 1) };
    const actual = {
      vectors: reference.vectors.map((v, i) => (omega === 1 && i < 5 ? basis[2 * i] : v)),
    };
    expect(spinCliffordTransport({ fieldSize: 3, gram, matrix, reference, actual })).toEqual({
      spinor: -1,
      lift: omega,
    });
  }
});
