import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  adjointE6Character,
  adjointE6JordanCatalog,
  CyclotomicNumber as Cyc,
  CyclotomicHalfPolynomial as Value,
  q,
  Rational,
  type E6JordanClass,
  type E6Character,
  type AdjointE6Field,
} from '../src/index.js';

// CTblLib 1.3.11, ctoexce1.tbl and ctotwis2.tbl. Rows and pure columns
// in the Geck–Hetz and Malle orders listed in the adjoint E6 handoff.
// Mixed columns ordered by the lists below. Coefficients a:b of a+b E(3).
const reference = [
  [
    'split',
    '1ab55b280e6bcde9ff6a3141d5f66a82ff2b32a78e5d461de3e963b4dfd09802',
    'f1c52a85b75c7b8412db6c9873cd99a96d4aad15a188ce9c316b194a9d791d8e',
  ],
  [
    'twisted',
    'bc2ac9278d11d1c7846cc53c180a5f174f457edfd07f0a1741f7bbd824fef3ae',
    '1ac1ee79496937aebcd4469a63ebf28987dbd7be79482e2b8ddd016131c716ac',
  ],
] as const;

function classesAtTwo(form: AdjointE6Field['form'], classes: readonly E6JordanClass[]) {
  const mixed: E6JordanClass[] = [];
  function pair(type: string, arms: number, name: string) {
    for (const mark of ['(11)', '(2)']) {
      mixed.push(
        classes.find(
          (c) =>
            c.domain.type === type &&
            c.domain.armOrder === arms &&
            c.label === name + mark &&
            c.domain.multiplicity.evaluate(2).numerator > 0n,
        )!,
      );
    }
  }
  // E6(2) 95,96,133,135,60,61,62. ²E6(2).3 87,88,207,209,
  // 201,199,213,215,61,63,64,171,174,173.
  if (form === 'split') {
    pair('D4', 2, '62');
  } else {
    pair('D4', 1, '62');
  }
  pair('D4', 3, '62');
  if (form === 'twisted') {
    pair('D5', 2, '6211');
    pair('D5', 2, '82');
  }
  mixed.push(...classes.filter((c) => c.determinant !== undefined));
  return mixed;
}

function representative(c: E6JordanClass) {
  for (const y of [[], [1], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]) {
    if (y.length !== c.domain.dimension) {
      continue;
    }
    try {
      c.domain.point(2, y);
      return y;
    } catch (e) {
      if (!(e instanceof RangeError)) {
        throw e;
      }
    }
  }
  throw new Error(c.domain.id);
}

it.each(reference)(
  'agrees with CTblLib at q=2 on all pure and corrected mixed supports of %s adjoint E6',
  (form, pure, mixed) => {
    const { characters, classes } = adjointE6JordanCatalog({ form, qMod3: 2 });
    const rows = characters.filter((r) => r.domain.type === 'E6');
    function digest(columns: readonly E6JordanClass[]) {
      const params = columns.map(representative);
      const entries = rows
        .map((r) =>
          columns
            .map((c, i) => {
              const v = adjointE6Character(r, c).specialize(2, [], params[i]).a;
              return [v.coefficients[0] ?? 0, v.coefficients[1] ?? 0].join(':');
            })
            .join(),
        )
        .join('|');
      return createHash('sha256').update(entries).digest('hex');
    }
    expect(digest(classes.filter((c) => c.domain.type === 'E6'))).toBe(pure);
    expect(digest(classesAtTwo(form, classes))).toBe(mixed);
  },
  45000,
);

it('uses the intrinsic cubic determinant and quotient coset as independent marks', () => {
  for (const form of ['split', 'twisted'] as const) {
    for (const qMod3 of [1, 2] as const) {
      const { classes, characters } = adjointE6JordanCatalog({ form, qMod3 });
      const chi = characters.find((r) => r.label === 'χ29')!;
      const rho = 3 - 2 * qMod3;
      for (const c of classes.filter((c) => c.determinant !== undefined)) {
        let expected = Value.of(q.pow(3).sub(rho)).scale(new Rational(1, 3));
        if (c.determinant !== 0) {
          expected = expected.add(Value.of(q.pow(3)).scale(Cyc.rootOfUnity(3, c.determinant)));
        }
        const entry = adjointE6Character(chi, c);
        expect(entry.terms).toHaveLength(1);
        expect(entry.terms[0].coefficient.add(expected.scale(-1)).isZero).toBe(true);
        expect(
          adjointE6Character(chi, c, { projection: 'uniform' }).terms[0].coefficient.add(
            Value.of(q.pow(0)).scale(new Rational(rho, 3)),
          ).isZero,
        ).toBe(true);
      }
    }
  }
});

