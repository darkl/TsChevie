import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  pgoCharacterExpression,
  goCharacterParameters,
  pgoClassTypes,
  rootdatum,
  Rational,
  CyclotomicNumber,
  type OrdinaryCharacterSelector,
  type OrdinaryOrthogonalGroup,
  type OrdinaryOrthogonalClass,
  type OrdinaryOrthogonalDual,
  type OrdinaryFamily,
  type OrdinaryExpression,
} from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

const forms = ['split', 'nonsplit'] as const;
const fields = [
  { characteristic: 0, qMod4: 1 },
  { characteristic: 0, qMod4: 3 },
  { characteristic: 2 },
] as const;
function open(
  group: OrdinaryOrthogonalGroup['group'],
  form: OrdinaryOrthogonalGroup['form'],
  branch: (typeof fields)[number],
  dimension: number = 4,
) {
  return ordinaryCharacterSelector({ kind: 'orthogonal', group, dimension, form, ...branch });
}

function rows(p: OrdinaryCharacterSelector, select: (r: OrdinaryOrthogonalDual) => boolean) {
  return p
    .characters({ limit: 2000 })
    .items.filter(
      (x): x is OrdinaryFamily & { domain: OrdinaryOrthogonalDual } =>
        x.domain.kind === 'orthogonal-dual' && select(x.domain),
    );
}

function columns(p: OrdinaryCharacterSelector, select: (c: OrdinaryOrthogonalClass) => boolean) {
  return p
    .classes({ limit: 2000 })
    .items.filter(
      (x): x is OrdinaryFamily & { domain: OrdinaryOrthogonalClass } =>
        x.domain.kind === 'orthogonal-class' && select(x.domain),
    );
}

function terms(e: OrdinaryExpression) {
  if (e.value.kind !== 'generic') {
    throw new Error('Expected the selected field branch');
  }
  const serialized: unknown = JSON.parse(JSON.stringify(e));
  expect(serialized).toStrictEqual(e);
  return e.value.terms.items;
}

function pair(r: OrdinaryFamily, c: OrdinaryFamily) {
  return { characterId: r.id, classId: c.id };
}

it('keeps the two proper tensor axes over a nonsquare multiplier and merges the nonsplit scalar orbit', () => {
  // On PGL2 × PGL2 the two Steinberg factors have opposite values.
  for (const group of ['GSO', 'PSO'] as const) {
    const p = open(group, 'split', fields[1]);
    const axes = rows(
      p,
      (d) => d.positive?.rank === 2 && d.positive.degenerate && d.connectedExtension === 1,
    );
    const classes = columns(p, (c) => c.exchanged?.rank === 1);
    expect(axes.map((x) => x.domain.orientation)).toEqual(['even', 'odd']);
    expect(classes.map((x) => x.domain.orientation)).toEqual(['even', 'odd']);
    for (const [i, r] of axes.entries()) {
      const character = Array<number>(r.inputs.length).fill(0);
      for (const [j, c] of classes.entries()) {
        const s = pair(r, c);
        const sign = String((-1) ** (i + j));
        const [t] = terms(p.expression(s));
        expect(t.coefficient.terms).toEqual([
          { twicePower: 0, coefficient: { order: 1, coefficients: [sign] } },
        ]);
        const point = { fieldSize: 3, character, eigenvalues: { mu: '1/2', c: '1/4' } };
        expect(p.specialize(s, point).a.coefficients).toEqual([sign]);
        expect(() => p.specialize(s, { ...point, eigenvalues: { mu: 0, c: 0 } })).toThrow();
      }
    }
  }
  const g = open('GSO', 'nonsplit', fields[1]);
  expect(columns(g, (c) => c.exchanged?.rank === 1)).toHaveLength(2);
  const p = open('PSO', 'nonsplit', fields[1]);
  const projected = columns(p, (c) => c.exchanged?.rank === 1);
  expect(projected).toHaveLength(1);
  expect(projected[0].domain).toMatchObject({ fused: true, scalarOrder: 1, fullScalarOrder: 2 });
  for (const kind of ['PSO-image', 'PO-image'] as const) {
    expect(
      columns(open(kind, 'nonsplit', fields[1]), (c) => c.exchanged !== undefined),
    ).toHaveLength(0);
  }
});

