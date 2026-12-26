import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { primitiveField } from './fixtures/finite-field/FiniteField.ts';
import { unitaryPlaneTraces } from './fixtures/finite-field/UnitaryPlaneTraces.ts';

const one = a.symbolicElement('x', { fieldDegree: 2, norm: a.symbolicConstant(1) });
const minusOne = a.symbolicElement('y', { fieldDegree: 2, norm: a.symbolicConstant(1) });
const z = a.CyclotomicNumber.rootOfUnity(3);
const quadratic = { factors: [{ degree: 2, partition: [1], character: 'eta' }] };
const pair = { order: 2, determinantPermutation: [1, 0], originPower: 0 };

it('orders the GU2(3) restriction with the dual Gelfand–Graev datum', () => {
  const G = a.rootdatum('su', 2);
  for (const labelPower of [0, 1]) {
    const parameter = a.determinantOneJordanClass(
      G,
      {
        kind: 'special-unitary',
        primary: [{ degree: 1, partition: [2], element: one }],
      },
      labelPower,
    );
    const source = a.specialUnitaryCharacterExpression(G, quadratic, parameter);
    expect(() =>
      source.specialize({
        fieldSize: 3,
        character: [1],
        eigenvalues: { x: 0, y: new a.Rational(1, 2) },
      }),
    ).toThrow(/individual SU/);
    for (const index of [0, 1]) {
      const formula = source.orderedConstituent({ ...pair, index });
      expect(
        formula.components[1].coefficient.equals(
          new a.RationalLaurentPolynomial((-1) ** (index + labelPower + 1), 2),
        ),
      ).toBe(true);
      expect(formula.components[1].regularScalar).toEqual({
        kind: 'unitary-regular-scalar',
        order: 2,
        minusOnePower: 0,
        quadraticGauss: true,
      });
      expect(formula.components[1].coordinates[0].shift.equals(new a.Rational(1, 2))).toBe(true);
      const expected = z.pow((index + labelPower) % 2 === 0 ? 2 : 1).add(1);
      const value = formula.specialize({
        fieldSize: 3,
        character: [1],
        eigenvalues: { x: 0, y: new a.Rational(1, 2) },
      });
      expect(value.value.equals(expected)).toBe(true);
      expect(value.degree.equals(2)).toBe(true);
      expect(value.label.power).toBe(labelPower);
      const psu = a.specialUnitaryCharacterExpression(
        G,
        { ...quadratic, descent: 'psu' },
        parameter,
      );
      expect(() =>
        psu.orderedConstituent({ ...pair, index }).specialize({
          fieldSize: 3,
          character: [1],
          eigenvalues: { x: 0, y: new a.Rational(1, 2) },
        }),
      ).toThrow(/scalar/);
    }
  }
});

it('retains the symbolic cubic projector result and checks PSU3(2) and PSU3(5)', () => {
  const G = a.rootdatum('su', 3);
  for (const labelPower of [0, 1, 2])
    for (const index of [0, 1, 2]) {
      const parameter = a.determinantOneJordanClass(
        G,
        {
          kind: 'special-unitary',
          primary: [{ degree: 1, partition: [3], element: one }],
        },
        labelPower,
      );
      const source = a.specialUnitaryCharacterExpression(
        G,
        {
          factors: ['a', 'b', 'c'].map((character) => ({ degree: 1, partition: [1], character })),
          descent: 'psu',
        },
        parameter,
      );
      const formula = source.orderedConstituent({
        order: 3,
        index,
        determinantPermutation: [1, 2, 0],
        originPower: 0,
      });
      // The independent Whittaker projector has both traces +q.
      const weight = index === labelPower ? 2 : -1;
      expect(
        formula.components[1].coefficient.equals(
          new a.RationalLaurentPolynomial(a.q.mul(weight), 3),
        ),
      ).toBe(true);
      expect(formula.components[1].source.terms[0].coefficient.equals(1)).toBe(true);
      for (const fieldSize of [2, 5]) {
        const third = (fieldSize + 1) / 3;
        const value = formula.specialize({
          fieldSize,
          character: [0, third, 2 * third],
          eigenvalues: { x: 0, y: new a.Rational(1, 2) },
        });
        expect(
          value.value.equals(index === labelPower ? (2 * fieldSize - 1) / 3 : -(fieldSize + 1) / 3),
        ).toBe(true);
        expect(value.projectiveLabel.power).toBe(labelPower);
      }
    }
});

