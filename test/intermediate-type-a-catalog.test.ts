import { expect, it } from 'vitest';
import { unitaryPlaneTraces } from './fixtures/finite-field/UnitaryPlaneTraces.ts';
import {
  CyclotomicHalfPolynomial as Poly,
  Rational,
  q,
  intermediateTypeACatalog,
  type IntermediateTypeAProfile,
} from '../src/index.js';

function blocks(...parts: number[]) {
  return parts.map((size) => ({ degree: 1, partition: [size] }));
}

function profile(order: number, ...parts: number[]): IntermediateTypeAProfile {
  return { order, primary: blocks(...parts).map((b) => ({ ...b, residue: 0 })) };
}

const forms = ['linear', 'unitary'] as const;

for (const form of forms) {
  const unitary = form === 'unitary';
  let step: 1 | -1 = 1;
  if (unitary) {
    step = -1;
  }
  // §35.2. The two triples of characters have exponent sum 42.
  // Twisting by −1 gives exponents with sum 36 and scalar weight zero.
  it('orders the nonlifting cubic projector from two compressed ' + form + ' starts', () => {
    const catalog = intermediateTypeACatalog(6, form, { kernelOrder: 2 });
    const branch = catalog.branch(6);
    const columns = [...branch.classFamilies(profile(1, 3, 3))];
    const c = columns.find((f) => f.obstruction === 1 && f.labelPower === 0)!;
    expect(c.markCount).toBe(3);
    expect(c.determinantExponent).toBe(3);
    const rows = [...branch.rowFamilies(profile(3, 1, 1))];
    expect(rows.map((r) => r.index)).toEqual([0, 1, 2]);
    expect(rows[0].permutation).toEqual([1, 2, 0, 4, 5, 3]);
    const formulas = rows.map((r) => r.expression(c));
    expect(formulas[0].formula.components.map((x) => x.order)).toEqual([1, 3]);
    expect(formulas[0].formula.centralFactor.scalarDiscrepancy.equals(q.mul(-step).add(1))).toBe(
      true,
    );
    const a = new Poly([1]).add(new Poly([2], 2)).scale(new Rational(step, 3));
    const b = new Poly([1]).add(new Poly([-1], 2)).scale(new Rational(step, 3));
    const field = 18 + step;
    const expected = [a, b, b];
    expect(
      formulas.map((f) => f.polynomialValue(field, { starts: [3, 15] }, { starts: [0, 1] })),
    ).toEqual(expected);
    const at = catalog.at(field);
    const row = at.reduceRow({
      primary: blocks(1, 1, 1, 1, 1, 1),
      exponents: [0, 6, 12, 2, 8, 14],
      scalarWeight: -6,
    });
    const same = at.reduceRow({
      primary: blocks(1, 1, 1, 1, 1, 1),
      exponents: [8, 4, 14, 10, 2, 16],
      scalarWeight: -18,
    });
    expect(same.key).toBe(row.key);
    expect(row.scalarWeight).toBe(0n);
    const x = { primary: blocks(3, 3), exponents: [0, 1], scalar: new Rational(1, 36) };
    const col = at.reduceClass(x);
    expect(col.family.obstruction).toBe(1);
    expect(row.value(col)).toEqual(a);
    expect(row.value(at.reduceClass({ ...x, labelPower: 1 }))).toEqual(b);
    expect(at.reduceClass({ ...x, labelPower: 1 }).key).toBe(
      at.reduceClass({ ...x, originPower: 1 }).key,
    );
    expect(at.reduceClass({ ...x, exponents: [9, 10] }).key).toBe(col.key);
    expect(at.reduceClass({ ...x, exponents: [1, 2], scalar: new Rational(3, 36) }).key).toBe(
      col.key,
    );
    expect(() =>
      formulas[0].polynomialValue(5 + step, { starts: [3, 15] }, { starts: [0, 1] }),
    ).toThrow();
  });

  it(
    'keeps both determinant marks when a central translate fixes the ' + form + ' spectrum',
    () => {
      const catalog = intermediateTypeACatalog(4, form, { kernelOrder: 2 });
      const branch = catalog.branch(4);
      const fixed = [...branch.classFamilies(profile(2, 2))];
      expect(fixed).toHaveLength(2);
      for (const f of fixed) {
        expect(f.obstruction).toBe(0);
        expect(f.stabilizer).toBe(2);
        // The compressed determinant 2k is zero modulo Q, leaving k=0,Q/2.
        expect(f.multiplicity.equals(2)).toBe(true);
        expect(f.centralizerOrder.mul(f.classSize.numerator)).toEqual(
          catalog.groupOrder.mul(f.classSize.denominator),
        );
      }
      const classes = [...branch.classFamilies(profile(1, 4))].filter((f) => f.obstruction === 0);
      const rows = [...branch.rowFamilies(profile(4, 1))];
      expect(rows.map((r) => r.index)).toEqual([0, 1]);
      const f = rows[0].expression(classes[0]);
      expect(f.formula).toMatchObject({ order: 2, fullOrder: 4, stride: 2 });
      const first = new Poly([1, 0, step]).scale(new Rational(1, 2));
      const second = new Poly([1, 0, -step]).scale(new Rational(1, 2));
      const field = 4 + step;
      const values = rows.map((r) =>
        classes.map((c) =>
          r.expression(c).polynomialValue(field, { starts: [0] }, { starts: [0] }),
        ),
      );
      expect(values).toEqual([
        [first, second],
        [second, first],
      ]);
      const at = catalog.at(field);
      const column = at.reduceClass({
        primary: blocks(2, 2),
        exponents: [0, 2],
        scalar: new Rational(0),
      });
      expect(column.family.stabilizer).toBe(2);
      expect(
        at.reduceClass({
          primary: blocks(2, 2),
          exponents: [2, 0],
          scalar: new Rational(0),
          labelPower: 1,
        }).key,
      ).not.toBe(column.key);
    },
  );

  it('preserves the cubic projector on a ' + form + ' twelve-chain in characteristic two', () => {
    const catalog = intermediateTypeACatalog(12, form, { kernelOrder: 2 });
    const branch = catalog.branch(3);
    const [c] = branch.classFamilies(profile(1, 12));
    const rows = [...branch.rowFamilies(profile(3, 4))];
    expect(c.markCount).toBe(3);
    const expr = rows[1].expression(c);
    expect(expr.formula.components.map((x) => x.order)).toEqual([1, 3]);
    const value = expr.polynomialValue(3 + step, { starts: [0] }, { starts: [0] });
    expect(value).toEqual(new Poly([1]).add(new Poly([-1], 4)).scale(new Rational(1, 3)));
    expect(() => expr.polynomialValue(3 + step, { starts: [1] }, { starts: [0] })).toThrow(
      /residue/,
    );
  });

  it('takes the correct signed third turn on one ' + form + ' orbit', () => {
    // A start 1/9 has successive F-translates 4/9,7/9 for GL₃(4)
    // and 7/9,4/9 for GU₃(2). Only the second permutation is inverse.
    const branch = intermediateTypeACatalog(3, form, { kernelOrder: 1 }).branch(3);
    const [c] = branch.classFamilies(profile(1, 3));
    const rows = [
      ...branch.rowFamilies({
        order: 3,
        primary: [{ degree: 1, partition: [1], residue: 1 }],
      }),
    ];
    expect(rows[0].coordinates[0].copies).toBe(1);
    expect(rows[0].coordinates[0].rotation).toBe((3 - step) / 2);
    expect(rows[0].multiplicity.equals(1)).toBe(true);
    const trace = (weight: number) =>
      new Poly([step]).add(new Poly([weight], 1)).scale(new Rational(1, 3));
    expect(
      rows.map((r) => r.expression(c).polynomialValue(3 + step, { starts: [1] }, { starts: [0] })),
    ).toEqual([trace(2), trace(-1), trace(-1)]);
  });

  it('resolves tied ' + form + ' scalar translates in the central torus', () => {
    // For Q = q−ε = 4 the two opposite chains have the same decoration.
    // Shifts by 1/4 and 3/4 both minimize the start. With b = 3 their
    // torus coordinates are 3/4 and 1/4, so the second shift must win.
    const catalog = intermediateTypeACatalog(4, form, {
      kernelOrder: 4,
      kernelCoordinates: [3],
      frobenius: [[step]],
    });
    const type = profile(2, 2);
    const field = 4 + step;
    const family = [...catalog.branch(4).classFamilies(type)].find((c) => c.obstruction === 0)!;
    expect(family.multiplicity.numerator).toEqual(q.sub(step));
    expect(family.multiplicity.denominator).toBe(2n);
    expect(family.stabilizer).toBe(1);
    const point = family.specialize(field, { starts: [2] });
    expect(point.starts).toEqual([0n]);
    expect(point.torus).toEqual([new Rational(1, 4)]);
    const at = catalog.at(field);
    const lift = at.reduceClass({
      primary: blocks(2, 2),
      scalar: new Rational(0),
      torus: [new Rational(0)],
      exponents: [1, 3],
    });
    expect(lift.key).toBe(point.key);
    const columns = [...at.classes(type)];
    expect(columns.map((c) => c.torus)).toEqual([[new Rational(0)], [new Rational(1, 4)]]);
  });

  it('reduces the ' + form + ' dimension-one endpoint to the central torus', () => {
    const at = intermediateTypeACatalog(1, form, { kernelOrder: 1, frobenius: [[-1]] }).at(3);
    const rows = [...at.rows()],
      cols = [...at.classes()];
    expect(rows).toHaveLength(4);
    expect(cols).toHaveLength(4);
    expect(rows[2].value(cols[1]).evaluate(3).toBigInt()).toBe(-1n);
  });

  // The two adjoint rank-one forms give PGL2(3) ≅ S4.
  it('has the independent S4 degrees and class equation in the ' + form + ' form', () => {
    const catalog = intermediateTypeACatalog(2, form, { kernelOrder: 2 });
    const at = catalog.at(3);
    const rows = [...at.rows()],
      cols = [...at.classes()];
    expect(rows.map((r) => Number(r.degree)).sort()).toEqual([1, 1, 2, 3, 3]);
    expect(cols.map((c) => Number(c.classSize)).sort()).toEqual([1, 3, 6, 6, 8]);
    const signs = rows.filter((r) => r.degree === 1n);
    const character = signs.map((r) =>
      cols
        .map((c) => Number(r.value(c).evaluate(3).toBigInt()))
        .sort()
        .join(','),
    );
    expect(character.sort()).toEqual(['-1,-1,1,1,1', '1,1,1,1,1']);
  });
}

