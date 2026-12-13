import assert from 'node:assert/strict';
import type {
  EigenvalueExpression,
  LaurentPolynomial,
  SpecialLinearExpression,
  SpecialLinearJordanInfo,
} from '../../src/index.js';
import { simpsonFrameSL3Elliptic, simpsonFrameSL3Reference } from './SimpsonFrameSL3.ts';
import type { SL3CharacterTerm, SL3PublishedRow, SL3QPolynomial } from './SimpsonFrameSL3.ts';

/** Public operations shared by the source and installed Simpson–Frame comparisons. */
export type SL3PublishedAPI = Pick<
  typeof import('../../src/index.js'),
  'rootdatum' | 'specialLinearClassTypes' | 'torusCharacterPresentation' | 'LaurentPolynomial' | 'q'
>;

type ArgumentAlignment = Readonly<Record<string, EigenvalueExpression>>;

/** Canonical exact character value in the declared formal phase, with v still unevaluated. */
export interface SL3CanonicalCharacterTerm {
  readonly phase: string;
  readonly coefficient: SL3QPolynomial;
}

/** Replace only the named class variables; retain Frobenius, norms and coordinate order. */
function alignArgument(
  value: EigenvalueExpression,
  alignment: ArgumentAlignment,
): EigenvalueExpression {
  switch (value.kind) {
    case 'constant':
      return value;
    case 'eigenvalue': {
      const result = alignment[value.name];
      assert(result !== undefined, 'Every class variable needs its published alignment');
      return result;
    }
    case 'power':
    case 'frobenius':
    case 'norm':
      return { ...value, value: alignArgument(value.value, alignment) };
    case 'product':
      return { ...value, factors: value.factors.map((factor) => alignArgument(factor, alignment)) };
  }
}

function polynomial(api: SL3PublishedAPI, value: SL3QPolynomial): LaurentPolynomial {
  return new api.LaurentPolynomial(value.coefficients.map(BigInt), value.valuation);
}

/** Reduce only formal character powers modulo q+1; Green coefficients remain unreduced. */
export function sl3CharacterPhase(value: LaurentPolynomial): bigint {
  let result = 0n;
  for (const [i, coefficient] of value.coefficients.entries()) {
    if ((value.valuation + i) % 2 === 0) {
      result += coefficient;
    } else {
      result -= coefficient;
    }
  }
  return result;
}

/** Compare formal eta^((q-1)*k*v) powers without choosing a field size, k or v. */
export function canonicalSL3CharacterTerms(
  api: SL3PublishedAPI,
  terms: readonly SL3CharacterTerm[],
): readonly SL3CanonicalCharacterTerm[] {
  const collected = new Map<string, LaurentPolynomial>();
  for (const term of terms) {
    const key = sl3CharacterPhase(polynomial(api, term.phase)).toString();
    let coefficient = polynomial(api, term.coefficient);
    const old = collected.get(key);
    if (old !== undefined) {
      coefficient = coefficient.add(old);
    }
    collected.set(key, coefficient);
  }
  return [...collected.entries()]
    .filter(([, coefficient]) => !coefficient.isZero)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([phase, coefficient]) => ({ phase, coefficient: coefficient.toJSON() }));
}

/** Original simply connected SL3 lattice and its nonsplit (2,1) torus. */
export function sl3PublishedFormula(
  api: SL3PublishedAPI,
  row: SL3PublishedRow['row'],
): SpecialLinearExpression<SpecialLinearJordanInfo> {
  const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 3), { scope: 'all' });
  let primary = [
    { degree: 1, partition: [1] },
    { degree: 1, partition: [1, 1] },
  ];
  if (row === 'C5') {
    primary = [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [2] },
    ];
  } else if (row === 'C7') {
    primary = [
      { degree: 1, partition: [1] },
      { degree: 2, partition: [1] },
    ];
  }
  return catalog.expression([0], { primary });
}

// C7's source representative uses sigma^(-k). Frobenius multiplies that
// phase by +q; C4/C5 are in Fq*, killed by the character exponent q-1.
function characterPhase(
  api: SL3PublishedAPI,
  value: EigenvalueExpression,
  row: SL3PublishedRow['row'],
): LaurentPolynomial {
  if (value.kind === 'frobenius') {
    const exponent = ((value.power % 2) + 2) % 2;
    return characterPhase(api, value.value, row).mul(api.q.pow(exponent));
  }
  assert(value.kind === 'eigenvalue');
  if (row === 'C7') {
    assert.equal(value.name, 'b');
    assert.equal(value.degree, 2);
    return new api.LaurentPolynomial([-1]);
  }
  assert.equal(value.name, 'a');
  assert.equal(value.degree, 1);
  return new api.LaurentPolynomial([0]);
}

