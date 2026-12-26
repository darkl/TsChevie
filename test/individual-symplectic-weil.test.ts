import { expect, it } from 'vitest';
import * as api from '../src/index.js';

function mixed(label: string): api.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      {
        length: 1,
        sign: 1,
        multiplicity: 1,
        element: api.symbolicElement('a', { fieldDegree: 1 }),
      },
    ],
    selfDualBlocks: [
      { element: api.symbolicConstant(1), rank: 1, unipotentClass: { characteristic: 0, label } },
    ],
  };
}

const group = api.rootdatum('sp', 4);
const split = ['2(11)', '2(2)'];
const phases = [1, -1] as const;

// GAP CTblLib 1.3.11 S4(9), rows 2 and 3. The four order-24 columns
// 49..52 have centralizer 72. Powers 8 and 9 give [4,4,5,5] (transvections)
// and [22,23,22,23] (semisimple), respectively. For a = 1+i, a^4 = -1,
// the eighth power takes b to -b in the same square class. Choose 4 for
// the split transvection and fix the first row by its value 14 there.
// Interchanging a and a^3 swaps the two semisimple columns harmlessly.
it('separates the two rational transvection labels in the degree-41 PSp4(9) pair', () => {
  const rows = phases.map((phase) =>
    split.map((label) =>
      api.symplecticWeilExpression(group, { parity: 'even', phase, descent: 'psp' }, mixed(label)),
    ),
  );
  for (const [i, row] of rows.entries()) {
    for (const [j, f] of row.entries()) {
      const branch = f.branches.find((b) => b.qMod4 === 1)!;
      expect(branch.centralSign).toBe(1);
      expect(branch.coefficient.coefficient(0).equals(new api.Rational(1, 2))).toBe(true);
      expect(
        branch.coefficient.coefficient(0.5).equals(new api.Rational(i === j ? 1 : -1, 2)),
      ).toBe(true);
      expect(f.quadraticArguments.map((x) => String(x.order))).toEqual(['q - 1']);
    }
  }
  for (const k of [1, 3]) {
    const options = { fieldSize: 9, eigenvalues: { a: new api.Rational(k, 8) } };
    const values = rows.map((row) =>
      row.map((f) => {
        const { degree, value } = f.specialize(options);
        expect(degree).toBe(41n);
        const polynomial = f.polynomialValue(options);
        expect(polynomial.coefficient(0).equals(new api.Rational(-1, 2))).toBe(true);
        expect(polynomial.evaluate(9).toBigInt()).toBe(value.toBigInt());
        return value.toBigInt();
      }),
    );
    expect(values).toEqual([
      [-2n, 1n],
      [1n, -2n],
    ]);
    expect(values[0].map((v, i) => v + values[1][i])).toEqual([-1n, -1n]);
  }
});

it('fixes the row names on pure transvections, independently of the mixed columns', () => {
  const values = phases.map((phase) =>
    split.map((label) => {
      const parameter = {
        ...mixed(label),
        cycles: [],
        selfDualBlocks: [
          {
            rank: 2,
            element: api.symbolicConstant(1),
            unipotentClass: { characteristic: 0 as const, label: label.replace('2(', '211(') },
          },
        ],
      };
      return api
        .symplecticWeilExpression(group, { parity: 'even', phase }, parameter)
        .specialize({ fieldSize: 9, eigenvalues: {} })
        .value.toBigInt();
    }),
  );
  expect(values).toEqual([
    [14n, -13n],
    [-13n, 14n],
  ]);
});

it('retains the imaginary Gauss phase and enforces descent on the selected field', () => {
  const parameter = { ...mixed('2(11)'), cycles: [] };
  const sp = api.rootdatum('sp', 2);
  const row = api.symplecticWeilExpression(
    sp,
    { parity: 'odd', phase: 1, descent: 'psp' },
    parameter,
  );
  const value = row.specialize({ fieldSize: 3, eigenvalues: {} }).value;
  expect(value.radicand).toBe(3n);
  expect(value.a.equals(new api.Rational(-1, 2))).toBe(true);
  expect(value.b.equals(api.CyclotomicNumber.rootOfUnity(4).mul(new api.Rational(1, 2)))).toBe(
    true,
  );
  expect(() => row.specialize({ fieldSize: 5, eigenvalues: {} })).toThrow(/descend/);
  expect(() => row.specialize({ fieldSize: 4, eigenvalues: {} })).toThrow();
});
