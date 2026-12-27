import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  type OrdinaryFamily,
  type OrdinaryExpression,
  type OrdinaryPolynomial,
  CyclotomicHalfPolynomial,
  CyclotomicNumber,
  Rational,
  q,
} from '../src/index.js';

function reload<T>(item: T) {
  const copy: unknown = JSON.parse(JSON.stringify(item));
  expect(copy).toStrictEqual(item);
  return item;
}

function terms(e: OrdinaryExpression) {
  if (e.value.kind !== 'generic') {
    throw new Error('Expected one phase sum');
  }
  return e.value.terms.items;
}

it('retains the five Tits pairs and split lifts separately from the full Ree boundary', () => {
  const p = ordinaryCharacterSelector({ kind: 'tits' });
  expect(p.field).toEqual({ kind: 'fixed', fieldSize: 2 });
  const rows = reload(p.characters()).items;
  const columns = reload(p.classes()).items;
  expect([rows.length, columns.length]).toEqual([22, 22]);
  const restricted = rows.filter((r) => r.marks.some((m) => m.kind === 'tits-constituent'));
  const split = columns.filter((c) => c.marks.some((m) => m.kind === 'tits-lift'));
  expect([restricted.length, split.length]).toEqual([10, 10]);
  // CTblLib 1.3.11 in the paired inverse convention of ree-f4-boundary.
  const pair = restricted.filter((r) => r.degree?.terms[0].coefficient.coefficients[0] === '26');
  expect(pair).toHaveLength(2);
  const lifts = split.filter(
    (c) => c.domain.kind === 'tits' && c.domain.parents[0].label === 'F4_(-1)',
  );
  expect(lifts).toHaveLength(2);
  for (const [i, r] of pair.entries()) {
    for (const [j, c] of lifts.entries()) {
      const selection = { characterId: r.id, classId: c.id };
      const e = reload(p.expression(selection));
      const v = ['-1', '1'][i ^ j];
      const expected = { order: 8, coefficients: ['0', v, '0', v] };
      expect(terms(e)[0].coefficient.terms).toEqual([{ twicePower: 0, coefficient: expected }]);
      expect(p.specialize(selection, { fieldSize: 2 }).a).toEqual(expected);
      expect(() => p.specialize(selection, { fieldSize: 8 })).toThrow(/two|2/);
    }
  }
}, 30000);

// Search a page at a time, just as the worker does. Domain IDs are
// bound to intrinsic lifts rather than to character table positions.
function select(
  read: (page: { offset: number; limit: number }) => {
    items: readonly OrdinaryFamily[];
    nextOffset: number | null;
  },
  predicate: (f: OrdinaryFamily) => boolean,
) {
  let offset: number | null = 0;
  while (offset !== null) {
    const page = read({ offset, limit: 100 });
    const match = page.items.find(predicate);
    if (match !== undefined) {
      return match;
    }
    offset = page.nextOffset;
  }
  throw new Error('Missing marked family');
}

function label(type: string, name: string) {
  return (x: OrdinaryFamily) =>
    x.domain.kind === 'exceptional-centre' && x.domain.centralizerType === type && x.label === name;
}

it('uses the adjoint and faithful twisted E6 cubic conventions at the same rational support', () => {
  const field = { kind: 'e6', form: 'twisted', characteristic: 2, qMod3: 2 } as const;
  const a = ordinaryCharacterSelector({ ...field, isogeny: 'adjoint' });
  const row = select(a.characters, label('E6', 'χ29'));
  const column = select(a.classes, (c) =>
    c.marks.some((m) => m.kind === 'e6-column' && m.determinant === 1),
  );
  const selection = { characterId: row.id, classId: column.id, characterChart: 0, classChart: 0 };
  const entry = reload(a.expression(selection));
  expect(entry.column.domain).toMatchObject({ componentOrder: 3 });
  expect(a.specialize(selection, { fieldSize: 2 }).a).toEqual({
    order: 3,
    coefficients: ['3', '8'],
  });
  const s = ordinaryCharacterSelector({ ...field, isogeny: 'simply-connected' });
  const r = select(
    s.characters,
    (x) =>
      x.domain.kind === 'exceptional-centre' &&
      x.domain.centralizerType === 'D4' &&
      x.domain.armOrder === 3 &&
      x.marks.some(
        (m) =>
          m.kind === 'e6-row' &&
          m.indices[0] === 0 &&
          m.centralExponent === 1 &&
          m.constituent === 0,
      ),
  );
  const c = select(s.classes, (x) =>
    x.marks.some((m) => m.kind === 'e6-column' && m.determinant === 1 && m.translation === 2),
  );
  const pair = { characterId: r.id, classId: c.id, classChart: 1, characterChart: 1 };
  const value = terms(reload(s.expression(pair)));
  expect(r.domain).toMatchObject({ cubic: { residue: 1, defaultChart: 1 } });
  // Reduce the affine phases modulo 1 on the entire q ≡ 2 branch.
  // No polynomial coefficient is specialized.
  let sum = new CyclotomicHalfPolynomial([]);
  for (const t of value) {
    if (t.phase.kind !== 'affine') {
      throw new Error('Expected a cubic phase');
    }
    const numerator = integral(t.phase.numerator[0][0]);
    const denominator = integral(t.phase.denominator);
    const e = numerator.mul(3).divExact(denominator);
    const z = CyclotomicNumber.rootOfUnity(3, Number(e.evaluate(2).toBigInt() % 3n));
    sum = sum.add(unpack(t.coefficient).scale(z));
  }
  expect(sum.toCanonical(3)).toEqual([[4, ['-1', '-1']]]);
  expect(s.specialize(pair, { fieldSize: 2 }).a.coefficients).toEqual(['-4', '-4']);
  expect(() => s.specialize({ ...pair, characterChart: 0 }, { fieldSize: 2 })).toThrow(/sector/);
  expect(() => s.expression({ ...pair, classId: column.id })).toThrow(/group/);
}, 120000);

