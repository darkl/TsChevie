import { trialityA2SplitMixed } from './fixtures/TrialityA2SeriesOracle.ts';
import { trialityUnitaryA2Mixed } from './fixtures/TrialityUnitaryA2SeriesOracle.ts';
import { trialityCubicA1AmbientRows } from './fixtures/TrialityCubicA1ClassOracle.ts';
import { trialityS2Q3 } from './fixtures/TrialityS2SeriesOracle.ts';
import { polynomialResidue, singleParameterPower } from './fixtures/TrialityOracleArithmetic.ts';
import { it, expect } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  rootdatum,
  q,
  LaurentPolynomial,
  Rational,
  CyclotomicNumber,
  RationalLaurentPolynomial,
  type OrdinaryTrialityGroup,
  type OrdinaryFamily,
  type OrdinaryPolynomial,
} from '../src/index.js';
import { polynomial } from '../src/unipotent/class-functions/selection/Exact.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';
import {
  rationalValue,
  valueQuotient,
  valueProduct,
} from '../src/unipotent/green/factorization/GreenPolynomials.js';
import {
  trialityEvenToralColumn,
  trialityOddToralColumn,
  trialityToralDegree,
} from './fixtures/TrialityToralOracle.ts';

function reload<T>(message: T) {
  const copy: unknown = JSON.parse(JSON.stringify(message));
  expect(copy).toStrictEqual(message);
  return copy as T;
}
function real(p: OrdinaryPolynomial) {
  return rationalValue(
    polynomialCombination(
      p.terms.map(({ twicePower, coefficient }) => {
        if (twicePower % 2 !== 0 || coefficient.order !== 1) {
          throw new Error('Expected rational polynomials');
        }
        const [n, d = '1'] = coefficient.coefficients[0].split('/');
        return [q.pow(twicePower / 2), new Rational(BigInt(n), BigInt(d))] as const;
      }),
    ),
  );
}
function catalog(
  options: Omit<
    Extract<OrdinaryTrialityGroup, { isogeny: 'adjoint' | 'simply-connected' | 'regular' }>,
    'kind'
  >,
) {
  const p = ordinaryCharacterSelector({ kind: 'triality', ...options });
  const rows = p.characters({ limit: 64 }),
    classes = p.classes({ limit: 64 });
  expect([rows.nextOffset, classes.nextOffset]).toEqual([null, null]);
  return { p, rows: rows.items, classes: classes.items };
}
function named(items: readonly OrdinaryFamily[], family: number, index: number = 0) {
  const f = items.find((c) =>
    c.marks.some((m) => m.kind === 'triality' && m.family === family && m.index === index),
  );
  if (!f) {
    throw new Error('Missing triality mark ' + family + ',' + index);
  }
  return f;
}
function pair(
  rows: readonly OrdinaryFamily[],
  classes: readonly OrdinaryFamily[],
  i: number,
  j: number,
) {
  return { characterId: named(rows, i).id, classId: named(classes, j).id };
}
const order = q
  .pow(12)
  .mul(q.pow(8).add(q.pow(4)).add(1))
  .mul(q.pow(6).sub(1))
  .mul(q.pow(2).sub(1));
