import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinaryTypeABranches,
  intermediateTypeACatalog,
  rootdatum,
  type OrdinaryFamily,
  type OrdinaryPolynomial,
  CyclotomicHalfPolynomial as Poly,
  Rational,
} from '../src/index.js';

function copy<T>(value: T): T {
  const decoded: unknown = JSON.parse(JSON.stringify(value));
  expect(decoded).toStrictEqual(value);
  return decoded as T;
}

function shape(order: number, parts: readonly number[], residue: number = 0) {
  return ({ domain: d }: OrdinaryFamily) =>
    d.kind === 'determinant' &&
    d.order === order &&
    d.slots.length === parts.length &&
    d.slots.every(
      (p, i) => p.degree === 1 && p.residue === residue && p.partition.join() === String(parts[i]),
    );
}

function terms(p: OrdinaryPolynomial) {
  return p.terms.map((t) => [t.twicePower, ...t.coefficient.coefficients]);
}

function marked(c: OrdinaryFamily, obstruction: number, labelPower: number) {
  return c.marks.some(
    (m) =>
      m.kind === 'determinant-class' &&
      m.obstruction === obstruction &&
      m.labelPower === labelPower,
  );
}

const forms = [
  { form: 'linear', special: 'sl', image: 'psl', adjoint: 'pgl', step: 1 },
  { form: 'unitary', special: 'su', image: 'psu', adjoint: 'pgu', step: -1 },
] as const;

it('selects an attainable gcd branch from a presentation and preserves the central attachment', () => {
  const branches = copy(ordinaryTypeABranches({ kind: 'su', dimension: 7 }));
  expect(branches.map((x) => x.group.fieldIndex)).not.toContain(7);
  expect(branches.some((x) => x.group.fieldIndex === 14)).toBe(true);
  expect(() => ordinaryCharacterSelector({ kind: 'su', dimension: 7, fieldIndex: 7 })).toThrow(
    /branch/,
  );
  expect(() =>
    ordinaryTypeABranches({ kind: 'type-a', form: 'linear', dimension: 5, kernelOrder: 2 }),
  ).toThrow(/divide/);
  const a = copy(ordinaryTypeABranches(rootdatum('gl', 5)));
  const b = copy(ordinaryTypeABranches(rootdatum('tgl', 5, 2)));
  for (const [menu, weight] of [
    [a, '4'],
    [b, '2'],
  ] as const) {
    const choice = menu.find((x) => x.group.fieldIndex === 5)!;
    expect(choice.group).toMatchObject({
      kind: 'type-a',
      kernelCoordinates: [weight],
      kernelOrder: 5,
    });
    expect(ordinaryCharacterSelector(choice.group).field).toEqual(choice.field);
  }
  expect(a.map((x) => x.id)).not.toEqual(b.map((x) => x.id));
});

