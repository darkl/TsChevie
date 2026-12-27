import { expect, it } from 'vitest';
import {
  ordinarySelectionGroups,
  ordinaryCharacterSelector,
  type OrdinaryPolynomial,
} from '../src/index.js';

function reload<T>(data: T): T {
  const result: unknown = JSON.parse(JSON.stringify(data));
  expect(result).toStrictEqual(data);
  return result as T;
}

function real(poly: OrdinaryPolynomial) {
  return poly.terms.map((t) => [t.twicePower, t.coefficient.coefficients]);
}

const menu = ordinarySelectionGroups();
// Opening every field branch in a cold worker includes the initial E₇ Weyl
// and Green computations, even though the request reads only one family.
const openingTimeout = new Map<string, number>([
  ['e7', 240000],
  ['triality', 30000],
]);
for (const kind of new Set(menu.map((c) => c.group.kind))) {
  it(
    'round-trips the first pages of every ' + kind + ' branch',
    () => {
      for (const choice of menu.filter((c) => c.group.kind === kind)) {
        const selector = ordinaryCharacterSelector(reload(choice.group));
        expect(selector.field).toEqual(choice.field);
        expect(reload(selector.classes({ limit: 1 })).items).toHaveLength(1);
        expect(reload(selector.characters({ limit: 1 })).items).toHaveLength(1);
      }
    },
    openingTimeout.get(kind),
  );
}

it('discovers the group branches and rejects stale group options', () => {
  const choices = reload(menu);
  expect(new Set(choices.map((c) => c.id)).size).toBe(choices.length);
  expect(choices.filter((c) => c.group.kind === 'e8')).toHaveLength(26);

  // A worker may receive stale branch inputs from the preceding group.
  const stale = { kind: 'gl', dimension: 1, qMod4: 3 } as const;
  expect(() => ordinaryCharacterSelector(stale)).toThrow(/qMod4/);
  expect(choices.find((c) => c.group.kind === 'gl')?.size).toMatchObject({
    key: 'dimension',
    minimum: 1,
  });
  expect(() =>
    ordinaryCharacterSelector({
      kind: 'spin',
      dimension: 5,
      form: 'nonsplit',
      sector: 'unsplit',
      qMod8: 3,
    }),
  ).toThrow(/form/);
});

it('prepares GL primary and dual spectra, orbit capacities and the two principal phases without q', () => {
  const group = { kind: 'gl', dimension: 2 } as const;
  const picker = ordinaryCharacterSelector(group);
  const first = reload(picker.classes({ limit: 1 }));
  expect(first.nextOffset).toBe(1);
  const column = first.items[0],
    row = picker.characters().items[0];
  expect(column.label).toBe('1:[1] | 1:[1]');
  expect(column.capacities[0].required).toBe(2);
  expect(real(column.capacities[0].available)).toEqual([
    [0, ['-1']],
    [2, ['1']],
  ]);
  expect(real(row.multiplicity)).toEqual([
    [0, ['1']],
    [2, ['-3/2']],
    [4, ['1/2']],
  ]);
  const pair = reload({ characterId: row.id, classId: column.id });
  const formula = reload(ordinaryCharacterSelector(group).expression(pair));
  expect(formula.character.inputs.map((x) => x.name)).toEqual(['k1', 'k2']);
  expect(formula.column.inputs.map((x) => x.name)).toEqual(['x1', 'x2']);
  expect(formula.characterConditions).toContainEqual({
    kind: 'distinct-dual-orbits',
    left: 0,
    right: 1,
  });
  expect(formula.classConditions.some((c) => c.kind === 'not-equal')).toBe(true);
  const head = picker.expression(pair, { limit: 1 }).value;
  if (head.kind === 'generic') {
    expect(head.terms.nextOffset).toBe(1);
  }
  const value = formula.value;
  if (value.kind !== 'generic') {
    throw new Error('Expected unrestricted principal series');
  }
  expect(value.terms.items.map((t) => real(t.coefficient))).toEqual([[[0, ['1']]], [[0, ['1']]]]);
  expect(value.terms.items.map((t) => t.phase.kind)).toEqual(['eigenvalues', 'eigenvalues']);
  const point = { fieldSize: '5', character: ['0', '1'], eigenvalues: { x1: '0', x2: '1/2' } };
  expect(reload(picker.specialize(pair, point)).a.coefficients).toEqual(['0']);
  expect(() => picker.specialize(pair, { ...point, character: [1, 1] })).toThrow();
  expect(() => picker.specialize(pair, { ...point, eigenvalues: { x1: 0, x2: 0 } })).toThrow();
  expect(() => picker.specialize(pair, { ...point, fieldSize: 2 ** 54 })).toThrow(/safe/);
  expect(() => picker.expression({ ...pair, classId: row.id })).toThrow(/class/);
  const u = ordinaryCharacterSelector({ kind: 'gu', dimension: 2 });
  expect(() => u.expression(pair)).toThrow(/group|belong/);
  expect(() => picker.classes({ limit: 0 })).toThrow(/limit/);
});

