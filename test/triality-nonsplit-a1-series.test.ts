import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import { elementPower } from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import {
  addCoefficient as add,
  polynomialResidue,
  twoParameterPowers as powers,
} from './fixtures/TrialityA2OracleArithmetic.ts';
import { trialityA2OddLabels, trialityA2EvenLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import {
  nonsplitA1Unipotent,
  nonsplitA1Involution,
  nonsplitA1Semisimple,
  nonsplitA1Mixed,
  nonsplitA1SplitA2,
  nonsplitA1UnitaryA2,
  nonsplitA1RegularPhases,
} from './fixtures/TrialityNonsplitA1Oracle.ts';

const G = a.rootdatum('3D4');
const rows = ['trivial', 'steinberg'] as const;
const longest = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
if (longest === undefined) throw new Error('Missing longest D4 element');
const negative = a.subspets(G, [], longest.word);

function ownClass(mixed: boolean, characteristic: number) {
  const x = a.symbolicElement('a', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  return a.trialityJordanClass(G, {
    torus: negative,
    coordinates: [a.symbolicConstant(1), a.symbolicConstant(1), x, a.symbolicConstant(1)],
    centralizerRoots: [0, 1, 3],
    characteristic,
    label: mixed ? '2,2,2' : '11,11,11',
  });
}

it('pins [7,0..1], the full negative Frobenius, character modulus and ordered normalization', () => {
  const D = a.q
    .sub(1)
    .mul(a.q.pow(2).add(a.q).add(1))
    .mul(a.q.pow(2).sub(a.q).add(1))
    .mul(a.q.pow(4).sub(a.q.pow(2)).add(1));
  for (const [i, unipotent] of rows.entries()) {
    const f = a.trialityNonsplitA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      ownClass(true, 0),
    );
    expect(f.publishedCharacter).toEqual([7, i]);
    expect(f.degree).toEqual(D.shift(3 * i));
    expect(f.characterWeight).toEqual([1, 1, 2, 1]);
    expect(f.dualLeviRoots).toEqual([0, 1, 3]);
    expect(f.characterCoordinates).toEqual([{ name: 'theta', degree: 2, modulus: a.q.add(1) }]);
    expect(f.characterConditions).toEqual([
      { kind: 'not-self-inverse', coordinate: 0, modulus: a.q.add(1) },
    ]);
    expect(f.combination.map((c) => c.coefficient)).toEqual([
      new a.Rational(i === 0 ? -1 : 1, 2),
      new a.Rational(-1, 2),
    ]);
    expect(f.combination[0].torus.F).toEqual(G.F.map((r) => r.map((x) => 0 - x)));
    expect(f.combination.every((c) => c.torus.parent === G)).toBe(true);
  }
});

it('matches every native unipotent column in all regimes, both lattices and both orientations', () => {
  for (const family of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(family);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [j, label] of labels.entries())
          for (const [i, unipotent] of rows.entries()) {
            const f = a.trialityNonsplitA1CharacterExpression(
              input,
              { name: 'theta', unipotent },
              { kind: 'unipotent', characteristic, label },
            );
            expect(
              f.terms.reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0)),
            ).toEqual(
              new a.RationalLaurentPolynomial(
                new a.LaurentPolynomial(nonsplitA1Unipotent[i][Math.min(j, 6)]),
              ),
            );
            expect(
              f.terms.every((t) =>
                t.theta.argument.every((v) => v.kind === 'constant' && v.value === 1),
              ),
            ).toBe(true);
          }
      }
    }
  }
});

it('keeps the five rational involution labels and the formal theta(-1) phase ordered', () => {
  for (const [j, cl] of a.trialityInvolutionClasses(G).entries())
    for (const [i, unipotent] of rows.entries()) {
      const f = a.trialityNonsplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
      for (const [k, sign] of [1, -1].entries()) {
        const actual = f.terms
          .filter(
            (t) => t.theta.argument[0].kind === 'constant' && t.theta.argument[0].value === sign,
          )
          .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
        expect(actual).toEqual(
          new a.RationalLaurentPolynomial(new a.LaurentPolynomial(nonsplitA1Involution[i][j][k])),
        );
      }
      expect(f.parameter).toBe(cl);
    }
});

it('matches the semisimple and genuinely nonzero mixed theta expressions before selecting q', () => {
  for (const characteristic of [0, 2])
    for (const mixed of [false, true])
      for (const [i, unipotent] of rows.entries()) {
        const f = a.trialityNonsplitA1CharacterExpression(
          G,
          { name: 'theta', unipotent },
          ownClass(mixed, characteristic),
        );
        const oracle = mixed ? nonsplitA1Mixed : nonsplitA1Semisimple;
        const phases = [2, -2, 1, -1];
        for (const [j, p] of phases.entries()) {
          const actual = f.terms
            .filter((t) => powers(t.theta.argument[0])[0].equals(p))
            .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
          expect(actual).toEqual(
            new a.RationalLaurentPolynomial(new a.LaurentPolynomial(oracle[i][j])),
          );
        }
        expect(
          f.terms.every((t) => phases.some((p) => powers(t.theta.argument[0])[0].equals(p))),
        ).toBe(true);
        const q = characteristic === 2 ? 2 : 3,
          root = a.CyclotomicNumber.rootOfUnity(q + 1);
        const expected = phases.reduce(
          (s, p, j) => s.add(root.pow(p).mul(new a.LaurentPolynomial(oracle[i][j]).evaluate(q))),
          a.CyclotomicNumber.of(0),
        );
        expect(
          f
            .specialize({
              fieldSize: q,
              character: [1],
              eigenvalues: { a: new a.Rational(1, q + 1) },
            })
            .value.equals(expected),
        ).toBe(true);
      }
});

