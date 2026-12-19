import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { matrixPower, transpose } from '../src/algebra/Matrix.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import { eigenvaluePhase } from '../src/unipotent/class-functions/symbolic/EigenvalueSpecialization.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import {
  trialityS2UnipotentLabels,
  trialityS2UnipotentCoefficients,
  trialityS2RegularPhasePairs,
  trialityS2RegularSigns,
  trialityS2RegularMisses,
} from './fixtures/TrialityS2InputOracle.ts';

const rows = [
  { overQ: 'trivial', overQ3: 'trivial' },
  { overQ: 'steinberg', overQ3: 'trivial' },
  { overQ: 'trivial', overQ3: 'steinberg' },
  { overQ: 'steinberg', overQ3: 'steinberg' },
] as const;

function add(left: a.RationalLaurentPolynomial, right: a.RationalLaurentPolynomial) {
  return new a.RationalLaurentPolynomial(
    left.numerator.mul(right.denominator).add(right.numerator.mul(left.denominator)),
    left.denominator * right.denominator,
  );
}

// Independent two-variable exponent arithmetic for the published h6/h15 coroot charts.
function powers(
  value: a.EigenvalueExpression,
): readonly [a.LaurentPolynomial, a.LaurentPolynomial] {
  const zero = a.LaurentPolynomial.of(0),
    one = a.LaurentPolynomial.of(1);
  switch (value.kind) {
    case 'constant':
      if (value.value !== 1) throw new Error('Unexpected sign in the variable coroot chart');
      return [zero, zero];
    case 'eigenvalue':
      if (value.name === 'a') return [one, zero];
      if (value.name === 'b') return [zero, one];
      throw new Error('Unexpected variable');
    case 'power': {
      const [x, y] = powers(value.value);
      return [x.mul(value.exponent), y.mul(value.exponent)];
    }
    case 'frobenius': {
      const [x, y] = powers(value.value);
      return [x.shift(value.power), y.shift(value.power)];
    }
    case 'product':
      return value.factors.reduce<readonly [a.LaurentPolynomial, a.LaurentPolynomial]>(
        (sum, factor) => {
          const [x, y] = powers(factor);
          return [sum[0].add(x), sum[1].add(y)];
        },
        [zero, zero],
      );
    default:
      throw new Error('Unexpected expression in the independent chart oracle');
  }
}

function chart(
  input: a.RootDatumCoset,
  negative: boolean,
): a.TrialityRegularSemisimpleClassParameter {
  const one = a.symbolicConstant(1);
  const x = a.symbolicElement(
    'a',
    negative ? { fieldDegree: 6, norm: one, normToDegree: 3 } : { fieldDegree: 3 },
  );
  const b = a.symbolicElement('b', negative ? { fieldDegree: 2, norm: one } : { fieldDegree: 1 });
  const fixed = input.phi.findIndex((j, i) => j === i);
  const coroot = [one, one, one, one];
  coroot[0] = x;
  coroot[fixed] = b;
  coroot[input.phi[0]] = a.symbolicFrobenius(x, 2);
  coroot[input.phi[input.phi[0]]] = elementPower(a.symbolicFrobenius(x), negative ? -1 : 1);
  const w0 = enumerateWeylGroup(input.W).elements.find((w) => w.word.length === input.W.N);
  if (w0 === undefined) throw new Error('Missing longest element');
  return {
    kind: 'regular-semisimple',
    torus: a.subspets(input, [], negative ? w0.word : []),
    coordinates: transpose(input.W.simplecoroots).map((r) =>
      elementProduct(coroot.map((x, i) => elementPower(x, r[i]))),
    ),
  };
}

