import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
  halfSpinCharacter,
  oddE7Catalog,
  q,
  type OddE7Character,
  type OddE7Column,
  type OddE7HalfSpinMarks,
} from '../src/index.js';

type Sign = 1 | -1;

function marks(omega: Sign, spinor: Sign = 1): OddE7HalfSpinMarks {
  return {
    lifting: { positive: 1, negative: omega, lift: 1, spinor: 1 },
    nonlifting: { primitive: -omega as Sign, lift: 1, spinor },
  };
}
function ordered(r: OddE7Character, c: OddE7Column, halfSpin: OddE7HalfSpinMarks, lift: 0 | 1 = 0) {
  return r.expression(c, { projection: 'difference', halfSpin, lift });
}
function core(omega: Sign) {
  const phase = Cyc.rootOfUnity(4, Number(omega < 0));
  return new Value([phase.mul(2)], 3);
}
function zero(r: OddE7Character) {
  return (
    r.constituent !== undefined &&
    ['χ22', 'χ23', '521', '32111', '321'].includes(r.label) &&
    ['A5', 'A7', 'E6'].includes(r.domain.type)
  );
}
const branches = [1, 3, 5, 7, 9, 11] as const;
it.each(branches)(
  'orders the split labels at both A₁ partitions in residue %i',
  (qMod12) => {
    const size = [13, 3, 5, 7, 9, 11][(qMod12 - 1) / 2];
    const tau = (-1) ** ((qMod12 - 1) / 2);
    for (const form of ['simply-connected', 'simple'] as const) {
      const g = oddE7Catalog({ form, qMod12 });
      const regular = g.columns.find((c) => c.coxeter === 0)!;
      const identity = g.columns.find((c) => c.label === '4,11,4+')!;
      const rows = g.characters.filter(zero);
      expect(new Set(rows.map((r) => r.label)).size).toBe(5);
      for (const r of rows) {
        const d = r.domain;
        const eta = (-1) ** Number(d.centralizer.phi[0] !== 0);
        const omega = (tau * eta) as Sign;
        if (form === 'simple') {
          expect(omega).toBe(1);
        }
        const m = marks(omega);
        const first = core(omega).scale(r.constituent!);
        const cancels = r.label === '521' || r.label === 'χ23';
        const delta = ordered(r, regular, m);
        const sum = Array.from(delta.terms).reduce((a, t) => a.add(t.coefficient), new Value([]));
        expect(sum, r.label).toEqual(first.scale(Number(!cancels)));
        expect(Array.from(ordered(r, regular, marks(-omega as Sign)).terms)).toHaveLength(0);
        if (d.type === 'A5') {
          expect(Array.from(delta.terms)).toHaveLength(1);
          continue;
        }
        const b = d.defect(size);
        expect((-1) ** b).toBe(omega);
        const second = ordered(r, identity, m);
        const value = first.shift(Number(cancels));
        expect(second.polynomialValue(size, [b])).toEqual(value);
        expect(second.polynomialValue(size, [b], [size - 1])).toEqual(value.scale(omega));
        expect(ordered(r, identity, m, 1).polynomialValue(size, [b])).toEqual(value.scale(-1));
      }
    }
  },
  180000,
);

it.each([3, 5, 7, 9] as const)(
  'matches the actual D₆ staircase on each coset at q=%i',
  (size) => {
    const g = oddE7Catalog({ form: 'simply-connected', qMod12: size });
    const tau = (-1) ** ((size - 1) / 2);
    const c = g.columns.find((c) => c.domain.type === 'A7' && c.label === '8+')!;
    const v = g.columns.find((c) => c.domain.type === 'A7' && c.label === '44+')!;
    for (const omega of [1, -1] as const) {
      const mu = new Rational(Number(omega < 0), size - 1);
      const pair = halfSpinCharacter(size, {
        dimension: 12,
        quotient: 0,
        end: 1,
        dualLift: 1,
        multiplier: mu,
        exceptional: { phase: mu.div(2).add(new Rational(1, 4)), partition: [3, 2, 1] },
        blocks: [],
      });
      if (pair.kind !== 'staircase') {
        throw new Error('Expected the (321) pair');
      }
      const a = pair.lifting.trace(pair.lifting.reference).difference;
      const b = pair.nonlifting({
        fixed: { partition: [5, 1], signs: [-omega as Sign, -omega as Sign] },
        lift: 1,
        spinor: 1,
        free: [],
      }).difference;
      expect(a).toEqual(core(omega));
      expect(b).toEqual(a);
      for (const r of g.characters.filter(
        (r) =>
          zero(r) &&
          r.constituent === 1 &&
          r.domain.dimension === 0 &&
          (-1) ** r.domain.defect(size) === omega,
      )) {
        // Both J's use the same finite orbit. In A7, exchanging the
        // two GL4 blocks negates the regular-system Green function.
        const h = [r.domain.defect(size)];
        const first = r.label === '32111' || r.label === 'χ23';
        const unit = r.domain.type === 'A7' ? tau : 1;
        const x = a.scale(unit);
        expect(ordered(r, c, marks(omega)).polynomialValue(size, h)).toEqual(
          x.scale(Number(first)),
        );
        expect(ordered(r, v, marks(omega)).polynomialValue(size, h)).toEqual(
          x.shift(3 + Number(!first)),
        );
        expect(ordered(r, c, marks(omega, -1)).polynomialValue(size, h)).toEqual(
          x.scale(tau * Number(!first)),
        );
      }
    }
  },
  180000,
);

