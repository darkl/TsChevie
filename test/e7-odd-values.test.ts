import { it, expect } from 'vitest';
import { signedSources } from '../src/unipotent/class-functions/irreducible/e7/Signed.js';
import {
  oddE7Catalog,
  oddE7Comparison,
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
  q,
  type OddE7Character,
  type OddE7Column,
} from '../src/index.js';

function coefficients(row: OddE7Character, col: OddE7Column, uniform: boolean = false) {
  const terms = row.expression(col, uniform ? { projection: 'uniform' } : {}).terms;
  return Array.from(terms).reduce((s, t) => s.add(t.coefficient), new Value([]));
}
function correction(row: OddE7Character, col: OddE7Column) {
  return coefficients(row, col).add(coefficients(row, col, true).scale(-1));
}

it.each([3, 5] as const)(
  'keeps the two comparisons in the ordinary evaluation, residue %i',
  (qMod12) => {
    const a = oddE7Catalog({ form: 'simply-connected', qMod12 });
    const rows = a.characters.filter((r) => r.domain.type === 'E6' && r.constituent === 1);
    const slots = [3, 6, 17, 18, 19, 28, 29, 30] as const;
    for (const slot of slots) {
      const matches = rows.filter((r) => r.indices[0] === slot - 1);
      expect(matches).toHaveLength(2);
      for (const row of matches) {
        const delta = row.domain.centralizer.phi[0] === 0 ? 1 : -1;
        const label = { qMod12, delta, slot } as const;
        const e = a.columns.find((c) => c.domain.type === 'E7' && c.columns[0] === 44)!;
        const regular = a.columns.find((c) => c.regularSix && c.cubic === 1)!;
        const expected = oddE7Comparison(label, { fibre: 'E7(a5)', order: 2, lift: 0 });
        expect(coefficients(row, e)).toEqual(expected.plus);
        expect(coefficients(row, regular)).toEqual(
          oddE7Comparison(label, { fibre: 'regular-six', cubic: 1, lift: 0 }).plus,
        );
        const b = row.domain.defect(qMod12);
        expect(row.expression(e, { lift: 1 }).polynomialValue(qMod12, [b])).toEqual(expected.minus);
        expect(row.expression(e).polynomialValue(qMod12, [b], [qMod12 - 1])).toEqual(
          expected.plus.scale((-1) ** b),
        );
        expect(coefficients(row, e, true)).toEqual(expected.parent);
        if (qMod12 === 3 || slot === 29) {
          // Independent calculation via the parent torus and cubic inductions.
          const pair = oddE7Comparison(label, { fibre: 'regular-six', cubic: 1, lift: 0 });
          expect(
            row.expression(regular, { projection: 'parent' }).polynomialValue(qMod12, [b]),
          ).toEqual(pair.parent);
        }
      }
    }
  },
  180000,
);

// Geck, Table 7 and Proposition 6.5, in the order 512′a, 512a, E₇[ξ], E₇[−ξ].
// Its two central translates belong to the simply connected cover. The
// nonlifting coset of the adjoint group is a separate calculation.
it.each([3, 5] as const)(
  'matches the four ordinary rows at each marked odd Coxeter class, residue %i',
  (qMod12) => {
    const a = oddE7Catalog({ form: 'simply-connected', qMod12 });
    const rows = a.characters.filter((r) => r.domain.type === 'E7');
    const special = a.columns.filter((c) => c.coxeter !== undefined);
    expect(special.map((c) => c.coxeter)).toEqual([0, 1, 2, 3]);
    for (const c of special) {
      const j = c.coxeter!;
      const real = new Value([[1, 0, -1, 0][j]], 3.5);
      const imaginary = new Value([Cyc.rootOfUnity(4).mul([0, -1, 0, 1][j])], 3.5);
      for (const m of [0, qMod12 - 1]) {
        const values = [60, 59, 76, 75].map((slot) =>
          rows[slot - 1].expression(c).polynomialValue(qMod12, [0], [m]),
        );
        expect(values).toEqual([real, real.scale(-1), imaginary, imaginary.scale(-1)]);
      }
    }
  },
  180000,
);