it('keeps unitary norm constraints, exact large exponents and the zero supply at small fields', () => {
  const u = ordinaryCharacterSelector({ kind: 'gu', dimension: 1 });
  const row = u.characters().items[0],
    column = u.classes().items[0];
  const pair = { characterId: row.id, classId: column.id };
  expect(real(row.multiplicity)).toEqual([
    [0, ['1']],
    [2, ['1']],
  ]);
  expect(reload(column.inputs[0])).toMatchObject({
    kind: 'eigenvalue',
    element: { constraints: [{ kind: 'norm', fromDegree: 2, toDegree: 1 }] },
  });
  const point = { fieldSize: 3, character: ['9007199254740993'], eigenvalues: { x1: '1/4' } };
  expect(u.specialize(pair, point).a).toEqual({ order: 4, coefficients: ['0', '1'] });
  expect(() => u.specialize(pair, { ...point, eigenvalues: { x1: '1/3' } })).toThrow();
  const split = ordinaryCharacterSelector({ kind: 'gl', dimension: 5 }).classes({ limit: 1 })
    .items[0];
  expect(split.capacities[0].required).toBe(5);
});

it('distinguishes the two Suzuki rows at Q=2 and the plane outer extensions', () => {
  const s = ordinaryCharacterSelector({ kind: 'suzuki' });
  const classId = s.classes().items.find((c) => c.label === '+')!.id;
  const values = s
    .characters()
    .items.filter((r) => ['+', '-'].includes(r.label))
    .map((r) => s.specialize({ classId, characterId: r.id }, { fieldSize: 2 }).a);
  expect(values).toEqual([
    { order: 8, coefficients: ['0', '0', '1', '0'] },
    { order: 8, coefficients: ['0', '0', '-1', '0'] },
  ]);
  const plane = ordinaryCharacterSelector({
    kind: 'plane',
    form: 'nonsplit',
    group: 'O',
    qMod4: 3,
  });
  const outer = plane.classes().items.find((c) => c.label === 'outer')!;
  const row = plane.characters().items.find((r) => r.label === '-')!;
  const pair = { classId: outer.id, characterId: row.id };
  expect(reload(plane.expression(pair)).value.kind).toBe('generic');
  expect(
    plane.specialize(pair, { fieldSize: 3, character: [0], classCoordinates: [0] }).a.coefficients,
  ).toEqual(['-1']);
  expect(() =>
    plane.specialize(pair, { fieldSize: 5, character: [0], classCoordinates: [0] }),
  ).toThrow();
});

