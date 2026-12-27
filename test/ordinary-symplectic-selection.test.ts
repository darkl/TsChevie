import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  Rational,
  RationalLaurentPolynomial,
  type SymbolRows,
  type OrdinaryValue,
  q,
  type OrdinaryFamily,
  type OrdinaryPolynomial,
} from '../src/index.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';
import {
  rationalValue,
  valueProduct,
} from '../src/unipotent/green/factorization/GreenPolynomials.js';

function rationalPolynomial(p: OrdinaryPolynomial) {
  return polynomialCombination(
    p.terms.map(({ twicePower, coefficient }) => {
      if (coefficient.order !== 1 || twicePower % 2 !== 0) {
        throw new Error('Expected a polynomial over Q');
      }
      const [n, d = '1'] = coefficient.coefficients[0].split('/');
      return [q.pow(twicePower / 2), new Rational(BigInt(n), BigInt(d))] as const;
    }),
  );
}

function count(list: readonly OrdinaryFamily[]) {
  return polynomialCombination(list.map((x) => [rationalPolynomial(x.multiplicity), 1]));
}

const variants = ['gsp', 'psp', 'pgsp'] as const;
const branches = [
  { characteristic: 2 },
  { characteristic: 0, qMod4: 1 },
  { characteristic: 0, qMod4: 3 },
] as const;

it('lists even and both odd residue branches for each quotient and similitude', () => {
  for (const kind of variants) {
    expect(ordinarySelectionGroups().filter((c) => c.group.kind === kind)).toHaveLength(3);
  }
  const stale = { kind: 'pgsp', characteristic: 2, qMod4: 1, rank: 1 } as const;
  expect(() => ordinaryCharacterSelector(stale)).toThrow(/odd|residue/);
});

for (const kind of variants) {
  it.each(branches)(
    'matches symbolic ' + kind + ' row and class counts and the degree mass on %j',
    (branch) => {
      for (const rank of [2, 3]) {
        const picker = ordinaryCharacterSelector({ kind, rank, ...branch });
        const { items: rows, nextOffset } = picker.characters({ limit: 2000 });
        const { items: columns, nextOffset: more } = picker.classes({ limit: 2000 });
        expect([nextOffset, more]).toEqual([null, null]);
        const total = count(columns);
        expect(rationalValue(count(rows)).equals(total)).toBe(true);
        // Independent Jordan inventory and fixed-multiplier checks in symplectic-series-audit.
        const i = rank - 2;
        if (branch.characteristic === 2) {
          expect(total.evaluate(2).toBigInt()).toEqual([11n, 30n][i]);
        } else if (branch.qMod4 === 3) {
          expect(total.evaluate(3).toBigInt()).toEqual(
            { psp: [20n, 74n], gsp: [38n, 138n], pgsp: [25n, 76n] }[kind][i],
          );
          if (kind === 'pgsp') {
            const outer = columns.filter(
              (c) =>
                c.domain.kind === 'symplectic-class' &&
                c.domain.multiplierSquareClass === 'nonsquare',
            );
            expect(count(outer).evaluate(3).toBigInt()).toEqual([10n, 26n][i]);
          }
        }
        if (rank === 2) {
          const identity = columns.find(
            (c) =>
              c.domain.kind === 'symplectic-class' &&
              c.domain.selfDual.length === 1 &&
              c.domain.selfDual[0].unipotentLabel === '1111',
          )!;
          const order = q.pow(4).mul(q.pow(2).sub(1)).mul(q.pow(4).sub(1));
          let expected = order;
          if (kind === 'gsp') {
            expected = expected.mul(q.sub(1));
          }
          const index = 1 + Number(kind === 'psp' && branch.characteristic === 0);
          const mass = polynomialCombination(
            rows.map((row) => {
              const degree = rationalPolynomial(
                picker.expression({ characterId: row.id, classId: identity.id }).degree,
              );
              return [
                valueProduct([degree, degree, rationalPolynomial(row.multiplicity)]),
                index,
              ] as const;
            }),
          );
          expect(String(mass)).toBe(String(expected));
          expect(
            polynomialCombination([[rationalPolynomial(identity.centralizerOrder!), index]]).equals(
              expected,
            ),
          ).toBe(true);
        }
      }
    },
  );
}

