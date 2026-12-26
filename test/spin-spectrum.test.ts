import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { orthogonalSpinReturn, mixedSpinCharacter, Rational, CyclotomicHalfPolynomial } = api;
type Sign = 1 | -1;
function minus(k: number, sign: Sign = 1): api.CyclotomicHalfPolynomial {
  return new CyclotomicHalfPolynomial([-sign]).add(new CyclotomicHalfPolynomial([1], k));
}

function point(n: number, side: Sign = 1): api.OrthogonalReturnPoint {
  return {
    primary: [{ eigenvalue: side, partition: [n - 1, 1], signs: [1, 1] }],
    lift: 1,
    spinor: 1,
    transport: 1,
    cut: () => 1,
  };
}

// Divide the p′ order of D4 by that of D2 × GL1² or D2 × GU1².
// Check the entire degree in q and use the torus character at the volume.
it('attaches a matched orbit without changing the residual order of either Spin pair', () => {
  for (const q of [3, 5, 7, 9, 27]) {
    let sign: Sign = 1;
    if (q === 3) {
      sign = -1;
    }
    let phase = new Rational(0);
    if (sign === -1) {
      phase = new Rational(1, 8);
    }
    const symbol = [[1], [0]] as const;
    const label = {
      symbol,
      multiplier: new Rational(1, q - 1),
      blocks: [{ degree: 1, sign, phase, partition: [1] }],
    };
    const row = orthogonalSpinReturn(q, label);
    const lower = orthogonalSpinReturn(q, { symbol });
    if (row.kind !== 'ordered' || lower.kind !== 'ordered') {
      throw new Error('Expected a quartet');
    }
    expect(row.dimension).toBe(8);
    const den = minus(1, sign).mul(minus(1, sign));
    const num = minus(4).mul(minus(6)).mul(minus(2, -1));
    expect(row.ordinary.unipotent().total.mul(den)).toEqual(
      lower.ordinary.unipotent().total.mul(num),
    );
    const p = point(8);
    const x = row.values(p);
    const sums = row.pairSums(p);
    expect(sums).toEqual(lower.pairSums(point(4)));
    expect(row.values({ ...p, lift: -1 }).flat()).toEqual(x.flat().map((v) => v.scale(-1)));
    expect(row.values(point(8, -1)).flat()).toEqual(x.flat().map((v) => v.scale(row.beta)));
    expect(row.trace(p).differences.some((v) => !v.isZero)).toBe(true);
  }
});

it('straightens the inverse second half of an exchanged unitary orbit in the proper frame', () => {
  for (const [q, n, d] of [
    [5, 7, 24],
    [7, 5, 24],
    [9, 13, 80],
    [27, 5, 91],
  ] as const) {
    const multiplier = new Rational(1, q - 1);
    const phase = new Rational(n, d);
    const symbol = [[1], [0]] as const;
    const partition = [1];
    const row = orthogonalSpinReturn(q, {
      symbol,
      multiplier,
      blocks: [{ phase, sign: -1, degree: 1, partition }],
    });
    if (row.kind !== 'ordered') {
      throw new Error('Expected two ordered pairs');
    }
    const ordinary = api.generalSpinCharacter(q, {
      kind: 'faithful',
      multiplier,
      symbol,
      orientation: -1,
      factors: [{ phase, sign: 1, degree: 2, partition }],
    });
    const x = row.values(point(8));
    const y = point(8, -1);
    expect(row.values(y).flat()).toEqual(x.flat().map((v) => v.scale(row.beta)));
    expect(row.ordinary.value(y).total).toEqual(ordinary.values(y).reduce((a, b) => a.add(b)));
  }
});

it('adjoins a free pair to the cyclic four-member packet over either Witt form', () => {
  for (const q of [5, 7, 9, 27]) {
    const label = {
      symbol: [[0, 1], []],
      exceptional: [1],
      multiplier: new Rational(1, q - 1),
    } as const;
    const row = orthogonalSpinReturn(q, {
      ...label,
      blocks: [{ degree: 1, sign: 1, phase: new Rational(0), partition: [1] }],
    });
    const residual = orthogonalSpinReturn(q, label);
    if (row.kind !== 'ordered' || residual.kind !== 'ordered') {
      throw new Error('Expected the cyclic quartet');
    }
    expect(row.dimension).toBe(10);
    expect(row.form).toBe(residual.form);
    expect(row.pairSums(point(10))).toEqual(residual.pairSums(point(6)));
    const t = row.trace(point(10));
    expect(t.first.column(t.first).toCanonical(1)).toEqual([[8, ['1']]]);
    expect(t.second.difference.isZero).toBe(true);
    expect(row.values(point(10, -1)).flat()).toEqual(
      row
        .values(point(10))
        .flat()
        .map((v) => v.scale(row.beta)),
    );
  }
});

it('agrees with the pure graph selector when the order-four slot is absent', () => {
  const symbol = [[2], [0]] as const;
  const p = point(8);
  const a = api.graphSpinCharacter(5, { symbol });
  const b = mixedSpinCharacter(5, { symbol, multiplier: new Rational(0) });
  if (b.kind !== 'ordered') {
    throw new Error('Expected two ordinary rows');
  }
  expect(b.trace(p).differences).toEqual(
    a.trace({ primary: p.primary, spinor: p.spinor }).differences,
  );
});
