import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { fractions, inverse, matrixPower, multiply } from '../src/algebra/Matrix.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import {
  trialityA2Partitions,
  trialityA2OddLabels,
  trialityA2EvenLabels,
} from './fixtures/TrialityA2SeriesOracle.ts';

import {
  trialityUnitaryA2Unipotent,
  trialityUnitaryA2Involution,
  trialityUnitaryA2Mixed,
  trialityUnitaryA2RegularPhases,
} from './fixtures/TrialityUnitaryA2SeriesOracle.ts';

import {
  addCoefficient as add,
  polynomialResidue,
  twoParameterPowers as powers,
} from './fixtures/TrialityA2OracleArithmetic.ts';

const G = a.rootdatum('3D4');
const N = a.q.pow(2).sub(a.q).add(1);

function residue(value: a.LaurentPolynomial) {
  return polynomialResidue(value, N);
}

function mixed(unitary: boolean, label: string, characteristic: number) {
  const z = a.symbolicElement('a', { fieldDegree: unitary ? 6 : 3 });
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest D4 element');
  return a.trialityJordanClass(G, {
    torus: a.subspets(G, [], unitary ? w0.word : []),
    coordinates: [
      z,
      a.symbolicFrobenius(z, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(z), unitary ? -1 : 1),
    ],
    centralizerRoots: [2, 10],
    characteristic,
    label,
  });
}

it('constructs three ordered A2 rows with their exact common pairing, degrees and S3 transform', () => {
  const D = a.q
    .sub(1)
    .mul(a.q.pow(4).sub(a.q.pow(2)).add(1))
    .mul(a.q.pow(2).add(a.q).add(1).pow(2));
  const multipliers = [a.LaurentPolynomial.of(1), a.q.mul(a.q.sub(1)), a.q.pow(3)];
  const coefficients = [
    [-1, -3, -2],
    [-2, 0, 2],
    [1, -3, 2],
  ];
  for (const [i, unipotent] of trialityA2Partitions.entries()) {
    const f = a.trialityUnitaryA2CharacterExpression(
      G,
      { name: 'theta', unipotent },
      mixed(true, '21', 0),
    );
    expect(f.publishedCharacter).toEqual([9, i]);
    expect(f.degree).toEqual(D.mul(multipliers[i]));
    expect(f.characterWeight).toEqual([0, 1, 0, -1]);
    expect(f.dualCentralizerRoots).toEqual([2, 10, 11]);
    expect(f.characterCoordinates).toEqual([{ name: 'theta', degree: 6, modulus: N }]);
    expect(f.characterConditions).toEqual([{ kind: 'nonzero', coordinate: 0, modulus: N }]);
    expect(f.combination.map((c) => c.coefficient)).toEqual(
      coefficients[i].map((x) => new a.Rational(x, 6)),
    );
    expect(f.combination.every((c) => c.torus.parent === G)).toBe(true);
  }
});

it('matches every labeled ambient unipotent coefficient in both odd regimes and in characteristic two', () => {
  for (const family of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(family);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [j, label] of labels.entries()) {
          for (const [i, unipotent] of trialityA2Partitions.entries()) {
            const f = a.trialityUnitaryA2CharacterExpression(
              input,
              { name: 'theta', unipotent },
              { kind: 'unipotent', characteristic, label },
            );
            expect(
              f.terms.reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0)),
            ).toEqual(
              new a.RationalLaurentPolynomial(
                new a.LaurentPolynomial(trialityUnitaryA2Unipotent[i][Math.min(j, 6)]),
              ),
            );
            expect(
              f.terms.every((t) =>
                t.theta.argument.every((x) => x.kind === 'constant' && x.value === 1),
              ),
            ).toBe(true);
          }
        }
      }
    }
  }
});

it('retains the five rational involution labels and their independent ordered ordinary coefficients', () => {
  for (const [j, cl] of a.trialityInvolutionClasses(G).entries()) {
    for (const [i, unipotent] of trialityA2Partitions.entries()) {
      const f = a.trialityUnitaryA2CharacterExpression(G, { name: 'theta', unipotent }, cl);
      expect(
        f.terms.reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0)),
      ).toEqual(
        new a.RationalLaurentPolynomial(new a.LaurentPolynomial(trialityUnitaryA2Involution[i][j])),
      );
      expect(f.parameter).toBe(cl);
      expect(
        f
          .specialize({ fieldSize: 3, character: [1], eigenvalues: {} })
          .value.equals(new a.LaurentPolynomial(trialityUnitaryA2Involution[i][j]).evaluate(3)),
      ).toBe(true);
    }
  }
});

