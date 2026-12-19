import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import {
  trialityRegularUnipotentColumns as columns,
  trialityRegularUnipotentNames as names,
} from './fixtures/TrialityRegularUnipotentOracle.ts';

const G = a.rootdatum('3D4');

function regular(torus: a.RootDatumSubcoset): a.TrialityRegularSemisimpleClassParameter {
  return {
    kind: 'regular-semisimple',
    torus,
    coordinates: [0, 1, 2, 3].map((i) => a.symbolicElement('x' + i, { fieldDegree: 12 })),
  };
}

it.each(columns)(
  'matches all eight ordered symbolic values on regular class [$family,0]',
  (column) => {
    const torus = a.subspets(G, [], column.word);
    expect(characteristicPolynomial(torus.F)).toEqual(new a.LaurentPolynomial(column.order));
    const parameter = regular(torus);
    const eigenvalues = Object.fromEntries(
      column.pointAt5.map(([num, den], i) => ['x' + i, new a.Rational(num, den)]),
    );
    for (const [i, name] of names.entries()) {
      const f = a.trialityJordanUnipotentValue(G, name, parameter);
      expect(f.publishedCharacter).toEqual([1, i]);
      expect(f.publishedClass).toEqual([column.family, 0]);
      expect(f.parameter.torus).toBe(torus);
      expect(f.parameter.coordinates).toEqual(parameter.coordinates);
      expect(f.value).toEqual(new a.RationalLaurentPolynomial(column.values[i]));
      expect(f.uniformValue).toEqual(f.value);
      expect(f.nonuniformValue.isZero).toBe(true);
      expect(f.nonuniformAlmostCharacter.isZero).toBe(true);
      expect(f.conditions.filter((c) => c.kind === 'equal')).toHaveLength(4);
      expect(f.conditions.filter((c) => c.kind === 'not-equal')).toHaveLength(12);
      expect(f.specialize({ fieldSize: 5, eigenvalues })).toBe(column.values[i]);
    }
  },
);

it.each(['3D4', '3D4sc'] as const)(
  'retains all seven torus types under inverse triality in %s',
  (name) => {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      const tori = a.twistings(input, []);
      expect(tori).toHaveLength(7);
      for (const torus of tori) {
        const column = columns.find((c) =>
          characteristicPolynomial(torus.F).equals(new a.LaurentPolynomial(c.order)),
        );
        if (column === undefined) throw new Error('Unmatched independent torus order');
        for (const row of [3, 4]) {
          const f = a.trialityJordanUnipotentValue(input, names[row], regular(torus));
          expect(f.coset).toBe(input);
          expect(f.parameter.torus).toBe(torus);
          expect(f.parameter.torus.parent).toBe(input);
          expect(f.publishedClass).toEqual([column.family, 0]);
          expect(f.value).toEqual(new a.RationalLaurentPolynomial(column.values[row]));
        }
      }
    }
  },
);

it('checks the owner, roots and rationality even on a zero value and snapshots its input', () => {
  const column = columns[5];
  const parameter = regular(a.subspets(G, [], column.word));
  const f = a.trialityJordanUnipotentValue(G, names[1], parameter);
  expect(f.value.isZero).toBe(true);
  const eigenvalues = Object.fromEntries(
    column.pointAt5.map(([num, den], i) => ['x' + i, new a.Rational(num, den)]),
  );
  expect(f.specialize({ fieldSize: 5, eigenvalues })).toBe(0n);
  expect(() => f.specialize({ fieldSize: 5, eigenvalues: { ...eigenvalues, x0: 0 } })).toThrow(
    /class/,
  );
  expect(() =>
    f.specialize({
      fieldSize: 5,
      eigenvalues: { x0: 0, x1: 0, x2: 0, x3: 0 },
    }),
  ).toThrow(/class/);
  expect(() => f.specialize({ fieldSize: 6, eigenvalues })).toThrow(/prime.power/);
  expect(() => a.trialityJordanUnipotentValue(a.rootdatum('3D4sc'), names[0], parameter)).toThrow(
    /owner/,
  );
  expect(() =>
    a.trialityJordanUnipotentValue(G, names[0], {
      ...parameter,
      torus: a.subspets(G, [2]),
    }),
  ).toThrow(/root.free|owner/);
  expect(() =>
    a.trialityJordanUnipotentValue(G, names[0], {
      ...parameter,
      coordinates: parameter.coordinates.slice(1),
    }),
  ).toThrow(/coordinate/);
  expect(() => a.trialityJordanUnipotentValue(G, 'unknown', parameter)).toThrow(
    /unipotent character/,
  );
  const point = [...parameter.coordinates];
  const mutable = { ...parameter, coordinates: point };
  const frozen = a.trialityJordanUnipotentValue(G, names[3], mutable);
  point[0] = a.symbolicConstant(1);
  expect(frozen.parameter.coordinates[0]).toEqual(parameter.coordinates[0]);
  expect(Object.isFrozen(frozen.parameter)).toBe(true);
  expect(frozen.specialize({ fieldSize: 5, eigenvalues })).toBe(-1n);
});

it('uses the existing Phi12 point chart in characteristic two and odd characteristic', () => {
  const z = a.symbolicElement('z', { fieldDegree: 12 });
  const chart = a.trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  const parameter: a.TrialityRegularSemisimpleClassParameter = {
    kind: 'regular-semisimple',
    torus: chart.torus,
    coordinates: chart.torusPoint(z),
  };
  const f = a.trialityJordanUnipotentValue(G, '^3D4[-1]', parameter);
  expect(f.publishedClass).toEqual([14, 0]);
  expect(f.value.equals(1)).toBe(true);
  for (const field of [2, 3]) {
    const eigenvalues = { z: new a.Rational(1, field ** 4 - field ** 2 + 1) };
    expect(f.specialize({ fieldSize: field, eigenvalues })).toBe(1n);
    expect(() => f.specialize({ fieldSize: field, eigenvalues: { z: 0 } })).toThrow(/class/);
  }
});