it.each([3, 5] as const)(
  'inverts the two cubic slots and both Coxeter-coset phases, residue %i',
  (qMod12) => {
    const a = oddE7Catalog({ form: 'adjoint', qMod12 });
    const rows = a.characters.filter((r) => r.domain.type === 'E7');
    const special = a.columns.filter((c) => c.coxeter !== undefined);
    expect(special).toHaveLength(8);
    for (const c of special) {
      const j = c.coxeter!;
      expect(correction(rows[59], c)).toEqual(new Value([[1, 0, -1, 0][j]], 3.5));
      expect(correction(rows[74], c)).toEqual(
        new Value([Cyc.rootOfUnity(4, 1).mul([0, 1, 0, -1][j])], 3.5),
      );
    }
    for (const c of a.columns.filter((c) => c.cubic !== undefined)) {
      const z = Cyc.rootOfUnity(3, c.cubic!);
      const b = z.mul(2).sub(z.conjugate()).mul(new Rational(1, 3));
      if (c.regularSix) {
        expect(correction(rows[70], c).isZero).toBe(true);
        expect(correction(rows[71], c)).toEqual(new Value([b], 3));
      } else if (c.domain.type === 'A2+A5' || c.domain.type === 'E7') {
        expect(correction(rows[70], c)).toEqual(new Value([b], 6));
        expect(correction(rows[71], c)).toEqual(new Value([b], 5));
      }
    }
  },
  180000,
);

it('validates scalar phases and retains the ordinary degree before specialization', () => {
  const a = oddE7Catalog({ form: 'regular', qMod12: 5 });
  const c = a.columns.find((c) => c.domain.type === 'E7' && c.columns[0] === 0)!;
  const row = a.characters.find((r) => r.domain.type === 'E7' && r.label === 'χ1')!;
  const v = row.expression(c);
  expect(v.polynomialValue(5, [2], [2])).toEqual(new Value([-1]));
  expect(() => v.specialize(5, [1], [2])).toThrow(/defect/);
  expect(() => v.specialize(3, [0], [0])).toThrow(/residue/);
  const t = a.characters.find(
    (r) => r.domain.type === 'T' && r.domain.centralizer.twistWord.length === 0,
  )!;
  expect(coefficients(t, c)).toEqual(Value.of(t.degree));
  expect(Array.from(v.terms)[0].theta.denominator).toEqual(q.sub(1).mul(2));
}, 180000);

// Split b_L=±q², one fixed placement for each element in the B₃
// relative Weyl group. Inverting gives dimensions times q² on that return.
it('distinguishes the regular 4A₁ inductions on all ten D₄ coordinates', () => {
  const a = oddE7Catalog({ form: 'adjoint', qMod12: 5 });
  const rows = a.characters.filter((r) => r.domain.type === 'E7').slice(60, 70);
  const target = a.columns.filter(
    (c) =>
      c.domain.type === 'A1+A1+A1+A1' &&
      c.quadratic !== undefined &&
      c.domain.centralizer.twistWord.length === 0,
  );
  expect(target.length).toBeGreaterThan(0);
  for (const c of target) {
    for (const [i, v] of [1, 2, 1, 3, 3, 3, 1, 3, 2, 1].entries()) {
      expect(correction(rows[i], c).scale(2)).toEqual(new Value([c.quadratic! * v], 2));
    }
  }
}, 180000);