it('evaluates every native odd-characteristic unipotent label with exact published coefficients in both regimes', () => {
  for (const family of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(family);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 3, 5]) {
        const uc = a.unipotentClasses(input, characteristic);
        expect([...uc.rationalClassNames].sort()).toEqual([...trialityS2UnipotentLabels].sort());
        for (const label of uc.rationalClassNames) {
          const j = trialityS2UnipotentLabels.findIndex((x) => x === label);
          expect(j).toBeGreaterThanOrEqual(0);
          const parameter: a.TrialityUnipotentClassParameter = {
            kind: 'unipotent',
            characteristic,
            label,
          };
          for (const [i, row] of rows.entries()) {
            const f = a.trialityInvolutionCharacterExpression(input, row, parameter);
            const value = f.terms.reduce(
              (s, t) => add(s, t.coefficient),
              new a.RationalLaurentPolynomial(0),
            );
            expect(value).toEqual(
              new a.RationalLaurentPolynomial(
                new a.LaurentPolynomial(trialityS2UnipotentCoefficients[i][j]),
              ),
            );
            expect(
              f.terms.every((t) =>
                t.theta.argument.every((x) => x.kind === 'constant' && x.value === 1),
              ),
            ).toBe(true);
            if (label === '3311(11)' && i === 1)
              expect(
                f
                  .specialize({ fieldSize: characteristic === 5 ? 5 : 3, eigenvalues: {} })
                  .value.equals(characteristic === 5 ? 155 : 39),
              ).toBe(true);
          }
        }
      }
    }
  }
});

it('keeps the two native 3311 rational labels distinct on the q-Steinberg row', () => {
  const input = a.rootdatum('3D4');
  const f = ['3311(11)', '3311(2)'].map((label) =>
    a.trialityInvolutionCharacterExpression(input, rows[1], {
      kind: 'unipotent',
      characteristic: 0,
      label,
    }),
  );
  expect(f.map((x) => x.parameter.label)).toEqual(['3311(11)', '3311(2)']);
  expect(f.map((x) => x.specialize({ fieldSize: 3, eigenvalues: {} }).value.toString())).toEqual([
    '39',
    '21',
  ]);
});

it('matches the three formal quadratic monomials on both regular coroot charts in both odd-q regimes', () => {
  for (const family of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(family);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const negative of [false, true]) {
        const parameter = chart(input, negative);
        const m1 = a.q.add(negative ? 1 : -1),
          m3 = a.q.pow(3).add(negative ? 1 : -1);
        for (const [i, row] of rows.entries()) {
          const f = a.trialityInvolutionCharacterExpression(input, row, parameter);
          const phases = new Map<string, a.RationalLaurentPolynomial>();
          for (const term of f.terms) {
            let x = a.LaurentPolynomial.of(0),
              y = a.LaurentPolynomial.of(0);
            for (const [j, arg] of term.theta.argument.entries()) {
              const [u, v] = powers(arg);
              x = x.add(u.mul(term.twiceCharacterWeight[j]));
              y = y.add(v.mul(term.twiceCharacterWeight[j]));
            }
            const key = [x.divExact(m3), y.divExact(m1)]
              .map((p) => Number(((p.evaluate(1).toBigInt() % 2n) + 2n) % 2n))
              .join(',');
            phases.set(
              key,
              add(phases.get(key) ?? new a.RationalLaurentPolynomial(0), term.coefficient),
            );
          }
          const reference = trialityS2RegularSigns.find((r) => r.family === (negative ? 15 : 6));
          if (reference === undefined) throw new Error('Missing independent regular reference');
          expect([...phases.keys()].sort()).toEqual(
            trialityS2RegularPhasePairs.map((p) => p.join(',')).sort(),
          );
          expect([...phases.values()].every((p) => p.equals(reference.coefficients[i]))).toBe(true);
          expect(f.contributions).toHaveLength(12);
          expect(
            f.contributions.every(
              (c) => c.transport.relativeWord.length === 0 && c.transport.coefficient.equals(1),
            ),
          ).toBe(true);
        }
      }
    }
  }
});

