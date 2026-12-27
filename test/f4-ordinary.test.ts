import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber,
  q,
  Rational,
  RationalLaurentPolynomial as Fraction,
  splitF4OrdinaryCatalog,
  type F4ParameterDomain,
  type F4CharacterExpression,
  type F4JordanClass,
} from '../src/index.js';

const zero = new Value([]);

// Steinberg's semisimple formula uses the lowest nonzero coefficient
// of the *whole* connected centralizer order, including the central torus.
for (const qMod12 of [2, 3, 11] as const) {
  it(`recovers the Steinberg character on every marked family at q ≡ ${qMod12} mod 12`, () => {
    const g = splitF4OrdinaryCatalog({ qMod12 });
    const st = g.characters.find((r) => r.label === 'phi1,24')!;
    for (const c of g.classes) {
      const x = st.expression(c);
      const order = c.domain.centralizerOrder;
      if (c.semisimple) {
        const n = c.domain.centralizer.W.N;
        expect(x.terms).toHaveLength(1);
        expect(x.terms[0].coefficient).toEqual(Value.of(q.pow(n).mul(order.coefficient(n))));
      } else {
        expect(x.terms, c.domain.id + ' ' + c.label).toHaveLength(0);
      }
    }
  }, 25000);
}

// The two order-three systems are normalized by the actual image of s.
// In particular the sign of the unitary Frobenius acts on the determinant
// comparison, not on the power already expressed in this cyclic mark.
for (const qMod12 of [1, 2, 4, 5] as const) {
  it(`includes both cubic almost characters once on the regular pair at q ≡ ${qMod12} mod 12`, () => {
    const g = splitF4OrdinaryCatalog({ qMod12 });
    const family = g.classes.filter((c) => c.domain.type === 'A2+~A2');
    const row = g.characters.find((r) => r.label === 'F4[E3]')!;
    const conjugate = g.characterFamily(row.domain.id, 'F4[E3^2]');
    expect(family).toHaveLength(11);
    for (const c of family) {
      function difference(r: typeof row) {
        const full = r.expression(c).terms[0]?.coefficient ?? zero;
        const projection = r.uniformProjection(c).terms[0]?.coefficient ?? zero;
        return full.add(projection.scale(-1));
      }
      if (c.mark?.kind !== 'cyclic') {
        expect(difference(row)).toEqual(zero);
        expect(difference(conjugate)).toEqual(zero);
        continue;
      }
      expect(c.centralizerOrder).toEqual(q.pow(4).mul(3));
      const j = c.mark.exponent;
      const w = Value.of(q.pow(2)).scale(CyclotomicNumber.rootOfUnity(3, j));
      const v = Value.of(q.pow(2)).scale(CyclotomicNumber.rootOfUnity(3, -j));
      expect(g.almostValue(33, c)).toEqual(w);
      expect(g.almostValue(34, c)).toEqual(v);
      // In the normalizer of C3 in S4, the centralizing and inverting
      // cosets give (ζ^(k−l)+ζ^(l−k))/3, diagonal 2/3 and off-diagonal −1/3.
      const diagonal = new Rational(2, 3);
      const off = new Rational(-1, 3);
      expect(difference(row)).toEqual(w.scale(diagonal).add(v.scale(off)));
      expect(difference(conjugate)).toEqual(w.scale(off).add(v.scale(diagonal)));
    }
  });
}

it('checks an external transposition comparison against the intrinsic class', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 9 });
  const c = g.classes.find((d) => d.domain.type === 'C3+A1' && d.label === '42(11,2),2')!;
  expect(g.almostValue(30, c, { transpositionSign: 1 })).toEqual(Value.of(q.pow(3)));
  expect(() => g.almostValue(30, c, { transpositionSign: -1 })).toThrow(/parity/);
  const other = g.classFamily(c.domain.id, '42(2),11');
  expect(g.almostValue(30, other)).toEqual(zero);
  // The signed return is separate from the transposition comparison.
  const row = g.characterFamily('2.1:1', '11.');
  expect(row.uniformProjection(c).kind).toBe('uniform-projection');
  expect(row.expression(c).kind).toBe('irreducible');
});