it('selects independent determinant and multiplier signs on every PGO component', () => {
  for (const form of forms) {
    const p = open('PGO', form, fields[1]);
    const linear = rows(p, (r) => r.positive?.rank === 2).filter(
      (x) => x.degree?.terms.length === 1 && x.degree.terms[0].twicePower === 0,
    );
    expect(linear).toHaveLength(4);
    const all = columns(
      p,
      (d) =>
        d.slots.length === 0 ||
        (d.component === -1 &&
          d.exchanged?.rank === 0 &&
          d.slots[0]?.sign === 1 &&
          d.fullScalarOrder === 2),
    );
    for (const component of [1, -1]) {
      for (const branch of ['square', 'nonsquare']) {
        const c = all.find(
          (x) => x.domain.component === component && x.domain.multiplierSquareClass === branch,
        )!;
        const eigenvalues: Record<string, string> = { mu: '0', c: '0' };
        if (branch === 'nonsquare') {
          eigenvalues.mu = '1/2';
          eigenvalues.c = '1/4';
        }
        if (c.domain.slots.length !== 0) {
          eigenvalues.x1 = '0';
        }
        for (const r of linear) {
          let sign = 1;
          if (component === -1 && r.domain.extension === -1) {
            sign = -sign;
          }
          if (branch === 'nonsquare' && r.domain.connectedExtension === -1) {
            sign = -sign;
          }
          const e = pair(r, c);
          const t = terms(p.expression(e));
          expect(t).toHaveLength(1);
          expect(t[0].phase).toMatchObject({
            kind: 'eigenvalues',
            arguments: [],
            multiplier: { solution: 0, weights: [] },
          });
          expect(p.specialize(e, { fieldSize: 3, eigenvalues }).a.coefficients).toEqual([
            String(sign),
          ]);
        }
      }
    }
  }
});

it('uses distinct graph choices over the induced SO pair and validates a zero on the other coset', () => {
  for (const form of forms) {
    const p = open('GO', form, fields[0]);
    const family = rows(
      p,
      (r) =>
        r.positive?.form === form &&
        r.negative?.form === 'split' &&
        r.connectedExtension === 'induced',
    );
    expect(family.map((r) => r.domain.extension)).toEqual([1, -1]);
    const [reflection] = columns(
      p,
      (c) => c.minusOne?.rank === 1 && c.plusOne?.rank === 0 && c.minusOne.partition.length === 3,
    );
    const [other] = columns(
      p,
      (c) => c.component === -1 && c.exchanged?.rank === 0 && c.slots[0].sign === 1,
    );
    for (const r of family) {
      const s = pair(r, reflection);
      const value = p.specialize(s, { fieldSize: 5, eigenvalues: { c: 0, mu: 0 }, character: [0] });
      expect(value.a.coefficients).toEqual([String(6 * Number(r.domain.extension))]);
      const zero = pair(r, other);
      expect(terms(p.expression(zero))).toEqual([]);
      expect(() =>
        p.specialize(zero, { fieldSize: 5, character: [0], eigenvalues: { c: 0, mu: 0, x1: 0 } }),
      ).toThrow();
    }
  }
});

it('compares the PGO unitary lift and its symbolic dependent exponent with the native expression', () => {
  const p = open('PGO', 'nonsplit', fields[1]);
  const [r] = rows(
    p,
    (r) =>
      r.positive?.form === 'split' &&
      r.slots[0]?.sign === -1 &&
      r.slots[0].quadratic === 1 &&
      r.connectedExtension === 1 &&
      r.extension === 1,
  );
  const [c] = columns(p, (c) => c.plusOne?.form === 'split' && c.slots[0]?.sign === -1);
  const key = pair(r, c);
  const e = p.expression(key);
  expect(r.inputs.map((x) => x.name)).toEqual(['k1']);
  expect(r.domain.slots[0].multiplierPower).toBe(1);
  expect(r.domain.multiplier).toEqual({ solution: 0, constant: { terms: [] }, weights: [1] });
  const profile = {
    kind: 'square',
    primary: [{ degree: 1, sign: -1, partition: [1] }],
    plusOne: { rank: 1, form: 'split' },
    scalarOrder: 1,
  } as const;
  const adjoint = rootdatum('pso-', 4);
  const lift = pgoClassTypes(adjoint).classInfo(profile).parameter;
  const rowsAbove = goCharacterParameters(
    rootdatum('so-', 4),
    {
      factors: [{ ...profile.primary[0], character: 'k1' }],
      residual: { rank: 1, characterIndex: 0 },
    },
    'omega',
  );
  const native = pgoCharacterExpression(adjoint, rowsAbove.characters[0], lift);
  expect(terms(e).map((t) => t.phase)).toEqual(
    native.terms.map((t) => ({
      kind: 'eigenvalues',
      arguments: t.theta.argument.slice(0, -1),
      multiplier: { ...r.domain.multiplier, argument: t.theta.argument.at(-1) },
      powers: [],
    })),
  );
  const expected = native.specialize({
    fieldSize: 7,
    character: [2, -1],
    eigenvalues: { x1: new Rational(1, 8), mu: new Rational(1, 3), c: new Rational(1, 6) },
  }).value;
  const point = { fieldSize: 7, character: [2], eigenvalues: { x1: '1/8', mu: '1/3', c: '1/6' } };
  expect(p.specialize(key, point).a).toEqual(expected.toJSON());
  expect(
    p.specialize(key, { ...point, eigenvalues: { ...point.eigenvalues, c: '0', mu: '0' } }).a,
  ).toEqual(expected.toJSON());
  expect(() => p.specialize(key, { ...point, character: [1] })).toThrow(/parity/);
  expect(() => p.specialize(key, { ...point, character: [4] })).toThrow();
});