it.each(branches)(
  'matches both line returns in the linear and unitary A₅ series, residue %i',
  (qMod12) => {
    const g = oddE7Catalog({ form: 'simply-connected', qMod12 });
    const rows = g.characters.filter(
      (r) => zero(r) && r.domain.type === 'A5' && r.constituent === 1,
    );
    const marked = g.columns.filter((c) => c.domain.type === 'A3+A3' && c.quadratic === 1);
    const columns = marked.filter((c) => c.label === '4+' || c.label === '4,4+');
    expect(columns).toEqual(marked.filter((c) => c.halfSpin !== undefined));
    expect(rows).toHaveLength(4);
    expect(columns).toHaveLength(4);
    for (const r of rows) {
      const eta = (-1) ** Number(r.domain.centralizer.phi[0] !== 0);
      const omega = (eta * (-1) ** ((qMod12 - 1) / 2)) as Sign;
      // The five-root reversal has positive determinant. On its
      // perpendicular plane the determinant is ηδ. In the target
      // exchanging the two odd-rank factors has determinant −1.
      const delta = eta * (-1) ** r.domain.centralizer.twistWord.length;
      const active = [];
      for (const c of columns) {
        const twist = (-1) ** c.domain.centralizer.twistWord.length;
        const exchange = (-1) ** Number(c.halfSpin === 'nonlifting');
        const terms = Array.from(ordered(r, c, marks(omega)).terms);
        if (delta !== twist * exchange) {
          expect(terms).toHaveLength(0);
          continue;
        }
        active.push(c.halfSpin);
        expect(terms.map((t) => t.coefficient)).toEqual([core(omega), core(omega)]);
        const translated = ordered(r, c, {
          lifting: { positive: 1, negative: omega, lift: -1, spinor: 1 },
          nonlifting: { primitive: -omega as Sign, lift: -1, spinor: 1 },
        });
        expect(Array.from(translated.terms)).toEqual(
          terms.map(({ coefficient, theta }) => ({ coefficient: coefficient.scale(omega), theta })),
        );
        const [a, b] = terms.map((t) => t.theta.numerator[2][2]);
        expect(a.isZero).toBe(false);
        expect(a.add(b).isZero).toBe(true);
      }
      expect(active.sort()).toEqual(['lifting', 'nonlifting']);
    }
  },
  180000,
);

it('keeps both central-line characters and the two possible rational positions above type 15', () => {
  const g = oddE7Catalog({ form: 'simply-connected', qMod12: 1 });
  const r = g.characters.find(
    (r) =>
      zero(r) &&
      r.domain.type === 'A5' &&
      r.constituent === 1 &&
      r.domain.centralizer.twistWord.length === 0,
  )!;
  const pair = g.columns.filter((c) => c.label === '4,4+' && c.domain.type === 'A3+A3');
  expect(pair).toHaveLength(2);
  const c = pair.find((c) => c.domain.centralizer.twistWord.length === 0)!;
  const other = pair.find((t) => t !== c)!;
  expect(Array.from(ordered(r, other, marks(1)).terms)).toHaveLength(0);
  const expression = ordered(r, c, marks(1));
  const terms = Array.from(expression.terms);
  expect(terms).toHaveLength(2);
  for (const [i, t] of terms.entries()) {
    expect(t.coefficient).toEqual(core(1));
    // ± ((q−1)/2−k) (1/2−2j/(q−1)).
    const p = t.theta;
    expect(p.numerator[2][2].mul(q.sub(1))).toEqual(p.denominator.mul(2 * (-1) ** i));
    expect(p.numerator[1][1].mul(q.sub(1).mul(2))).toEqual(p.denominator);
  }
  const x = Cyc.rootOfUnity(12, 8);
  expect(expression.polynomialValue(13, [0, 1], [0, 1])).toEqual(
    core(1).scale(x.add(x.conjugate())),
  );
}, 180000);

it('checks the two transported primitive patterns and keeps parent evaluations independent', () => {
  const g = oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
  const r = g.characters.find((r) => zero(r) && r.label === 'χ22')!;
  const c = g.columns.find((c) => c.domain.type === 'A7' && c.label === '8+')!;
  expect(() => r.expression(c)).toThrow(/half-spin/i);
  expect(() => ordered(r, c, { lifting: marks(1).lifting! })).toThrow(/nonlifting/);
  expect(() =>
    ordered(r, c, { lifting: marks(1).lifting!, nonlifting: marks(-1).nonlifting! }),
  ).toThrow(/primitive/);
  expect(r.expression(c, { projection: 'parent' }).kind).toBe('parent');
  for (const form of ['regular', 'adjoint'] as const) {
    const a = oddE7Catalog({ form, qMod12: 5 });
    const row = a.characters.find(
      (r) => r.domain.component !== undefined && r.domain.type === 'E6' && r.label === 'χ22',
    )!;
    expect(row.expression(c).kind).toBe('irreducible');
    expect(() => row.expression(c, { projection: 'difference' })).toThrow(/split/);
  }
}, 180000);

it('evaluates both individual constituents through the simple-group entry point at three', () => {
  const g = oddE7Catalog({ form: 'simple', qMod12: 3 });
  const c = g.columns.find((c) => c.coxeter === 0)!;
  const rows = g.characters.filter((r) => zero(r) && r.label === '32111');
  expect(rows).toHaveLength(2);
  for (const r of rows) {
    // The parent vanishes on all four regular products. Use this
    // chart to test assembly conditional on the supplied Spin transport.
    const value = r.expression(c, { halfSpin: marks(1) });
    expect(value.kind).toBe('irreducible');
    expect(value.polynomialValue(3)).toEqual(new Value([r.constituent!], 3));
  }
}, 180000);
