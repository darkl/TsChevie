import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  reeF4Catalog,
  splitF4OrdinaryCatalog,
  type OrdinaryExpression,
  type OrdinaryFamily,
  type OrdinaryPolynomial,
} from '../src/index.js';

function terms(result: OrdinaryExpression) {
  const decoded: unknown = JSON.parse(JSON.stringify(result));
  expect(decoded).toStrictEqual(result);
  if (result.value.kind !== 'generic') {
    throw new Error('Expected a single marked torus expression');
  }
  return result.value.terms;
}

function coefficients(p: OrdinaryPolynomial) {
  return p.terms.map(({ twicePower, coefficient: c }) => [twicePower, ...c.coefficients]);
}

function family(series: string, label: string) {
  return (f: OrdinaryFamily) => f.series === series && f.label === label;
}

it('offers the nine split F₄ residues and both parity choices for each Ree group', () => {
  const choices = ordinarySelectionGroups().map((x) => x.group);
  expect(choices.flatMap((g) => (g.kind === 'f4' ? [g.qMod12] : []))).toEqual([
    1, 2, 3, 4, 5, 7, 8, 9, 11,
  ]);
  for (const k of ['ree-f4', 'ree-g2'] as const) {
    expect(choices.flatMap((g) => (g.kind === k ? [g.mParity] : []))).toEqual([0, 1]);
  }
});

it('orders the small Ree classes using pinned B(1), including the Q=3 boundary', () => {
  for (const mParity of [0, 1] as const) {
    const s = ordinaryCharacterSelector({ kind: 'ree-g2', mParity });
    const rows = s.characters().items,
      classes = s.classes().items;
    expect(s.field).toEqual({ kind: 'ree-g2', mParity });
    expect(rows).toHaveLength(14);
    expect(classes).toHaveLength(14);
    const t = classes.find((x) => x.label === 'T')!;
    expect(t.marks).toEqual([{ kind: 'T', sign: 1 }]);
    expect(classes.find((x) => x.label === 'JT^-1')!.marks).toEqual([{ kind: 'JT', sign: -1 }]);
    expect(classes.find((x) => x.label === 'YT')!.marks).toEqual([{ kind: 'Y', exponent: 1 }]);
    const pair = { characterId: rows.find((x) => x.label === 'xi6')!.id, classId: t.id };
    // ξ₆(B(1)) = −3^m(1 + (−1)^m i√Q)/2, in the twelfth cyclotomic field.
    const a = terms(s.expression(pair)).items[0].coefficient;
    const sign = mParity === 0 ? 1 : -1;
    expect(coefficients(a)).toEqual([
      [1, '0', '-1/3', '0', '1/6'],
      [2, sign + '/6', '0', String(-sign) + '/3', '0'],
    ]);
    const point = { fieldSize: mParity === 0 ? 3 : 27 };
    expect(s.specialize(pair, point).a.coefficients).toEqual(
      mParity === 0 ? ['0', '0', '-1', '0'] : ['-6', '0', '9', '0'],
    );
    const eta = rows.find((r) => r.label === 'etaS')!;
    expect(eta.inputs).toHaveLength(2);
    if (eta.domain.kind !== 'cyclic' || eta.domain.excludedStep === undefined) {
      throw new Error('Expected the excluded step of the binary Ree torus');
    }
    expect(eta.domain.actions).toHaveLength(6);
    expect(coefficients(eta.domain.excludedStep)).toEqual([
      [0, '1/4'],
      [2, '1/4'],
    ]);
    const atJ = { characterId: eta.id, classId: classes.find((c) => c.label === 'J')!.id };
    const at = (k: number) => s.specialize(atJ, { ...point, character: [k, 0] });
    if (mParity === 1) {
      expect(at(1).a.coefficients).toEqual(['-26']);
      expect(at(2).a.coefficients).toEqual(['78']);
      expect(() => at(7)).toThrow();
    } else {
      expect(() => at(1)).toThrow();
    }
  }
});

