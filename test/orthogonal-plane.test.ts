import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as C,
  Rational,
  orthogonalPlaneCatalog,
  type TorusOrbitExpression,
} from '../src/index.js';
import { checkGram, checkMass } from './fixtures/TorusFamilyChecks.ts';

const zero = new Value([]);
const one = new Value([1]);
const q = one.shift(1);
const M = q.add(one.scale(-1));
const N = q.add(one);
const exact = (x: Value) => x.toCanonical(1);
const half = new Rational(1, 2);
const forms = ['split', 'nonsplit'] as const;
const order = { split: M, nonsplit: N };

function phases(x: TorusOrbitExpression) {
  return x.terms.map(({ theta }) => theta.numerator.map((row) => row.map(exact)));
}

for (const form of forms) {
  const n = order[form];
  for (const qMod4 of [0, 1, 2, 3] as const) {
    it(`checks symbolic class sizes, degrees and finite images of the ${form} plane for q ≡ ${qMod4} mod 4`, () => {
      const options = { form, qMod4 };
      const scalar = [1, 2, 1, 2][qMod4];
      const imageSize = n.scale(new Rational(1, scalar));
      const fixedImage = { split: [1, 2, 1, 1], nonsplit: [1, 1, 1, 2] }[form][qMod4];
      for (const group of ['SO', 'Spin', 'PSO', 'Omega', 'PSO-image', 'POmega'] as const) {
        const G = orthogonalPlaneCatalog({ ...options, group });
        let expected = n;
        if (group === 'Omega' || group === 'PSO-image') {
          expected = imageSize;
        }
        if (group === 'POmega') {
          expected = imageSize.scale(new Rational(1, fixedImage));
        }
        expect(exact(G.order)).toEqual(exact(expected));
        expect(exact(G.characterFamily('torus').domain.multiplicity)).toEqual(exact(expected));
        checkMass(G);
      }
      for (const group of ['O', 'PGO', 'PO-image'] as const) {
        const G = orthogonalPlaneCatalog({ ...options, group });
        let rotations = n;
        let h = scalar;
        if (group === 'PO-image') {
          rotations = imageSize;
          h = fixedImage;
        }
        expect(exact(G.order)).toEqual(exact(rotations.scale(2)));
        expect(exact(G.classFamily('outer').centralizerOrder)).toEqual(exact(one.scale(2 * h)));
        expect(exact(G.classFamily('outer').domain.multiplicity)).toEqual(exact(one.scale(h)));
        expect(exact(G.characterFamily('induced').domain.multiplicity)).toEqual(
          exact(rotations.add(one.scale(-h)).scale(half)),
        );
        const pair = G.characterFamily('induced').expression(G.classFamily('pair'));
        expect(phases(pair)).toEqual([[[exact(one)]], [[exact(one.scale(-1))]]]);
        expect(pair.terms.map((t) => exact(t.theta.denominator))).toEqual([
          exact(rotations),
          exact(rotations),
        ]);
        checkMass(G);
      }
    });
  }

  it(`checks Clifford induction and the two rational outer classes in the ${form} plane`, () => {
    const G = orthogonalPlaneCatalog({ form, group: 'O', qMod4: 1 });
    const outer = G.classFamily('outer');
    for (const label of ['+', '-'] as const) {
      const x = G.characterFamily(label).expression(outer);
      const sign = { '+': 1n, '-': -1n }[label];
      expect(x.specialize(5, [1], [0]).toBigInt()).toBe(sign);
      expect(x.specialize(5, [1], [1]).toBigInt()).toBe(-sign);
    }
    const r = G.characterFamily('induced');
    expect(r.expression(outer).terms).toHaveLength(0);
    expect(r.expression(G.classFamily('fixed')).specialize(5, [1], [1]).toBigInt()).toBe(-2n);
    const z = r.expression(outer);
    const m = n.evaluate(5).toBigInt();
    expect(() => z.specialize(5, [m / 2n], [1])).toThrow();
    expect(() => z.specialize(5, [0], [1])).toThrow();
    expect(() => z.specialize(5, [1], [2])).toThrow();
    expect(() => z.specialize(7, [1], [0])).toThrow();
    expect(() => z.specialize(21, [1], [0])).toThrow();
    expect(() =>
      r.expression(orthogonalPlaneCatalog({ form, group: 'PGO', qMod4: 1 }).classFamily('outer')),
    ).toThrow();
  });

  it(`pairs all ${form} similitude digits and induces along the actual involution`, () => {
    const G = orthogonalPlaneCatalog({ form, group: 'GO' });
    const A = M.mul(n);
    expect(exact(G.order)).toEqual(exact(A.scale(2)));
    expect(exact(G.classFamily('outer').classSize)).toEqual(exact(n));
    expect(exact(G.classFamily('fixed').domain.multiplicity)).toEqual(exact(M));
    const r = G.characterFamily('induced');
    expect(exact(r.domain.multiplicity)).toEqual(exact(A.add(M.scale(-1)).scale(half)));
    const x = r.expression(G.classFamily('pair'));
    const identity = [
      [one, zero],
      [zero, one],
    ];
    const swap = [
      [zero, one],
      [one, zero],
    ];
    const action = { split: [identity, swap], nonsplit: [[[one]], [[q]]] }[form];
    expect(phases(x)).toEqual(action.map((a) => a.map((row) => row.map(exact))));
    const k = { split: [1, 2], nonsplit: [2] }[form];
    const j = { split: [2, 3], nonsplit: [3] }[form];
    const expected = {
      split: C.rootOfUnity(4, 8).add(C.rootOfUnity(4, 7)),
      nonsplit: C.rootOfUnity(24, 6).add(C.rootOfUnity(24, 30)),
    };
    expect(x.specialize(5, k, j).a.equals(expected[form])).toBe(true);
    const fixed = { split: [2, 2], nonsplit: [12] }[form];
    expect(() => x.specialize(5, fixed, j)).toThrow();
    const linear = G.characterFamily('-');
    expect(
      linear
        .expression(G.classFamily('outer'))
        .specialize(5, [1], [1])
        .a.equals(C.rootOfUnity(4, -1)),
    ).toBe(true);
    expect(linear.expression(G.classFamily('fixed')).specialize(5, [1], [1]).toBigInt()).toBe(-1n);
    checkMass(G);
    for (const group of ['GSO', 'GSpin'] as const) {
      const T = orthogonalPlaneCatalog({ form, group });
      const y = T.characterFamily('torus').expression(T.classFamily('torus'));
      expect(exact(T.order)).toEqual(exact(A));
      expect(phases(y)).toEqual(phases(x).slice(0, 1));
      expect(y.specialize(5, fixed, j).a.equals(-1)).toBe(true);
      checkMass(T);
    }
  });

  it(`checks the ${form} projective scalar pullback on rotations and reflections`, () => {
    const G = orthogonalPlaneCatalog({ form, group: 'GO' });
    const P = orthogonalPlaneCatalog({ form, group: 'PGO', qMod4: 3 });
    // A generator of the projective torus is the first split unit, or the
    // image of a primitive quadratic-field unit. Scalar-trivial lifts agree.
    const k = { split: [1, 5], nonsplit: [6] }[form];
    const j = { split: [3, 2], nonsplit: [1] }[form];
    const pull = G.characterFamily('induced').expression(G.classFamily('pair'));
    const image = P.characterFamily('induced').expression(P.classFamily('pair'));
    expect(pull.specialize(7, k, j).a.equals(image.specialize(7, [1], [1]).a)).toBe(true);
    for (const label of ['+', '-'] as const) {
      const full = G.characterFamily(label).expression(G.classFamily('outer'));
      const proj = P.characterFamily(label).expression(P.classFamily('outer'));
      expect(full.specialize(7, [3], [1]).a.equals(proj.specialize(7, [1], [1]).a)).toBe(true);
    }
  });

  it(`checks small ${form} extensions, empty families and complete row inner products`, () => {
    for (const field of [2, 3, 5] as const) {
      const qMod4 = ({ 2: 2, 3: 3, 5: 1 } as const)[field];
      for (const group of ['O', 'PO-image', 'GO'] as const) {
        checkGram(orthogonalPlaneCatalog({ form, group, qMod4 }), field);
      }
    }
  });
}

it('keeps the finite projective images separate from rational points at odd q', () => {
  const options = { form: 'nonsplit', qMod4: 3 } as const;
  const P = orthogonalPlaneCatalog({ ...options, group: 'PGO' });
  const H = orthogonalPlaneCatalog({ ...options, group: 'PO-image' });
  expect(P.order.evaluate(3).toBigInt()).toBe(8n);
  expect(H.order.evaluate(3).toBigInt()).toBe(4n);
  expect([...H.characterFamily('induced').domain.representatives(3)]).toEqual([]);
  expect(P.classFamily('pair').domain.orbit(3, [1])).toEqual([[1n], [3n]]);
  const T = orthogonalPlaneCatalog({ form: 'split', group: 'SO' });
  const x = T.characterFamily('torus').expression(T.classFamily('torus'));
  expect(x.specialize(2, [0], [0]).toBigInt()).toBe(1n);
  expect(x.specialize(9, [1], [3]).a.equals(C.rootOfUnity(8, 3))).toBe(true);
});
