import { expect, it } from 'vitest';
import { torusDigits } from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  orbit,
  semisimpleClasses,
  twistings,
  type SemisimpleElement,
  centralizer,
  q,
  Rational,
  splitF4Catalog,
  type F4ParameterDomain,
} from '../src/index.js';

const unit = [1, 1, 1, 1];

it('pairs a split point and a weight through the full dual lattice in turns', () => {
  const g = splitF4Catalog({ qMod12: 1 });
  const c = g.classFamily('T:1');
  const row = g.characterSeries('T:1');
  const phase = row.phase(c);
  // The inverse Cartan matrix in the reversed dual pinning.
  const inverse = [
    [1, 2, 3, 2],
    [2, 4, 6, 3],
    [3, 6, 8, 4],
    [2, 3, 4, 2],
  ];
  expect(phase.denominator).toEqual(q.sub(1));
  expect(phase.numerator.map((r) => r.map((p) => Number(p.coefficient(0))))).toEqual([
    [0, 0, 0, 0, 0],
    ...inverse.map((r) => [0, ...r]),
  ]);
  expect(phase.numerator.flat().every((p) => p.degree <= 0)).toBe(true);
  expect(c.moduli(13)).toEqual([12n, 12n, 12n, 12n]);
  const y = c.point(13, unit);
  expect(c.fromDigits(13, unit).equals(y)).toBe(true);
  expect(y.coordinates).toEqual(unit.map(() => new Rational(1, 12)));
  const weight = row.point(13, unit).coordinates.map((x) => x.mul(12).toBigInt());
  expect(phase.evaluate(13, unit, unit)).toEqual(y.evaluate(weight));
  expect(phase.evaluate(13, unit, unit)).toEqual(new Rational(7, 12));
  const reflected = row.phase(c, { transporter: [0] });
  expect(reflected.evaluate(13, unit, unit)).toEqual(y.act([0]).evaluate(weight));
  expect(() => c.point(13, [1, 1, 1, 0])).toThrow(/larger centralizer/);
  expect(() => c.point(13, [1, 1, 1, 2])).toThrow(/larger centralizer/);
  expect(() => row.point(7, unit)).toThrow(/branch/);
  expect(() => row.point(85, unit)).toThrow(/prime power/);
  expect(() =>
    row.phase(g.classes.find((f) => f.dimension === 4 && f.centralizer.order === 2)!),
  ).toThrow(/return/);
});

function verifyPoint(f: F4ParameterDomain, size: number, mark: number) {
  const x = f.point(size, [], mark);
  expect(x.pullback(f.centralizer.F).pow(size).equals(x)).toBe(true);
  expect(x.order).toBe(BigInt(f.componentOrder));
  expect(new Set(centralizer(x.W, x).simpleRootIndices)).toEqual(
    new Set(f.centralizer.simpleRootIndices),
  );
  const orbit = new Set(f.actions.map((a) => x.pullback(a).toJSON().join()));
  expect(orbit.size).toBe(f.actions.length);
  expect(orbit).toEqual(new Set(f.charts.map((c) => f.point(size, [], c.mark).toJSON().join())));
}

it('keeps the isolated cubic and quartic marks through their rational Weyl actions', () => {
  for (const qMod12 of [2, 3, 4, 5, 7, 8, 9, 11] as const) {
    const g = splitF4Catalog({ qMod12 });
    for (const f of [...g.classes, ...g.series].filter((s) => s.dimension === 0)) {
      for (const chart of f.charts) {
        verifyPoint(f, qMod12, chart.mark);
      }
      expect(() => f.point(qMod12, [], f.componentOrder)).toThrow(/mark/);
    }
  }
});

it('presents all free coordinates by qD-I, including nonsplit returns and central translates', () => {
  const g = splitF4Catalog({ qMod12: 1 });
  for (const f of [...g.classes, ...g.series]) {
    const rank = 4 - f.dimension;
    const F = f.centralizer.F;
    for (const { numerator, denominator } of f.charts) {
      // Multiplying each free column by qF-I recovers its embedded integral basis.
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < f.dimension; j++) {
          const result = F[i].reduce(
            (s, a, k) => s.add(numerator[k][1 + j].mul(a).mul(q)),
            numerator[i][j + 1].neg(),
          );
          expect(result).toEqual(denominator.mul(f.basis[i][rank + j]));
        }
      }
      for (const root of f.centralizer.W.simpleroots) {
        for (let j = 1; j <= f.dimension; j++) {
          expect(root.reduce((s, a, k) => s.add(numerator[k][j].mul(a)), q.mul(0)).isZero).toBe(
            true,
          );
        }
      }
    }
    expect(f.exclusions).toHaveLength(24 - f.centralizer.W.N);
    expect(f.moduli(13).reduce((s, x) => s * x, 1n)).toBe(f.torusOrder.evaluate(13).toBigInt());
  }
});