// CTblLib positions in the handoff fix a joint frame for this comparison.
// The three contrasts use the native D Fourier rows rather than an ordering
// of irreducibles by degree. Conjugating the order-seven generator conjugates z.
it('keeps the relative Fourier sign and repetitions of each transported D4 phase', () => {
  const z = Cyc.rootOfUnity(7).add(Cyc.rootOfUnity(7, 2)).add(Cyc.rootOfUnity(7, 4));
  const checks = [
    ['split', 2, [0, 1, 5, 9], [1, -1, 1, -1], [1, 0], Cyc.of(-1)],
    ['split', 3, [2, 3, 6, 7], [-1, -1, 1, 1], [0, 1], z],
    ['twisted', 1, [4, 5, 9, 13], [-1, 1, -1, 1], [], Cyc.of(-3)],
  ] as const;
  for (const [form, arms, indices, signs, y, phase] of checks) {
    const { classes, characters } = adjointE6JordanCatalog({ form, qMod3: 2 });
    const c = classes.find(
      (t) =>
        t.domain.type === 'D4' &&
        t.domain.armOrder === arms &&
        t.label === '62(11)' &&
        t.domain.multiplicity.evaluate(2).numerator > 0n,
    )!;
    const rows = characters.filter((t) => t.domain.type === 'D4' && t.domain.armOrder === arms);
    const result = indices.reduce(
      (s, i, h) =>
        s.add(
          adjointE6Character(rows[i], c)
            .polynomialValue(2, [0, 1], y)
            .scale(new Rational(signs[h], 2)),
        ),
      new Value([]),
    );
    expect(result.add(Value.of(q.pow(2)).scale(phase.neg())).isZero).toBe(true);
  }
}, 30000);

it('recovers the two full D5 central phases and the ordered inversion at 82', () => {
  const signs = [
    [
      'split',
      1,
      [
        [10, 11, 14, 18],
        [3, 5, 9, 19],
      ],
      -1,
    ],
    [
      'twisted',
      -1,
      [
        [5, 7, 12, 19],
        [0, 2, 8, 17],
      ],
      1,
    ],
  ] as const;
  for (const [form, delta, blocks, first] of signs) {
    const { classes, characters } = adjointE6JordanCatalog({ form, qMod3: 2 });
    const c = classes.find((t) => t.domain.type === 'D5' && t.label === '82(11)')!;
    const rows = characters.filter((t) => t.domain.type === 'D5');
    for (const [b, indices] of blocks.entries()) {
      let aligned = new Value([]),
        other = new Value([]);
      for (const [h, i] of indices.entries()) {
        for (const { theta, coefficient } of adjointE6Character(rows[i], c).terms) {
          const scaled = coefficient.scale(new Rational(first * (-1) ** h, 2));
          const n = theta.numerator[1][1].mul(q.sub(delta));
          if (n.equals(theta.denominator.mul(4 * delta))) {
            aligned = aligned.add(scaled);
          } else {
            expect(n).toEqual(theta.denominator.mul(-2 * delta));
            other = other.add(scaled);
          }
        }
      }
      expect(aligned.toRationalPolynomial().equals(q.pow(2).mul(1 - b))).toBe(true);
      expect(other.toRationalPolynomial().equals(q.pow(2).mul(delta ** b))).toBe(true);
    }
  }
}, 30000);

it('evaluates every dual family at the identity with its positive Jordan sign', () => {
  for (const form of ['split', 'twisted'] as const) {
    const c = adjointE6JordanCatalog({ form, qMod3: 2 });
    const identity = c.classes.find((t) => t.label === 'u0')!;
    for (const r of c.characters) {
      const value = adjointE6Character(r, identity);
      expect(value.terms).toHaveLength(1);
      expect(r.degree.equals(value.terms[0].coefficient.toRationalPolynomial())).toBe(true);
    }
  }
}, 30000);

it('transports both nonidentity quotient classes independently of the determinant', () => {
  const c = adjointE6JordanCatalog({ form: 'twisted', qMod3: 2 });
  const column = c.classes.find((t) => t.determinant === 1 && t.domain.multiplicity.equals(2))!;
  const row = c.characters.find((t) => t.label === 'χ29')!;
  const values = [0, 1].map(
    (classChart) =>
      adjointE6Character(row, column, { characterChart: 1, classChart }).specialize(2).a,
  );
  const omega = Cyc.rootOfUnity(3);
  const value = omega.mul(8).add(3);
  expect(values[0].add(values[1]).equals(value.neg())).toBe(true);
  expect(values[0].mul(values[1]).equals(value.mul(value))).toBe(true);
  expect(values[0].equals(values[1])).toBe(false);
  const cosets = column.domain.isolatedCosets;
  expect([...cosets].sort()).toEqual([1, 2]);
  for (const [j, i] of cosets.entries()) {
    expect(values[j].equals(value.mul(omega.pow(i)))).toBe(true);
    const symbolic = row.expression(column, { characterChart: 1, classChart: j });
    expect(symbolic.terms[0].coefficient.evaluate(2).a.equals(values[j])).toBe(true);
  }
});