for (const characteristic of [0, 2] as const) {
  it(
    'matches the class equation, degree mass and regular orbit counts for triality in branch ' +
      characteristic,
    () => {
      const { rows, classes, p } = catalog({ characteristic, isogeny: 'adjoint' });
      // The 3D4(2) and 3D4(3) entries of the CTblLib table index have 35 and 126 classes.
      const total = q
        .pow(4)
        .add(q.pow(3))
        .add(q.pow(2))
        .add(q)
        .add(6 - Number(characteristic === 2));
      const n = 33 - 4 * Number(characteristic === 2);
      expect([rows.length, classes.length]).toEqual([n, n]);
      for (const list of [rows, classes]) {
        const count = polynomialCombination(list.map((c) => [real(c.multiplicity), 1] as const));
        expect(rationalValue(count).equals(total)).toBe(true);
        if (characteristic === 2) {
          expect(count.evaluate(2).toBigInt()).toBe(35n);
        } else {
          expect(count.evaluate(3).toBigInt()).toBe(126n);
        }
      }
      const degreeMass = polynomialCombination(
        rows.map((r) => {
          const d = real(r.degree!);
          return [valueProduct([real(r.multiplicity), d, d]), 1] as const;
        }),
      );
      const size = polynomialCombination(
        classes.map(
          (c) =>
            [valueQuotient([order, real(c.multiplicity)], real(c.centralizerOrder!)), 1] as const,
        ),
      );
      expect(rationalValue(degreeMass).equals(order)).toBe(true);
      expect(rationalValue(size).equals(order)).toBe(true);
      const phi = named(rows, 14);
      expect(phi.degree).toEqual(polynomial(new LaurentPolynomial(trialityToralDegree)));
      expect(phi.multiplicity).toEqual(
        polynomial(new RationalLaurentPolynomial(q.pow(4).sub(q.pow(2)), 4)),
      );
      const table = characteristic === 2 ? trialityEvenToralColumn : trialityOddToralColumn;
      // GenericCharacterTables.jl 3D4.0, 3D4.11 and 3D4.13, [14,0].
      for (const c of table) {
        const col = classes.find((x) => x.series === 'unipotent' && x.label === c.native)!;
        const { value } = reload(p.expression({ characterId: phi.id, classId: col.id }));
        expect(value).toMatchObject({
          kind: 'generic',
          terms: { items: [{ coefficient: polynomial(new LaurentPolynomial(c.coefficients)) }] },
        });
      }
      if (characteristic === 2) {
        expect(real(named(rows, 11).multiplicity).evaluate(2).toBigInt()).toEqual(0n);
        expect(() =>
          p.specialize(pair(rows, classes, 3, 14), {
            fieldSize: 2,
            character: [0],
            classCoordinates: [1, 0, 0, 0],
          }),
        ).toThrow();
      }
    },
  );
}

it('distinguishes the two exceptional rational marks and all central powers in both orientations', () => {
  const N = q.pow(2).add(q).add(1);
  // CTblLib 3D4(2), 3D4(3), 3D4(4), square centralizers after removing the central factor.
  for (const [fieldSize, squares] of [
    [2, [3584, 1536]],
    [3, [170586, 91854]],
    [4, [2752512, 1703936]],
  ] as const) {
    let characteristic: 0 | 2 = 2;
    if (fieldSize === 3) {
      characteristic = 0;
    }
    const period = fieldSize ** 2 + fieldSize + 1;
    for (const orientation of ['forward', 'inverse'] as const) {
      const { rows, classes, p } = catalog({ isogeny: 'regular', orientation, characteristic });
      const row = rows.find((r) => r.label === 'phi2,2')!;
      expect(row.multiplicity).toEqual(polynomial(N));
      for (const [i, plane] of (['split', 'nonsplit'] as const).entries()) {
        const c = classes.find((c) =>
          c.marks.some((m) => m.kind === 'triality' && m.square?.plane === plane),
        )!;
        const s = { characterId: row.id, classId: c.id };
        const e = reload(p.expression(s));
        const m = c.marks.find((m) => m.kind === 'triality')!;
        expect(real(m.square!.centralizerOrder).evaluate(fieldSize).toBigInt()).toEqual(
          BigInt(period * squares[i]),
        );
        let top = q.pow(2).mul(2 * i - 1);
        if (characteristic === 0) {
          top = top.add(1);
        }
        expect(e.value).toMatchObject({
          kind: 'generic',
          terms: { items: [{ coefficient: polynomial(new RationalLaurentPolynomial(top, 2)) }] },
        });
        expect(e.central?.numerator).toHaveLength(2);
        const t = new Rational(1, period);
        let R = fieldSize - 1;
        if (orientation === 'inverse') {
          R = -fieldSize - 2;
        }
        const central = { weight: [0, 1], torus: [t.mul(R).toString(), t.toString()] };
        expect(p.specialize(s, { fieldSize, central }).a).toEqual(
          CyclotomicNumber.rootOfUnity(period).mul(top.evaluate(fieldSize).div(2)).toJSON(),
        );
        expect(() => p.specialize(s, { fieldSize })).toThrow(/central/i);
        expect(() =>
          p.specialize(s, { fieldSize, central: { weight: [1, 0], torus: ['1/5', 0] } }),
        ).toThrow(/rational/i);
      }
    }
  }
}, 30000);