it('orders split G₂ by product sign and retains the full torus exclusion data', () => {
  const g = ordinaryCharacterSelector({ kind: 'g2', characteristic: 0, qMod3: 1 });
  expect(g.field).toEqual({
    kind: 'prime-power',
    characteristic: 'above-three',
    residues: [{ modulus: 3, residue: 1 }],
  });
  const rows = g.characters({ limit: 100 }).items;
  const characterId = rows.find((r) => r.series === 'G2' && r.label === 'phi2,1')!.id;
  const cols = reload(g.classes({ limit: 100 })).items;
  for (const sign of [1, -1]) {
    const c = cols.find((c) =>
      c.marks.some((m) => m.kind === 'involution' && m.productSign === sign),
    )!;
    const pair = { characterId, classId: c.id };
    const { value } = reload(g.expression(pair));
    if (value.kind !== 'generic') {
      throw new Error('Expected a single symbolic formula');
    }
    expect(real(value.terms.items[0].coefficient)).toEqual([
      [0, ['1/2']],
      [2, [sign + '/2']],
    ]);
    expect(g.specialize(pair, { fieldSize: 13 }).a.coefficients).toEqual([
      String((1 + sign * 13) / 2),
    ]);
    expect(() => g.specialize(pair, { fieldSize: 11 })).toThrow();
  }
  const regular = cols.find((c) => c.series === 'T:A0')!;
  if (regular.domain.kind !== 'root-torus') {
    throw new Error('Expected torus chart');
  }
  expect(regular.domain.exclusions.length).toBeGreaterThan(0);
  expect(regular.inputs).toHaveLength(2);
  const dual = rows.find((r) => r.series === 'T:A0')!;
  const free = { classId: regular.id, characterId: dual.id };
  function terms(offset: number, limit: number) {
    const result = g.expression(free, { offset, limit }).value;
    if (result.kind !== 'generic') {
      throw new Error('Expected the Weyl sum');
    }
    return result.terms.items;
  }
  const all = terms(0, 20);
  expect(all).toHaveLength(12);
  expect([...terms(0, 5), ...terms(5, 5), ...terms(10, 5)]).toEqual(all);
  expect(terms(2, 3)).toEqual(all.slice(2, 5));
});

it('browses odd E₈ Springer marks before computing Green matrices', () => {
  const p = ordinaryCharacterSelector({ kind: 'e8', qMod60: 7 });
  expect(p.classes({ limit: 1 }).items[0].domain.kind).toBe('affine');
  expect(p.characters({ limit: 1 }).items[0].label).toBe('χ1');
});
it('pages the actual E₈ catalogs and replays the ambient degree without a table', () => {
  const data = ordinaryCharacterSelector({ kind: 'e8', qMod15: 2 });
  const rows = reload(data.characters({ limit: 2 }));
  expect(rows.nextOffset).toBe(2);
  expect(data.characters({ offset: 1, limit: 1 }).items[0]).toEqual(rows.items[1]);
  const identity = reload(data.classes({ limit: 1 })).items[0];
  const first = rows.items[0];
  expect(first.label).toBe('χ1');
  expect(identity.domain.kind).toBe('affine');
  expect(data.normalizer(identity.id, { limit: 1 }).items).toHaveLength(1);
  const pair = { characterId: first.id, classId: identity.id };
  const formula = reload(data.expression(pair, { limit: 1 }));
  if (formula.value.kind !== 'generic') {
    throw new Error('Expected an affine term');
  }
  const term = formula.value.terms.items[0];
  expect(term.phase.kind).toBe('affine');
  expect(term.coefficient).toEqual(formula.degree);
  expect(data.specialize(pair, { fieldSize: 2 }).a.coefficients).toEqual(['1']);
  expect(() => data.specialize(pair, { fieldSize: 4 })).toThrow();
  const isolated = data.classes({ offset: 146, limit: 113 }).items;
  const cubic = isolated.find((c) => c.label === 'u21,3@1')!;
  const row = data.characters({ offset: 67, limit: 1 }).items[0];
  expect(cubic.marks).toContainEqual({ kind: 'component', order: 3, exponent: 1 });
  const marked = { classId: cubic.id, characterId: row.id, classChart: 0 };
  expect(data.specialize(marked, { fieldSize: 2 }).a.coefficients).toEqual(['-2']);
  expect(() => data.expression({ ...marked, classChart: 999 })).toThrow(/chart/);

  // One-based E82cl.g positions with unique centralizer orders. On the
  // semisimple elements the Steinberg sign and power come from the split
  // rank and positive roots of ²E₆·²A₂, ²A₄(q²), ²A₈ respectively.
  for (const [column, power, sign, value, mixed] of [
    [147, 39, '-1', '1936', '1940'],
    [247, 20, '1', '0', '0'],
    [258, 36, '1', '-170', '86'],
  ] as const) {
    for (const [offset, expected] of [value, mixed].entries()) {
      const c = isolated[column + offset - 147];
      const request = { characterId: row.id, classId: c.id, classChart: 0 };
      expect(data.multiplicity(c.id, 2)).toBe('1');
      expect(data.specialize(request, { fieldSize: 2 }).a.coefficients).toEqual([expected]);
      const st = data.expression({ ...request, characterId: rows.items[1].id }).value;
      if (st.kind !== 'generic') {
        throw new Error('Expected the isolated Steinberg expression');
      }
      expect(st.terms.nextOffset).toBeNull();
      if (offset === 0) {
        expect(st.terms.items.map((t) => real(t.coefficient))).toEqual([[[2 * power, [sign]]]]);
      } else {
        expect(st.terms.items).toEqual([]);
      }
    }
  }
}, 300000);