for (const { form, special, image, adjoint, step } of forms) {
  it('generates the ordered cubic ' + form + ' and finite projective pairs without a lift', () => {
    for (const [kind, classCount] of [
      [special, '3'],
      [image, '1'],
    ] as const) {
      const group = { kind, dimension: 3, fieldIndex: 3 };
      const picker = ordinaryCharacterSelector(group);
      const rows = copy(picker.characters({ limit: 200 })).items.filter(shape(3, [1]));
      const cols = copy(picker.classes({ limit: 200 })).items.filter(shape(1, [3]));
      expect(rows).toHaveLength(3);
      expect(cols).toHaveLength(3);
      expect(rows.map((r) => r.marks[0])).toEqual(
        [0, 1, 2].map((index) => ({ kind: 'constituent', order: 3, index, stride: 1 })),
      );
      const [first] = cols;
      expect(terms(first.multiplicity)).toEqual([[0, classCount]]);
      const pair = { characterId: rows[0].id, classId: first.id };
      const x = copy(ordinaryCharacterSelector(copy(group)).expression(copy(pair)));
      expect(x.characterConditions).toContainEqual({
        kind: 'determinant-self-twist',
        order: 3,
        permutation: [1, 2, 0],
      });
      expect(x.determinant?.primaries[0].element.constraints.length).toBe(Number(step === -1));
      if (x.value.kind !== 'generic') {
        throw new Error('Expected an odd-order projector');
      }
      const third = x.value.terms.items.find(
        (t) => t.phase.kind === 'determinant' && t.phase.order === 3,
      )!;
      expect(terms(third.coefficient)).toEqual([[2, '2/3']]);
      expect(third.phase).toMatchObject({
        coordinates: [{ degree: 1, power: 3, sourceCoordinate: 0, shift: '1' }],
      });
      const point = { fieldSize: 3 + step, character: [0], classCoordinates: [0] };
      for (const [i, r] of rows.entries()) {
        for (const [j, c] of cols.entries()) {
          const value = picker.specialize({ characterId: r.id, classId: c.id }, point);
          const expected = (step + [2, -1, -1][(i - j + 3) % 3] * point.fieldSize) / 3;
          expect(value.a.coefficients).toEqual([String(expected)]);
        }
      }
      const moved = { ...pair, determinant: { originPower: 1 } };
      expect(picker.specialize(moved, point)).toEqual(
        picker.specialize({ ...pair, classId: cols[1].id }, point),
      );
      expect(() =>
        picker.expression({ ...pair, determinant: { additiveCharacterSquareClass: -1 } }),
      ).toThrow(/square/);
      expect(() => picker.specialize(pair, { ...point, fieldSize: 7 })).toThrow();
    }
  });

  it(
    'distinguishes lifted and nonlifting ' + form + ' classes and validates compressed starts',
    () => {
      const group = { kind: 'type-a', dimension: 6, form, kernelOrder: 2, fieldIndex: 6 } as const;
      const p = ordinaryCharacterSelector(group);
      const rows = p.characters({ limit: 1200 }).items.filter(shape(3, [1, 1]));
      const c = p
        .classes({ limit: 1200 })
        .items.find((c) => shape(1, [3, 3])(c) && marked(c, 1, 0))!;
      expect(c.marks[0]).toMatchObject({ markCount: 3, determinantExponent: 3 });
      const point = { fieldSize: 18 + step, character: [3, 15], classCoordinates: [0, 1] };
      const pair = { characterId: rows[0].id, classId: c.id };
      expect(rows).toHaveLength(3);
      const formula = copy(p.expression(pair));
      expect(terms(formula.determinant!.scalarDiscrepancy)).toEqual([
        [0, '1'],
        [2, String(-step)],
      ]);
      const native = intermediateTypeACatalog(6, form, { kernelOrder: 2 }).branch(6);
      const profile = (order: number, part: number) => ({
        order,
        primary: [1, 2].map(() => ({ degree: 1, residue: 0, partition: [part] })),
      });
      const col = [...native.classFamilies(profile(1, 3))].find(
        (c) => c.obstruction === 1 && c.labelPower === 0,
      )!;
      const references = [...native.rowFamilies(profile(3, 1))].map((r) => r.expression(col));
      for (const [index, row] of rows.entries()) {
        const value = p.specialize({ ...pair, characterId: row.id }, point);
        const checked = references[index].polynomialValue(
          point.fieldSize,
          { starts: point.character },
          { starts: point.classCoordinates },
        );
        expect(value.a.coefficients).toEqual([
          String(checked.evaluate(point.fieldSize).toBigInt()),
        ]);
        expect(value.a.coefficients[0]).toBe(
          String((step * (1 + [2, -1, -1][index] * point.fieldSize ** 2)) / 3),
        );
      }
      expect(() => p.specialize(pair, { ...point, character: [3, 3] })).toThrow(/disjoint/);
      expect(() => p.specialize(pair, { ...point, character: [1, 15] })).toThrow(/residue/);
      expect(() => p.specialize(pair, { ...point, classCoordinates: [0, 2] })).toThrow(
        /determinant/,
      );
      const other = ordinaryCharacterSelector({ kind: adjoint, dimension: 6, fieldIndex: 6 });
      expect(() => other.expression(pair)).toThrow(/belong/);
    },
  );
}

function asPolynomial(serial: OrdinaryPolynomial) {
  let value = new Poly([]);
  for (const { twicePower, coefficient } of serial.terms) {
    expect(coefficient.order).toBe(1);
    const [n, d = '1'] = coefficient.coefficients[0].split('/');
    value = value.add(new Poly([new Rational(BigInt(n), BigInt(d))], twicePower / 2));
  }
  return value;
}