/** Check full torus points first, then the published restricted character values and class guards. */
export function verifySL3PublishedRow(api: SL3PublishedAPI, oracle: SL3PublishedRow): void {
  const formula = sl3PublishedFormula(api, oracle.row);
  assert(!('fieldSize' in formula));
  assert.equal(formula.classInfo.isSemisimple, oracle.isSemisimple);
  assert.equal(formula.group, formula.coset.W);
  assert.equal(formula.torus.parent, formula.coset);
  assert.deepEqual(formula.weightFrame, [
    [1, 0],
    [-1, 1],
    [0, -1],
  ]);
  assert.deepEqual(formula.coordinateWeights, [
    [1, 0],
    [0, -1],
  ]);
  assert.deepEqual(formula.torus.F, [
    [-1, 1],
    [0, 1],
  ]);
  assert.deepEqual(
    formula.classInfo.centralizerOrder.terms.map((term) => ({
      order: term.order,
      polynomial: term.polynomial.toJSON(),
    })),
    [{ order: 1, polynomial: oracle.centralizer }],
  );
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
  const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 2 };
  let alignment: ArgumentAlignment = { x1: { kind: 'power', value: a, exponent: -2 }, x2: a };
  if (oracle.row === 'C7') {
    alignment = {
      x1: {
        kind: 'power',
        value: { kind: 'norm', value: b, fromDegree: 2, toDegree: 1 },
        exponent: -1,
      },
      x2: b,
    };
  }
  const terms = formula.terms.map((term) => ({
    coefficient: term.coefficient.toJSON(),
    argument: term.theta.argument.map((value) => alignArgument(value, alignment)),
  }));
  assert.deepEqual(
    terms,
    oracle.terms,
    'Full Simpson-Frame SL3 ' + oracle.row + ' theta points and coefficients',
  );

  const exclusion = formula.conditions.filter((condition) => condition.kind === 'not-equal');
  assert.equal(exclusion.length, 1);
  const guard = exclusion[0];
  assert(guard.kind === 'not-equal');
  assert.deepEqual(alignArgument(guard.left, alignment), terms[0].argument[0]);
  if (oracle.row === 'C7') {
    assert.deepEqual(alignArgument(guard.right, alignment), terms[1].argument[0]);
  } else {
    assert.deepEqual(alignArgument(guard.right, alignment), {
      kind: 'power',
      value: a,
      exponent: -2,
    });
  }
  const equalities = formula.conditions.filter((condition) => condition.kind === 'equal');
  assert.equal(equalities.length, 1);
  assert.deepEqual(equalities[0], {
    kind: 'equal',
    left: formula.determinant,
    right: { kind: 'constant', value: 1 },
  });

  const actual = terms.map((term) => ({
    coefficient: polynomial(api, term.coefficient).neg().toJSON(),
    phase: characterPhase(api, term.argument[0], oracle.row).toJSON(),
  }));
  assert.deepEqual(
    canonicalSL3CharacterTerms(api, actual),
    canonicalSL3CharacterTerms(api, oracle.characterTerms),
    'R_T(theta)=-chi_rt on ' + oracle.row,
  );
}

/** Rank-sign normalization and the primitive cyclic character presentation before any specialization. */
export function verifySL3PublishedNormalization(api: SL3PublishedAPI): void {
  const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 3), { scope: 'all' });
  const identity = catalog.expression([0], [{ degree: 1, partition: [1, 1, 1] }]);
  assert.deepEqual(identity.terms[0].coefficient.toJSON(), {
    valuation: 0,
    coefficients: ['1', '0', '0', '-1'],
  });
  assert(
    identity.terms[0].coefficient.equals(
      polynomial(api, simpsonFrameSL3Reference.characterDegree).neg(),
    ),
  );
  const presentation = api.torusCharacterPresentation(identity);
  assert.deepEqual(
    presentation.generators.map((g) => g.weight),
    [
      [1, 0],
      [-1, 1],
    ],
  );
  assert.deepEqual(presentation.argumentWeights, [
    [1, 0],
    [-1, -1],
  ]);
  assert.deepEqual(
    presentation.relations.map((row) => row.map((p) => p.toJSON())),
    [
      [new api.LaurentPolynomial([-1]).toJSON(), api.q.toJSON()],
      [api.q.toJSON(), new api.LaurentPolynomial([-1]).toJSON()],
    ],
  );
  assert.deepEqual(
    presentation.determinantRelation?.map((p) => p.toJSON()),
    [api.q.add(1).toJSON(), new api.LaurentPolynomial([1]).toJSON()],
  );
  for (const j of [0, 1]) {
    let target = new api.LaurentPolynomial([0]);
    if (j === 0) {
      target = api.q.pow(2).sub(1);
    }
    assert(
      presentation.relations[1][j].mul(api.q).add(presentation.relations[0][j]).equals(target),
    );
  }
  // beta(sigma)=eta^((q-1)*v) kills Fq*, and q acts by inversion on beta.
  assert(api.q.sub(1).mul(api.q.add(1)).equals(api.q.pow(2).sub(1)));
  assert.equal(sl3CharacterPhase(api.q.add(1)), 0n);
  assert.equal(sl3CharacterPhase(api.q.sub(1)), -2n);
}