it('matches the independent GU4(3) plane trace on regular, cut and mixed columns', () => {
  expect(unitaryPlaneTraces()).toEqual([-3, -9, -3]);
  const G = a.rootdatum('su', 4);
  const character = { factors: [{ degree: 2, partition: [2], character: 'eta' }] };
  const columns = [
    [{ degree: 1, partition: [4], element: one }],
    [{ degree: 1, partition: [2, 2], element: one }],
    [
      { degree: 1, partition: [2], element: one },
      { degree: 1, partition: [2], element: minusOne },
    ],
  ];
  for (const [column, primary] of columns.entries()) {
    const parameter = a.determinantOneJordanClass(G, { kind: 'special-unitary', primary });
    const source = a.specialUnitaryCharacterExpression(G, character, parameter);
    const formula = source.orderedConstituent({ ...pair, index: 0 });
    const component = formula.components[1];
    if (!component.regularScalar) throw new Error('Expected a nonidentity unitary trace scalar');
    expect(component.regularScalar.minusOnePower).toBe(1);
    expect(component.regularScalar.quadraticGauss).toBe(false);
    expect(component.coordinates[0].shift.equals(new a.Rational(1, 2))).toBe(true);
    const value = formula.specialize({
      fieldSize: 3,
      character: [1],
      eigenvalues: { x: 0, y: new a.Rational(1, 2) },
    });
    const trace = value.terms
      .filter((t) => t.order === 2)
      .reduce((s, t) => s.add(t.contribution.mul(2)), a.CyclotomicNumber.of(0));
    expect(trace.equals([-3, -9, -3][column])).toBe(true);
    const other = source
      .orderedConstituent({ ...pair, index: 1 })
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { x: 0, y: new a.Rational(1, 2) } });
    expect(
      value.value.add(other.value).equals(
        source.lift.specialize({
          fieldSize: 3,
          character: [1],
          eigenvalues: { x: 0, y: new a.Rational(1, 2) },
        }).value,
      ),
    ).toBe(true);
    if (column === 2) {
      expect(component.coefficient.equals(new a.RationalLaurentPolynomial(a.q, 2))).toBe(true);
      expect(value.value.equals(-2) && other.value.equals(1)).toBe(true);
    }
  }
});

it('retains the canonical cut origin, determinant phases and the unselected guard', () => {
  const G = a.rootdatum('su', 3);
  const character = {
    factors: ['a', 'b', 'c'].map((character) => ({ degree: 1, partition: [1], character })),
  };
  const options = {
    fieldSize: 5,
    character: [0, 2, 4],
    eigenvalues: { x: 0, y: new a.Rational(1, 2) },
  };
  const selection = { order: 3, index: 0, determinantPermutation: [1, 2, 0], originPower: 0 };
  const source = a.specialUnitaryCharacterExpression(
    G,
    character,
    a.determinantOneJordanClass(G, {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [3], element: one }],
    }),
  );
  expect(source.orderedConstituent(selection).specialize(options).value.equals(3)).toBe(true);
  expect(
    source
      .orderedConstituent({ ...selection, originPower: 1 })
      .specialize(options)
      .value.equals(-2),
  ).toBe(true);
  expect(() =>
    source
      .orderedConstituent({ ...selection, determinantPermutation: [2, 0, 1] })
      .specialize(options),
  ).toThrow(/translation/);
  expect(() =>
    source.orderedConstituent(selection).specialize({ ...options, character: [0, 1, 2] }),
  ).toThrow(/stabilizer|self-twist/);
  expect(() => source.specialize(options)).toThrow(/individual SU/);
});

it('checks the cubic normalization directly on the quadratic-field simple-root sum', () => {
  // The multiplicity-one Whittaker projector reduces the cubic row's
  // nonidentity trace to this sum. It does not use a compressed GU value.
  for (const q of [2, 5]) {
    const F = primitiveField(q, 2);
    const additive = a.CyclotomicNumber.rootOfUnity(q);
    for (const power of [1, 2]) {
      let sum = a.CyclotomicNumber.of(0);
      for (let k = 0; k < q * q - 1; k++) {
        const t = F.pow(F.generator, k);
        const tr = F.add(t, F.pow(t, q));
        sum = sum.add(z.pow(-power * k).mul(additive.pow(tr)));
      }
      expect(sum.equals(q)).toBe(true);
    }
  }
});