it('transports a long reflection torus into the local dual rank-one return', () => {
  const g = splitF4Catalog({ qMod12: 1 });
  const c = g.classFamily('T:s0'),
    row = g.characterSeries('1:1');
  const torus = twistings(row.centralizer, []).find((t) => t.order === 2)!;
  // s1(s0 s1)=(s0 s1)s0. On the lifted dual wall, (qF-I)x=(5,9,13,7).
  // Taking fractional parts before applying qF-I changes the weight by a lattice relation.
  const transporter = [0, 1];
  const phase = row.phase(c, { torus, transporter });
  expect(phase.denominator).toEqual(q.pow(2).sub(1));
  const y = c.point(13, unit).act(transporter);
  expect(y.evaluate([5, 9, 13, 7])).toEqual(new Rational(2, 3));
  expect(phase.evaluate(13, [1, 1, 1], unit)).toEqual(y.evaluate([5, -4, 1, 7]));
  expect(() => row.phase(c, { torus })).toThrow(/return/);
  expect(() => row.phase(c, { torus: c.centralizer })).toThrow(/dual centralizer/);
  expect(() => row.phase(c, { transporter: [4] })).toThrow(/reflection/);
  expect(() => row.phase(splitF4Catalog({ qMod12: 4 }).classFamily('T:1'))).toThrow(/branch/);
});

it('acts on the full relative Weyl quotient by conjugation and selects its fixed elements', () => {
  const g = splitF4Catalog({ qMod12: 5 });
  for (const f of [...g.classes, ...g.series]) {
    const F = f.centralizer.F;
    const images = f.relativeFrobenius;
    const fixed = f.relativeWeyl.filter((_, i) => images[i] === i);
    expect(fixed).toEqual(f.actions);
    expect(new Set(images).size).toBe(f.relativeWeyl.length);
    const ok = f.relativeWeyl.every((w, k) =>
      F.every((row, i) =>
        row.every(
          (_, j) =>
            row.reduce(
              (s, a, h) => s + a * w[h][j] - f.relativeWeyl[images[k]][i][h] * F[h][j],
              0,
            ) === 0,
        ),
      ),
    );
    expect(ok, f.id).toBe(true);
  }
});

function fixedPoints(f: F4ParameterDomain, size: number) {
  const points: SemisimpleElement[] = [];
  for (const { mark } of f.charts) {
    for (const digits of torusDigits(f.moduli(size))) {
      try {
        points.push(f.fromDigits(size, digits, mark));
      } catch (error) {
        if (!(error instanceof RangeError && error.message.includes('larger centralizer'))) {
          throw error;
        }
      }
    }
  }
  const n = f.multiplicity.evaluate(size).toBigInt();
  expect(BigInt(points.length)).toBe(n * BigInt(f.actions.length));
  for (const x of points) {
    expect(x.pullback(f.centralizer.F).pow(size).equals(x)).toBe(true);
  }
  return points;
}

it('recovers all sixteen classes at q=2 from admissible digits and the finite torus enumeration', () => {
  const g = splitF4Catalog({ qMod12: 2 });
  const known = semisimpleClasses(g.group, 2).classes;
  expect(known).toHaveLength(16);
  const orders = new Map<string, bigint>();
  for (const c of known) {
    for (const x of orbit(g.group, c.element)) {
      orders.set(x.toJSON().join(), c.rationalClass.centralizerOrder);
    }
  }
  const seen = new Set<string>();
  for (const c of g.classes) {
    const points = fixedPoints(c, 2);
    const expected = c.centralizerOrder.evaluate(2).toBigInt();
    for (const x of points) {
      expect(orders.get(x.toJSON().join())).toBe(expected);
      if (!seen.has(x.toJSON().join())) {
        for (const y of orbit(g.group, x)) {
          seen.add(y.toJSON().join());
        }
      }
    }
  }
  expect(seen.size).toBe(orders.size);
});

it('uses the affine correction on nonsplit order-two translates in both lattices', () => {
  const g = splitF4Catalog({ qMod12: 5 });
  for (const domain of [g.classes, g.series]) {
    const families = domain.filter((c) => c.componentOrder === 2 && c.dimension > 0);
    expect(families.length).toBeGreaterThan(0);
    for (const f of families) {
      expect(f.charts.map((c) => c.mark)).toEqual([1]);
      fixedPoints(f, 5);
    }
  }
});
