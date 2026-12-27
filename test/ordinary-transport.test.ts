import { it, expect } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinaryF4ComponentClasses,
  oddE7LangTranslation,
} from '../src/index.js';

const identity = [0, 1, 2, 3];
const r = [1, 2, 3, 0];
const z = [2, 3, 0, 1];
const inverse = [3, 0, 1, 2];
const reversal = [0, 3, 2, 1];

it('compares the translated Lang class, including the change of origin', () => {
  const frame = { generators: [r], central: z, frobenius: identity, transporter: reversal };
  expect(oddE7LangTranslation({ ...frame, cocycle: identity })).toBe(0);
  expect(oddE7LangTranslation({ ...frame, cocycle: r })).toBe(1);
  // F inverts r. In the order-two subgroup the comparison a=r has
  // defect a⁻¹F(a)=z, although n and c are trivial.
  const change = {
    generators: [z],
    central: z,
    frobenius: reversal,
    transporter: identity,
    cocycle: identity,
  };
  expect(oddE7LangTranslation(change)).toBe(0);
  expect(oddE7LangTranslation({ ...change, comparison: r })).toBe(1);
  // In the larger group z is already a twisted commutator.
  expect(() => oddE7LangTranslation({ ...change, generators: [r] })).toThrow(/split/);
  expect(() => oddE7LangTranslation({ ...frame, cocycle: reversal })).toThrow(/component/);
  expect(() => oddE7LangTranslation({ ...frame, cocycle: r, central: r })).toThrow(/involution/);
});

it('reads the oriented order-four phase and the split Spin₉ sign in the same S4 frame', () => {
  for (const qMod12 of [3, 5] as const) {
    const s = ordinaryCharacterSelector({ kind: 'f4', qMod12 });
    for (const [j, frobenius] of [identity, r, z, inverse].entries()) {
      const [c] = ordinaryF4ComponentClasses(s, { semisimple: r, frobenius });
      expect(c.marks).toContainEqual({
        kind: 'four-cycle',
        exponent: j,
        unipotentPart: ['1111', '4', '22', '4'][j],
        squareComponent: ['1', 'rotation', 'r²', 'rotation'][j],
      });
      const [b] = ordinaryF4ComponentClasses(s, { semisimple: z, frobenius });
      if (j % 2 === 0) {
        expect(b.marks).toContainEqual({
          kind: 'split-flag',
          sign: (-1) ** ((qMod12 - 1) / 2 + j / 2),
        });
      } else {
        expect(b.label).toBe('531(lift(11,2))');
      }
    }
    const [other] = ordinaryF4ComponentClasses(s, { semisimple: inverse, frobenius: r });
    expect(other.label).toBe('4,2@3');
    expect(ordinaryF4ComponentClasses(s, { semisimple: z, frobenius: reversal })).toHaveLength(2);
    expect(() => ordinaryF4ComponentClasses(s, { semisimple: r, frobenius: reversal })).toThrow(
      /commut/,
    );
  }
}, 30000);
