import { polynomial } from '../src/unipotent/class-functions/selection/Exact.js';
import { it, expect } from 'vitest';
import {
  q,
  Rational,
  CyclotomicHalfPolynomial as Value,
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

// Chains v,Lv,… with B(L^{d−1}v,v)=a. On even chains B is
// alternating, on odd ones symmetric.
function chains(fieldSize: number, blocks: [number, number][]) {
  const n = blocks.reduce((s, [d]) => s + d, 0);
  const gram = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const cayley = gram.map((row) => [...row]);
  let k = 0;
  for (const [d, a] of blocks) {
    for (let j = 0; j < d; j++) {
      gram[k + d - 1 - j][k + j] = (-1) ** j * a;
      if (j + 1 < d) {
        cayley[k + j + 1][k + j] = 1;
      }
    }
    k += d;
  }
  return { fieldSize, gram, cayley };
}

it('separates the two Spin₉ reflections and the Sp₆ hands on the component fibre', () => {
  for (const qMod12 of [3, 5] as const) {
    const s = ordinaryCharacterSelector({ kind: 'f4', qMod12 });
    const c = [1, 0, 2, 3];
    const row = s.characters({ limit: 500 }).items.find((r) => r.label === "phi1,12''")!;
    const eps = (-1) ** ((qMod12 - 1) / 2);
    const plane = chains(qMod12, [[2, 1]]);
    for (const [j, d] of [1, 2].entries()) {
      const name = ['11', '2'][j];
      const orthogonal = chains(qMod12, [
        [5, d],
        [3, 2],
        [1, 3 - d],
      ]);
      const chosen = ordinaryF4ComponentClasses(s, {
        semisimple: z,
        frobenius: reversal,
        primary: { orthogonal },
      });
      expect(chosen.map((x) => x.label)).toEqual(['531(lift(2,' + name + '))']);
      expect(() =>
        ordinaryF4ComponentClasses(s, { semisimple: z, frobenius: r, primary: { orthogonal } }),
      ).toThrow(/disagree/);
      for (const [i, h] of [1, 2].entries()) {
        const six = chains(qMod12, [
          [4, d],
          [2, h],
        ]);
        const primary = { six, plane };
        const [column] = ordinaryF4ComponentClasses(s, { primary });
        const a = eps * (-1) ** i;
        const b = eps * (-1) ** j;
        expect(column.label).toBe(
          '42(' + [a, b].map((t) => (t === 1 ? '11' : '2')).join(',') + '),2',
        );
        expect(
          ordinaryF4ComponentClasses(s, {
            semisimple: c,
            frobenius: [identity, c][i],
            primary,
          }).map((x) => x.id),
        ).toEqual([column.id]);
        // F₄, §9.1, including the correction from A₃₀.
        const { value } = s.expression({ characterId: row.id, classId: column.id });
        if (value.kind !== 'generic') {
          throw new Error('Expected one formula');
        }
        const expected = q
          .pow(2)
          .mul(b)
          .add(q.mul(a * b - 1))
          .sub(q.pow(3).mul(eps * a));
        expect(value.terms.items[0].coefficient).toEqual(
          polynomial(Value.of(expected).scale(new Rational(1, 4))),
        );
      }
    }
    expect(() => ordinaryF4ComponentClasses(s, { primary: { six: plane, plane } })).toThrow(/42/);
  }
}, 45000);