it('keeps both ordered Weil constituents on each rational Sp₂ transvection', () => {
  const s = ordinaryCharacterSelector({ kind: 'sp', rank: 1, characteristic: 0 });
  const split = s
    .characters({ limit: 32 })
    .items.filter((r) =>
      r.marks.some(
        (m) =>
          m.kind === 'symbol' &&
          m.negative.length === 2 &&
          m.negative[0].length === 1 &&
          m.negative[1].length === 1,
      ),
    );
  expect(split).toHaveLength(2);
  expect(split[0].id).not.toBe(split[1].id);
  for (const [j, label] of ['2(11)', '2(2)'].entries()) {
    const col = s
      .classes()
      .items.find((c) =>
        c.marks.some((m) => m.kind === 'block' && m.sign === 1 && m.label === label),
      )!;
    for (const [i, r] of split.entries()) {
      const pair = { classId: col.id, characterId: r.id };
      const value = reload(s.expression(pair)).value;
      if (value.kind !== 'cases') {
        throw new Error('Expected the two residue classes');
      }
      expect(value.branches.map((b) => b.condition)).toMatchObject([
        { residue: 1 },
        { residue: 3 },
      ]);
      const sign = (-1) ** (1 + i + j);
      const term = value.branches[1].terms.items[0].coefficient;
      expect(real(term)).toEqual([
        [0, ['1/2']],
        [1, ['0', sign + '/2']],
      ]);
      expect(s.specialize(pair, { fieldSize: 3 })).toMatchObject({
        radicand: '3',
        b: { order: 4, coefficients: ['0', sign + '/2'] },
      });
    }
  }
});

it('generates the reciprocal spectra with the same symbolic mass as the Jordan classes', () => {
  for (const group of [
    { kind: 'sp', rank: 2, characteristic: 0 },
    { kind: 'sp', rank: 2, characteristic: 2 },
    { kind: 'so-odd', rank: 2 },
  ] as const) {
    const s = ordinaryCharacterSelector(group);
    const rows = s.characters({ limit: 300 }).items,
      cols = s.classes({ limit: 300 }).items;
    function total(values: readonly { multiplicity: OrdinaryPolynomial }[]) {
      const result = [0n, 0n, 0n];
      for (const v of values) {
        for (const { coefficient, twicePower } of v.multiplicity.terms) {
          const [n, d = '1'] = coefficient.coefficients[0].split('/');
          result[twicePower / 2] += (8n * BigInt(n)) / BigInt(d);
        }
      }
      return result;
    }
    expect(total(rows)).toEqual(total(cols));
    const r = rows.find((r) => r.inputs.length === 2)!;
    const c = cols.find(
      (c) => c.domain.kind === 'primary' && c.domain.slots[0]?.sign === -1 && c.inputs.length === 1,
    )!;
    const formula = reload(s.expression({ characterId: r.id, classId: c.id }));
    expect(formula.column.inputs[0]).toMatchObject({
      kind: 'eigenvalue',
      element: { constraints: [{ kind: 'norm' }] },
    });
    expect(formula.characterConditions).toContainEqual({
      kind: 'distinct-dual-orbits',
      left: 0,
      right: 1,
    });
  }
});