it('transports the ordered mixed phases through both lattices and both triality orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const reversed of [false, true]) {
      const input = new a.RootDatumCoset(base.W, matrixPower(base.F, reversed ? 2 : 1));
      const z = a.symbolicElement('a', { fieldDegree: 6 });
      const point = [
        z,
        a.symbolicFrobenius(z, 2),
        a.symbolicConstant(1),
        elementPower(a.symbolicFrobenius(z), -1),
      ];
      if (reversed) [point[1], point[3]] = [point[3], point[1]];
      // Twice the inverse gives integral X coordinates; the published generator is a=z^2.
      const chart = inverse(fractions(input.W.simpleroots)).map((r) =>
        r.map((x) => x.mul(2).toNumber()),
      );
      const coordinates = chart.map((r) =>
        elementProduct(r.map((n, i) => elementPower(point[i], n))),
      );
      const longest = enumerateWeylGroup(input.W).elements.find((w) => w.word.length === input.W.N);
      if (longest === undefined) throw new Error('Missing longest element');
      const cl = a.trialityJordanClass(input, {
        torus: a.subspets(input, [], longest.word),
        coordinates,
        centralizerRoots: [2, 10],
        characteristic: 0,
        label: '21',
      });
      const f = a.trialityUnitaryA2CharacterExpression(
        input,
        { name: 'theta', unipotent: [2, 1] },
        cl,
      );
      const expected = [
        a.LaurentPolynomial.of(2),
        a.LaurentPolynomial.of(-2),
        a.q.mul(4).sub(2),
        a.q.mul(-4).add(2),
      ];
      for (const [i, p] of expected.entries()) {
        const actual = f.terms
          .filter((t) => residue(powers(t.theta.argument[0])[0]).equals(residue(p)))
          .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
        expect(actual.equals(i < 2 ? a.q.add(1) : a.q)).toBe(true);
      }
      expect(f.coset).toBe(input);
      expect(f.combination.every((c) => c.torus.parent === input)).toBe(true);
    }
  }
});

it('matches the independent A2 mixed expressions with k and both Frobenius-related arguments formal', () => {
  const c = a.q.mul(2).sub(1);
  for (const characteristic of [0, 2, 3]) {
    for (const [column, label] of ['111', '21', '3'].entries()) {
      for (const [row, unipotent] of trialityA2Partitions.entries()) {
        const f = a.trialityUnitaryA2CharacterExpression(
          G,
          { name: 'theta', unipotent },
          mixed(true, label, characteristic),
        );
        const allowed = [a.LaurentPolynomial.of(1), a.LaurentPolynomial.of(-1), c, c.neg()].map(
          residue,
        );
        for (const [j, phase] of allowed.entries()) {
          const actual = f.terms
            .filter((t) => residue(powers(t.theta.argument[0])[0]).equals(phase))
            .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
          expect(actual).toEqual(
            new a.RationalLaurentPolynomial(
              new a.LaurentPolynomial(trialityUnitaryA2Mixed[row][column][Math.floor(j / 2)]),
            ),
          );
        }
        expect(
          f.terms.every((t) =>
            allowed.some((p) => residue(powers(t.theta.argument[0])[0]).equals(p)),
          ),
        ).toBe(true);
        if (column === 1) {
          const q = characteristic === 2 ? 2 : 3,
            n = q * q - q + 1;
          const root = a.CyclotomicNumber.rootOfUnity(n);
          const first = root.add(root.pow(-1)),
            second = root.pow(2 * q - 1).add(root.pow(-2 * q + 1));
          const expected = first
            .mul(new a.LaurentPolynomial(trialityUnitaryA2Mixed[row][column][0]).evaluate(q))
            .add(
              second.mul(
                new a.LaurentPolynomial(trialityUnitaryA2Mixed[row][column][1]).evaluate(q),
              ),
            );
          expect(
            f
              .specialize({
                fieldSize: q,
                character: [1],
                eigenvalues: { a: new a.Rational(1, n) },
              })
              .value.equals(expected),
          ).toBe(true);
        }
      }
    }
  }
});