it('uses the two lengths of the reflecting twist in the five relative coordinates', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 2 });
  // Equations (4) and (7), with central twists written in ambient roots.
  const cases = [
    ['1.2:1', [1, 2, 1, 1, 1]],
    ['1.2:s0s1s2s1s0', [1, 0, -1, 1, -1]],
    ['1.2:s3s2s1s2s3', [1, 0, 1, -1, -1]],
    ['1.2:s0s1s2s1s0s3s2s1s2s3', [1, 0, -1, -1, 1]],
    ['1.2:s0s1s2s1s0s3s2s1s0s2s1s2s3s2s1s0s2s1s2s3', [1, -2, 1, 1, 1]],
  ] as const;
  for (const [id, v] of cases) {
    for (const [k, n] of v.entries()) {
      expect(g.almostValue(25 + k, g.classFamily(id, '4(11)'))).toEqual(Value.of(q.mul(n)));
      expect(g.almostValue(25 + k, g.classFamily(id, '4(2)'))).toEqual(Value.of(q.mul(-n)));
    }
  }
  const b = g.classFamily('0.1.2:1', '411(11)'),
    c = g.classFamily('1.2.3:1', '411(11)');
  expect([b, c].map((u) => g.almostValue(27, u))).toEqual([Value.of(q.pow(2)), Value.of(q.pow(3))]);
  expect([b, c].map((u) => g.almostValue(28, u))).toEqual([Value.of(q.pow(3)), Value.of(q.pow(2))]);
});

function relativePart(
  full: F4CharacterExpression,
  projection: F4CharacterExpression,
  denominator: typeof q = q.sub(1),
) {
  const differences = new Map<string, Value>();
  for (const [expr, sign] of [
    [full, 1],
    [projection, -1],
  ] as const) {
    for (const { coefficient, theta } of expr.terms) {
      expect(theta.denominator).toEqual(denominator);
      const key = theta.numerator
        .flat()
        .map((p) => p.toString())
        .join();
      const previous = differences.get(key) ?? zero;
      differences.set(key, previous.add(coefficient.scale(sign)));
    }
  }
  return new Map([...differences].filter(([, v]) => !v.isZero));
}

it('pairs the nonprincipal middle term in all eight rational positions before specializing q', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 4 });
  const row = g.characterFamily('2.1:1', '11.');
  const positive = g.classFamily('1.2:1', '4(11)');
  const negative = g.classFamily('1.2:1', '4(2)');
  // The free 2×2 minor of the paired lattice is [[1,2],[2,2]].
  // Apply its two simple relative reflections and their negatives.
  const matrices = [
    [1, 2, 2, 2],
    [1, 2, 0, 2],
    [1, 0, 2, 2],
    [1, 0, 0, -2],
  ];
  function expected(sign: number) {
    const result = new Map<string, Value>();
    for (const [a, b, c, d] of matrices) {
      for (const n of [1, -1]) {
        result.set(
          [0, 0, 0, 0, a * n, b * n, 0, c * n, d * n].join(),
          Value.of(new Fraction(q.mul(-sign), 2)),
        );
      }
    }
    return result;
  }
  function difference(u: F4JordanClass) {
    return relativePart(row.expression(u), row.uniformProjection(u));
  }
  expect(difference(positive)).toEqual(expected(1));
  expect(difference(negative)).toEqual(expected(-1));
});