it('preserves the exact special and adjoint class counts and degree masses in dimension two', () => {
  // Over F₃ the special group is 2.A4, the finite image A4, and the full adjoint group S4.
  const cases = [
    { kind: 'sl', index: 2, constant: 4, divisor: 1, degrees: [1, 1, 1, 2, 2, 2, 3] },
    { kind: 'su', index: 4, constant: 4, divisor: 1, degrees: [1, 1, 1, 2, 2, 2, 3] },
    { kind: 'psl', index: 2, constant: 5, divisor: 2, degrees: [1, 1, 1, 3] },
    { kind: 'psu', index: 4, constant: 5, divisor: 2, degrees: [1, 1, 1, 3] },
    { kind: 'pgl', index: 2, constant: 2, divisor: 1, degrees: [1, 1, 2, 3, 3] },
    { kind: 'pgu', index: 4, constant: 2, divisor: 1, degrees: [1, 1, 2, 3, 3] },
  ] as const;
  for (const { kind, index, constant, divisor, degrees } of cases) {
    const picker = ordinaryCharacterSelector({ kind, dimension: 2, fieldIndex: index });
    const rows = picker.characters().items;
    const columns = picker.classes().items;
    for (const side of [rows, columns]) {
      const total = side.reduce((s, r) => s.add(asPolynomial(r.multiplicity)), new Poly([]));
      expect(total.scale(divisor)).toEqual(new Poly([constant, 0, 1]));
    }
    const mass = rows.reduce((s, r) => {
      const degree = asPolynomial(r.degree!);
      return s.add(asPolynomial(r.multiplicity).mul(degree).mul(degree));
    }, new Poly([]));
    expect(mass.scale(divisor)).toEqual(new Poly([-1, 0, 0, 0, 1], 1));
    const realized = rows.flatMap((r) =>
      Array<number>(Number(asPolynomial(r.multiplicity).evaluate(3).toBigInt())).fill(
        Number(asPolynomial(r.degree!).evaluate(3).toBigInt()),
      ),
    );
    expect(realized.sort((a, b) => a - b)).toEqual(degrees);
    if (divisor === 2) {
      const sizes = columns.flatMap((c) =>
        Array<number>(Number(asPolynomial(c.multiplicity).evaluate(3).toBigInt())).fill(
          12 / Number(asPolynomial(c.centralizerOrder!).evaluate(3).toBigInt()),
        ),
      );
      expect(sizes.sort((a, b) => a - b)).toEqual([1, 3, 4, 4]);
    }
  }
});

it('evaluates the nonlifting sign of S4 in both adjoint presentations', () => {
  for (const { kind, fieldIndex, character, coords } of [
    { kind: 'pgl', fieldIndex: 2, character: [1], coords: [1] },
    { kind: 'pgu', fieldIndex: 4, character: [2], coords: [0, 1] },
  ] as const) {
    const s = ordinaryCharacterSelector({ kind, dimension: 2, fieldIndex });
    const r = s.characters().items.find(shape(1, [2]))!;
    const c = s
      .classes()
      .items.find(
        (c) =>
          marked(c, 1, 0) &&
          c.inputs.length === coords.length &&
          c.domain.kind === 'determinant' &&
          c.domain.order === 1,
      )!;
    const pair = { characterId: r.id, classId: c.id };
    expect(
      s.specialize(pair, { fieldSize: 3, character, classCoordinates: coords }).a.coefficients,
    ).toEqual(['-1']);
    expect(() =>
      s.specialize(pair, { fieldSize: 3, character, classCoordinates: coords.map(() => 0) }),
    ).toThrow();
  }
});

it('separates incompatible Gauss signs over fields of equal residue, including extension fields', () => {
  for (const [kind, fieldIndex, character, k] of [
    ['sl', 2, 0, 12],
    ['psu', 4, 2, 14],
  ] as const) {
    const s = ordinaryCharacterSelector({ kind, dimension: 2, fieldIndex });
    const pair = {
      characterId: s.characters().items.find(shape(2, [1]))!.id,
      classId: s.classes().items.find(shape(1, [2]))!.id,
    };
    const { value } = copy(s.expression(pair));
    if (value.kind !== 'cases') {
      throw new Error('Expected a quadratic scalar');
    }
    expect(value.branches.map((b) => b.condition)).toEqual(
      [1, 3].map((exponent) => ({
        kind: 'gauss',
        modulus: 4,
        residue: 3,
        alternatives: [{ prime: 3, exponent }],
      })),
    );
    expect(value.branches.map((b) => terms(b.terms.items[1].coefficient))).toEqual([
      [[1, '0', '1/2']],
      [[1, '0', '-1/2']],
    ]);
    const point = { fieldSize: 3, character: [character], classCoordinates: [0] };
    expect(s.specialize(pair, point).b.coefficients).toEqual(['0', '1/2']);
    expect(
      s.specialize({ ...pair, determinant: { additiveCharacterSquareClass: -1 } }, point).b
        .coefficients,
    ).toEqual(['0', '-1/2']);
    expect(s.specialize(pair, { ...point, fieldSize: 27, character: [k] }).b.coefficients).toEqual([
      '0',
      '-3/2',
    ]);
  }
});
