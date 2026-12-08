import assert from 'node:assert/strict';
import type { Rational } from '../../src/algebra/Rational.js';
import type { SymbolicGL2Case } from './deligne-lusztig-symbolic.ts';
import { symbolicGL2Cases } from './deligne-lusztig-symbolic.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'Rational'
  | 'ss'
  | 'rationalSemisimpleClasses'
  | 'mixedClasses'
  | 'deligneLusztigExpression'
  | 'deligneLusztigMixedValue'
  | 'CyclotomicNumber'
  | 'CyclotomicHalfPolynomial'
>;

/** Compare the complete formal terms, before choosing any finite field or theta. */
export function verifySymbolicGL2Case(api: PublicAPI, c: SymbolicGL2Case): void {
  const expression = api.deligneLusztigExpression(api.rootdatum('gl', 2), c.word, c.parameter);
  assert.deepEqual(
    expression.terms.map((term) => ({
      coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
      argument: term.theta.argument,
    })),
    c.terms,
    c.name,
  );
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression));
  assert(Object.isFrozen(expression.terms));
  for (const term of expression.terms) {
    assert(Object.isFrozen(term) && Object.isFrozen(term.theta.argument));
  }
}

/** Compare a later exact phase specialization with the independent mixed-class path. */
export function verifySymbolicGL2Specialization(
  api: PublicAPI,
  c: SymbolicGL2Case,
  q: number,
  nontrivial: boolean,
): void {
  const G = api.rootdatum('gl', 2);
  const expression = api.deligneLusztigExpression(G, c.word, c.parameter);
  const eigenvalues: Readonly<Record<string, Rational>> = {
    a: new api.Rational(1, q - 1),
    b: new api.Rational(0),
    x: new api.Rational(1, q * q - 1),
  };
  const spectrum: Rational[] = [];
  for (const primary of c.parameter) {
    const multiplicity = primary.partition.reduce((sum, part) => sum + part, 0);
    for (let i = 0; i < primary.degree; i++) {
      for (let j = 0; j < multiplicity; j++) {
        const phase = eigenvalues[primary.eigenvalue].mul(BigInt(q) ** BigInt(i));
        spectrum.push(phase);
      }
    }
  }
  // Independent 2x2 lattice inversion; the installed verifier uses public APIs only.
  const B = expression.naturalWeights;
  const determinant = B[0][0] * B[1][1] - B[0][1] * B[1][0];
  assert.equal(Math.abs(determinant), 1);
  const coordinates = [
    spectrum[0].mul(B[1][1]).sub(spectrum[1].mul(B[0][1])).div(determinant),
    spectrum[1].mul(B[0][0]).sub(spectrum[0].mul(B[1][0])).div(determinant),
  ];
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, api.ss(G, coordinates), q));
  let selected = 0;
  if (
    c.parameter.length === 1 &&
    c.parameter[0].degree === 1 &&
    c.parameter[0].partition[0] === 2
  ) {
    selected = 1;
    assert.equal(mixed.classes[selected].representative.name, '2');
  }
  const character = expression.torusCycles.map((_, i) => (nontrivial ? BigInt(i + 1) : 0n));
  const ambientCharacter = Array<bigint>(G.rank).fill(0n);
  for (const [i, cycle] of expression.torusCycles.entries()) {
    for (const [j, weight] of expression.naturalWeights[cycle[0]].entries()) {
      ambientCharacter[j] += character[i] * BigInt(weight);
    }
  }
  const reference = api.deligneLusztigMixedValue(mixed, expression.torus, selected, {
    character: ambientCharacter,
  });
  const specialized = expression.specialize({ fieldSize: q, eigenvalues, character });
  assert(
    specialized.value.equals(reference.value),
    `${c.name} at q=${q}, nontrivial=${nontrivial}`,
  );
  assert(
    specialized.terms
      .reduce((sum, term) => sum.add(term.contribution), api.CyclotomicNumber.of(0))
      .equals(specialized.value),
  );
}

/** Complete GL2 symbolic formulas and subsequent exact mixed-evaluator comparisons. */
export function verifySymbolicGL2Fixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  let specializations = 0;
  for (const c of symbolicGL2Cases) {
    verifySymbolicGL2Case(api, c);
    for (const q of [3, 4, 5]) {
      for (const nontrivial of [false, true]) {
        verifySymbolicGL2Specialization(api, c, q, nontrivial);
        specializations++;
      }
    }
  }
  return { formulas: symbolicGL2Cases.length, specializations };
}
