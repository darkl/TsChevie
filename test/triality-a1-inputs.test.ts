import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import {
  trialityA1CyclicSigns,
  trialityA1SplitPhases,
  trialityA1Unipotent,
} from './fixtures/TrialityA1SeriesOracle.ts';
import { trialityA2EvenLabels, trialityA2OddLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import {
  polynomialResidue,
  singleParameterPower,
  twoParameterPowers,
} from './fixtures/TrialityOracleArithmetic.ts';

const rows = ['trivial', 'steinberg'] as const;
const G = a.rootdatum('3D4');
const { q } = a;

it('matches [3,0..1] on every native rational unipotent column in all three generic tables', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2, 3, 5]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        const green = a.greenTable(a.unipotentClasses(input, characteristic));
        for (const [j, label] of labels.entries()) {
          for (const [i, unipotent] of rows.entries()) {
            const f = a.trialitySplitA1CharacterExpression(
              input,
              { name: 'theta', unipotent },
              { kind: 'unipotent', characteristic, label },
            );
            expect(f.publishedCharacter).toEqual([3, i]);
            expect(f.parameter.label).toBe(label);
            expect(f.contributions.map((c) => green.columnNames[c.transport.greenColumn])).toEqual([
              label,
              label,
            ]);
            const coefficient = new a.LaurentPolynomial(trialityA1Unipotent[i][j]);
            expect(f.terms).toEqual(
              coefficient.isZero
                ? []
                : [
                    {
                      coefficient: new a.RationalLaurentPolynomial(coefficient),
                      theta: { kind: 'theta', argument: [a.symbolicConstant(1).expression] },
                    },
                  ],
            );
          }
        }
      }
    }
  }
});

it('retains the distinct 3311 and 62 marks even when the two Green terms cancel', () => {
  for (const [label, sign] of [
    ['3311(11)', 1],
    ['3311(2)', -1],
  ] as const) {
    const f = a.trialitySplitA1CharacterExpression(
      G,
      { name: 'theta', unipotent: 'trivial' },
      { kind: 'unipotent', characteristic: 0, label },
    );
    expect(f.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
    expect(f.terms[0].coefficient.equals(q.pow(3).add(q.pow(2).mul(sign)).add(q).add(1))).toBe(
      true,
    );
    expect(() => f.specialize({ fieldSize: 4, character: [1], eigenvalues: {} })).toThrow(
      /characteristic/,
    );
  }
  for (const label of ['62(11)', '62(2)']) {
    const f = new a.TrialitySplitA1CharacterExpression(
      G,
      { name: 'theta', unipotent: 'steinberg' },
      { kind: 'unipotent', characteristic: 2, label },
    );
    expect(f.parameter.label).toBe(label);
    expect(f.conditions).toEqual([{ kind: 'characteristic-is', prime: 2 }]);
    expect(f.contributions.map((c) => c.coefficient)).toEqual([
      new a.RationalLaurentPolynomial(1, 2),
      new a.RationalLaurentPolynomial(-1, 2),
    ]);
    expect(f.terms).toEqual([]);
    expect(f.specialize({ fieldSize: 4, character: [1], eigenvalues: {} }).value.equals(0)).toBe(
      true,
    );
    expect(() => f.specialize({ fieldSize: 2, character: [1], eigenvalues: {} })).toThrow(
      /self-inverse/,
    );
  }
});

it('pairs [6,0] with six base-field arguments using the norm of the cubic generator', () => {
  const x = a.symbolicElement('a', { fieldDegree: 3 });
  const y = a.symbolicElement('b', { fieldDegree: 1 });
  const norm = elementProduct([x, a.symbolicFrobenius(x), a.symbolicFrobenius(x, 2)]);
  const P = q.pow(2).add(q).add(1);
  for (const F of [G.F, matrixPower(G.F, 2)]) {
    const input = new a.RootDatumCoset(G.W, F);
    // Published coordinates (a,b) give central simple root b/N(a). Swap the
    // two conjugates when the direction of the triality cycle is reversed.
    const coordinates = [x, x, elementProduct([y, elementPower(norm, -1)]), x];
    coordinates[input.phi[0]] = a.symbolicFrobenius(x, 2);
    coordinates[input.phi[input.phi[0]]] = a.symbolicFrobenius(x);
    const torus = a.subspets(input, []);
    for (const unipotent of rows) {
      const f = a.trialitySplitA1CharacterExpression(
        input,
        { name: 'theta', unipotent },
        { kind: 'regular-semisimple', torus, coordinates },
      );
      expect(f.parameter.torus).toBe(torus);
      expect(f.contributions).toHaveLength(12);
      expect(f.terms).toHaveLength(6);
      for (const [i, j] of trialityA1SplitPhases) {
        for (const sign of [1, -1]) {
          const matches = f.terms.filter((term) => {
            const [u, v] = twoParameterPowers(term.theta.argument[0]);
            return u.equals(P.mul(sign * i)) && v.equals(sign * j);
          });
          expect(matches).toHaveLength(1);
          expect(matches[0].coefficient.equals(1)).toBe(true);
        }
      }
      const eigenvalues = { a: new a.Rational(1, 124), b: new a.Rational(1, 2) };
      expect(f.specialize({ fieldSize: 5, character: [1], eigenvalues }).value.equals(-2)).toBe(
        true,
      );
    }
  }
});

it('gives opposite [3,0] and [3,1] signs on the marked cyclic [11,0] torus', () => {
  // The [11,0] generator z has order dividing N. Project to F_q* by z^(q^3+1).
  const z = a.symbolicElement('z', { fieldDegree: 6 });
  const z1 = a.symbolicFrobenius(z),
    z2 = a.symbolicFrobenius(z, 2),
    z3 = a.symbolicFrobenius(z, 3);
  const projection = q.pow(3).add(1),
    modulus = projection.mul(q.sub(1));
  const parameter = {
    kind: 'regular-semisimple' as const,
    torus: a.subspets(G, [], [0, 1, 3]),
    coordinates: [
      elementProduct([z2, elementPower(z1, -1)]),
      elementProduct([z, elementPower(z1, -1)]),
      elementProduct([z1, elementPower(z, -1), elementPower(z2, -1)]),
      elementProduct([z2, elementPower(z3, -1)]),
    ],
  };
  for (const [i, unipotent] of rows.entries()) {
    const f = a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent }, parameter);
    expect(f.contributions).toHaveLength(4);
    expect(f.terms).toHaveLength(2);
    for (const sign of [1, -1]) {
      const match = f.terms.filter(
        (term) =>
          polynomialResidue(
            singleParameterPower(term.theta.argument[0]).sub(projection.mul(sign)),
            modulus,
          ).isZero,
      );
      expect(match).toHaveLength(1);
      expect(match[0].coefficient.equals(trialityA1CyclicSigns[i])).toBe(true);
    }
    // Primitive z gives conjugate roots of orders 3, 4 and 6 in the three regimes.
    for (const [fieldSize, expected] of [
      [4, -trialityA1CyclicSigns[i]],
      [5, 0],
      [7, trialityA1CyclicSigns[i]],
    ] as const) {
      const eigenvalues = { z: new a.Rational(1, (fieldSize ** 3 + 1) * (fieldSize - 1)) };
      expect(f.specialize({ fieldSize, character: [1], eigenvalues }).value.equals(expected)).toBe(
        true,
      );
    }
  }
});