/** Compare the fixed order-three elliptic theta with the three published C8 constituent entries. */
export function verifySL3EllipticFixedCharacter(api: SL3PublishedAPI): void {
  const source = simpsonFrameSL3Elliptic;
  const group = api.rootdatum('sl', 3);
  const formula = api
    .specialLinearClassTypes(group)
    .expression([0, 1], [{ degree: 3, partition: [1] }]);
  assert.equal(formula.group, group);
  assert(!('fieldSize' in formula));
  const x: EigenvalueExpression = { kind: 'eigenvalue', name: 'x1', degree: 3 };
  const one = { valuation: 0, coefficients: ['1'] };
  assert.deepEqual(
    formula.terms.map((term) => ({
      coefficient: term.coefficient.toJSON(),
      argument: term.theta.argument,
    })),
    [
      { coefficient: one, argument: [x] },
      { coefficient: one, argument: [{ kind: 'frobenius', value: x, power: 1 }] },
      { coefficient: one, argument: [{ kind: 'frobenius', value: x, power: 2 }] },
    ],
  );
  const norm: EigenvalueExpression = { kind: 'norm', value: x, fromDegree: 3, toDegree: 1 };
  assert.deepEqual(formula.determinant, norm);
  assert.deepEqual(formula.conditions, [
    { kind: 'not-equal', left: x, right: { kind: 'frobenius', value: x, power: 1 } },
    { kind: 'not-equal', left: x, right: { kind: 'frobenius', value: x, power: 2 } },
    { kind: 'equal', left: norm, right: { kind: 'constant', value: 1 } },
  ]);

  const N = polynomial(api, source.exponent.numerator);
  const presentation = api.torusCharacterPresentation(formula);
  assert.deepEqual(presentation.argumentWeights, [[1, 0]]);
  assert.deepEqual(
    presentation.determinantRelation?.map((value) => value.toJSON()),
    [N.toJSON()],
  );
  // row2 gives lambda2=q*lambda1; row1-q*row2 gives -N*lambda1=0.
  assert(presentation.relations[1][0].equals(api.q));
  assert(presentation.relations[1][1].equals(new api.LaurentPolynomial([-1])));
  for (const j of [0, 1]) {
    let target = new api.LaurentPolynomial([0]);
    if (j === 0) {
      target = N.neg();
    }
    assert(
      presentation.relations[0][j].sub(presentation.relations[1][j].mul(api.q)).equals(target),
    );
  }

  // Use an indeterminate m, not a finite field: q=3m+1 makes N/3 integral.
  // Exact divisibility witnesses show that multiplying the exponent by q or
  // q^2 preserves it modulo N. The three actual points remain distinct.
  assert.deepEqual(source.characterCondition, { modulus: 3, residue: 1 });
  const m = new api.LaurentPolynomial([0, 1]);
  const fieldParameter = m.mul(3).add(1);
  const order = fieldParameter.pow(2).add(fieldParameter).add(1);
  const exponent = m.pow(2).mul(3).add(m.mul(3)).add(1);
  assert.equal(source.exponent.denominator, 3);
  assert(exponent.mul(3).equals(order));
  assert(!exponent.isZero);
  const witnesses = [new api.LaurentPolynomial([0]), m, m.mul(fieldParameter.add(1))];
  for (const [i, witness] of witnesses.entries()) {
    assert(exponent.mul(fieldParameter.pow(i).sub(1)).equals(order.mul(witness)));
  }

  // delta=+1 and d=3: every entry in the unprimed constituent column
  // is omega^k, with no u in that exponent. Keep theta(h^k) formal.
  assert.deepEqual(
    source.constituents.map((entry) => entry.index),
    [0, 1, 2],
  );
  assert.deepEqual(
    source.constituents.map((entry) => entry.phasePower),
    [1, 1, 1],
  );
  const printedSum = source.constituents.reduce(
    (sum, entry) => sum.add(polynomial(api, entry.coefficient)),
    new api.LaurentPolynomial([0]),
  );
  const actualSum = formula.terms.reduce(
    (sum, term) => sum.add(term.coefficient),
    new api.LaurentPolynomial([0]),
  );
  assert.deepEqual(printedSum.toJSON(), source.expectedCoefficient);
  assert.deepEqual(actualSum.toJSON(), source.expectedCoefficient);
}
