import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  DeligneLusztigExpressionTerm,
  EigenvalueExpression,
  LaurentPolynomial,
  SymplecticSemisimpleCycleParameter,
} from '../../src/index.js';
import type {
  BreedingBorelRow,
  BreedingCharacterPowers,
  BreedingEigenvaluePowers,
  BreedingQPolynomial,
} from './BreedingTable8.ts';

/** Public source and installed operations used by the published symbolic oracle. */
export type BreedingBorelAPI = Pick<
  typeof import('../../src/index.js'),
  'rootdatum' | 'symbolicElement' | 'deligneLusztigExpression' | 'torusCharacterPresentation'
>;

/** Actual coefficient and formal character powers, in the fixture's canonical exact schema. */
export interface BreedingFormalTerm {
  readonly powers: BreedingCharacterPowers;
  readonly coefficient: BreedingQPolynomial;
}

type EigenvalueAlignment = Readonly<Record<string, BreedingEigenvaluePowers>>;

function addPowers(a: BreedingEigenvaluePowers, b: BreedingEigenvaluePowers) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]] as const;
}

/** Pure multiplicative algebra on Fq variables: no q or character specialization is available here. */
function monomial(
  value: EigenvalueExpression,
  alignment: EigenvalueAlignment,
): BreedingEigenvaluePowers {
  switch (value.kind) {
    case 'constant':
      assert.equal(value.value, 1, 'The C-family oracle has no fixed order-two character');
      return [0, 0, 0];
    case 'eigenvalue': {
      assert.equal(value.degree, 1, 'Table 8 split classes use only base-field eigenvalues');
      const powers = alignment[value.name];
      assert(powers !== undefined, 'Every input eigenvalue needs a declared paper alignment');
      return powers;
    }
    case 'power': {
      const powers = monomial(value.value, alignment);
      return [powers[0] * value.exponent, powers[1] * value.exponent, powers[2] * value.exponent];
    }
    case 'product':
      return value.factors.reduce<BreedingEigenvaluePowers>(
        (powers, factor) => addPowers(powers, monomial(factor, alignment)),
        [0, 0, 0],
      );
    case 'frobenius':
      // Frobenius fixes these declared Fq variables; no exponent is evaluated at a field size.
      return monomial(value.value, alignment);
    case 'norm':
      throw new RangeError(
        'The split Table 8 oracle does not identify extension-field norm arguments',
      );
  }
}

/** Collect equal formal character monomials and compare exact q coefficients, independently of display text. */
export function canonicalBreedingTerms(
  terms: readonly DeligneLusztigExpressionTerm[],
  alignment: EigenvalueAlignment,
): readonly BreedingFormalTerm[] {
  const collected = new Map<
    string,
    { powers: BreedingCharacterPowers; coefficient: LaurentPolynomial }
  >();
  for (const term of terms) {
    assert.equal(term.theta.argument.length, 3);
    const powers: BreedingCharacterPowers = [
      monomial(term.theta.argument[0], alignment),
      monomial(term.theta.argument[1], alignment),
      monomial(term.theta.argument[2], alignment),
    ];
    const key = JSON.stringify(powers);
    const old = collected.get(key);
    let coefficient = term.coefficient;
    if (old !== undefined) {
      coefficient = old.coefficient.add(coefficient);
    }
    collected.set(key, { powers, coefficient });
  }
  return [...collected.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .filter(([, term]) => !term.coefficient.isZero)
    .map(([, { powers, coefficient }]) => ({ powers, coefficient: coefficient.toJSON() }));
}

/** C1 and C3 have eigenvalues z,z,mu/z,mu/z and a GL2 connected-centralizer block. */
export function breedingBorelParameter(
  api: BreedingBorelAPI,
  row: BreedingBorelRow['row'],
): SymplecticSemisimpleCycleParameter {
  let partition = [1, 1];
  if (row === 'C3') {
    partition = [2];
  }
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: api.symbolicElement('mu', { fieldDegree: 1 }),
    cycles: [
      {
        length: 1,
        sign: 1,
        multiplicity: 2,
        unipotentPartition: partition,
        element: api.symbolicElement('x', { fieldDegree: 1 }),
      },
    ],
  };
}

/** Construct R_T^G(theta) for the split torus; this equals Borel induction with positive sign. */
export function breedingBorelFormula(
  api: BreedingBorelAPI,
  row: BreedingBorelRow['row'],
): ConstrainedDeligneLusztigExpression {
  return api.deligneLusztigExpression(
    api.rootdatum('csp', 4),
    [],
    breedingBorelParameter(api, row),
  );
}

/** Compare a published row after z=gamma^k, r=gamma^i, mu=z^2*r, retaining sigma unevaluated. */
export function verifyBreedingBorelRow(api: BreedingBorelAPI, oracle: BreedingBorelRow): void {
  const formula = breedingBorelFormula(api, oracle.row);
  const character = api.torusCharacterPresentation(formula, ['chi1', 'chi2', 'sigma']);
  assert(!('fieldSize' in formula));
  assert.deepEqual(formula.torus.twistWord, []);
  assert.deepEqual(formula.torus.F, [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]);
  assert.deepEqual(character.argumentWeights, [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]);
  assert.deepEqual(
    character.generators.map((p) => p.name),
    ['chi1', 'chi2', 'sigma'],
  );
  assert.deepEqual(
    character.generators.map((p) => p.weight),
    formula.coordinateWeights,
  );
  const actual = canonicalBreedingTerms(formula.terms, { x: [1, 0, 0], mu: [2, 1, 0] });
  const expected = oracle.monomials
    .map((powers) => ({ powers, coefficient: oracle.coefficient }))
    .sort((a, b) => JSON.stringify(a.powers).localeCompare(JSON.stringify(b.powers)));
  assert.deepEqual(actual, expected, 'Breeding Table 8 ' + oracle.row);
}