it('checks the full scalar stabilizer separately from the image frame on a split six-space', () => {
  const p = open('PSO-image', 'split', fields[0], 6);
  const [r] = rows(p, (d) => d.positive?.rank === 3);
  const [c] = columns(
    p,
    (d) => d.slots.length === 3 && d.slots.every((s) => s.sign === 1) && d.fullScalarOrder === 2,
  );
  expect(c.domain).toMatchObject({ fused: true, scalarOrder: 1 });
  const key = pair(r, c);
  const point = { fieldSize: 13, eigenvalues: { x1: '1/4', x2: '1/12', x3: '5/12' } };
  expect(() => p.specialize(key, point)).not.toThrow();
  expect(() =>
    p.specialize(key, { ...point, eigenvalues: { ...point.eigenvalues, x1: '1/6' } }),
  ).toThrow(/scalar/);
  expect(() =>
    p.specialize(key, { ...point, eigenvalues: { ...point.eigenvalues, x1: '11/12' } }),
  ).toThrow();
});

it('checks the independent twisted D4 Green reconstruction on four ordered characteristic-two columns', () => {
  const fixture = readFixture(
    'even-twisted-d-values.json',
    new URL('./fixtures/oracles/even-twisted-d-values.json', import.meta.url),
  );
  const reference = requiredFixture(fixture.cases.find((c) => c.rank === 4));
  const p = open('PGO', 'nonsplit', fields[2], 8);
  const labels = ['62(11)', '62(2)', '3311(11)', '3311(2)'];
  const selected = columns(p, (d) => d.plusOne?.rank === 4 && labels.includes(d.plusOne.label));
  expect(selected).toHaveLength(4);
  for (const r of rows(p, (r) => r.positive?.rank === 4 && r.extension === 1)) {
    for (const c of selected) {
      const result = terms(p.expression(pair(r, c))).flatMap((t) =>
        t.coefficient.terms.map(({ twicePower, coefficient }) => {
          expect(coefficient.order).toBe(1);
          return [twicePower, coefficient.coefficients[0], '0'];
        }),
      );
      const index = reference.columnNames.indexOf(c.domain.plusOne!.label);
      expect(result).toEqual(reference.unipotent[r.domain.positive!.characterIndex][index]);
    }
  }
});

it('keeps the unique scalar root on a nonprime even field and both Dickson signs', () => {
  const p = open('GO', 'nonsplit', fields[2]);
  const family = rows(p, (d) => d.positive?.form === 'split' && d.slots[0]?.sign === -1);
  const columnsAt = columns(
    p,
    (c) => c.slots[0]?.sign === -1 && (c.plusOne?.rank === 1 || c.fixed !== undefined),
  );
  expect(family).toHaveLength(2);
  expect(columnsAt).toHaveLength(2);
  for (const c of columnsAt) {
    const point = { fieldSize: 4, character: [1, 1], eigenvalues: { x1: '1/5', mu: '1/3' } };
    const values = family.map((r) => {
      const key = pair(r, c);
      const list = terms(p.expression(key));
      expect(list[0].phase).toMatchObject({
        kind: 'eigenvalues',
        arguments: [{}, { kind: 'even-square-root' }],
      });
      const base = p.specialize(key, { ...point, character: [1, 0] }).a;
      const expected = new CyclotomicNumber(
        base.order,
        base.coefficients.map((x) => BigInt(x)),
      ).mul(CyclotomicNumber.rootOfUnity(3, 2));
      const actual = p.specialize(key, point).a;
      expect(actual).toEqual(expected.toJSON());
      return expected;
    });
    expect(values[0].equals(values[1].mul(c.domain.component))).toBe(true);
  }
});