// Table generators are chosen jointly. In CTblLib 1.3.11 these are
// E6(2) entry (137,151) and 2E6(2).3 entry (238,79), respectively.
it('pairs all nine positions of the Φ9 and Φ18 tori before specializing', () => {
  for (const form of ['split', 'twisted'] as const) {
    const g = adjointE6JordanCatalog({ form, qMod3: 2 });
    let delta = 1,
      period = 9,
      conductor = 73;
    let powers = [1, 2, 4, 8, 16, 32, 37, 55, 64];
    if (form === 'twisted') {
      delta = -1;
      period = 18;
      conductor = 19;
      powers = [1, 4, 5, 6, 7, 9, 11, 16, 17];
    }
    const order = q.pow(6).add(q.pow(3).mul(delta)).add(1);
    const row = g.characters.find((r) => r.domain.centralizerOrder.equals(order))!;
    const col = g.classes.find((c) => c.domain.centralizerOrder.equals(order))!;
    const entry = adjointE6Character(row, col);
    expect(entry.terms).toHaveLength(9);
    const mod = q.pow(period).sub(1);
    let seed = q.pow(3).add(q).sub(q.pow(7)).sub(1);
    if (delta === -1) {
      seed = q.pow(3).add(q).sub(q.pow(7)).add(1).mul(q.pow(9).sub(1));
    }
    const actual = new Set(entry.terms.map((t) => t.theta.numerator[1][1].toString()));
    for (let j = 0; j < 9; j++) {
      expect(actual.delete(seed.toString())).toBe(true);
      seed = seed.mul(q).mul(delta);
      seed = seed.sub(mod.mul(seed.coefficient(period)));
    }
    for (const term of entry.terms) {
      expect(term.theta.denominator).toEqual(mod);
      expect(term.coefficient.toRationalPolynomial().equals(1)).toBe(true);
    }
    const expected = powers.reduce((s, j) => s.add(Cyc.rootOfUnity(conductor, j)), Cyc.of(0));
    const v = entry.specialize(2, [0, 3, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0]);
    expect(v.a.equals(expected)).toBe(true);
    const disjoint = g.classes.find(
      (c) => c.domain.type === 'T' && !c.domain.centralizerOrder.equals(order),
    )!;
    const zero = adjointE6Character(row, disjoint);
    expect(zero.terms).toHaveLength(0);
    expect(() => zero.specialize(2)).toThrow();
  }
});

// Section 5 has three left cosets in one direction and six transports
// in the other. The two members of each repeated pair have the same
// phase on the D5 line. Compare the bilinear coefficients over Z[q].
it('transports the D4 plane to the D5 line in both directions', () => {
  const g = adjointE6JordanCatalog({ form: 'split', qMod3: 2 });
  const d4 = g.characters.find(
    (r) => r.domain.type === 'D4' && r.domain.armOrder === 1 && r.indices[0] === 4,
  )!;
  const d5 = g.characters.find((r) => r.domain.type === 'D5' && r.indices[0] === 10)!;
  const plane = g.classes.find(
    (c) => c.domain.type === 'D4' && c.domain.armOrder === 1 && c.label === '62(11)',
  )!;
  const line = g.classes.find((c) => c.domain.type === 'D5' && c.label === '82(11)')!;
  function difference(row: E6Character, c: E6JordanClass) {
    const phases = new Map<string, Value>();
    for (const [entry, sign] of [
      [row.expression(c), 1],
      [row.expression(c, { projection: 'uniform' }), -1],
    ] as const) {
      for (const { theta, coefficient } of entry.terms) {
        expect(theta.denominator).toEqual(q.sub(1));
        const key = theta.numerator
          .slice(1)
          .flatMap((r) => r.slice(1))
          .join();
        const value = (phases.get(key) ?? new Value([])).add(coefficient.scale(sign));
        if (value.isZero) {
          phases.delete(key);
        } else {
          phases.set(key, value);
        }
      }
    }
    for (const value of phases.values()) {
      expect(value.scale(-2).toRationalPolynomial().equals(q.pow(2))).toBe(true);
    }
    return [...phases.keys()].sort();
  }
  const [x, , , , , z] = d4.domain.charts[0].numerator.map((r) => r.slice(1));
  expect(difference(d4, line)).toEqual(
    [x.join(), z.map((v, i) => v.sub(x[i])).join(), z.map((v) => v.neg()).join()].sort(),
  );
  const [y, , , , , w] = plane.domain.charts[0].numerator.map((r) => r.slice(1));
  expect(difference(d5, plane)).toEqual(
    [
      [4, 2],
      [-2, 2],
      [-2, -4],
    ]
      .map(([a, b]) => y.map((v, i) => v.mul(a).add(w[i].mul(b))).join())
      .sort(),
  );
}, 30000);
