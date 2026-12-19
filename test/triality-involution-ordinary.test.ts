import { expect, it } from 'vitest';
import * as a from '../src/index.js';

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
  expect(classes[0].centralizer.rootInclusion).toEqual([0, 1, 3, 11, 12, 13, 15, 23]);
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