it('separates the two projective D2 extensions on the exchanged Sp2(q²) support', () => {
  const picker = ordinaryCharacterSelector({ kind: 'pgsp', rank: 2, characteristic: 0, qMod4: 3 });
  const rows = picker
    .characters({ limit: 100 })
    .items.filter(
      (row) =>
        row.domain.kind === 'symplectic-dual' &&
        row.domain.negative?.rank === 2 &&
        row.domain.negative.degenerate,
    );
  expect(rows).toHaveLength(2);
  const col = picker
    .classes({ limit: 100 })
    .items.find(
      (c) =>
        c.domain.kind === 'symplectic-class' &&
        c.domain.selfDual[0]?.root === 'exchanged' &&
        c.domain.selfDual[0].unipotentLabel === '11',
    )!;
  const data = { fieldSize: 3, eigenvalues: { mu: '1/2', rho: '1/4' } };
  expect(
    rows
      .map((r) => {
        const pair = { characterId: r.id, classId: col.id };
        const f = picker.expression(pair);
        const copy: unknown = JSON.parse(JSON.stringify(f));
        expect(copy).toStrictEqual(f);
        expect(r.inputs).toHaveLength(0);
        expect(String(rationalPolynomial(f.degree))).toBe('q^3 + q');
        return picker.specialize(pair, data).a.coefficients[0];
      })
      .sort(),
  ).toEqual(['-10', '10']); // U4(2).2, GAP3 rows 15,16.
});

function terms(value: OrdinaryValue) {
  if (value.kind !== 'generic') {
    throw new Error('The catalog has already selected the field residue');
  }
  return value.terms.items;
}

function atSymbol(
  rows: readonly OrdinaryFamily[],
  slot: 'positive' | 'negative',
  symbol: SymbolRows,
) {
  return rows.find(
    (x) =>
      x.domain.kind === 'symplectic-dual' &&
      x.domain.slots.length === 0 &&
      x.marks.some(
        (m) => m.kind === 'symbol' && JSON.stringify(m[slot]) === JSON.stringify(symbol),
      ),
  )!;
}

it('keeps both ordered Weil rows on both rational transvections in PSp', () => {
  const p = ordinaryCharacterSelector({ kind: 'psp', rank: 2, characteristic: 0, qMod4: 1 });
  const rows = p.characters({ limit: 100 }).items;
  for (const [i, symbol] of (
    [
      [[2], [0]],
      [[0], [2]],
    ] as const
  ).entries()) {
    const row = atSymbol(rows, 'negative', symbol);
    for (const [j, label] of ['211(11)', '211(2)'].entries()) {
      const col = p.classes({ limit: 99 }).items.find((c) => c.label.endsWith('plus ' + label))!;
      const pair = { characterId: row.id, classId: col.id };
      const value = terms(p.expression(pair).value);
      expect(value).toHaveLength(1);
      const parts = value[0].coefficient.terms.map((t) => [
        t.twicePower,
        t.coefficient.coefficients[0],
      ]);
      const sign = ['1/2', '-1/2'][i ^ j];
      expect(parts).toEqual([
        [0, '1/2'],
        [3, sign],
      ]);
      expect(p.specialize(pair, { fieldSize: 9 }).a.coefficients).toEqual([['14', '-13'][i ^ j]]);
      expect(() => p.specialize(pair, { fieldSize: 3 })).toThrow(/residue/);
    }
  }
});

