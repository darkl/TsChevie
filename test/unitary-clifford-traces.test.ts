// Independent normalization checks for docs/unitary-clifford-traces.md.
// The ordered SU evaluator remains guarded. Use only the public GU input
// and compare the predicted trace with a different realization of the row.
import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { primitiveField } from './fixtures/finite-field/FiniteField.js';
import { unitaryPlaneTraces } from './fixtures/finite-field/UnitaryPlaneTraces.js';

const z = a.CyclotomicNumber.rootOfUnity(3);
const x = a.symbolicElement('x', { fieldDegree: 2, norm: a.symbolicConstant(1) });
const y = a.symbolicElement('y', { fieldDegree: 2, norm: a.symbolicConstant(1) });

it('orders the SU2(3) pair by the dual of the upper Gelfand–Graev character', () => {
  const input = a.specialUnitaryCharacterExpression(
    a.rootdatum('su', 2),
    { factors: [{ degree: 2, partition: [1], character: 'eta' }] },
    a.determinantOneJordanClass(a.rootdatum('su', 2), {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [2], element: x }],
    }),
  );
  const options = { fieldSize: 3, character: [1], eigenvalues: { x: 0 } };
  expect(input.restrictionIndex(3, [1])).toBe(2);
  const sum = input.lift.specialize(options).value;
  expect(sum.equals(1)).toBe(true);
  // In SL2(3) the two summands are twists of the quaternionic doublet.
  // The row with psi in its U-spectrum has eigenvalues 1,z and its
  // Alvis–Curtis dual, row zero, has 1,z^-1.
  const t = z.sub(z.pow(2)).neg();
  const checked = [z.pow(2).add(1), z.add(1)];
  for (let power = 0; power < 2; power++) {
    const delta = (-1) ** power;
    for (let j = 0; j < 2; j++) {
      expect(
        sum
          .add(t.mul(delta * (-1) ** j))
          .div(2)
          .equals(checked[j ^ power]),
      ).toBe(true);
    }
  }
  expect(() => input.specialize(options)).toThrow(/individual SU/);
});

it('resolves an order-three restriction in PSU3(2) by its three linear characters on Q8', () => {
  const G = a.rootdatum('su', 3);
  const primary = [{ degree: 1, partition: [3], element: x }];
  const input = a.specialUnitaryCharacterExpression(
    G,
    {
      factors: ['a', 'b', 'c'].map((character) => ({ degree: 1, partition: [1], character })),
      descent: 'psu',
    },
    a.determinantOneJordanClass(G, { kind: 'special-unitary', primary }),
  );
  const options = { fieldSize: 2, character: [0, 1, 2], eigenvalues: { x: 0 } };
  expect(input.restrictionIndex(2, options.character)).toBe(3);
  const sum = input.lift.specialize(options).value;
  expect(sum.equals(-1)).toBe(true);
  const field = primitiveField(2, 2);
  for (let power = 0; power < 3; power++) {
    const label = a.determinantOneJordanClass(G, { kind: 'special-unitary', primary }, power);
    expect(label.specialize(options).projectiveLabel.power).toBe(power);
    for (let j = 0; j < 3; j++) {
      // In the upper Sylow subgroup, determinant gamma of diag(1,gamma,1)
      // acts on the first simple coordinate by gamma^-1.
      const t = field.pow(field.generator, (j - power + 3) % 3);
      const expected = (-1) ** field.add(t, field.mul(t, t));
      const phase = z.pow(power - j);
      expect(
        sum
          .add(phase.add(phase.pow(2)).mul(2))
          .div(3)
          .equals(expected),
      ).toBe(true);
    }
  }
});

it('checks the GU4(3) repeated quadratic row on a regular block, its cut, and a mixed class', () => {
  const options = { fieldSize: 3, character: [1], eigenvalues: { x: 0, y: new a.Rational(1, 2) } };
  const primary = [
    { degree: 1, partition: [2], element: x },
    { degree: 1, partition: [2], element: y },
  ];
  const G = a.rootdatum('su', 4);
  const input = a.specialUnitaryCharacterExpression(
    G,
    { factors: [{ degree: 2, partition: [2], character: 'eta' }] },
    a.determinantOneJordanClass(G, { kind: 'special-unitary', primary }),
  );
  expect(input.restrictionIndex(3, [1])).toBe(2);
  expect(input.lift.degree.equals(a.q.add(1).mul(a.q.pow(3).add(1)))).toBe(true);
  const smaller = a.unitaryCharacterExpression(
    a.rootdatum('u', 2),
    { factors: [{ degree: 1, partition: [2], character: 'xi' }] },
    primary.map((f) => ({ ...f, partition: [1] })),
  );
  expect(smaller.terms).toHaveLength(1);
  expect(smaller.terms[0].coefficient.equals(1)).toBe(true);
  const value = smaller.specialize(options).value;
  expect(value.equals(-1)).toBe(true);
  // C=-3, mark 1. The mixed term includes both the reversal sign and xi(-1).
  const traces = unitaryPlaneTraces();
  expect(traces).toEqual([-3, -9, -3]);
  expect(value.mul(3).equals(traces[2])).toBe(true);
  const sum = input.lift.specialize(options).value;
  expect(sum.equals(-1)).toBe(true);
  expect(sum.add(traces[2]).div(2).equals(-2)).toBe(true);
  expect(sum.sub(traces[2]).div(2).equals(1)).toBe(true);
});