it('anchors nonzero regular values through native rational semisimple centralizers', () => {
  const input = a.rootdatum('3D4sc');
  for (const negative of [false, true]) {
    const parameter = chart(input, negative),
      q = negative ? 3 : 5;
    const values = new Map([
      ['a', new a.Rational(1, q ** 3 + (negative ? 1 : -1))],
      ['b', new a.Rational(1, 2)],
    ]);
    const t = a.ss(
      input.W,
      parameter.coordinates.map((x) => eigenvaluePhase(x.expression, BigInt(q), values)),
    );
    expect(a.centralizer(input.W, t).connected.semisimpleRank).toBe(0);
    const native = a.rationalSemisimpleClasses(input, t, q, {
      transporter: parameter.torus.twistWord,
    });
    expect(native.classes).toHaveLength(1);
    expect(native.classes[0].centralizerOrderPolynomial).toEqual(
      a.q
        .pow(3)
        .add(negative ? 1 : -1)
        .mul(a.q.add(negative ? 1 : -1)),
    );
    for (const [i, row] of rows.entries()) {
      const f = a.trialityInvolutionCharacterExpression(input, row, parameter);
      const expected = negative && (i === 1 || i === 2) ? 1 : -1;
      expect(
        f
          .specialize({ fieldSize: q, eigenvalues: Object.fromEntries(values) })
          .value.equals(expected),
      ).toBe(true);
    }
  }
});

it('handles the other two matching cyclic tori with the independently fixed quadratic signs', () => {
  const input = a.rootdatum('3D4');
  for (const source of trialityS2RegularSigns.filter((r) => r.family === 8 || r.family === 11)) {
    const order = a.q
      .pow(3)
      .add(source.family === 8 ? -1 : 1)
      .mul(a.q.add(source.family === 8 ? 1 : -1));
    const torus = a.twistings(input, []).find((t) => characteristicPolynomial(t.F).equals(order));
    if (torus === undefined) throw new Error('Missing return torus');
    const variables = ['x0', 'x1', 'x2', 'x3'].map((name) =>
      a.symbolicElement(name, { fieldDegree: 6 }),
    );
    const parameter: a.TrialityRegularSemisimpleClassParameter = {
      kind: 'regular-semisimple',
      torus,
      coordinates: variables,
    };
    for (const [i, row] of rows.entries()) {
      const f = a.trialityInvolutionCharacterExpression(input, row, parameter);
      expect(f.contributions).toHaveLength(4);
      expect(
        f.terms.every((t) =>
          t.coefficient.equals(new a.RationalLaurentPolynomial(source.coefficients[i], 4)),
        ),
      ).toBe(true);
      for (const q of [3, 5]) {
        const point = [...fixedTorusPoints(input.W, fixedTorusLattice(torus.F, BigInt(q)))].find(
          (s) => s.order === order.evaluate(q).toBigInt(),
        );
        if (point === undefined) throw new Error('Missing primitive native torus point');
        expect(a.centralizer(input.W, point).connected.semisimpleRank).toBe(0);
        expect(
          f
            .specialize({
              fieldSize: q,
              eigenvalues: Object.fromEntries(
                variables.map((v, j) => [v.variables[0].name, point.coordinates[j]]),
              ),
            })
            .value.equals(-source.coefficients[i]),
        ).toBe(true);
      }
    }
  }
});

it('certifies the two other zero regular torus columns using valid native rational points', () => {
  const input = a.rootdatum('3D4');
  for (const family of trialityS2RegularMisses.filter((x) => x !== 14)) {
    const negative = family === 13;
    const order = a.q
      .pow(2)
      .add(a.q.mul(negative ? -1 : 1))
      .add(1)
      .pow(2);
    const torus = a.twistings(input, []).find((t) => characteristicPolynomial(t.F).equals(order));
    if (torus === undefined) throw new Error('Missing independently specified regular torus type');
    const coordinates = ['x0', 'x1', 'x2', 'x3'].map((name) =>
      a.symbolicElement(name, { fieldDegree: negative ? 6 : 3 }),
    );
    const formulas = rows.map((row) =>
      a.trialityInvolutionCharacterExpression(input, row, {
        kind: 'regular-semisimple',
        torus,
        coordinates,
      }),
    );
    const point = [...fixedTorusPoints(input.W, fixedTorusLattice(torus.F, 3n))].find(
      (s) => a.centralizer(input.W, s).connected.semisimpleRank === 0,
    );
    if (point === undefined) throw new Error('Missing native regular specialization');
    const eigenvalues = Object.fromEntries(
      coordinates.map((v, i) => [v.variables[0].name, point.coordinates[i]]),
    );
    for (const f of formulas) {
      expect(f.contributions).toEqual([]);
      expect(f.specialize({ fieldSize: 3, eigenvalues }).value.equals(0)).toBe(true);
    }
  }
});