it('certifies the five other regular torus types as misses on actual rational points', () => {
  const tori = a.twistings(G, []);
  for (const [family, order] of [
    [8, q.pow(3).sub(1).mul(q.add(1))],
    [12, q.pow(2).add(q).add(1).pow(2)],
    [13, q.pow(2).sub(q).add(1).pow(2)],
    [14, q.pow(4).sub(q.pow(2)).add(1)],
    [15, q.pow(3).add(1).mul(q.add(1))],
  ] as const) {
    const torus = tori.find((t) => characteristicPolynomial(t.F).equals(order));
    if (torus === undefined) throw new Error(`Missing torus [${family},0]`);
    const names = ['x', 'y', 'z', 'w'];
    const coordinates = names.map((name) => a.symbolicElement(name, { fieldDegree: torus.order }));
    const points = fixedTorusPoints(G.W, fixedTorusLattice(torus.F, 4n));
    const point = Array.from(points).find((s) => G.W.roots.every((r) => !s.evaluate(r).equals(0)));
    if (point === undefined) throw new Error(`Missing regular point on [${family},0]`);
    const eigenvalues = Object.fromEntries(names.map((name, i) => [name, point.coordinates[i]]));
    for (const unipotent of rows) {
      const f = a.trialitySplitA1CharacterExpression(
        G,
        { name: 'theta', unipotent },
        { kind: 'regular-semisimple', torus, coordinates },
      );
      expect(f.contributions).toEqual([]);
      expect(f.terms).toEqual([]);
      const options = { fieldSize: 4, character: [1], eigenvalues };
      expect(f.specialize(options).value.equals(0)).toBe(true);
      expect(() => f.specialize({ ...options, character: [0] })).toThrow(/self-inverse/);
      expect(() => f.specialize({ ...options, eigenvalues: { x: 0, y: 0, z: 0, w: 0 } })).toThrow(
        /regularity/,
      );
    }
  }
});

it('rejects unsupported class kinds, wrong characteristic labels and foreign torus owners', () => {
  const row = { name: 'theta', unipotent: 'trivial' } as const;
  expect(() =>
    a.trialitySplitA1CharacterExpression(G, row, {
      kind: 'unipotent',
      characteristic: 2,
      label: '71',
    }),
  ).toThrow(/label/);
  expect(() =>
    a.trialitySplitA1CharacterExpression(G, row, {
      kind: 'regular-semisimple',
      torus: a.subspets(a.rootdatum('3D4'), []),
      coordinates: Array.from({ length: 4 }, () => a.symbolicConstant(1)),
    }),
  ).toThrow(/owner/);
  const unsupported = () => {
    const value: unknown = Reflect.construct(a.TrialitySplitA1CharacterExpression, [
      G,
      row,
      { kind: 'unsupported' },
    ]);
    return value;
  };
  expect(unsupported).toThrow(/stratum/);
});