it('transports a norm return and the shared multiplier to both PGSp solutions', () => {
  const field = { characteristic: 0, qMod4: 3, rank: 1 } as const;
  const p = ordinaryCharacterSelector({ kind: 'pgsp', ...field });
  const g = ordinaryCharacterSelector({ kind: 'gsp', ...field });
  const outer = (x: OrdinaryFamily) =>
    x.domain.kind === 'symplectic-class' &&
    x.domain.multiplierSquareClass === 'nonsquare' &&
    x.domain.slots[0]?.sign === -1;
  const c = p.classes().items.find(outer)!;
  const gc = g.classes().items.find(outer)!;
  const torus = (x: OrdinaryFamily) =>
    x.domain.kind === 'symplectic-dual' && x.domain.slots[0]?.sign === -1;
  const [a, b] = p.characters().items.filter(torus);
  const r = g.characters().items.find(torus)!;
  expect(c.inputs[1]).toMatchObject({
    kind: 'eigenvalue',
    name: 'x1',
    element: { constraints: [{ kind: 'norm', equals: { name: 'mu' } }] },
  });
  expect(c.domain).toMatchObject({ tracePairs: [[{ name: 'x1' }, { kind: 'product' }]] });
  expect(a.domain).toMatchObject({ slots: [{ quadratic: 1, multiplierPower: 1 }], weights: [1] });
  // Primitive even exponents on the negative torus, q = 3 mod 4.
  expect(
    new RationalLaurentPolynomial(q.sub(3), 4).equals(rationalPolynomial(a.multiplicity)),
  ).toBe(true);
  const data = { fieldSize: 7, eigenvalues: { mu: '1/6', x1: '1/48' } };
  for (const [solution, row] of [a, b].entries()) {
    const pair = { classId: c.id, characterId: row.id };
    const message = p.expression(pair);
    const list = terms(message.value);
    expect(list).toHaveLength(2);
    for (const t of list) {
      expect(rationalPolynomial(t.coefficient).equals(-1)).toBe(true);
      expect(t.phase).toMatchObject({
        kind: 'eigenvalues',
        multiplier: { argument: { name: 'mu' }, solution, weights: [1] },
      });
      if (t.phase.kind === 'eigenvalues') {
        expect(t.phase.arguments).toHaveLength(1);
        expect(
          rationalPolynomial(t.phase.multiplier!.constant).equals(q.sub(1).mul(solution)),
        ).toBe(true);
      }
    }
    const actual = p.specialize(pair, { ...data, character: [2] });
    const twist = 3 * solution - 1;
    const up = g.specialize(
      { classId: gc.id, characterId: r.id },
      { ...data, character: [2, twist] },
    );
    expect(actual).toEqual(up);
    // Replace the lift by z times the lift, z of order 6.
    expect(
      p.specialize(pair, { ...data, character: [2], eigenvalues: { mu: '1/2', x1: '9/48' } }),
    ).toEqual(actual);
    expect(() => p.specialize(pair, { ...data, character: [1] })).toThrow(/parity/);
    expect(() => p.specialize(pair, { ...data, character: [4] })).toThrow(/quadratic/);
  }
  expect(r.inputs.map((i) => i.name)).toEqual(['k1', 'omega']);
  const up = { classId: gc.id, characterId: r.id };
  expect(() =>
    g.specialize(up, { ...data, character: [2, 0], eigenvalues: { mu: 0, x1: '1/8' } }),
  ).toThrow(/square class/);
  expect(() =>
    g.specialize(up, { ...data, character: [2, 0], eigenvalues: { mu: '1/6', x1: '1/8' } }),
  ).toThrow();
});

it('uses the unique even multiplier root in the chart, with one independent GSp central digit', () => {
  for (const kind of ['gsp', 'pgsp'] as const) {
    const p = ordinaryCharacterSelector({ kind, rank: 1, characteristic: 2 });
    const r = p
      .characters()
      .items.find((x) => x.domain.kind === 'symplectic-dual' && x.domain.slots[0]?.sign === -1)!;
    const c = p.classes().items.find((x) => x.label.endsWith('unique 11'))!;
    expect(c.inputs.map((i) => i.name)).toEqual(['mu']);
    const pair = { characterId: r.id, classId: c.id };
    const x = p.expression(pair);
    expect(rationalPolynomial(x.degree).equals(q.sub(1))).toBe(true);
    const digits = [1];
    if (kind === 'gsp') {
      digits.push(1);
    }
    const value = p.specialize(pair, {
      fieldSize: 4,
      character: digits,
      eigenvalues: { mu: '1/3' },
    });
    if (kind === 'gsp') {
      expect(value.a).toEqual({ order: 3, coefficients: ['0', '3'] });
    } else {
      expect(value.a.coefficients).toEqual(['3']);
    }
  }
});

it('rejects collisions between reciprocal orbits and reports their symbolic capacity', () => {
  const p = ordinaryCharacterSelector({ kind: 'pgsp', rank: 2, characteristic: 0, qMod4: 1 });
  const r = p.characters().items[0];
  expect(r.capacities).toMatchObject([{ required: 2, degree: 1, sign: 1, quadratic: 1 }]);
  expect(
    new RationalLaurentPolynomial(q.sub(5), 4).equals(
      rationalPolynomial(r.capacities[0].available),
    ),
  ).toBe(true);
  const c = p.classes({ limit: 60 }).items.find((x) => x.label.endsWith('plus 1111'))!;
  const pair = { characterId: r.id, classId: c.id };
  expect(p.expression(pair).characterConditions).toContainEqual({
    kind: 'distinct-dual-orbits',
    left: 0,
    right: 1,
  });
  expect(() =>
    p.specialize(pair, { fieldSize: 13, character: [2, 10], eigenvalues: { mu: 0, rho: 0 } }),
  ).toThrow(/disjoint/);
});

