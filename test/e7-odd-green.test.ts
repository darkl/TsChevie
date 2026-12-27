import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { oddE7Green, q, type ValuePolynomial } from '../src/index.js';

function coefficients(p: ValuePolynomial) {
  return Array.from({ length: p.degree + 1 }, (_, j) => p.coefficient(j)).join();
}
function digest(s: string) {
  return createHash('sha256').update(s).digest('hex');
}

// F. Lübeck, GreenE7good.g and GreenE7char3.g. Preserve both file axes.
const published = [
  [
    5,
    60,
    '2344b8ede62076f91bab2569b7d5588094029d88440906064b48d9b411140b0e',
    'af242dcc467f4259304ac6ecb8e458a0457e10b83b1479ae499e2820415a149e',
  ],
  [
    3,
    64,
    '622797bfb246478680b5c8706e96e15c949ab703ee0c8d95d415db5430b40062',
    '716f3aa82f5c705cf237661861e76cca78e1b2a7c9b845a088261a3ca78d39c7',
  ],
] as const;
it.each(published)(
  'computes every principal Green coefficient for residue %i',
  (qMod12, n, green, lengths) => {
    const data = oddE7Green({ qMod12 });
    expect(data.marks).toHaveLength(n);
    expect(digest(data.green.map((r) => r.map(coefficients).join(';')).join('|'))).toBe(green);
    expect(
      digest(
        data.classSizes
          .map((p) => coefficients(p.numerator.mul(12).divExact(p.denominator)))
          .join(';'),
      ),
    ).toBe(lengths);
    expect(data.green[6][49].toString()).toBe(
      q.pow(5).mul(-3).sub(q.pow(4).mul(7)).add(q.pow(3).mul(5)).sub(q.mul(2)).add(1).toString(),
    );
  },
  90000,
);

it.each([1, 3, 5, 7, 9, 11] as const)(
  'orders both faithful systems at E7(a4), q = %i mod 12',
  (qMod12) => {
    const data = oddE7Green({ qMod12 });
    const tau = (-1) ** ((qMod12 - 1) / 2);
    for (const j of [0, 1]) {
      const i = 49 + j;
      expect(data.marks[i].name).toBe('E7(a4)');
      expect(data.faithful[17][i].toString()).toBe('q^5');
      expect(data.faithful[6][i].toString()).toBe(
        q
          .pow(5)
          .mul(tau * (-1) ** j)
          .toString(),
      );
    }
    // Fourth power of Coxeter, before the single Gauss-cube factor (§1).
    expect(data.triples[8][49].toString()).toBe(
      q
        .pow(4)
        .sub(q.pow(5).mul(2 + tau))
        .toString(),
    );
    expect(data.faithful[14].slice(43, 46).map(String)).toEqual(['2q^7', '0', '-q^7']);
    expect(data.faithful[15].slice(43, 46).map(String)).toEqual(['q^7', 'q^7', 'q^7']);
  },
);
