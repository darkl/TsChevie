import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower, transpose } from '../src/algebra/Matrix.js';
import { smithNormalForm } from '../src/algebra/IntegerLattice.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { connectedOrderPolynomial } from '../src/rootdata/semisimple/rational/ReductiveOrder.js';
import {
  involutionCharacterNames,
  involutionUnipotentTwice,
  involutionToralOracle,
  involutionQ3Companion,
} from './fixtures/TrialityInvolutionOracle.ts';

const G = a.rootdatum('3D4');

it('retains all five source-marked rational classes of the coupled involution centralizer', () => {
  const classes = a.trialityInvolutionClasses(G);
  expect(classes.map((c) => c.publishedClass)).toEqual([
    [2, 0],
    [2, 1],
    [2, 2],
    [2, 3],
    [2, 4],
  ]);
  expect(classes.map((c) => c.centralizer.W.components.length)).toEqual([4, 4, 4, 4, 4]);
  expect(classes[0].centralizer.W.rootLattice.quotient.torsion).toEqual([2n]);
  expect(classes[0].centralizer.rootInclusion).toEqual([2, 7, 8, 9, 14, 19, 20, 21]);
  expect(classes[0].factors.map((f) => f.extensionDegree)).toEqual([3, 1]);
  expect(classes.map((c) => c.factors.map((f) => f.partition))).toEqual([
    [
      [1, 1],
      [1, 1],
    ],
    [[1, 1], [2]],
    [[2], [1, 1]],
    [[2], [2]],
    [[2], [2]],
  ]);
  expect(classes[3].label).not.toBe(classes[4].label);
  expect(classes[3].unipotentClass.geometricIndex).toBe(classes[4].unipotentClass.geometricIndex);
  expect(classes[3].unipotentClass.componentIndex).not.toBe(
    classes[4].unipotentClass.componentIndex,
  );
  const centralizers = [
    a.q.pow(4).mul(a.q.pow(6).sub(1)).mul(a.q.pow(2).sub(1)),
    a.q.pow(4).mul(a.q.pow(6).sub(1)),
    a.q.pow(4).mul(a.q.pow(2).sub(1)),
    a.q.pow(4).mul(2),
    a.q.pow(4).mul(2),
  ];
  expect(classes.map((c) => c.centralizerOrder)).toEqual(centralizers);
  const unipotentCountTwice = classes.reduce(
    (sum, c) => sum.add(classes[0].centralizerOrder.mul(2).divExact(c.centralizerOrder)),
    a.LaurentPolynomial.of(0),
  );
  expect(unipotentCountTwice.equals(a.q.pow(8).mul(2))).toBe(true);
  const sc = a.trialityInvolutionClasses(a.rootdatum('3D4sc'))[0].centralizer;
  const restriction = transpose(sc.W.simplecoroots);
  expect(smithNormalForm(restriction).diagonal.map((row, i) => row[i])).toEqual([1n, 1n, 1n, 2n]);
  expect(restriction.every((row) => row.reduce((sum, x) => sum + x, 0) % 2 === 0)).toBe(true);
  const adjointRestriction = transpose(classes[0].centralizer.W.simplecoroots);
  expect(smithNormalForm(adjointRestriction).diagonal.map((row, i) => row[i])).toEqual([
    1n,
    2n,
    2n,
    2n,
  ]);
});

it('computes a nonzero mixed toral expression and a proven Phi12 miss before choosing q or theta', () => {
  const cl = a.trialityInvolutionClasses(G)[1];
  const f = a.trialityRegularTorusCharacterExpression(
    G,
    { torus: a.subspets(G, []), name: 'theta' },
    cl,
  );
  expect(f.terms).toHaveLength(3);
  expect(f.terms.every((t) => t.coefficient.equals(a.q.pow(3).add(1)))).toBe(true);
  const miss = a.trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, cl);
  expect(miss.terms).toEqual([]);
  expect(miss.specialize({ fieldSize: 3, character: [1], eigenvalues: {} }).value.equals(0)).toBe(
    true,
  );
  // No semisimple involution exists in the 3D4.0 regime; this is an unavailable class, not zero.
  expect(() => miss.specialize({ fieldSize: 2, character: [1], eigenvalues: {} })).toThrow(
    /characteristic/,
  );
});

