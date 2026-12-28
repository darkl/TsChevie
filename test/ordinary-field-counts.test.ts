import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  type OrdinaryFamily,
  type OrdinaryPage,
  type OrdinaryGroup,
  type OrdinaryCharacterSelector,
} from '../src/index.js';
import { finiteField } from '../src/algebra/FiniteField.js';
import { Rational } from '../src/algebra/Rational.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../src/algebra/CyclotomicHalfPolynomial.js';
import { coefficients } from '../src/unipotent/class-functions/selection/Multiplicity.js';

function inventory(picker: OrdinaryCharacterSelector, q: number | string): bigint[] {
  return [picker.characters, picker.classes].map((page) => {
    let count = 0n;
    let offset: number | null = 0;
    while (offset !== null) {
      const part = page({ offset, limit: 13 });
      for (const f of part.items) {
        count += BigInt(picker.multiplicity(f.id, q));
      }
      offset = part.nextOffset;
    }
    return count;
  });
}

it('validates the prime and extension separately even when q exceeds number precision', () => {
  for (const [p, exponent] of [
    [2, 128],
    [3, 41],
    [65537, 7],
    [101, 36],
  ]) {
    const q = BigInt(p) ** BigInt(exponent);
    expect(finiteField(q, 0)).toEqual({ q, characteristic: p, exponent });
    expect(() => finiteField(q, 5)).toThrow(/characteristic/);
    expect(() => finiteField(q * 103n, 0)).toThrow(/prime power/);
  }
  expect(() => finiteField((101n * 103n) ** 12n, 0)).toThrow(/prime power/);
  expect(() => finiteField(2 ** 54, 0)).toThrow(/safe/);
});

it('specializes a symbolic GL₂ principal series at a large extension field', () => {
  const p = ordinaryCharacterSelector({ kind: 'gl', dimension: 2 });
  const characterId = p.characters().items[0].id;
  const classId = p.classes().items.find((x) => x.label === '1:[1,1]')!.id;
  const q = 2n ** 64n;
  const v = p.specialize(
    { characterId, classId },
    { fieldSize: String(q), character: [0, 1], eigenvalues: { x1: 0 } },
  );
  expect(v.a.coefficients).toEqual([String(q + 1n)]);
});

it('counts primary orbits of GL₂ and GU₂, including coincident and empty small-field profiles', () => {
  for (const kind of ['gl', 'gu'] as const) {
    const p = ordinaryCharacterSelector({ kind, dimension: 2 });
    let sign = 1n;
    if (kind === 'gu') {
      sign = -1n;
    }
    for (const q of [2n, 3n, 4n, 2n ** 127n, 2n ** 61n - 1n, (2n ** 61n - 1n) ** 2n]) {
      const orbitCount = q - sign;
      const pairs = (orbitCount * (orbitCount - 1n)) / 2n;
      for (const f of [p.classes().items[0], p.characters().items[0]]) {
        expect(p.multiplicity(f.id, String(q))).toBe(String(pairs));
      }
      // Degree-two orbits have (q²−1−(q−ε))/2 choices.
      const total = pairs + 2n * orbitCount + (q * q - 1n - orbitCount) / 2n;
      expect(inventory(p, String(q))).toEqual([total, total]);
    }
  }
});

const small: readonly [OrdinaryGroup, number, number, number][] = [
  [{ kind: 'psu', dimension: 3, fieldIndex: 3 }, 2, 6, 5],
  [{ kind: 'pgsp', rank: 2, characteristic: 0, qMod4: 3 }, 3, 25, 5],
  [{ kind: 'suzuki', mParity: 0 }, 2, 5, 8],
  [{ kind: 'suzuki', mParity: 1 }, 8, 11, 2],
  [{ kind: 'ree-g2', mParity: 0 }, 3, 11, 27],
  [{ kind: 'ree-f4', mParity: 0 }, 2, 29, 8],
  [{ kind: 'g2', characteristic: 2, qMod3: 2 }, 2, 16, 4],
  [{ kind: 'plane', group: 'O', form: 'split', qMod4: 3 }, 3, 4, 5],
];
it.each(small)(
  'checks the complete family inventory and the field branch for %j',
  (group, field, count, wrong) => {
    const p = ordinaryCharacterSelector(group);
    expect(inventory(p, field)).toEqual([BigInt(count), BigInt(count)]);
    const id = p.characters().items[0].id;
    expect(() => p.multiplicity(id, wrong)).toThrow(/field|branch/i);
    expect(() => p.multiplicity(id, 6)).toThrow(/prime power/);
    expect(() => p.multiplicity('invalid', field)).toThrow();
  },
  20000,
);

// Spin₄⁺ = SL₂(q)², Spin₄⁻ = SL₂(q²). Multiplication by −I on the
// SL₂ classes fixes precisely trace zero at odd q, so the diagonal
// central quotient has ((q+4)²+1)/2 classes. Check whole polynomials
// before using the least field in a residue for the existence filters.
it('recovers both D₂ inventories and the central quotient orders on every field branch', () => {
  const one = new Polynomial([1]);
  const x = new Polynomial([1], 1);
  const x2 = x.mul(x);
  const sl2 = x.mul(x2.add(one.scale(-1)));
  const fields = [
    [2, { characteristic: 2 }],
    [3, { qMod8: 3 }],
    [5, { qMod8: 5 }],
    [7, { qMod8: 7 }],
    [9, { qMod8: 1 }],
  ] as const;
  for (const [q, field] of fields) {
    const even = q === 2;
    const k = x.add(one.scale(even ? 1 : 4));
    const simple = even ? k : x.add(one.scale(5)).scale(new Rational(1, 2));
    for (const form of ['split', 'nonsplit'] as const) {
      const split = form === 'split';
      const order = split ? sl2.mul(sl2) : x2.mul(x2.mul(x2).add(one.scale(-1)));
      const count = split ? k.mul(k) : x2.add(one.scale(even ? 1 : 4));
      for (const kind of ['spin', 'omega', 'pomega'] as const) {
        const p = ordinaryCharacterSelector({ kind, dimension: 4, form, ...field });
        let index = 1;
        let expected = count;
        if (!even && kind !== 'spin') {
          index = 2;
          expected = count.add(one).scale(new Rational(1, 2));
          if (split && kind === 'pomega') {
            index = 4;
            expected = simple.mul(simple);
          }
        }
        for (const side of ['characters', 'classes'] as const) {
          let offset: number | null = 0;
          let total = new Polynomial([]);
          let squares = new Polynomial([]);
          let present = 0n;
          while (offset !== null) {
            const batch: OrdinaryPage<OrdinaryFamily> = p[side]({ offset, limit: 100 });
            for (const f of batch.items) {
              const m = coefficients(f.multiplicity);
              total = total.add(m);
              present += BigInt(p.multiplicity(f.id, q));
              if (side === 'characters') {
                const d = coefficients(f.degree!);
                squares = squares.add(m.mul(d).mul(d));
              }
            }
            offset = batch.nextOffset;
          }
          expect(total.toCanonical(1)).toEqual(expected.toCanonical(1));
          expect(present).toBe(expected.evaluate(q).toBigInt());
          if (side === 'characters') {
            expect(squares.scale(index).toCanonical(1)).toEqual(order.toCanonical(1));
          }
        }
      }
    }
  }
}, 20000);
