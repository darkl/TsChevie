import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  type OrdinaryFamily,
  type OrdinaryGroup,
  type OrdinaryPolynomial,
} from '../src/index.js';

function realCoefficients(p: OrdinaryPolynomial) {
  return p.terms.map((t) => [t.twicePower / 2, t.coefficient.coefficients[0]]);
}

const base = { kind: 'spin', sector: 'unsplit', dimension: 6, qMod8: 3, form: 'split' } as const;

function identity(dimension: number, lift: number) {
  return (c: OrdinaryFamily) =>
    c.marks.some((m) => m.kind === 'lift' && m.lift === lift) &&
    c.marks.some(
      (m) => m.kind === 'cayley' && m.eigenvalue === 1 && m.partition.length === dimension,
    );
}

it('retains the two covering lifts on a faithful unsplit D₃ row', () => {
  const picker = ordinaryCharacterSelector(base);
  const r = picker
    .characters({ limit: 500 })
    .items.find((r) => r.series === 'faithful' && r.inputs.length === 0)!;
  expect(r.degree?.terms.map((t) => t.twicePower)).toEqual([6, 8, 10, 12]);
  const columns = picker.classes({ limit: 500 }).items;
  for (const lift of [1, -1]) {
    const c = columns.find(identity(6, lift))!;
    const pair = { classId: c.id, characterId: r.id };
    const result = picker.expression(pair);
    const value = result.value;
    if (value.kind !== 'generic') {
      throw new Error('Expected the lifted degree');
    }
    expect(realCoefficients(value.terms.items[0].coefficient)).toEqual(
      [3, 4, 5, 6].map((d) => [d, String(lift)]),
    );
    const copy: unknown = JSON.parse(JSON.stringify(result));
    expect(copy).toStrictEqual(result);
    expect(
      result.character.marks.some((m) => m.kind === 'restriction' && m.coveringSign === -1),
    ).toBe(true);
    expect(picker.specialize(pair, { fieldSize: 3 }).a.coefficients).toEqual([String(1080 * lift)]);
    expect(() => picker.specialize(pair, { fieldSize: 5 })).toThrow();
  }
});

it('pairs the native compressed four-set starts on both D forms and preserves affine weights', () => {
  const fixtures = [
    { form: 'split', degree: 1, first: '1,1', side: -1, digit: 0 },
    { form: 'nonsplit', degree: 2, first: '1', side: 1, digit: 2 },
  ] as const;
  for (const { form, degree, first, side, digit } of fixtures) {
    const picker = ordinaryCharacterSelector({ ...base, form });
    const rows = picker.characters({ limit: 900 }).items,
      cols = picker.classes({ limit: 1400 }).items;
    const split = form === 'split';
    const matchesRow = (r: OrdinaryFamily, orientation: number) =>
      r.series === 'faithful' &&
      r.domain.kind === 'four-sets' &&
      r.domain.slots.length === 1 &&
      r.domain.slots[0].degree === degree &&
      r.domain.slots[0].sign === -1 &&
      !r.domain.slots[0].exchanged &&
      r.domain.slots[0].first.join() === first &&
      r.domain.slots[0].second.length === 0 &&
      r.marks.some(
        (m) =>
          m.kind === 'restriction' &&
          m.row.orientation === orientation &&
          m.row.factors.some((f) => f.character === 'x'),
      );
    const column = cols.find(
      (c) =>
        c.domain.kind === 'four-sets' &&
        c.domain.slots.length === 1 &&
        c.domain.slots[0].degree === degree &&
        c.domain.slots[0].exchanged === split &&
        c.domain.slots[0].sign === -1 &&
        c.domain.slots[0].quadratic === side &&
        c.marks.some(
          (m) =>
            m.kind === 'cayley' &&
            m.eigenvalue === side &&
            m.partition.join() === '1,1' &&
            m.signs[0] === -1,
        ) &&
        c.marks.some((m) => m.kind === 'lift' && m.lift === 1 && m.side === 0),
    )!;
    for (const orientation of [1, -1]) {
      const character = rows.find((r) => matchesRow(r, orientation))!;
      const pair = { characterId: character.id, classId: column.id };
      const prepared = picker.expression(pair);
      const value = prepared.value;
      if (value.kind !== 'generic') {
        throw new Error('Expected one phase sum on a fixed residue');
      }
      expect(value.terms.items.length).toBeGreaterThan(0);
      expect(value.terms.items.every((t) => t.phase.kind === 'spin')).toBe(true);
      const input = { fieldSize: 3, character: [0], classCoordinates: [digit] };
      // Independent spinPacket values on the two D₃ frames. Opposite eighth-root phases in the split case.
      const phase = String(orientation);
      expect(picker.specialize(pair, input).a.coefficients).toEqual(
        split ? ['0', phase, '0', phase] : ['1'],
      );
      expect(() => picker.specialize(pair, { ...input, classCoordinates: [-1] })).toThrow();
    }
  }
});

it('exposes a genuine connected comparison in B and keeps the Omega vector sector', () => {
  const group: OrdinaryGroup = { ...base, kind: 'omega', dimension: 5 };
  const s = ordinaryCharacterSelector(group);
  const rows = s.characters({ limit: 200 }).items;
  expect(rows.every((r) => r.series === 'vector')).toBe(true);
  const r = rows.find((r) => r.inputs.length === 0)!;
  const c = s.classes({ limit: 300 }).items.find((x) => x.comparisons.length !== 0)!;
  expect(c.comparisons[0].choices.length).toBeGreaterThan(1);
  const pair = { characterId: r.id, classId: c.id };
  expect(() => s.expression(pair)).toThrow(/connected/);
  const columns = { plusOne: c.comparisons[0].choices[0] };
  expect(s.expression({ ...pair, columns }).selection.columns).toEqual(columns);
  expect(() => s.expression({ ...pair, columns: { plusOne: '?' } })).toThrow(/connected/);
});