it('uses inverse Frobenius and the signed actual residue in a one-orbit cubic restriction', () => {
  const G = a.rootdatum('su', 3);
  const source = a.specialUnitaryCharacterExpression(
    G,
    {
      factors: [{ degree: 3, partition: [1], character: 'eta' }],
    },
    a.determinantOneJordanClass(G, {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [3], element: one }],
    }),
  );
  // -2 on phases (1,7,4)/9. Translation by 1/3 is (0,2,1), not its inverse.
  const selection = { order: 3, index: 0, determinantPermutation: [2, 0, 1], originPower: 0 };
  const formula = source.orderedConstituent(selection);
  expect(formula.components[1].source.character.factors[0].degree).toBe(1);
  const value = formula.specialize({
    fieldSize: 2,
    character: [1],
    eigenvalues: { x: new a.Rational(1, 3) },
  });
  expect(value.value.equals(z)).toBe(true);
  expect(() =>
    source.orderedConstituent({ ...selection, determinantPermutation: [1, 2, 0] }).specialize({
      fieldSize: 2,
      character: [1],
      eigenvalues: { x: 0 },
    }),
  ).toThrow(/translation/);
});

it('preserves the order-four phases and the q-dependent alpha(-1) factor', () => {
  const G = a.rootdatum('su', 4);
  const character = {
    factors: ['a', 'b', 'c', 'd'].map((character) => ({ degree: 1, partition: [1], character })),
  };
  for (const q of [3, 7]) {
    const root = a.CyclotomicNumber.rootOfUnity(q);
    let gauss = a.CyclotomicNumber.of(0);
    for (let x = 1; x < q; x++) {
      const square = Array.from({ length: q - 1 }, (_, k) => (k + 1) ** 2 % q).includes(x);
      gauss = gauss.add(root.pow(x).mul(square ? 1 : -1));
    }
    for (const labelPower of [0, 1, 2, 3])
      for (const index of [0, 1, 2, 3]) {
        const source = a.specialUnitaryCharacterExpression(
          G,
          character,
          a.determinantOneJordanClass(
            G,
            {
              kind: 'special-unitary',
              primary: [{ degree: 1, partition: [4], element: one }],
            },
            labelPower,
          ),
        );
        const f = source.orderedConstituent({
          order: 4,
          index,
          determinantPermutation: [1, 2, 3, 0],
          originPower: 0,
        });
        const quartic = f.components.find((c) => c.order === 4);
        expect(quartic?.regularScalar).toEqual({
          kind: 'unitary-regular-scalar',
          order: 4,
          minusOnePower: 1,
          quadraticGauss: true,
        });
        const residues = [0, 1, 2, 3].map((k) => (k * (q + 1)) / 4);
        const options = { fieldSize: q, character: residues, eigenvalues: { x: 0 } };
        const got = f.specialize(options);
        const phase = a.CyclotomicNumber.rootOfUnity(4).pow(labelPower - index);
        const polynomial = f.polynomialValue(options);
        const quarticPhase = phase
          .add(phase.pow(3))
          .mul(a.CyclotomicNumber.rootOfUnity(4))
          .mul((-1) ** ((q + 1) / 4));
        expect(polynomial.coefficient(1.5).equals(quarticPhase.div(4))).toBe(true);
        expect(
          polynomial.coefficient(1).equals(new a.Rational(-((-1) ** (labelPower - index)), 4)),
        ).toBe(true);
        const trace = gauss.mul(q * (-1) ** ((q + 1) / 4));
        const expected = phase
          .add(phase.pow(3))
          .mul(trace)
          .sub(q * (-1) ** (labelPower - index))
          .add(1)
          .div(4);
        expect(got.value.equals(expected)).toBe(true);
      }
  }
});