it('keeps immutable input snapshots and transports regular classes between owned Weyl frames', () => {
  const input = a.rootdatum('3D4sc');
  const original = chart(input, false);
  const coordinates = [...original.coordinates];
  const f = a.trialityInvolutionCharacterExpression(input, rows[0], { ...original, coordinates });
  coordinates[0] = a.symbolicConstant(1);
  expect(Object.isFrozen(f.parameter)).toBe(true);
  expect(Object.isFrozen(f.parameter.coordinates)).toBe(true);
  expect(f.parameter.coordinates[0]).toEqual(original.coordinates[0]);
  const reflection = input.W.reflectionMatrices[0];
  const other = a.trialityInvolutionCharacterExpression(input, rows[0], {
    kind: 'regular-semisimple',
    torus: a.subspets(input, [], [0, input.frobeniusRoot(0)]),
    coordinates: reflection.map((r) =>
      elementProduct(original.coordinates.map((x, i) => elementPower(x, r[i]))),
    ),
  });
  const key = (term: a.TrialityInvolutionCharacterTerm) =>
    JSON.stringify({
      coefficient: term.coefficient.toJSON(),
      theta: term.theta,
      weights: term.twiceCharacterWeight.map(String),
    });
  expect(other.terms.map(key).sort()).toEqual(f.terms.map(key).sort());
  const specialization = {
    fieldSize: 5,
    eigenvalues: { a: new a.Rational(1, 124), b: new a.Rational(1, 2) },
  };
  expect(other.specialize(specialization).value).toEqual(f.specialize(specialization).value);
});

it('separates a proven Phi12 miss, an invalid regular point, unavailable rows and unsupported inputs', () => {
  const input = a.rootdatum('3D4'),
    z = a.symbolicElement('z', { fieldDegree: 12 });
  const phi = a.trialityToralCharacterExpression(
    input,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  const parameter: a.TrialityRegularSemisimpleClassParameter = {
    kind: 'regular-semisimple',
    torus: phi.torus,
    coordinates: phi.torusPoint(z),
  };
  for (const row of rows) {
    const f = a.trialityInvolutionCharacterExpression(input, row, parameter);
    expect(f.terms).toEqual([]);
    expect(f.characterConditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
    expect(f.conditions.every((c) => !('prime' in c))).toBe(true);
    expect(
      f.specialize({ fieldSize: 3, eigenvalues: { z: new a.Rational(1, 73) } }).value.equals(0),
    ).toBe(true);
    expect(() => f.specialize({ fieldSize: 3, eigenvalues: { z: 0 } })).toThrow(/regularity/);
    expect(() => f.specialize({ fieldSize: 2, eigenvalues: { z: new a.Rational(1, 13) } })).toThrow(
      /odd characteristic/,
    );
  }
  expect(() =>
    a.trialityInvolutionCharacterExpression(input, rows[0], {
      kind: 'unipotent',
      characteristic: 0,
      label: 'wrong',
    }),
  ).toThrow(/label/);
  expect(() =>
    a.trialityInvolutionCharacterExpression(input, rows[0], {
      ...parameter,
      torus: a.subspets(a.rootdatum('3D4'), []),
    }),
  ).toThrow(/owner/);
  const constructed = () => {
    const value: unknown = Reflect.construct(a.TrialityInvolutionCharacterExpression, [
      input,
      rows[0],
      { kind: 'other' },
    ]);
    return value;
  };
  expect(constructed).toThrow(/class|stratum/);
});
