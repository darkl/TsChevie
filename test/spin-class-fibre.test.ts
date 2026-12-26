import { expect, it } from 'vitest';
import {
  Rational,
  spinClassFibre,
  type SpinClassMarks,
  type SignedSpinFixed,
} from '../src/index.js';

const base = { spinor: 1, lift: 1 } as const;
const kernel = { spinor: 1, lift: -1 } as const;
const outer = { spinor: -1, lift: 1 } as const;
const both = { spinor: -1, lift: -1 } as const;
const all = [base, kernel, outer, both];
const plus = { eigenvalue: 1, partition: [3, 1], signs: [1, 1] } as const;
const minus = { ...plus, eigenvalue: -1 } as const;
const repeated = { eigenvalue: 1, partition: [1, 1, 1, 1], signs: [1] } as const;

function check(
  primary: readonly SignedSpinFixed[],
  stabilizer: readonly SpinClassMarks[],
  indices: readonly number[],
): void {
  const fibre = spinClassFibre({ primary }, 3);
  expect(fibre.stabilizer).toEqual(stabilizer);
  expect(all.map(fibre.classIndex)).toEqual(indices);
  expect(fibre.representatives).toHaveLength(4 / stabilizer.length);
  expect(fibre.centralizerRatio).toEqual(new Rational(2, stabilizer.length));
  for (const [i, point] of fibre.representatives.entries()) {
    expect(fibre.classIndex(point)).toBe(i);
  }
}

it('distinguishes all five stabilizers of a lift above one proper vector class', () => {
  check([plus], [base], [0, 1, 2, 3]);
  check([repeated], [base, outer], [0, 1, 0, 1]);
  check([plus, minus], [base, kernel], [0, 0, 1, 1]);
  check([plus, { ...minus, signs: [-1, -1] }], [base, both], [0, 1, 1, 0]);
  check([plus, { ...repeated, eigenvalue: -1 }], all, [0, 0, 0, 0]);
});

// CTblLib 1.3.11, 4.U4(3), the four regular projective columns 16–19
// have centralizer 27. A regular Spin lift has centralizer 4·27, and
// η and z act independently above the proper class of centralizer 2·27.
it('preserves the two Witt forms of the order-four volume and the class mass', () => {
  const point = { primary: [{ ...plus, partition: [5, 1] }] } as const;
  for (const [residue, form] of [
    [3, 'nonsplit'],
    [5, 'split'],
    [1, 'split'],
    [7, 'nonsplit'],
  ] as const) {
    const fibre = spinClassFibre(point, residue);
    expect(fibre.form).toBe(form);
    expect(fibre.dimension).toBe(6);
    expect(fibre.representatives).toEqual(all);
    expect(fibre.centralizerRatio.mul(54).toBigInt()).toBe(108n);
  }
});

it('uses free return multiplicities and the actual primitive norms in either SO orientation', () => {
  const linear = { degree: 7, sign: 1, partition: [4, 2], quadratic: -1 } as const;
  const unitary = { degree: 3, sign: -1, partition: [3, 1], quadratic: 1 } as const;
  for (const orientation of ['even', 'odd'] as const) {
    const even = spinClassFibre({ primary: [linear], orientation }, 7);
    expect(even.stabilizer).toEqual([base]);
    expect(even.orientation).toBe(orientation);
    const odd = spinClassFibre({ primary: [linear, unitary], orientation }, 7);
    expect(odd.stabilizer).toEqual([base, outer]);
    expect(odd.dimension).toBe(108);
    const single = spinClassFibre({ primary: [{ ...unitary, partition: [1] }], orientation }, 5);
    expect(single.form).toBe('nonsplit');
  }
  expect(() => spinClassFibre({ primary: [linear] }, 3)).toThrow(/orientation/);
  expect(() => spinClassFibre({ primary: [{ ...minus, signs: [1, -1] }] }, 5)).toThrow(
    /spinor kernel/,
  );
  expect(() => spinClassFibre({ primary: [{ ...plus, signs: [1] }] }, 5)).toThrow(/primitive/);
  expect(() =>
    spinClassFibre({ primary: [plus] }, 5).classIndex({ spinor: 0 as 1, lift: 1 }),
  ).toThrow(/spinor/i);
});