it('recovers the internal unitary rotation and all three independent GU₄ plane traces', () => {
  const at = intermediateTypeACatalog(4, 'unitary', { kernelOrder: 2 }).at(3);
  const pair = [0, 1].map((index) =>
    at.reduceRow({ primary: [{ degree: 2, partition: [2] }], exponents: [1], index }),
  );
  const { profile, coordinates, permutation } = pair[0].family;
  expect(profile).toEqual({ order: 2, primary: [{ degree: 1, partition: [2], residue: 1 }] });
  expect(coordinates[0]).toMatchObject({ period: 2, copies: 1, rotation: 1 });
  expect(permutation).toEqual([1, 0]);
  expect(coordinates[0].slope.numerator).toEqual(q.neg().add(1));
  expect(coordinates[0].slope.denominator).toBe(2n);
  expect(coordinates[0].stride.numerator).toEqual(q.pow(2).neg().add(1));
  expect(coordinates[0].stride.denominator).toBe(2n);
  const points = [
    { primary: blocks(4), exponents: [0] },
    { primary: [{ degree: 1, partition: [2, 2] }], exponents: [0] },
    { primary: blocks(2, 2), exponents: [0, 2] },
  ];
  const actual = points.map((x) => {
    const c = at.reduceClass({ ...x, scalar: new Rational(0) });
    const [a, b] = pair.map((r) => r.value(c));
    return a.add(b.scale(-1));
  });
  expect(actual).toEqual([new Poly([-1], 1), new Poly([-1], 2), new Poly([-1], 1)]);
  expect(actual.map((v) => Number(v.evaluate(3).toBigInt()))).toEqual(unitaryPlaneTraces());
});

it('detects larger decorated stabilizers, shorter orbits and incompatible field branches', () => {
  const catalog = intermediateTypeACatalog(4, 'linear', { kernelOrder: 2 });
  const [row] = catalog.branch(4).rowFamilies(profile(1, 1, 1, 1, 1));
  expect(() => row.specialize(5, { starts: [0, 1, 2, 3] })).toThrow(/larger/);
  expect(() => row.specialize(5, { starts: [0, 0, 2, 3] })).toThrow(/disjoint/);
  expect(() => row.specialize(3, { starts: [0, 1, 2, 3] })).toThrow(/branch/);
  expect(() => catalog.branch(3)).toThrow(/divisor/);
  const at = catalog.at(5);
  expect(() => at.reduceRow({ primary: [{ degree: 4, partition: [1] }], exponents: [0] })).toThrow(
    /period/,
  );
  expect(() =>
    at.reduceClass({ primary: blocks(4), exponents: [0], scalar: new Rational(1, 8) }),
  ).toThrow(/determinant/);
  expect(() => at.reduceRow({ primary: blocks(1, 3), exponents: [0, 1] })).toThrow(/kernel/);
});
