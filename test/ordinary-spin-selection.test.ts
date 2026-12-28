import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  spinCayleyColumn,
  type OrdinaryFamily,
  type OrdinaryGroup,
  type OrdinaryPolynomial,
} from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

function realCoefficients(p: OrdinaryPolynomial) {
  return p.terms.map((t) => [t.twicePower / 2, t.coefficient.coefficients[0]]);
}

const base = { kind: 'spin', sector: 'unsplit', dimension: 6, qMod8: 3, form: 'split' } as const;

it('reopens the same symbolic families after a native orthogonal expansion reaches its budget', () => {
  const frame = { dimension: 5, form: 'split', qMod8: 3 } as const;
  const groups: OrdinaryGroup[] = [
    { kind: 'so-odd', rank: 2 },
    { kind: 'spin', ...frame },
    { kind: 'omega', ...frame },
    { kind: 'pomega', dimension: 6, form: 'split', characteristic: 2 },
    {
      kind: 'half-spin',
      dimension: 8,
      form: 'split',
      qMod8: 3,
      quotient: 0,
      volume: 1,
      coveringSign: -1,
    },
  ];
  for (const group of groups) {
    const limited = ordinaryCharacterSelector(group, { maximumTerms: 1 });
    const pair = {
      characterId: limited.characters({ limit: 1 }).items[0].id,
      classId: limited.classes({ limit: 1 }).items[0].id,
    };
    expect(() => limited.expression(pair, { limit: 1 })).toThrow(/maximumTerms/);
    const full = ordinaryCharacterSelector(group, { maximumTerms: 1000 });
    const page = full.expression(pair, { limit: 1 });
    expect(page).toEqual(ordinaryCharacterSelector(group).expression(pair, { limit: 1 }));
    expect(page.value).toMatchObject({ kind: 'generic', terms: { nextOffset: 1 } });
  }
});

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

it('identifies the two B₂ subregular classes from the multiplicity plane and keeps the Omega vector sector', () => {
  const group: OrdinaryGroup = { ...base, kind: 'omega', dimension: 5 };
  const s = ordinaryCharacterSelector(group);
  const rows = s.characters({ limit: 200 }).items;
  expect(rows.every((r) => r.series === 'vector')).toBe(true);
  const r = rows.find((r) => r.inputs.length === 0)!;
  const classes = s.classes({ limit: 300 }).items;
  for (const [det, name] of [
    [-1, '311(11)'],
    [1, '311(2)'],
  ] as const) {
    // The length-one plane is hyperbolic exactly at determinant −1 for q ≡ 3.
    const c = classes.find((x) =>
      x.marks.some(
        (m) => m.kind === 'cayley' && m.partition.join() === '3,1,1' && m.signs[1] === det,
      ),
    )!;
    expect(c.domain).toMatchObject({ connected: { plusOne: name } });
    expect(c.comparisons).toHaveLength(0);
    const pair = { characterId: r.id, classId: c.id };
    expect(s.nextComparison(pair)).toBeNull();
    expect(s.expression({ ...pair, columns: { plusOne: name } }).value).toEqual(
      s.expression(pair).value,
    );
    expect(() => s.expression({ ...pair, columns: { plusOne: '?' } })).toThrow(/connected/);
  }
  const fork = classes.find((c) =>
    c.marks.some((m) => m.kind === 'cayley' && m.eigenvalue === -1 && m.partition.join() === '2,2'),
  )!;
  expect(fork.domain).toMatchObject({ connected: { minusOne: '11,2' } });
  expect(s.nextComparison({ characterId: r.id, classId: fork.id })).toBeNull();
});

