import assert from 'node:assert/strict';
import type {
  SelfDualDeligneLusztigExpression,
  EigenvalueExpression,
  SymbolicElement,
  Rational,
} from '../../src/index.js';
import { selfDualCases, type SelfDualCase } from './deligne-lusztig-self-dual.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'deligneLusztigExpression'
  | 'CyclotomicHalfPolynomial'
  | 'unipotentClasses'
  | 'Rational'
  | 'CyclotomicNumber'
  | 'ss'
  | 'rationalSemisimpleClasses'
  | 'mixedClasses'
  | 'deligneLusztigMixedValue'
>;

interface SelfDualParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'self-dual-pair';
  readonly element: SymbolicElement;
  readonly multiplier: SymbolicElement;
  readonly unipotentClass: { readonly label: string; readonly characteristic: 0 };
}

/** Declare the multiplier branch and exact rational centralizer label without choosing q. */
export function selfDualParameter(api: PublicAPI, c: SelfDualCase): SelfDualParameter {
  let multiplier = api.symbolicConstant(1);
  if (c.form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  let degree = 1;
  if (c.exchanged) {
    degree = 2;
  }
  return {
    kind: 'symplectic',
    stratum: 'self-dual-pair',
    element: api.symbolicElement('a', { fieldDegree: degree }),
    multiplier,
    unipotentClass: { label: c.selection.label, characteristic: 0 },
  };
}

/** Check every exact term, class guard, rational label, embedded lattice and factor partition. */
export function verifySelfDualCase(
  api: PublicAPI,
  c: SelfDualCase,
): SelfDualDeligneLusztigExpression {
  const parameter = selfDualParameter(api, c);
  const G = api.rootdatum(c.form, 4);
  const expression = api.deligneLusztigExpression(G, c.word, parameter);
  const key = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  const actual = expression.terms
    .map((term) => ({
      coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
      argument: term.theta.argument,
    }))
    .sort((a, b) => key(a).localeCompare(key(b)));
  const expected = [...c.terms].sort((a, b) => key(a).localeCompare(key(b)));
  assert.deepEqual(actual, expected, c.name);
  assert.deepEqual(expression.conditions, c.conditions, c.name);
  const C = expression.connectedCentralizer;
  const selected = expression.centralizerUnipotentClass;
  assert(
    C !== undefined && selected !== undefined,
    'Embedded centralizer and exact rational selection',
  );
  assert.equal(C.parent.W, G);
  assert.equal(C.W.rank, G.rank);
  assert.deepEqual(C.simpleRootIndices, [0, 3]);
  let torsion = ['2', '2'];
  if (c.form === 'csp') {
    torsion = ['2'];
  }
  assert.deepEqual(C.W.rootLattice.quotient.torsion.map(String), torsion);
  assert.equal(selected.label, c.selection.label);
  assert.equal(selected.geometricClassIndex, c.selection.geometric);
  assert.equal(selected.componentRepresentative, c.selection.component);
  assert.deepEqual(
    selected.factorClassParameters,
    c.selection.regular.map((regular, index) => {
      let partition = [1, 1];
      if (regular) {
        partition = [2];
      }
      return { rootIndices: [index], partition };
    }),
  );
  const uc = api.unipotentClasses(C, 0);
  let count = 9;
  if (c.form === 'csp') {
    count = 5;
    if (c.exchanged) {
      count = 3;
    }
  }
  assert.equal(uc.rationalClassNames.length, count);
  let permutation = [0, 1];
  if (c.exchanged) {
    permutation = [1, 0];
  }
  assert.deepEqual(C.phi.slice(0, 2), permutation);
  assert(Object.isFrozen(selected) && Object.isFrozen(selected.factorClassParameters));
  assert.equal('fieldSize' in expression, false);
  return expression;
}

/** Compare exact later phases and every Green/theta term with the existing rational mixed evaluator. */
export function verifySelfDualSpecialization(api: PublicAPI, c: SelfDualCase, q: number): number {
  const expression = verifySelfDualCase(api, c);
  const C = expression.connectedCentralizer;
  assert(C !== undefined);
  let a = new api.Rational(0);
  let mu = new api.Rational(0);
  if (c.form === 'csp') {
    a = new api.Rational(1, q - 1);
    if (c.exchanged) {
      a = new api.Rational(1, 2 * (q - 1));
    }
    mu = a.mul(2);
  }
  const minusA = a.add(new api.Rational(1, 2));
  const phase = (value: EigenvalueExpression): Rational => {
    if (value.kind === 'constant') {
      if (value.value === -1) {
        return new api.Rational(1, 2);
      }
      return new api.Rational(0);
    }
    if (value.kind === 'eigenvalue') {
      if (value.name === 'a') {
        return a;
      }
      assert.equal(value.name, 'mu');
      return mu;
    }
    if (value.kind === 'product') {
      return value.factors.reduce((sum, factor) => sum.add(phase(factor)), new api.Rational(0));
    }
    if (value.kind === 'power') {
      return phase(value.value).mul(value.exponent);
    }
    throw new Error('The independent fixture theta arguments contain only a,-a and mu');
  };
  let coordinates = [a, minusA];
  if (c.form === 'csp') {
    coordinates = [mu, mu.sub(a), mu.sub(minusA)];
  }
  const splitting = api.rationalSemisimpleClasses(
    expression.group,
    api.ss(expression.group, coordinates),
    q,
    { transporter: C.twistWord },
  );
  let order = (BigInt(q) * (BigInt(q) ** 2n - 1n)) ** 2n;
  if (c.exchanged) {
    order = BigInt(q) ** 2n * (BigInt(q) ** 4n - 1n);
  }
  if (c.form === 'csp') {
    order *= BigInt(q - 1);
  }
  assert.equal(splitting.classes.length, 1);
  assert.equal(splitting.classes[0].connectedOrder, order);
  assert.equal(splitting.classes[0].componentCentralizerOrder, 1n);
  const mixed = api.mixedClasses(splitting);
  assert.deepEqual(mixed.connectedCentralizer.W.simpleroots, C.W.simpleroots);
  assert.deepEqual(mixed.connectedCentralizer.F, C.F);
  assert.deepEqual(
    mixed.connectedClasses.map((cl) => cl.name),
    api.unipotentClasses(C, 0).rationalClassNames,
  );
  const selected = mixed.classes.filter((cl) => cl.representative.name === c.selection.label);
  assert.equal(selected.length, 1);
  const length = expression.coordinateWeights.length;
  const candidates = [
    Array<bigint>(length).fill(0n),
    ...Array.from({ length }, (_, i) => Array.from({ length }, (_, j) => BigInt(Number(i === j)))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => -BigInt(i + 1)),
  ];
  const characters = new Map(candidates.map((character) => [character.join(','), character]));
  const conductor = 2 * (q - 1);
  for (const character of characters.values()) {
    const result = expression.specialize({ fieldSize: q, eigenvalues: { a, mu }, character });
    const expected = c.terms.map((term) => {
      let coefficient = 0n;
      for (const [exponent, scalar] of term.coefficient) {
        assert.equal(exponent % 2, 0);
        assert.equal(scalar.length, 1);
        coefficient += BigInt(scalar[0]) * BigInt(q) ** BigInt(exponent / 2);
      }
      const argument = term.argument.map(phase);
      let thetaPhase = new api.Rational(0);
      for (const [i, value] of argument.entries()) {
        thetaPhase = thetaPhase.add(value.mul(character[i]));
      }
      const exponent = thetaPhase.mul(conductor);
      assert.equal(exponent.denominator, 1n);
      return {
        coefficient,
        theta: api.CyclotomicNumber.rootOfUnity(
          conductor,
          Number(exponent.numerator % BigInt(conductor)),
        ),
      };
    });
    const compare = (terms: Readonly<typeof expected>): readonly string[] =>
      terms
        .map((term) =>
          JSON.stringify({
            coefficient: String(term.coefficient),
            theta: term.theta.toCanonical(conductor),
          }),
        )
        .sort();
    assert.deepEqual(compare(result.terms), compare(expected), `${c.name} q=${q}`);
    const expectedValue = expected.reduce(
      (value, term) => value.add(term.theta.mul(term.coefficient)),
      api.CyclotomicNumber.of(0),
    );
    assert(result.value.equals(expectedValue));
    const ambient = Array<bigint>(expression.group.rank).fill(0n);
    for (const [i, row] of expression.coordinateWeights.entries()) {
      for (const [j, value] of row.entries()) {
        ambient[j] += character[i] * BigInt(value);
      }
    }
    const reference = api.deligneLusztigMixedValue(mixed, expression.torus, selected[0], {
      character: ambient,
    });
    assert(reference.value.equals(expectedValue), `${c.name} q=${q} mixed`);
    const referenceTerms = reference.terms.map((term) => ({
      coefficient: term.greenValue.toBigInt(),
      theta: term.theta,
    }));
    assert.deepEqual(compare(referenceTerms), compare(expected), `${c.name} q=${q} transports`);
  }
  return characters.size;
}

/** Run all labeled formulas and their separate exact specializations through package exports. */
export function verifySelfDualFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  let specializations = 0;
  for (const c of selfDualCases) {
    verifySelfDualCase(api, c);
    for (const q of [3, 5, 9]) {
      specializations += verifySelfDualSpecialization(api, c, q);
    }
  }
  return { formulas: selfDualCases.length, specializations };
}