it('uses the full Fourier complement for the ordered both-regular published labels', () => {
  const classes = a.trialityInvolutionClasses(G);
  const left = a.trialityInvolutionUnipotentValue(G, 'phi2,2', classes[3]);
  const right = a.trialityInvolutionUnipotentValue(G, 'phi2,2', classes[4]);
  // GCT 3D4.11 and .13, [1,2] on [2,3] and [2,4], agree symbolically in both odd regimes.
  expect(left.value).toEqual(new a.RationalLaurentPolynomial(a.q.pow(2).neg().add(1), 2));
  expect(right.value).toEqual(new a.RationalLaurentPolynomial(a.q.pow(2).add(1), 2));
  expect(left.uniformValue).toEqual(new a.RationalLaurentPolynomial(1, 2));
  expect(right.uniformValue).toEqual(left.uniformValue);
  expect(left.nonuniformValue).toEqual(new a.RationalLaurentPolynomial(a.q.pow(2).neg(), 2));
  expect(right.nonuniformValue).toEqual(new a.RationalLaurentPolynomial(a.q.pow(2), 2));
  expect(() => left.specialize(2)).toThrow(/characteristic/);
});

it('compares every native unipotent row and all five ordered columns symbolically in both triality orientations and isogenies', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      const classes = a.trialityInvolutionClasses(input);
      for (const [row, name] of involutionCharacterNames.entries()) {
        for (const [column, cl] of classes.entries()) {
          const f = a.trialityInvolutionUnipotentValue(input, name, cl);
          expect(f.character.name).toBe(name);
          expect(f.value).toEqual(
            new a.RationalLaurentPolynomial(
              new a.LaurentPolynomial(involutionUnipotentTwice[row][column]),
              2,
            ),
          );
          for (const q of [3, 5]) expect(f.specialize(q)).toBe(f.value.evaluate(q).toBigInt());
          expect(() => f.specialize(4)).toThrow(/characteristic/);
        }
      }
    }
  }
});

function oddConstantSign(expression: a.EigenvalueExpression): number {
  switch (expression.kind) {
    case 'constant':
      return expression.value;
    case 'product':
      return expression.factors.reduce((s, e) => s * oddConstantSign(e), 1);
    case 'power':
      return expression.exponent % 2 === 0 ? 1 : oddConstantSign(expression.value);
    case 'frobenius':
      return oddConstantSign(expression.value);
    default:
      throw new Error('Expected an order-two constant torus point');
  }
}

it('matches all four nonzero regular-toral reference families and retains the one-versus-three coupled torus distinction', () => {
  const classes = a.trialityInvolutionClasses(G);
  for (const source of involutionToralOracle) {
    const torus = a
      .twistings(G, [])
      .find((T) =>
        characteristicPolynomial(T.F).equals(new a.LaurentPolynomial(source.torusOrder)),
      );
    if (torus === undefined) throw new Error('Missing the specified rational torus type');
    const expectedPoints: number[][] = [];
    for (let bits = 1; bits < 16; bits++) {
      const v = Array.from({ length: 4 }, (_, i) => (bits >> i) & 1);
      if (torus.F.every((r, i) => (r.reduce((s, x, j) => s + x * v[j], 0) - v[i]) % 2 === 0))
        expectedPoints.push(v.map((x) => (x === 0 ? 1 : -1)));
    }
    expect(expectedPoints).toHaveLength(source.points);
    for (const [i, cl] of classes.entries()) {
      const f = a.trialityRegularTorusCharacterExpression(G, { torus, name: 'theta' }, cl);
      expect(f.terms).toHaveLength(source.points);
      expect(
        f.terms.every((t) => t.coefficient.equals(new a.LaurentPolynomial(source.coefficients[i]))),
      ).toBe(true);
      expect(f.terms.map((t) => t.theta.argument.map(oddConstantSign).join(',')).sort()).toEqual(
        expectedPoints.map((v) => v.join(',')).sort(),
      );
    }
  }
});