it('pairs the actual Phi12 lattice and central torus with independent marked generators', () => {
  const { p, rows, classes } = catalog({ characteristic: 2, isogeny: 'regular' });
  const s = pair(rows, classes, 14, 14);
  const e = reload(p.expression(s));

  const d = e.column.domain;
  if (d.kind !== 'triality' || d.orbit.kind !== 'regular') {
    throw new Error('Expected the Phi12 torus');
  }
  expect(d.orbit.normalizerOrder).toBe(4);
  expect(p.normalizer(e.character.id).items).toHaveLength(4);
  expect(p.normalizer(e.column.id).items).toHaveLength(4);
  const point = [1, 4, 9, 2].map((i) => new Rational(i, 13));
  const digits = d.orbit.frobenius.map((row, i) =>
    row
      .reduce((v, f, j) => v.add(point[j].mul(2 * Number(f))), point[i].neg())
      .toBigInt()
      .toString(),
  );
  const central = { weight: [1, 0], torus: ['1/7', '1/7'] };
  const input = { fieldSize: 2, character: [1, 0, 0, 0], classCoordinates: digits, central };
  const expected = [1, 5, 8, 12].reduce(
    (s, k) => s.add(CyclotomicNumber.rootOfUnity(13, k)),
    CyclotomicNumber.of(0),
  );
  const phase = CyclotomicNumber.rootOfUnity(7);
  expect(p.specialize(s, input).a).toEqual(expected.mul(phase).toJSON());
  expect(p.specialize(s, { ...input, central: { weight: [1, 0], digits: [1, -1] } }).a).toEqual(
    expected.mul(phase).toJSON(),
  );
  expect(() => p.specialize(s, { ...input, character: [0, 0, 0, 0] })).toThrow(/regular/i);
  expect(() => p.specialize(s, { ...input, classCoordinates: [0, 0, 0, 0] })).toThrow();
  expect(ordinarySelectionGroups().filter((c) => c.group.kind === 'triality')).toHaveLength(12);
});

it('retains the two published split and unitary A₂ phases on every mixed return', () => {
  const { p, rows, classes } = catalog({ isogeny: 'simply-connected', characteristic: 0 });
  for (const [family, sign, table] of [
    [4, 1, trialityA2SplitMixed],
    [9, -1, trialityUnitaryA2Mixed],
  ] as const) {
    const N = q.pow(2).add(q.mul(sign)).add(1);
    // The published adjoint arm coordinate is the square of the fundamental-weight coordinate.
    const two = q.pow(0).mul(2),
      second = q.mul(4).add(2 * sign);
    for (const [i, values] of table.entries()) {
      for (const [j, coefficients] of values.entries()) {
        const selection = {
          characterId: named(rows, family, i).id,
          classId: named(classes, family, j).id,
        };
        const { value } = reload(p.expression(selection));
        if (value.kind !== 'generic') {
          throw new Error('Expected cyclic phases');
        }
        for (const [h, target] of [two, two.neg(), second, second.neg()].entries()) {
          const group = value.terms.items.filter(({ phase }) => {
            if (phase.kind !== 'eigenvalues') {
              throw new Error('Expected an eigenvalue phase');
            }
            return polynomialResidue(singleParameterPower(phase.arguments[0]), N).equals(target);
          });
          expect(
            rationalValue(
              polynomialCombination(group.map((t) => [real(t.coefficient), 1] as const)),
            ).equals(new LaurentPolynomial(coefficients[Math.floor(h / 2)])),
          ).toBe(true);
        }
      }
    }
    const s = pair(rows, classes, family, family);
    expect(() => p.specialize(s, { fieldSize: 3, character: [1], classCoordinates: [0] })).toThrow(
      /larger centralizer/,
    );
    expect(() => p.specialize(s, { fieldSize: 2, character: [1], classCoordinates: [1] })).toThrow(
      /branch/,
    );
  }
});

