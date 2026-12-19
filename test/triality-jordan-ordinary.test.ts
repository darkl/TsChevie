import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { multiply, fractions, inverse } from '../src/algebra/Matrix.js';
import { smithNormalForm } from '../src/algebra/IntegerLattice.js';
import {
  trialitySplitA2ToralCoefficients,
  trialityUnitaryA2ToralCoefficients,
  trialitySplitA2ToralPhases,
  trialityUnitaryA2ToralPhases,
} from './fixtures/TrialityToralOracle.ts';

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
    // The toral zero below does not establish a unipotent-row value on an A2 class.
    expect(() => a.trialityJordanUnipotentValue(G, 'phi2,2', cl)).toThrow(/cyclic A1/);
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

// Independent scalar exponent algebra in Z[q], rather than a sampled field or runtime matcher.
function phasePolynomial(expression: a.EigenvalueExpression): a.LaurentPolynomial {
  switch (expression.kind) {
    case 'constant':
      if (expression.value !== 1) throw new Error('This oracle uses the multiplicative identity');
      return a.LaurentPolynomial.of(0);
    case 'eigenvalue':
      return a.LaurentPolynomial.of(1);
    case 'power':
      return phasePolynomial(expression.value).mul(expression.exponent);
    case 'frobenius':
      return phasePolynomial(expression.value).shift(expression.power);
    case 'product':
      return expression.factors.reduce(
        (p, x) => p.add(phasePolynomial(x)),
        a.LaurentPolynomial.of(0),
      );
    default:
      throw new Error('Unexpected expression in the independent marked triality oracle');
  }
}

function polynomialResidue(polynomial: a.LaurentPolynomial, cyclotomicOrder: number): string {
  const remainder = new a.CyclotomicNumber(cyclotomicOrder, polynomial.coefficients).mul(
    a.CyclotomicNumber.rootOfUnity(cyclotomicOrder).pow(polynomial.valuation),
  );
  return [0, 1].map((i) => (remainder.coefficients[i]?.toBigInt() ?? 0n).toString()).join(',');
}

const dualMark = [
  [0, -1, 0, -1],
  [0, -1, 0, 1],
] as const;

it('matches all eight published theta monomials with an explicit integral dual pairing in both A2 forms', () => {
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest D4 element');
  const sourceSplit = a.twistings(G, [])[6];
  for (const unitary of [false, true]) {
    const source = unitary
      ? a.subspets(G, [], [...w0.word, ...sourceSplit.twistWord])
      : sourceSplit;
    const classTorus = unitary ? a.subspets(G, [], w0.word) : T;
    const x = a.symbolicElement('z', { fieldDegree: unitary ? 6 : 3 });
    const point = [
      x,
      a.symbolicFrobenius(x, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(x), unitary ? -1 : 1),
    ];
    const coefficients = unitary
      ? trialityUnitaryA2ToralCoefficients
      : trialitySplitA2ToralCoefficients;
    const expected = unitary ? trialityUnitaryA2ToralPhases : trialitySplitA2ToralPhases;
    const order = unitary ? 6 : 3;
    // The two dual weights and their F images have index four. The odd modulus Phi3/Phi6
    // makes this a full finite torus marking at every q; no scalar lifts are introduced.
    const K = dualMark.flatMap((w) => [[...w], multiply([w], source.F)[0]]);
    const smith = smithNormalForm(K);
    expect(smith.diagonal.map((row, i) => row[i])).toEqual([1n, 1n, 2n, 2n]);
    for (const characteristic of [0, 2, 3]) {
      for (const [index, label] of ['111', '21', '3'].entries()) {
        const cl = a.trialityJordanClass(G, {
          torus: classTorus,
          coordinates: point,
          centralizerRoots: [2, 10],
          characteristic,
          label,
        });
        const f = a.trialityRegularTorusCharacterExpression(
          G,
          { torus: source, name: 'theta' },
          cl,
        );
        expect(f.terms).toHaveLength(8);
        expect(
          f.terms.every((t) => t.coefficient.equals(new a.LaurentPolynomial(coefficients[index]))),
        ).toBe(true);
        const actual = f.terms
          .map((term) =>
            dualMark
              .map((weight) =>
                polynomialResidue(
                  term.theta.argument.reduce(
                    (sum, arg, i) => sum.add(phasePolynomial(arg).mul(weight[i])),
                    a.LaurentPolynomial.of(0),
                  ),
                  order,
                ),
              )
              .join(';'),
          )
          .sort();
        expect(actual).toEqual(
          expected
            .map((pair) =>
              pair.map((p) => polynomialResidue(new a.LaurentPolynomial(p), order)).join(';'),
            )
            .sort(),
        );
      }
    }
  }
});

it('checks actual regular characters and preserves field-dependent character availability separately from class existence', () => {
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest D4 element');
  const source = a.twistings(G, [])[6];
  const split = a.trialityJordanClass(G, {
    torus: T,
    coordinates,
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const f = a.trialityRegularTorusCharacterExpression(G, { torus: source, name: 'theta' }, split);
  const weight = dualMark[0].map((x, i) => x + dualMark[1][i]);
  expect(
    f
      .specialize({ fieldSize: 2, character: weight, eigenvalues: { z: new a.Rational(1, 7) } })
      .value.equals(-1),
  ).toBe(true);
  const equivalent = weight.map(
    (c, i) => BigInt(c) + f.characterRelations[0][i].evaluate(2).toBigInt(),
  );
  expect(
    f
      .specialize({ fieldSize: 2, character: equivalent, eigenvalues: { z: new a.Rational(1, 7) } })
      .value.equals(-1),
  ).toBe(true);
  const x = a.symbolicElement('x', { fieldDegree: 6 });
  const unitary = a.trialityJordanClass(G, {
    torus: a.subspets(G, [], w0.word),
    coordinates: [
      x,
      a.symbolicFrobenius(x, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(x), -1),
    ],
    centralizerRoots: [2, 10],
    characteristic: 0,
    label: '21',
  });
  const sourceU = a.subspets(G, [], [...w0.word, ...source.twistWord]);
  const h = a.trialityRegularTorusCharacterExpression(
    G,
    { torus: sourceU, name: 'theta' },
    unitary,
  );
  expect(
    h
      .specialize({ fieldSize: 3, character: weight, eigenvalues: { x: new a.Rational(1, 7) } })
      .value.equals(4),
  ).toBe(true);
  const phi = a.trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, unitary);
  expect(phi.terms).toEqual([]);
  expect(
    phi
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { x: new a.Rational(1, 7) } })
      .value.equals(0),
  ).toBe(true);
});