it('computes all eight marked Phi6-squared regular arguments with ordered signs and no scalar lift multiplicity', () => {
  const torus = a
    .twistings(G, [])
    .find((T) => characteristicPolynomial(T.F).equals(a.q.pow(2).add(a.q).add(1).pow(2)));
  if (torus === undefined) throw new Error('Missing Phi3-squared torus');
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest element');
  const negative = a.subspets(G, [], [...torus.twistWord, ...w0.word]);
  const u = [0, -1, 0, -1],
    v = [0, -1, 0, 1];
  const B = [u, multiply([u], negative.F)[0], v, multiply([v], negative.F)[0]];
  const chart = inverse(fractions(B)).map((r) => r.map((x) => x.mul(2).toNumber()));
  const x = a.symbolicElement('a', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  const y = a.symbolicElement('b', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  const basis = [
    x,
    elementPower(a.symbolicFrobenius(x, 2), -1),
    y,
    elementPower(a.symbolicFrobenius(y, 2), -1),
  ];
  const coordinates = chart.map((r) => elementProduct(r.map((n, i) => elementPower(basis[i], n))));
  const expected = trialityUnitaryA2RegularPhases
    .map((p) => p.map((r) => residue(new a.LaurentPolynomial(r).mul(2)).toString()).join('|'))
    .sort();
  for (const [i, unipotent] of trialityA2Partitions.entries()) {
    const f = a.trialityUnitaryA2CharacterExpression(
      G,
      { name: 'theta', unipotent },
      { kind: 'regular-semisimple', torus: negative, coordinates },
    );
    const grouped = new Map<string, a.RationalLaurentPolynomial>();
    for (const term of f.terms) {
      const key = powers(term.theta.argument[0])
        .map((p) => residue(p).toString())
        .join('|');
      grouped.set(
        key,
        add(grouped.get(key) ?? new a.RationalLaurentPolynomial(0), term.coefficient),
      );
    }
    expect([...grouped.keys()].sort()).toEqual(expected);
    expect([...grouped.values()].every((x) => x.equals(i === 0 ? -1 : 1))).toBe(true);
  }
});

it('pins the h15 generator and ordered signs with all norm targets retained', () => {
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest element');
  const x = a.symbolicElement('a', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  const y = a.symbolicElement('b', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  const coordinates = [x, a.symbolicFrobenius(x, 2), y, elementPower(a.symbolicFrobenius(x), -1)];
  const phase = a.q.mul(a.q.add(1));
  for (const [i, unipotent] of trialityA2Partitions.entries()) {
    const f = a.trialityUnitaryA2CharacterExpression(
      G,
      { name: 'theta', unipotent },
      { kind: 'regular-semisimple', torus: a.subspets(G, [], w0.word), coordinates },
    );
    for (const p of [phase, phase.neg()]) {
      const value = f.terms
        .filter((t) => powers(t.theta.argument[0])[0].equals(p))
        .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
      expect(value.equals([-1, -2, 1][i])).toBe(true);
    }
    const root = a.CyclotomicNumber.rootOfUnity(21),
      expected = root.pow(5).add(root.pow(-5)).mul([-1, -2, 1][i]);
    const options = {
      fieldSize: 5,
      eigenvalues: { a: new a.Rational(1, 126), b: new a.Rational(1, 2) },
    };
    expect(f.specialize({ ...options, character: [1] }).value.equals(expected)).toBe(true);
    expect(f.specialize({ ...options, character: [-1] }).value.equals(expected)).toBe(true);
  }
});

it('proves the split A2 class miss while retaining its existence and all three unipotent labels', () => {
  for (const characteristic of [0, 2]) {
    const q = characteristic === 2 ? 2 : 3;
    for (const label of ['111', '21', '3']) {
      for (const unipotent of trialityA2Partitions) {
        const cl = mixed(false, label, characteristic);
        const f = a.trialityUnitaryA2CharacterExpression(G, { name: 'theta', unipotent }, cl);
        expect(f.conditions).toBe(cl.conditions);
        expect(f.terms).toEqual([]);
        expect(
          f
            .specialize({
              fieldSize: q,
              character: [1],
              eigenvalues: { a: new a.Rational(1, q * q + q + 1) },
            })
            .value.equals(0),
        ).toBe(true);
      }
    }
  }
});

it('keeps a proven torus miss, an absent row, and unsupported class inputs distinct', () => {
  const z = a.symbolicElement('z', { fieldDegree: 12 });
  const toral = a.trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  const coordinates = inverse(fractions(toral.cyclicBasis)).map((row) =>
    elementProduct(row.map((x, i) => elementPower(a.symbolicFrobenius(z, i), x.toNumber()))),
  );
  const f = a.trialityUnitaryA2CharacterExpression(
    G,
    { name: 'theta', unipotent: [3] },
    {
      kind: 'regular-semisimple',
      torus: toral.torus,
      coordinates,
    },
  );
  expect(f.terms).toEqual([]);
  expect(
    f
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 73) } })
      .value.equals(0),
  ).toBe(true);
  expect(() =>
    f.specialize({ fieldSize: 3, character: [7], eigenvalues: { z: new a.Rational(1, 73) } }),
  ).toThrow(/nonzero/);
  expect(() =>
    a.trialityUnitaryA2CharacterExpression(
      G,
      { name: 'theta', unipotent: [3] },
      a.trialityInvolutionClasses(a.rootdatum('3D4sc'))[0],
    ),
  ).toThrow(/owner/);
  expect(() => {
    const value: unknown = Reflect.construct(a.TrialityUnitaryA2CharacterExpression, [
      G,
      { name: 'theta', unipotent: [3] },
      { kind: 'unsupported' },
    ]);
    return value;
  }).toThrow(/stratum/);
});