it('validates both domains on zero or absent components and enforces finite exact budgets', () => {
  const G = a.rootdatum('su', 2);
  const source = a.specialUnitaryCharacterExpression(
    G,
    quadratic,
    a.determinantOneJordanClass(G, {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [1, 1], element: one }],
    }),
  );
  const f = source.orderedConstituent({ ...pair, index: 0 });
  expect(f.components).toHaveLength(1);
  expect(
    f.specialize({ fieldSize: 3, character: [1], eigenvalues: { x: 0 } }).value.equals(2),
  ).toBe(true);
  expect(() => f.specialize({ fieldSize: 3, character: [2], eigenvalues: { x: 0 } })).toThrow(
    /Frobenius|stabilizer/,
  );
  expect(() => source.orderedConstituent({ ...pair, index: 2 })).toThrow(/index/);
  expect(() => source.orderedConstituent({ ...pair, index: 0 }, 0)).toThrow(/maximumTerms/);
  const regular = a.specialUnitaryCharacterExpression(
    G,
    quadratic,
    a.determinantOneJordanClass(G, {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [2], element: one }],
    }),
  );
  const small = regular.orderedConstituent({ ...pair, index: 0 }, 2);
  expect(() => small.specialize({ fieldSize: 3, character: [1], eigenvalues: { x: 0 } })).toThrow(
    /maximumTerms/,
  );
  const even = source.orderedConstituent({
    order: 1,
    index: 0,
    determinantPermutation: [0, 1],
    originPower: 0,
    additiveCharacterSquareClass: -1,
  });
  expect(() => even.specialize({ fieldSize: 2, character: [1], eigenvalues: { x: 0 } })).toThrow(
    /square/,
  );
});

it('transports additive scales over a square field and preserves determinant twists', () => {
  const G = a.rootdatum('su', 2);
  const source = a.specialUnitaryCharacterExpression(
    G,
    { ...quadratic, descent: 'psu' },
    a.determinantOneJordanClass(G, {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [2], element: one }],
    }),
  );
  const F = primitiveField(3, 2);
  const squares = new Set(Array.from({ length: 8 }, (_, k) => F.pow(F.generator, 2 * k)));
  let gauss = a.CyclotomicNumber.of(0);
  for (let t = 1; t < 9; t++)
    gauss = gauss.add(z.pow(F.add(t, F.pow(t, 3))).mul(squares.has(t) ? 1 : -1));
  expect(gauss.equals(3)).toBe(true);
  for (const additiveCharacterSquareClass of [1, -1] as const) {
    const f = source.orderedConstituent({ ...pair, index: 0, additiveCharacterSquareClass });
    const expected = gauss.mul(-additiveCharacterSquareClass).add(1).div(2);
    // The GU determinant twist adds -(q-1) to this even-degree coordinate.
    for (const residue of [4, -4]) {
      const value = f.specialize({ fieldSize: 9, character: [residue], eigenvalues: { x: 0 } });
      expect(value.value.equals(expected)).toBe(true);
      expect(value.projectiveLabel.power).toBe(0);
    }
  }
});

it('retains both PSU4(3) mixed cut marks when a scalar exchanges the primary eigenspaces', () => {
  const G = a.rootdatum('su', 4);
  for (const labelPower of [0, 1]) {
    const source = a.specialUnitaryCharacterExpression(
      G,
      {
        factors: ['trivial', 'quadratic'].map((character) => ({
          degree: 1,
          partition: [2],
          character,
        })),
        descent: 'psu',
      },
      a.determinantOneJordanClass(
        G,
        {
          kind: 'special-unitary',
          primary: [
            { degree: 1, partition: [2], element: one },
            { degree: 1, partition: [2], element: minusOne },
          ],
        },
        labelPower,
      ),
    );
    expect(source.restrictionIndex(3, [0, 2])).toBe(2);
    for (const index of [0, 1]) {
      const formula = source.orderedConstituent({ ...pair, index });
      // The two degree-two dual blocks are exchanged by the quadratic twist.
      // The independent ordinary sum is 3. With the standard cut mark
      // the ordered values are (3,0), and the other rational class swaps them.
      for (const shift of [0, 1, 2, 3]) {
        const options = {
          fieldSize: 3,
          character: [0, 2],
          eigenvalues: {
            x: new a.Rational(shift, 4),
            y: new a.Rational(shift + 2, 4),
          },
        };
        expect(source.lift.specialize(options).value.equals(3)).toBe(true);
        const value = formula.specialize(options);
        expect(value.value.equals(index === labelPower ? 3 : 0)).toBe(true);
        expect(value.label.power).toBe(labelPower);
        expect(value.projectiveLabel.power).toBe(labelPower);
      }
    }
  }
});