function transformPoint(
  matrix: readonly (readonly number[])[],
  point: readonly a.SymbolicElement[],
): readonly a.SymbolicElement[] {
  return matrix.map((row) => elementProduct(point.map((x, i) => elementPower(x, row[i]))));
}

function markedPhases(
  f: a.TrialityRegularTorusCharacterExpression,
  weight: readonly number[],
  scale: number = 1,
): readonly string[] {
  return f.terms
    .map((term) =>
      polynomialResidue(
        term.theta.argument.reduce(
          (sum, arg, i) => sum.add(phasePolynomial(arg).mul(weight[i] * scale)),
          a.LaurentPolynomial.of(0),
        ),
        3,
      ),
    )
    .sort();
}

it('transports the nonzero mixed formula through the inverse triality orientation in the original frame', () => {
  const source = a.twistings(G, [])[6];
  const cl = a.trialityJordanClass(G, {
    torus: T,
    coordinates,
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const f = a.trialityRegularTorusCharacterExpression(G, { torus: source, name: 'theta' }, cl);
  const flip = [
    [0, 1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];
  const opposite = new a.RootDatumCoset(G.W, multiply(multiply(flip, G.F), flip));
  const word = source.twistWord.map((i) => [1, 0, 2, 3][i]);
  const otherClass = a.trialityJordanClass(opposite, {
    torus: a.subspets(opposite, []),
    coordinates: transformPoint(flip, coordinates),
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const other = a.trialityRegularTorusCharacterExpression(
    opposite,
    { torus: a.subspets(opposite, [], word), name: 'theta' },
    otherClass,
  );
  const weight = [0, -2, 0, 0];
  const transported = multiply([weight], flip)[0];
  expect(other.coset).toBe(opposite);
  expect(other.parameter.centralizer.inputF).toEqual(otherClass.torus.F);
  expect(other.torus.F).toEqual(multiply(multiply(flip, source.F), flip));
  expect(markedPhases(other, transported)).toEqual(markedPhases(f, weight));
  expect(
    other
      .specialize({
        fieldSize: 2,
        character: transported,
        eigenvalues: { z: new a.Rational(1, 7) },
      })
      .value.equals(-1),
  ).toBe(true);
});

it('preserves the actual simply connected central isogeny on the nonregular class bridge and character pairing', () => {
  const sc = a.rootdatum('3D4sc');
  const inclusion = sc.W.simpleroots;
  const lift = inverse(fractions(inclusion)).map((row) =>
    row.map((x) => Number(x.mul(4).toBigInt())),
  );
  const source = a.twistings(G, [])[6];
  const cl = a.trialityJordanClass(G, {
    torus: T,
    coordinates,
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const f = a.trialityRegularTorusCharacterExpression(G, { torus: source, name: 'theta' }, cl);
  const sourceSc = a.subspets(sc, [], source.twistWord);
  expect(multiply(inclusion, sourceSc.F)).toEqual(multiply(source.F, inclusion));
  const scClass = a.trialityJordanClass(sc, {
    torus: a.subspets(sc, []),
    coordinates: transformPoint(lift, coordinates),
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const h = a.trialityRegularTorusCharacterExpression(
    sc,
    { torus: sourceSc, name: 'theta' },
    scClass,
  );
  const weight = [0, -2, 0, 0],
    transported = multiply([weight], inclusion)[0];
  expect(h.parameter.centralizer.parent).toBe(sc);
  expect(markedPhases(h, transported)).toEqual(markedPhases(f, weight, 4));
  expect(
    h
      .specialize({
        fieldSize: 2,
        character: transported,
        eigenvalues: { z: new a.Rational(1, 7) },
      })
      .value.equals(-1),
  ).toBe(true);
});

it('separates an existing unitary A2 class from the empty regular-character domain at q=2', () => {
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest D4 element');
  const x = a.symbolicElement('x', { fieldDegree: 6 });
  const cl = a.trialityJordanClass(G, {
    torus: a.subspets(G, [], w0.word),
    coordinates: [
      x,
      a.symbolicFrobenius(x, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(x), -1),
    ],
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const source = a.subspets(G, [], [...w0.word, ...a.twistings(G, [])[6].twistWord]);
  const f = a.trialityRegularTorusCharacterExpression(G, { torus: source, name: 'theta' }, cl);
  const eigenvalues = { x: new a.Rational(1, 3) };
  const miss = a.trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, cl);
  expect(miss.specialize({ fieldSize: 2, character: [1], eigenvalues }).value.equals(0)).toBe(true);
  // These nine pairs exhaust the order-nine torus character group, by the integral index-four certificate.
  for (let k = 0; k < 3; k++)
    for (let l = 0; l < 3; l++) {
      const character = dualMark[0].map((x, i) => k * x + l * dualMark[1][i]);
      expect(() => f.specialize({ fieldSize: 2, character, eigenvalues })).toThrow(
        /regular character/,
      );
    }
});