it('preserves the independent PSp8(3) two-transvection cuts under central negation', () => {
  // CTblLib 1.3.11 S8(3), rows 9,8,7,4. See sp8-two-transvection for
  // the independent square and cube tests selecting columns 30–31 and 28–29.
  const picker = ordinaryCharacterSelector({ kind: 'psp', rank: 4, characteristic: 0, qMod4: 3 });
  const rows = picker.characters({ limit: 1500 }).items;
  const symbols = [
    [[0, 4], [1]],
    [[1, 4], [0]],
    [[0, 1], [4]],
    [[0, 1, 4], []],
  ] as const;
  for (const [small, expected] of [
    ['2(11)', ['74', '47', '-44', '-17']],
    ['2(2)', ['47', '74', '-17', '-44']],
  ] as const) {
    const c = picker
      .classes({ limit: 600 })
      .items.find((x) => x.label.endsWith('plus ' + small + ' minus 21111(11)'))!;
    expect(rationalPolynomial(c.centralizerOrder!).evaluate(3).toBigInt()).toBe(75_582_720n);
    const values = symbols.map(
      (s) =>
        picker.specialize(
          { classId: c.id, characterId: atSymbol(rows, 'positive', s).id },
          { fieldSize: 3 },
        ).a.coefficients[0],
    );
    expect(values).toEqual(expected);
  }
});

it('uses one simultaneous similitude orbit on the nonuniform PGSp8 mixed support', () => {
  // Waldspurger §13.6 (0,2), cf. nonuniform-similitude-series.
  const picker = ordinaryCharacterSelector({ kind: 'pgsp', rank: 4, characteristic: 0, qMod4: 1 });
  const rows = picker.characters({ limit: 1500 }).items;
  const classes = picker.classes({ limit: 600 }).items;
  const c = classes.find((x) => x.label.endsWith('plus 2(11) minus 42(11,11)'))!;
  expect(c.domain).toMatchObject({
    representatives: [
      ['2(11)', '42(11,11)'],
      ['2(2)', '42(2,2)'],
    ],
  });
  const outer = classes.find((x) => x.label.endsWith('exchanged 4(11)'))!;
  for (const [symbol, cubic, linear] of [
    [[[0, 1, 2, 3], []], 1, -1],
    [
      [
        [1, 3],
        [0, 2],
      ],
      1,
      1,
    ],
    [
      [
        [2, 3],
        [0, 1],
      ],
      -1,
      -1,
    ],
    [
      [
        [0, 3],
        [1, 2],
      ],
      -1,
      1,
    ],
  ] as const) {
    const r = atSymbol(rows, 'negative', symbol);
    expect(r.domain).toMatchObject({ twistStabilizer: 2 });
    const pair = { characterId: r.id, classId: c.id };
    const value = terms(picker.expression(pair).value);
    expect(value).toHaveLength(1);
    const expected = new RationalLaurentPolynomial(q.pow(3).mul(cubic).add(q.mul(linear)), 2);
    expect(expected.equals(rationalPolynomial(value[0].coefficient))).toBe(true);
    const zero = { ...pair, classId: outer.id };
    expect(terms(picker.expression(zero).value)).toEqual([]);
    expect(() =>
      picker.specialize(zero, { fieldSize: 5, eigenvalues: { mu: 0, rho: 0 } }),
    ).toThrow();
  }
});

it('checks the decorated PSp scalar stratum even with a zero value', () => {
  const p = ordinaryCharacterSelector({ kind: 'psp', rank: 1, characteristic: 0, qMod4: 1 });
  const r = atSymbol(p.characters().items, 'negative', [[1], [0]]);
  const cs = p.classes().items;
  const point = { fieldSize: 9, eigenvalues: { x1: '1/4' } };
  for (const order of [1, 2]) {
    const c = cs.find((x) => x.label === 'scalar order ' + order + ' +1[1]')!;
    const pair = { characterId: r.id, classId: c.id };
    if (order === 1) {
      expect(() => p.specialize(pair, point)).toThrow(/stabilizer/);
    } else {
      expect(() => p.specialize(pair, point)).not.toThrow();
      expect(() => p.specialize(pair, { fieldSize: 9, eigenvalues: { x1: '1/8' } })).toThrow(
        /stabilizer/,
      );
    }
  }
});