it('keeps the two affine phase translates when the active long roots are exchanged', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 1 });
  const split = g.classFamily('1.23:1', '2,2@0');
  const exchanged = g.classFamily('1.23:s0s2s1s2s3s2s1s0s2', '2@0');
  const row = g.characterFamily('2.1:1', 'B2');
  const isolated = g.characterFamily('1.2.3.13:1', 'B2:11.');
  // In the common pinning the transports taking the two long roots
  // to roots 1,23 start with 013210 and 0123210. The relative
  // reflections give four free minors and their negatives. For a
  // conjugate pair the first digit has the additional shift q/2.
  const minors = [
    [4, 2, 4, 4],
    [4, 2, 4, 0],
    [0, 2, 4, 4],
    [0, 2, -4, 0],
  ];
  for (const column of [split, exchanged]) {
    let shift = q.mul(0);
    if (column === exchanged) {
      shift = q;
    }
    const expected = new Map<string, Value>();
    for (const [a, b, c, d] of minors) {
      for (const n of [1, -1]) {
        const key = [
          0,
          0,
          0,
          shift.mul((n * a) / 2),
          n * a,
          n * b,
          shift.mul((n * c) / 2),
          n * c,
          n * d,
        ].join();
        expected.set(key, Value.of(new Fraction(q, 2)));
      }
    }
    expect(
      relativePart(row.expression(column), row.uniformProjection(column), q.sub(1).mul(2)),
    ).toEqual(expected);
    // The dual isolated point is (2,3,4,2)/2. Its character has
    // integral free coefficients and the constant shift ±q/2, so
    // the mixed correction reverses sign for every odd q.
    const scalar = new Map<string, Value>();
    for (const n of [1, -1]) {
      const unit = q.sub(1).mul(4 * n);
      for (const last of [0, 1]) {
        scalar.set(
          [shift.mul(q.sub(1)).mul(2 * n), unit, unit.mul(last)].join(),
          Value.of(new Fraction(q, 8)),
        );
      }
    }
    expect(
      relativePart(
        isolated.expression(column),
        isolated.uniformProjection(column),
        q.sub(1).mul(4),
      ),
    ).toEqual(scalar);
  }
});

// F4(2) has a single parameter orbit on every nonempty domain except
// one regular torus. Two basis vectors distinguish its two orbits.
function binaryPoints(domain: F4ParameterDomain) {
  const n = domain.multiplicity.evaluate(2).toBigInt();
  const points: number[][] = [];
  if (n === 0n) {
    return points;
  }
  const ones = Array<number>(domain.dimension).fill(1);
  const candidates = [...ones.map((_, i) => ones.map((_, j) => Number(i === j))), ones];
  const seen = new Set<string>();
  for (const k of candidates) {
    let point;
    try {
      point = domain.point(2, k);
    } catch (err) {
      if (err instanceof RangeError && err.message.includes('larger centralizer')) {
        continue;
      }
      throw err;
    }
    if (seen.has(point.toJSON().join())) {
      continue;
    }
    for (const t of domain.actions) {
      seen.add(point.pullback(t).toJSON().join());
    }
    points.push(k);
    if (BigInt(points.length) === n) {
      return points;
    }
  }
  throw new Error('Missing an F4(2) orbit on ' + domain.id);
}

it('compares middle-Levi inductions from the two ends and the middle in F4(2)', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 2 });
  const columns = g.classes.flatMap((c) =>
    binaryPoints(c.domain).map((j) => ({ c, j, length: c.classSize.evaluate(2).toBigInt() })),
  );
  expect(columns).toHaveLength(95);
  const chosen = g.characters.filter(({ domain, label }) => {
    if (domain.type === 'F4') {
      return label === 'B2:1.1' || label === 'F4[E3]';
    }
    return (
      (domain.type === 'B2' && label === 'B2') ||
      (['C3', 'B3'].includes(domain.type) && ['B2:2', 'B2:11'].includes(label))
    );
  });
  const rows = chosen.flatMap((r) =>
    binaryPoints(r.domain).map((k) =>
      columns.map(({ c, j }) => {
        const result = r.expression(c).specialize(2, k, j);
        expect(result.b.isZero).toBe(true);
        return result.a;
      }),
    ),
  );
  expect(rows).toHaveLength(7);
  const order = g.semisimple.order.evaluate(2).toBigInt();
  for (const [i, row] of rows.entries()) {
    for (let j = 0; j <= i; j++) {
      const product = row.reduce(
        (s, x, t) => s.add(x.mul(rows[j][t].conjugate()).mul(columns[t].length)),
        CyclotomicNumber.of(0),
      );
      expect(product.equals(order * BigInt(i === j)), `pair ${i},${j}`).toBe(true);
    }
  }
}, 25000);
