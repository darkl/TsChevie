import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { evenE8Green, q, type ValuePolynomial } from '../src/index.js';

import { fourier } from '../src/unipotent/class-functions/irreducible/e8/Fourier.js';
function key(p: ValuePolynomial) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
function digest(s: string) {
  return createHash('sha256').update(s).digest('hex');
}

// F. Lübeck, GreenE8char2_{1,2}mod3.g. Hash the exact coefficient sequences,
// including zeros below the valuation. Scale all class lengths by |S₅|.
it.each([1, 2] as const)('recovers the 112 by 146 Green matrix on branch %i', (qMod3) => {
  const g = evenE8Green({ qMod3 });
  expect(g.marks).toHaveLength(146);
  expect(new Set(g.marks.map((m) => m.name)).size).toBe(74);
  expect(digest(g.green.map((row) => row.map(key).join(';')).join('|'))).toBe(
    [
      'cf20e8cf76f5feda197013e3b3625b53e2bb58ca6794f9f5997a5b4c4325723d',
      'cc7279228f5a12661f67bad1b38a6c479b740a960add8251da0377cd5b9f1f03',
    ][qMod3 - 1],
  );
  expect(
    digest(g.classSizes.map((p) => key(p.numerator.mul(120).divExact(p.denominator))).join(';')),
  ).toBe('6ae29b6395e76e11d7bec14366fb6a409b9cf8a1406e4f9c9d93308fead80262');
  const delta = 3 - 2 * qMod3;
  const lead = (slot: number, first: number, last: number, d: number) =>
    g.almost[slot - 1].slice(first - 1, last).map((p) => Number(p.coefficient(d).toBigInt()));
  expect(lead(13, 97, 99, 10)).toEqual([2, 0, -1]);
  const sign = lead(84, 97, 99, 10);
  expect(sign).toEqual([delta, -delta, delta]);
  expect(sign.map((a) => 1 + a)).toEqual([1 + delta, 1 - delta, 1 + delta]);
  // Hetz Table 1 in identity-first cycle order. Multiplicities in
  // the regular character are the dimensions of the seven local systems.
  const regular = Array<number>(7).fill(0);
  for (const slot of [53, 165, 7, 59, 56, 31, 34]) {
    let power = 16;
    if (slot === 165) {
      power += 4;
    }
    const v = lead(slot, 66, 72, power);
    v.forEach((x, i) => {
      regular[i] += v[0] * x;
    });
  }
  expect(regular).toEqual([120, 0, 0, 0, 0, 0, 0]);
  expect(lead(59, 66, 72, 16)).toEqual([4, 2, 0, 1, -1, 0, -1]);
  expect(lead(7, 66, 72, 16)).toEqual([4, -2, 0, 1, 1, 0, -1]);
  const min = g.values[67];
  expect(min[49]).toEqual(min[50].add(g.values[0][0].shift(5).scale(2)));
  expect(min[68].toRationalPolynomial()).toEqual(q.pow(5).add(q));
  expect(min[69].toRationalPolynomial()).toEqual(q.sub(q.pow(5)));
});

// The first 146 entries of Lübeck's E82cl.g, minimal ordinary character.
it('retains the positive rational order of all pure columns at two', () => {
  const g = evenE8Green({ qMod3: 2 });
  expect(g.values[67].map((p) => Number(p.evaluate(2).toBigInt()))).toEqual([
    545925250, 9054338, 665730, 141442, 157826, 125058, 10370, 26754, -6014, 10370, 10882, 2178,
    4226, 130, 2178, 2690, 3202, 2178, 1666, 130, 2210, 2210, 642, 1154, 130, -382, 642, 642, 898,
    386, 130, 386, -126, 162, 162, 130, 386, -126, 418, -94, 130, 130, 34, 34, 130, 2, 162, 162, 34,
    194, 130, 2, 162, 162, 34, 34, 66, 2, 66, 2, 98, 34, 2, 34, 34, 130, 66, 2, 34, -30, 2, -30, 66,
    2, 66, 2, 34, 34, 2, 34, 2, 2, 2, 50, 18, 10, 10, 18, -14, 34, 34, 2, 18, -14, 26, -6, 2, 2, 2,
    10, 10, 10, 2, 2, 10, 10, 18, 2, -6, 18, 18, 2, 2, -6, -6, 2, 2, 2, 2, 2, 2, 2, 10, 10, 2, 2, 6,
    -2, 2, 2, 2, 2, 6, -2, 6, -2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0,
  ]);
});

// Independent reference: Chevie.jl tbl/weyle8.jl, Family(:S5).
// Scale by 120, write √5 as −1−2ζ₅²−2ζ₅³ and hash the four coordinates.
it('recovers the complete 39 by 39 S₅ Fourier block from the Mellin swap', () => {
  const slots = [
    53, 165, 7, 59, 56, 31, 34, 104, 154, 121, 76, 133, 99, 50, 166, 12, 42, 122, 47, 26, 152, 159,
    146, 158, 88, 132, 153, 156, 147, 155, 83, 131, 164, 157, 17, 163, 162, 161, 160,
  ];
  const S = fourier();
  const entries = slots.flatMap((i) =>
    slots.flatMap((j) => S[i - 1][j - 1].mul(120).toCanonical(5)),
  );
  expect(digest(entries.join())).toBe(
    '6a65376b17d12f6639e158e93b10665f0f5c210aae7183c649be35a1658b9573',
  );
});