// For the Coxeter torus, remove the scalar coordinate. With Cartan matrix
// C and phase N/d, C N (qF−I)/d must be an integral Weyl transporter.
it('recovers eighteen distinct integral transporters from the projected weight pairing', () => {
  const a = oddE7Catalog({ form: 'regular', qMod12: 5 });
  const r = a.characters.filter((r) => r.domain.type === 'T' && r.domain.componentOrder === 1)[54];
  const c = a.columns.find((c) => c.domain.id === r.domain.id)!;
  const F = c.domain.centralizer.F;
  const C = c.domain.centralizer.parent.W.cartan;
  const hits = new Set<string>();
  for (const { theta, coefficient } of r.expression(c).terms) {
    expect(coefficient).toEqual(new Value([-1]));
    expect(theta.numerator[1][1].mul(q.sub(1)).mul(2)).toEqual(theta.denominator);
    const n = theta.numerator.slice(2).map((row) => row.slice(2));
    const roots = c.domain.centralizer.parent.W.roots;
    const matrix = C.map((row) =>
      row.map((_, j) => {
        const v = n.reduce(
          (sum, r, i) =>
            sum.add(
              r
                .reduce((s, x, k) => s.add(x.mul(F[k][j])), q.mul(0))
                .mul(q)
                .sub(r[j])
                .mul(row[i]),
            ),
          q.mul(0),
        );
        const z = v.divExact(theta.denominator);
        if (z.degree > 0) {
          throw new Error('Nonconstant transport');
        }
        return Number(z.coefficient(0));
      }),
    );
    for (const row of matrix) {
      expect(roots.some((t) => t.every((v, i) => v === row[i]))).toBe(true);
    }
    hits.add(matrix.join());
  }
  expect(hits.size).toBe(18);
}, 180000);
it('keeps the two ordered halves distinct from the parent and its projection', () => {
  const g = oddE7Catalog({ form: 'simple', qMod12: 5 });
  const row = g.characters.find(
    (r) => r.domain.type === 'E6' && r.constituent === 1 && r.label === 'χ1',
  )!;
  const c = g.columns.find((c) => c.domain.type === 'E7' && c.label === 'E7:0')!;
  const plus = coefficients(row, c);
  const minus = Array.from(row.expression(c, { lift: 1 }).terms).reduce(
    (s, t) => s.add(t.coefficient),
    new Value([]),
  );
  expect(plus.add(minus.scale(-1))).toEqual(new Value([1], 1.5));
  const d = g.characters.find((r) => r.domain.type === 'E7' && r.label === 'χ61')!;
  const m = g.columns.find((c) => c.coxeter === 0)!;
  expect(d.expression(m).kind).toBe('irreducible');
  expect(d.expression(m, { projection: 'uniform' }).kind).toBe('uniform-projection');
}, 180000);

// There are 24 placements after the extra reflection. In the inverse
// induction basis the two rational returns have weights (dim ± trace)/2.
it('uses the two A₁ Green functions on the extra line in 5A₁', () => {
  const a = oddE7Catalog({ form: 'regular', qMod12: 5 });
  const r = a.characters.find((r) => r.domain.type === 'E7' && r.label === 'χ64')!;
  const targets = a.columns.filter(
    (c) =>
      c.domain.type === 'A1+A1+A1+A1+A1' &&
      c.quadratic === 1 &&
      c.domain.componentOrder === 1 &&
      c.domain.centralizer.twistWord.length === 0,
  );
  expect(targets).toHaveLength(2);
  for (const c of targets) {
    // The fourth character in the signed basis has dimension 3,
    // with trace −1 on a single negative line.
    let want = q.pow(2);
    if (c.label.includes('11')) {
      want = want.mul(q.mul(2).add(1));
    }
    expect(correction(r, c).scale(2)).toEqual(Value.of(want));
  }
}, 180000);

it('reads the perpendicular A₁ from the actual non-Levi D₆A₁ embedding', () => {
  const a = oddE7Catalog({ form: 'regular', qMod12: 5 });
  const rows = a.characters.filter((r) => r.domain.type === 'A1+D6' && r.indices[0] === 5);
  expect(rows).toHaveLength(2);
  const H = rows[0].domain.centralizer;
  const j = H.W.components.find((t) => t.indices.length === 1)!.indices[0];
  const line = H.simpleRootIndices[j];
  const trivial = Array.from(signedSources(rows.find((r) => r.label.endsWith(',2'))!, 1));
  const sign = Array.from(signedSources(rows.find((r) => r.label.endsWith(',11'))!, 1));
  expect(trivial.length).toBeGreaterThan(0);
  expect(trivial).toHaveLength(sign.length);
  for (const [i, t] of trivial.entries()) {
    expect(sign[i].D).toEqual(t.D);
    expect(t.D[line] % 63).toBe(line);
    expect(t.weight.mul(1 - 2 * Number(t.D[line] >= 63))).toEqual(sign[i].weight);
  }
}, 180000);