it('keeps the ordered involution returns and polynomial half-weights of ³D₄(3)', () => {
  const { p, rows, classes } = catalog({ isogeny: 'adjoint', characteristic: 0 });
  for (const [i, ref] of trialityS2Q3.entries()) {
    const row = named(rows, 2, i);
    expect(real(row.degree!).evaluate(3).toBigInt()).toBe(ref.degree);
    for (const [j, entry] of ref.values.entries()) {
      const selection = { characterId: row.id, classId: named(classes, 2, j).id };
      const { value } = p.expression(selection);
      if (value.kind !== 'generic') {
        throw new Error('Expected prescribed powers');
      }
      const { phase } = value.terms.items[0];
      if (phase.kind !== 'eigenvalues') {
        throw new Error('Expected prescribed powers');
      }
      expect(phase.arguments).toEqual([]);
      expect(phase.powers).toHaveLength(4);
      expect(p.specialize(selection, { fieldSize: 3 }).a).toEqual(
        CyclotomicNumber.of(entry).toJSON(),
      );
    }
  }
});

it('keeps nonsquare starts on cubic centres and excludes every wall on both sides', () => {
  const { p, rows, classes } = catalog({
    isogeny: 'adjoint',
    characteristic: 0,
    orientation: 'inverse',
  });
  for (const [family, step] of [
    [5, 2],
    [10, 4],
  ] as const) {
    for (const [i, oracle] of trialityCubicA1AmbientRows.entries()) {
      const row = named(rows, 1, i);
      const columns = family === 5 ? oracle.split : oracle.nonsplit;
      expect(row.label).toBe(oracle.name);
      for (const [j, reference] of columns.entries()) {
        const s = { characterId: row.id, classId: named(classes, family, j).id };
        const expected = new LaurentPolynomial(reference);
        expect(p.expression(s).value).toMatchObject({
          terms: { items: [{ coefficient: polynomial(expected) }] },
        });
        expect(p.specialize(s, { fieldSize: 3, classCoordinates: [1] }).a).toEqual(
          CyclotomicNumber.of(expected.evaluate(3)).toJSON(),
        );
      }
    }
    const s = pair(rows, classes, family, family);
    expect(p.expression(s).character.domain).toMatchObject({
      orbit: { excludedStep: polynomial(q.add(step - 3)) },
    });
    const point = { fieldSize: 3, character: [1], classCoordinates: [1] };
    const base = p.specialize(s, point);
    expect(p.specialize(s, { ...point, classCoordinates: [-1] })).toEqual(base);
    expect(p.specialize(s, { ...point, character: [-1] })).toEqual(base);
    for (const j of [step, 12 + step / 2]) {
      expect(() => p.specialize(s, { ...point, character: [j] })).toThrow();
      expect(() => p.specialize(s, { ...point, classCoordinates: [j] })).toThrow();
    }
  }
});

it('accepts an ambient lattice and independent central factors, including an anisotropic line', () => {
  const g = rootdatum('3gpin8');
  const branch = {
    kind: 'triality',
    isogeny: 'lattice',
    simpleRoots: g.W.simpleroots,
    simpleCoroots: g.W.simplecoroots,
    frobenius: g.F,
    characteristic: 2,
  } as const;
  const lattice = ordinaryCharacterSelector(reload(branch));
  const s = {
    characterId: lattice.characters().items[0].id,
    classId: lattice.classes().items[0].id,
  };
  const { p, rows, classes } = catalog({ isogeny: 'regular', characteristic: 2 });
  expect(lattice.expression(s).central).toEqual(p.expression(pair(rows, classes, 1, 1)).central);
  expect(() =>
    ordinaryCharacterSelector({
      ...branch,
      frobenius: g.F.map((r, i) => r.map((_, j) => Number(i === j))),
    }),
  ).toThrow(/triality/);
  const plus = catalog({ isogeny: 'adjoint', characteristic: 0, centralFrobenius: [[-1]] });
  const t = pair(plus.rows, plus.classes, 1, 1);
  expect(plus.p.expression(t).character.multiplicity).toEqual(polynomial(q.add(1)));
  expect(plus.p.specialize(t, { fieldSize: 3, central: { weight: [1], digits: [1] } }).a).toEqual(
    CyclotomicNumber.rootOfUnity(4, -1).toJSON(),
  );
});
