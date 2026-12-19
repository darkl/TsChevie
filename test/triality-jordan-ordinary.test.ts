import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const G = a.rootdatum('3D4');
const T = a.subspets(G, []);
const z = a.symbolicElement('z', { fieldDegree: 3 });
const coordinates = [z, a.symbolicFrobenius(z, 2), a.symbolicConstant(1), a.symbolicFrobenius(z)];

it('bridges the embedded split A2 semisimple and mixed labels before a proven Phi12 miss', () => {
  // GCT 3D4.0/.11/.13: row [14,0], columns [4,0], [4,1], [4,2], all exactly zero.
  // The order-seven point at q=2 anchors this internal root frame, not an external matrix label.
  for (const label of ['111', '21', '3']) {
    const cl = a.trialityJordanClass(G, {
      torus: T,
      coordinates,
      centralizerRoots: [2, 10],
      characteristic: 2,
      label,
    });
    expect(cl.centralizer.W.components.map((c) => c.type)).toEqual(['A']);
    expect(cl.centralizer.rootInclusion).toEqual([2, 10, 11, 14, 22, 23]);
    expect(cl.unipotentClass.label).toBe(label);
    expect(cl.conditions.filter((c) => c.kind === 'equal')).toHaveLength(7);
    const f = a.trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, cl);
    expect(f.terms).toEqual([]);
    for (const [q, order] of [
      [2, 7],
      [4, 21],
    ] as const) {
      expect(
        f
          .specialize({
            fieldSize: q,
            character: [1],
            eigenvalues: { z: new a.Rational(1, order) },
          })
          .value.equals(0),
      ).toBe(true);
    }
    expect(() => f.specialize({ fieldSize: 2, character: [1], eigenvalues: { z: 0 } })).toThrow(
      /class|regularity/,
    );
    expect(() =>
      f.specialize({ fieldSize: 2, character: [0], eigenvalues: { z: new a.Rational(1, 7) } }),
    ).toThrow(/nontrivial/);
  }
});

it('validates the connected label and actual Frobenius before returning a zero expression', () => {
  expect(() =>
    a.trialityJordanClass(G, {
      torus: T,
      coordinates,
      centralizerRoots: [2, 10],
      characteristic: 2,
      label: 'not-a-class',
    }),
  ).toThrow(/unipotent label/);
  expect(() =>
    a.trialityJordanClass(G, {
      torus: T,
      coordinates,
      centralizerRoots: [0],
      characteristic: 2,
      label: '2',
    }),
  ).toThrow(/normalize|stable/);
  const other = a.rootdatum('3D4');
  expect(() =>
    a.trialityJordanClass(other, {
      torus: T,
      coordinates,
      centralizerRoots: [2, 10],
      characteristic: 2,
      label: '21',
    }),
  ).toThrow(/owner/);
});

it('evaluates the first matching regular toral series on the split A2 Jordan family symbolically', () => {
  const source = a.twistings(G, [])[6];
  // Deriziotis–Michler [12,0] on [4,0], [4,1], [4,2], in all three GCT tables.
  const coefficients = [a.q.sub(1).pow(2).mul(a.q.add(1)), a.q.neg().add(1), a.q.pow(0)];
  for (const [i, label] of ['111', '21', '3'].entries()) {
    const cl = a.trialityJordanClass(G, {
      torus: T,
      coordinates,
      centralizerRoots: [2, 10],
      characteristic: 2,
      label,
    });
    const f = a.trialityRegularTorusCharacterExpression(G, { torus: source, name: 'theta' }, cl);
    expect(f.parameter).toBe(cl);
    expect(f.terms).toHaveLength(8);
    expect(f.terms.every((t) => t.coefficient.equals(coefficients[i]))).toBe(true);
    expect(f.terms.every((t) => t.theta.argument.length === G.W.rank)).toBe(true);
    expect(f.characterRelations).toEqual(
      source.F.map((row, j) => row.map((x, k) => a.q.mul(x).sub(j === k ? 1 : 0))),
    );
    expect(() =>
      f.specialize({
        fieldSize: 2,
        character: [0, 0, 0, 0],
        eigenvalues: { z: new a.Rational(1, 7) },
      }),
    ).toThrow(/regular character/);
  }
});
