import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  type OrdinaryGroup,
  type OrdinaryCharacterSelector,
} from '../src/index.js';
import { finiteField } from '../src/algebra/FiniteField.js';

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
