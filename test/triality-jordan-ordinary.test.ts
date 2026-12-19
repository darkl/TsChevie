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