it('preserves the two E7 affine chart choices and the independent cubic mark at two', () => {
  const g = ordinaryCharacterSelector({
    kind: 'e7',
    isogeny: 'adjoint',
    characteristic: 2,
    qMod3: 2,
  });
  const r = select(g.characters, label('E7', 'χ72'));
  const c = select(g.classes, label('A2+A5', '3,6@1'));
  expect(c.marks).toContainEqual({ kind: 'component', order: 3, exponent: 1 });
  const key = { characterId: r.id, classId: c.id };
  expect(() => g.expression(key)).toThrow(/chart/);
  const pair = { ...key, classChart: 0 };
  const e = reload(g.expression(pair));
  expect(terms(e).every((t) => t.phase.kind === 'affine')).toBe(true);
  expect(g.specialize(pair, { fieldSize: 2 }).a).toEqual({ order: 3, coefficients: ['3', '8'] });
  expect(() => g.specialize(pair, { fieldSize: 4 })).toThrow();
  expect(g.normalizer(c.id, { limit: 1 }).items).toHaveLength(1);
}, 120000);

// Convert an integral chart numerator or denominator to Z[q] and keep
// the coefficient in Q(sqrt(q),zeta) throughout the phase comparison.
function integral(p: OrdinaryPolynomial) {
  return p.terms.reduce((sum, { twicePower, coefficient }) => {
    expect(coefficient.order).toBe(1);
    return sum.add(q.pow(twicePower / 2).mul(BigInt(coefficient.coefficients[0])));
  }, q.sub(q));
}

function unpack(p: OrdinaryPolynomial) {
  let result = new CyclotomicHalfPolynomial([]);
  for (const { twicePower, coefficient } of p.terms) {
    const c = new CyclotomicNumber(
      coefficient.order,
      coefficient.coefficients.map((x) => {
        const [n, d = '1'] = x.split('/');
        return new Rational(BigInt(n), BigInt(d));
      }),
    );
    result = result.add(new CyclotomicHalfPolynomial([c], twicePower / 2));
  }
  return result;
}

it('pairs the independent CE6 digits with the odd involution sign', () => {
  const p = ordinaryCharacterSelector({
    kind: 'e6',
    form: 'split',
    characteristic: 0,
    qMod3: 1,
    isogeny: 'regular',
  });
  const r = select(
    p.characters,
    (x) =>
      x.domain.kind === 'exceptional-centre' &&
      x.domain.centralizerType === 'D4' &&
      x.domain.armOrder === 3 &&
      x.domain.componentOrder === 3 &&
      x.marks.some((m) => m.kind === 'e6-row' && m.centralExponent === 1 && m.indices[0] === 7),
  );
  const c = select(p.classes, (x) =>
    x.marks.some(
      (m) => m.kind === 'e6-column' && m.involution?.partition === '6' && m.involution.sign === 1,
    ),
  );
  expect([r.inputs[0].name, c.inputs[0].name]).toEqual(['kCentre', 'jCentre']);
  const pair = { characterId: r.id, classId: c.id, characterChart: 1, classChart: 0 };
  const list = terms(reload(p.expression(pair)));
  expect(list).toHaveLength(1);
  const { coefficient, phase } = list[0];
  expect(unpack(coefficient).scale(2)).toEqual(CyclotomicHalfPolynomial.of(q.pow(2).sub(1)));
  // Odd E6 paper §5. The central phase is (3k-1)l/(q-1).
  if (phase.kind !== 'affine') {
    throw new Error('Expected a central torus phase');
  }
  const d = integral(phase.denominator);
  expect(integral(phase.numerator[0][1]).mul(q.sub(1))).toEqual(d.neg());
  expect(integral(phase.numerator[1][1]).mul(q.sub(1))).toEqual(d.mul(3));
  expect(
    p.specialize(pair, { fieldSize: 7, character: [1], classCoordinates: [1] }).a.coefficients,
  ).toEqual(['0', '24']);
}, 120000);

it('keeps the regular Lang exponent on the simple E6 image in characteristic three', () => {
  const p = ordinaryCharacterSelector({
    kind: 'e6',
    form: 'split',
    isogeny: 'simple',
    characteristic: 0,
    qMod3: 0,
  });
  const r = select(p.characters, label('E6', 'χ29'));
  const c = select(p.classes, (x) =>
    x.marks.some((m) => m.kind === 'e6-column' && m.regular === 1),
  );
  const key = { characterId: r.id, classId: c.id };
  expect(p.field).toMatchObject({ characteristic: 3 });
  // Hetz Table 4.3 and Remark 4.1.22, (2ζ₃-ζ₃²)q³/3.
  const list = terms(p.expression(key));
  const sum = list.reduce(
    (acc, t) => acc.add(unpack(t.coefficient)),
    new CyclotomicHalfPolynomial([]),
  );
  expect(sum.toCanonical(3)).toEqual([[6, ['1/3', '1']]]);
  expect(p.specialize(key, { fieldSize: 3 }).a.coefficients).toEqual(['9', '27']);
}, 120000);