it('checks the independently ordered q=3 ordinary row, square powers and ambient rational unipotent marks', () => {
  const classes = a.trialityInvolutionClasses(G);
  const Q = a.greenTable(a.unipotentClasses(G, 3));
  for (const reference of involutionQ3Companion) {
    const cl = classes[reference.index];
    const f = a.trialityInvolutionUnipotentValue(G, '^3D4[1]', cl);
    expect(f.character.degree.evaluate(3).toBigInt()).toBe(3942n);
    expect(f.specialize(3)).toBe(reference.value);
    expect(cl.centralizerOrder.evaluate(3).toBigInt()).toBe(reference.centralizer);
    expect(cl.squareUnipotentLabel).toBe(reference.squareLabel);
    const c = Q.columnNames.indexOf(reference.squareLabel);
    expect(c).toBeGreaterThanOrEqual(0);
    const classSize = Q.cardClass[c].evaluate(3).toBigInt();
    expect(connectedOrderPolynomial(G).evaluate(3).toBigInt() / classSize).toBe(
      reference.squareCentralizer,
    );
  }
  expect(classes[3].normalizedSquareProduct).toBe(1);
  expect(classes[4].normalizedSquareProduct).toBe(-1);
});

it('uses the correct commuting involution from the primary fusion, rather than the Table A.7 misprint', () => {
  const beta = G.phi.slice(0, 4).findIndex((i, j) => i === j);
  const arms = [0, 1, 2, 3].filter((i) => i !== beta);
  const wrong = arms.reduce(
    (sum, i) => sum.map((x, j) => x + G.W.simplecoroots[i][j]),
    [0, 0, 0, 0],
  );
  const correct = G.W.simplecoroots[beta];
  // beta and the three D4 lifts of 2alpha+beta commute with h4 and are all negated by h2.
  for (const root of [2, 7, 8, 9]) {
    expect(G.W.roots[root].reduce((s, x, i) => s + x * correct[i], 0) % 2).toBe(0);
    expect(Math.abs(G.W.roots[root].reduce((s, x, i) => s + x * wrong[i], 0) % 2)).toBe(1);
  }
});

it('rejects unsupported owners and labels separately from an existing class with zero Steinberg value', () => {
  expect(() => new a.TrialityInvolutionClass(G, 5 as a.TrialityInvolutionClassIndex)).toThrow(
    /0..4/,
  );
  expect(() => a.trialityInvolutionClasses(a.spets(a.rootdatum('so', 8)))).toThrow(/triality/);
  const cl = a.trialityInvolutionClasses(G)[3];
  const zero = a.trialityInvolutionUnipotentValue(G, 'phi1,6', cl);
  expect(zero.value.isZero).toBe(true);
  expect(zero.specialize(3)).toBe(0n);
  expect(() => a.trialityInvolutionUnipotentValue(G, 'not-a-row', cl)).toThrow(/character/);
  const foreign = a.trialityInvolutionClasses(a.rootdatum('3D4sc'))[3];
  expect(() => a.trialityInvolutionUnipotentValue(G, 'phi1,6', foreign)).toThrow(/owned/);
});

it('specializes genuinely regular nontrivial torus characters on the mixed involution class', () => {
  const cl = a.trialityInvolutionClasses(G)[1];
  const selections = [
    { family: 6, q: 5, character: [3, 0, 1, 0], value: -126 },
    { family: 8, q: 3, character: [1, 0, 0, 0], value: 28 },
    { family: 11, q: 3, character: [0, 0, 1, 0], value: -26 },
    { family: 15, q: 3, character: [2, 1, 0, 0], value: 26 },
  ];
  for (const selected of selections) {
    const reference = involutionToralOracle.find((r) => r.family === selected.family);
    if (reference === undefined) throw new Error('Missing independent toral coefficient oracle');
    const torus = a
      .twistings(G, [])
      .find((T) =>
        characteristicPolynomial(T.F).equals(new a.LaurentPolynomial(reference.torusOrder)),
      );
    if (torus === undefined) throw new Error('Missing the referenced rational torus');
    const f = a.trialityRegularTorusCharacterExpression(G, { torus, name: 'theta' }, cl);
    expect(
      f
        .specialize({ fieldSize: selected.q, character: selected.character, eigenvalues: {} })
        .value.equals(selected.value),
    ).toBe(true);
    expect(() =>
      f.specialize({ fieldSize: selected.q, character: [0, 0, 0, 0], eigenvalues: {} }),
    ).toThrow(/regular character/);
  }
});