it('recovers the nonuniform Spin₉ pair on all unequal 531 signs from the primitive data alone', () => {
  const p = ordinaryCharacterSelector({ ...base, dimension: 9, sector: 'split' });
  const rows = p
    .characters({ limit: 5000 })
    .items.filter(
      (r) =>
        r.inputs.length === 0 &&
        r.marks.some(
          (m) =>
            m.kind === 'packet' && m.coveringSign === -1 && m.label.symbol.join('|') === '0,2|1',
        ),
    );
  expect(rows).toHaveLength(2);
  const columns = p.classes({ limit: 5000 }).items;
  // §22.7, Table 2.O9(3), lifts 117/119/121 of CTblLib.
  // The degree-1310400 pair sums to −36,36,−36. Its two negative
  // entries do not order the corresponding external columns.
  for (const [signs, label, sign] of [
    ['1,-1,-1', '531(2,11)', -1],
    ['-1,1,-1', '531(11,2)', 1],
    ['-1,-1,1', '531(2,2)', -1],
  ] as const) {
    const c = columns.find(
      (c) =>
        c.marks.some(
          (m) => m.kind === 'cayley' && m.partition.join() === '5,3,1' && m.signs.join() === signs,
        ) && c.marks.some((m) => m.kind === 'lift' && m.lift === 1),
    )!;
    expect(c.domain).toMatchObject({ connected: { plusOne: label } });
    for (const r of rows) {
      const pair = { characterId: r.id, classId: c.id };
      expect(p.nextComparison(pair)).toBeNull();
      const { value } = p.expression(pair);
      if (value.kind !== 'generic') {
        throw new Error('Expected a single field branch');
      }
      const [term] = value.terms.items;
      expect(value.terms.items).toHaveLength(1);
      expect(realCoefficients(term.coefficient)).toEqual([
        [2, String(-sign) + '/4'],
        [4, String(sign) + '/4'],
      ]);
      expect(p.specialize(pair, { fieldSize: 3 }).a.coefficients).toEqual([String(18 * sign)]);
    }
  }
}, 30000);

// Himstedt–Noeske, Remark 7.1(b), Theorem 7.2 and Table 5,
// via the isotropic line parabolic in orthogonal-character-values.md.
// With positive line d and negative chains of signs a,b, the ambient
// determinant is dab=1. The Witt sign is d and σ=a/d=b.
it('fixes the relative SO₅ cuspidal sign on both spinor norms in every residue', () => {
  for (const qMod8 of [1, 3, 5, 7] as const) {
    for (const target of [{ kind: 'omega' }, { kind: 'gspin' }] as const) {
      const p = ordinaryCharacterSelector({ ...target, qMod8, dimension: 5, form: 'split' });
      const row = p
        .characters({ limit: 250 })
        .items.find((r) =>
          r.marks.some(
            (m) =>
              m.kind === 'restriction' &&
              m.coveringSign === 1 &&
              'residual' in m.row &&
              m.row.residual?.rank === 2 &&
              m.row.residual.characterIndex === 5,
          ),
        );
      if (!row) {
        throw new Error('Missing the cuspidal row');
      }
      const columns = p
        .classes({ limit: 300 })
        .items.filter((c) =>
          c.marks.some(
            (m) => m.kind === 'cayley' && m.eigenvalue === -1 && m.partition.join() === '3,1',
          ),
        );
      let count = 4;
      if (target.kind === 'omega') {
        count = 3;
      }
      expect(columns).toHaveLength(count);
      for (const c of columns) {
        const minus = c.marks.find((m) => m.kind === 'cayley' && m.eigenvalue === -1);
        if (minus?.kind !== 'cayley') {
          throw new Error('Missing the negative primary');
        }
        const [a, b] = minus.signs;
        const epsilon = a * b;
        let minusOne = '2,2(11)';
        if (a === -1) {
          minusOne = '2,2(2)';
        }
        expect(c.domain).toMatchObject({ connected: { plusOne: '1', minusOne } });
        const pair = { characterId: row.id, classId: c.id };
        const { value } = p.expression(pair);
        if (value.kind !== 'generic') {
          throw new Error('Expected a single residue');
        }
        expect(value.terms.items).toHaveLength(1);
        expect(realCoefficients(value.terms.items[0].coefficient)).toEqual([
          [0, String(-epsilon) + '/2'],
          [1, String(b) + '/2'],
        ]);
      }
    }
  }
});

it('checks the B₂ column orientation against the split flag count in Chevie.jl in every residue', () => {
  const oracle = requiredFixture(
    readFixture(
      'classical-bc.json',
      new URL('./fixtures/oracles/classical-bc.json', import.meta.url),
    ).cases.find((c) => c.family === 'pso' && c.dimension === 5 && c.fieldSize === 'symbolic'),
  );
  // Above the bottom line there are q+1 flags. Each isotropic line
  // of the multiplicity plane contributes q other fixed flags.
  for (const r of [1, 3, 5, 7] as const) {
    for (const a of [1, -1] as const) {
      for (const b of [1, -1] as const) {
        const { unipotentLabel } = spinCayleyColumn({ partition: [3, 1, 1], signs: [a, b] }, r);
        const count = 2 + b * (-1) ** ((r - 1) / 2);
        const index = oracle.columnNames.indexOf(unipotentLabel);
        expect(oracle.green[0][index]).toEqual([
          [0, '1', '0'],
          [1, String(count), '0'],
        ]);
      }
    }
  }
  expect(() => spinCayleyColumn({ partition: [3, 1, 1], signs: [1] }, 5)).toThrow(/primitive/);
});