it('transports a Suzuki return to the field-size variable, preserving its signed mixed phases', () => {
  const s = ordinaryCharacterSelector({ kind: 'ree-f4', mParity: 1 });
  const r = s.characters({ limit: 64 }).items,
    c = s.classes({ limit: 64 }).items;
  expect(r).toHaveLength(51);
  expect(c).toHaveLength(51);
  const a = r.find(family('8:Suzuki', '+'))!,
    b = c.find(family('8:Suzuki', '+'))!;
  expect(b.marks).toEqual([{ kind: 'suzuki', sign: 1 }]);
  expect(c.find(family('5:SU3', 'regular:2'))!.marks).toEqual([
    { kind: 'component', order: 3, exponent: 2 },
  ]);
  if (a.domain.kind !== 'root-torus') {
    throw new Error('Expected a rational subtorus chart');
  }
  expect(a.domain.powers?.map(coefficients)).toEqual([
    [[0, '1']],
    [[0, '-1']],
    [[2, '1']],
    [[2, '-1']],
  ]);
  // The lattice polynomial 2t²−2t+1 becomes Q+1−√(2Q).
  expect(coefficients(a.domain.chart.denominator)).toEqual([
    [0, '1'],
    [1, '0', '-1', '0', '1'],
    [2, '1'],
  ]);
  const pair = { characterId: a.id, classId: b.id };
  const first = terms(s.expression(pair, { limit: 4 }));
  expect(first.nextOffset).toBe(4);
  expect(coefficients(first.items[0].coefficient)).toEqual([[0, '1/16']]);
  const point = { fieldSize: 8, character: [1], classCoordinates: [1] };
  const z = s.specialize(pair, point);
  expect(z.a.order).toBe(40);
  expect(z.a.coefficients).toEqual(Array<string>(16).fill('0').fill('-2', 10, 11));
  expect(() => s.specialize(pair, { ...point, fieldSize: 32 })).toThrow(/parity/);
  expect(() => s.specialize(pair, { ...point, character: [0] })).toThrow();
  const native = reeF4Catalog({ mParity: 1 });
  for (const side of [r, c]) {
    const domain = side.find(family('11:torus', '1'))!.domain;
    if (domain.kind !== 'root-torus') {
      throw new Error('Expected a regular Ree torus');
    }
    const d = side === r ? native.series : native.semisimple;
    const matrices = d.find((x) => x.type === 11)!.charts[0].torus.actions;
    expect(domain.actions).toEqual(
      matrices.map((m) => m.map((row, i) => row.map((x, j) => String(side === r ? m[j][i] : x)))),
    );
  }
});

it('uses the Spin₉ flag sign and Smith marks in the split F₄ catalog', () => {
  const s = ordinaryCharacterSelector({ kind: 'f4', qMod12: 3 });
  expect(s.field).toEqual({
    kind: 'prime-power',
    characteristic: 3,
    residues: [{ modulus: 12, residue: 3 }],
  });
  const r = s.characters({ limit: 500 }).items,
    c = s.classes({ limit: 500 }).items;
  const a = r.find(family('1.2.3.13:1', 'B2:1.1'))!,
    b = c.find(family('0.1.2.15:1', '531(z)'))!;
  expect(b.marks).toContainEqual({ kind: 'split-flag', sign: -1 });
  const pair = { characterId: a.id, classId: b.id };
  const x = terms(s.expression(pair));
  expect(x.items.map((t) => t.phase.kind)).toEqual(['affine', 'affine', 'affine']);
  expect(coefficients(x.items[1].coefficient)).toEqual([[4, '1/4']]);
  expect(s.specialize(pair, { fieldSize: 3 }).a.coefficients).toEqual(['-36']);
  const orbit = c.filter((x) => x.marks.some((m) => m.kind === 'four-cycle'));
  expect(orbit.map((x) => x.marks.find((m) => m.kind === 'four-cycle')?.squareComponent)).toEqual([
    '1',
    'rotation',
    'r²',
    'rotation',
  ]);
  const target = orbit[1];
  if (target.domain.kind !== 'smith') {
    throw new Error('Expected marked Smith charts');
  }
  expect(target.domain.charts.map((x) => x.mark)).toEqual([1, 3]);
  const mixed = { characterId: a.id, classId: target.id };
  expect(() => s.expression(mixed)).toThrow(/chart/);
  expect(() => s.expression({ ...mixed, classChart: 3 })).toThrow(/chart/);
  const g = splitF4OrdinaryCatalog({ qMod12: 3 });
  const native = g.characterFamily(a.series, a.label);
  for (const [classChart, mark] of [1, 3].entries()) {
    const entry = { ...mixed, classChart };
    const reference = native.expression(g.classFamily(target.series, target.label), {
      classMark: mark,
    });
    expect(s.specialize(entry, { fieldSize: 3 }).a).toEqual(reference.specialize(3).a.toJSON());
    expect(terms(s.expression(entry)).items.map((x) => coefficients(x.coefficient))).toEqual(
      reference.terms.map(({ coefficient: p }) =>
        p.coefficients.flatMap((x, i) =>
          x.isZero ? [] : [[2 * p.valuation + i, ...x.toJSON().coefficients]],
        ),
      ),
    );
  }
  expect(s.normalizer(target.id, { limit: 1 }).items).toHaveLength(1);
});
