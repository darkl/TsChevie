import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  spinRegularTraceSign,
  spinJordanDeterminant,
  CyclotomicHalfPolynomial as Value,
  Rational,
  q,
  type SpinComparisonGeometry,
} from '../src/index.js';
import { polynomial } from '../src/unipotent/class-functions/selection/Exact.js';

function plane(t: number) {
  const u = (x: number) => ({
    unipotent: [
      [1, x],
      [0, 1],
    ],
  });
  return { fieldSize: 3, reference: u(1), actual: u(t) };
}

// CTblLib 1.3.11, U4(2), rows 5,6 on classes 19,20 of order 12
// and centralizer order 12. The pair is −ζ₃,−ζ₃² in either order.
it('computes both signed order-four returns of the degree-ten pair in Ω₅(3)', () => {
  const p = ordinaryCharacterSelector({
    kind: 'omega',
    dimension: 5,
    form: 'split',
    sector: 'split',
    qMod8: 3,
  });
  const rows = p
    .characters()
    .items.filter((r) =>
      r.marks.some((m) => m.kind === 'packet' && m.label.exceptional?.join() === '2'),
    );
  expect(rows).toHaveLength(2);
  const c = p
    .classes({ limit: 256 })
    .items.find(
      (c) =>
        c.domain.kind === 'four-sets' &&
        c.domain.primaries?.[0]?.partition.join() === '2' &&
        c.label.startsWith('i 1:[1](1)') &&
        c.marks.some((m) => m.kind === 'lift' && m.spinor === 1 && m.lift === 1),
    )!;
  expect(c.centralizerOrder).toEqual(polynomial(q.mul(q.add(1))));
  for (const [i, r] of rows.entries()) {
    const native = { characterId: r.id, classId: c.id };
    expect(p.nextComparison(native)).toBeNull();
    for (const t of [1, -1]) {
      const geometry: Record<string, SpinComparisonGeometry> = {};
      const pair = { ...native, spin: { geometry, leviFrame: 'external' as const } };
      for (let j = 0; j < 2; j++) {
        const request = p.nextComparison(pair)!;
        expect(request.kind).toBe('transport');
        geometry[request.id] = { fieldSize: 3, factors: [{ kind: 'plane', ...plane(t) }] };
      }
      // The fixed 1-space needs no maximal isotropic family.
      expect(p.nextComparison(pair)).toBeNull();
      const { value } = p.expression(pair);
      if (t === 1) {
        expect(p.expression(native).value).toEqual(value);
      }
      if (value.kind !== 'generic') {
        throw new Error('Expected one formula');
      }
      const sign = (-1) ** (i + 1) * t;
      const terms = value.terms.items.filter(
        (x) => x.phase.kind === 'spin' && x.phase.absoluteGauss,
      );
      expect(terms.map((x) => x.coefficient)).toEqual([
        polynomial(new Value([new Rational(sign, 2)], 0.5)),
      ]);
      expect(p.specialize(pair, { fieldSize: 3 })).toEqual({
        a: { order: 1, coefficients: ['1/2'] },
        b: { order: 4, coefficients: ['0', String(sign) + '/2'] },
        radicand: '3',
      });
    }
  }
});

it('takes the determinant class on arbitrary even chains and the Hermitian return', () => {
  const a = [
    [0, 1, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 0, 0, 1, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1],
    [0, 0, 0, 0, 0, 0],
  ];
  const x = {
    fieldSize: 5,
    reference: { cayley: a },
    actual: { cayley: a.map((row, i) => row.map((v) => v * (i === 0 ? 2 : 1))) },
  };
  expect(spinJordanDeterminant(x)).toBe(-1);
  expect(() =>
    spinJordanDeterminant({
      ...x,
      actual: { cayley: a.map((row, i) => row.map((v) => v * Number(i !== 0))) },
    }),
  ).toThrow(/even/);
  // Hyperbolic U₂(3) on F₃[i], L₁ has upper entry i. Scaling by
  // a=1+i on the first isotropic line and by 1/ā on the second
  // gives L₂=−L₁. The unitary determinant a/ā=i is nonsquare.
  const gram = [
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [1, 0, 0, 0],
    [0, 1, 0, 0],
  ];
  const cayley = [
    [0, 0, 0, -1],
    [0, 0, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const unitary = {
    fieldSize: 3,
    gram,
    reference: { cayley },
    actual: { cayley: cayley.map((r) => r.map((v) => -v)) },
  };
  expect(spinJordanDeterminant(unitary)).toBe(-1);
});

it('uses one factor per returned plane over its full field and the residual primitive three-line', () => {
  const g = [
    [0, 0, 1, 0],
    [0, -1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 0, 1],
  ];
  const L = [
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 0, 0],
  ];
  // Similitude diag(−1,1,−1,1) would have square multiplier.
  // Exchange the two middle anisotropic lines in a nonsquare similitude instead.
  const h = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, -1],
    [1, 0, 0, 0],
  ];
  const vector = {
    kind: 'vector' as const,
    fieldSize: 3,
    gram: g,
    reference: { cayley: L },
    actual: { cayley: h },
  };
  expect(spinRegularTraceSign({ fieldSize: 3, factors: [vector] })).toBe(-1);
  const reference = {
    cayley: [
      [0, 0, 1, 0],
      [0, 0, 0, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  };
  const actual = {
    cayley: [
      [0, 0, 1, -1],
      [0, 0, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  };
  const degreeTwo = { kind: 'plane' as const, fieldSize: 9, reference, actual };
  expect(spinRegularTraceSign({ fieldSize: 3, factors: [vector, degreeTwo] })).toBe(1);
  expect(() =>
    spinRegularTraceSign({ fieldSize: 3, factors: [{ kind: 'plane', ...plane(0) }] }),
  ).toThrow(/even|regular/);
  expect(() => spinRegularTraceSign({ fieldSize: 5, factors: [degreeTwo] })).toThrow(/extension/);
});