it('compares all split and unitary A2 mixed columns with their separate return-field signs', () => {
  for (const unitary of [false, true])
    for (const characteristic of [0, 2, 3])
      for (const [j, label] of ['111', '21', '3'].entries()) {
        const z = a.symbolicElement('a', { fieldDegree: unitary ? 6 : 3 });
        const cl = a.trialityJordanClass(G, {
          torus: unitary ? negative : a.subspets(G, []),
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
        const modulus = a.q
          .pow(2)
          .add(a.q.mul(unitary ? -1 : 1))
          .add(1);
        for (const [i, unipotent] of rows.entries()) {
          const f = a.trialityNonsplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
          expect(
            f.terms.every((t) => polynomialResidue(powers(t.theta.argument[0])[0], modulus).isZero),
          ).toBe(true);
          const expected = new a.LaurentPolynomial(
            (unitary ? nonsplitA1UnitaryA2 : nonsplitA1SplitA2)[j],
          ).mul(unitary && i === 1 ? -1 : 1);
          expect(
            f.terms.reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0)),
          ).toEqual(new a.RationalLaurentPolynomial(expected));
        }
      }
});

it('pins all six regular h15 arguments using the independent generator and dual pairing', () => {
  const x = a.symbolicElement('a', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  const y = a.symbolicElement('b', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  const coordinates = [
    x,
    a.symbolicFrobenius(x, 2),
    elementPower(y, -1),
    elementPower(a.symbolicFrobenius(x), -1),
  ];
  const expected = nonsplitA1RegularPhases
    .map((p) => p.map((v) => new a.LaurentPolynomial(v).toString()).join('|'))
    .sort();
  for (const [i, unipotent] of rows.entries()) {
    const f = a.trialityNonsplitA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      { kind: 'regular-semisimple', torus: negative, coordinates },
    );
    const grouped = new Map<string, a.RationalLaurentPolynomial>();
    for (const t of f.terms) {
      const key = powers(t.theta.argument[0]).map(String).join('|');
      grouped.set(key, add(grouped.get(key) ?? new a.RationalLaurentPolynomial(0), t.coefficient));
    }
    expect([...grouped.keys()].sort()).toEqual(expected);
    expect([...grouped.values()].every((v) => v.equals(i === 0 ? -1 : 1))).toBe(true);
    expect(
      f
        .specialize({
          fieldSize: 5,
          character: [1],
          eigenvalues: { a: new a.Rational(1, 126), b: new a.Rational(1, 3) },
        })
        .value.equals(i === 0 ? 2 : -2),
    ).toBe(true);
  }
});

it('separates valid classes with empty intersections, absent characters and unsupported inputs', () => {
  const x = a.symbolicElement('a', { fieldDegree: 1 });
  const cl = a.trialityJordanClass(G, {
    torus: a.subspets(G, []),
    coordinates: [a.symbolicConstant(1), a.symbolicConstant(1), x, a.symbolicConstant(1)],
    centralizerRoots: [0, 1, 3],
    characteristic: 0,
    label: '2,2,2',
  });
  for (const unipotent of rows) {
    const f = a.trialityNonsplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
    expect(f.conditions).toBe(cl.conditions);
    expect(f.terms).toEqual([]);
    expect(
      f
        .specialize({ fieldSize: 5, character: [1], eigenvalues: { a: new a.Rational(1, 4) } })
        .value.equals(0),
    ).toBe(true);
    for (const k of [0, 3])
      expect(() =>
        f.specialize({ fieldSize: 5, character: [k], eigenvalues: { a: new a.Rational(1, 4) } }),
      ).toThrow(/self-inverse/);
  }
  expect(() =>
    a.trialityNonsplitA1CharacterExpression(
      G,
      { name: 'theta', unipotent: 'trivial' },
      a.trialityInvolutionClasses(a.rootdatum('3D4sc'))[0],
    ),
  ).toThrow(/owner/);
  const invalid = () => {
    const value: unknown = Reflect.construct(a.TrialityNonsplitA1CharacterExpression, [
      G,
      { name: 'theta', unipotent: 'trivial' },
      { kind: 'unsupported' },
    ]);
    return value;
  };
  expect(invalid).toThrow(/stratum/);
});

it('certifies the regular Phi12 miss independently of the character exclusion', () => {
  const z = a.symbolicElement('z', { fieldDegree: 12 });
  const toral = a.trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  const f = a.trialityNonsplitA1CharacterExpression(
    G,
    { name: 'theta', unipotent: 'trivial' },
    { kind: 'regular-semisimple', torus: toral.torus, coordinates: toral.torusPoint(z) },
  );
  expect(f.terms).toEqual([]);
  expect(
    f
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 73) } })
      .value.equals(0),
  ).toBe(true);
});
