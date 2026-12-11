import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  SymbolicElement,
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
): ConstrainedDeligneLusztigExpression {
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

/** Run the complete labeled q-free fixture set against the package entry point. */
export function verifySelfDualFixtures(api: PublicAPI): { formulas: number } {
  for (const c of selfDualCases) {
    verifySelfDualCase(api, c);
  }
  return { formulas: selfDualCases.length };
}
