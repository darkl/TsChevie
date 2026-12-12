import { Rational } from 'tschevie';
import { rootdatum } from 'tschevie/rootdata';
import {
  projectiveSymplecticClassTypes,
  deligneLusztigExpression,
  torusCharacterPresentation,
} from 'tschevie/unipotent';

/** Select a PGSp character in the original adjoint lattice and evaluate a marked mixed class. */
export function checkPGSpCharacterWorkflow(): readonly string[] {
  const checks: string[] = [];
  const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 6), { scope: 'all' });
  const selected = catalog.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    selfDual: [{ root: 'plus', rank: 1, unipotentLabel: '2(11)' }],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const formula = catalog.expression([0, 2], selected.profile);
  const character = torusCharacterPresentation(formula, ['r', 's', 't']);
  const action = [
    [-1, 0, 0],
    [1, 1, 1],
    [0, 0, -1],
  ];
  if (
    'fieldSize' in character ||
    character.similitudeCoordinate !== undefined ||
    character.generators.map((g) => g.name).join(',') !== 'r,s,t' ||
    !character.generators.every((g, i) => g.index === i) ||
    !character.relations.every((row, i) =>
      row.every(
        (p, j) =>
          p.coefficient(0) === -BigInt(i === j) &&
          p.coefficient(1) === BigInt(action[i][j]) &&
          p.degree <= 1,
      ),
    ) ||
    !formula.coveringWeights.every(
      (row) => row.slice(0, 3).reduce((sum, x) => sum + x, 2 * row[3]) === 0,
    ) ||
    formula.terms.length !== 2 ||
    !formula.terms.every((term) => term.coefficient.equals(1))
  ) {
    throw new Error('PGSp q-free character domain, scalar pullback and exact mixed terms');
  }
  const positive = formula.terms[0].theta.argument[1];
  const negative = formula.terms[1].theta.argument[1];
  if (
    positive.kind !== 'product' ||
    !positive.factors.some((x) => x.kind === 'eigenvalue' && x.name === 'x1') ||
    negative.kind !== 'product' ||
    !negative.factors.some(
      (x) =>
        x.kind === 'power' &&
        x.exponent === -1 &&
        x.value.kind === 'eigenvalue' &&
        x.value.name === 'x1',
    )
  ) {
    throw new Error('PGSp variable reciprocal theta argument trees');
  }
  const rankTwo = projectiveSymplecticClassTypes(rootdatum('psp', 4), { scope: 'all' });
  const absent = rankTwo.expression([1], {
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    selfDual: [],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const domain = torusCharacterPresentation(absent);
  if (
    absent.classExists(3) ||
    !absent.classExists(7) ||
    domain.relations[0][0].coefficient(0) !== -1n ||
    domain.relations[0][0].coefficient(1) !== 1n ||
    domain.relations[0][1].coefficient(1) !== 2n ||
    domain.relations[1][1].coefficient(1) !== -1n ||
    domain.specialize(3).invariantFactors.join(',') !== '2,4' ||
    domain.specialize(4).invariantFactors.join(',') !== '15'
  ) {
    throw new Error('PGSp character domain exists independently of the class family');
  }
  checks.push('PGSp scalar-trivial character domain and separate class availability');

  const marked = selected.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { mu: 0, rho: 0, x1: new Rational(1, 4) },
  });
  const finite = character.specialize(marked.fieldSize);
  const result = formula.specialize({
    fieldSize: marked.fieldSize,
    eigenvalues: marked.eigenvalues,
    character: finite.argumentExponents([0n, 0n, 1n]),
  });
  if (
    finite.order !== 32n ||
    finite.invariantFactors.join(',') !== '4,8' ||
    !result.value.equals(-2) ||
    result.rationalKey !== marked.rationalKey ||
    !result.terms.every((term) => term.theta.equals(-1)) ||
    !marked.element.pow(marked.fieldSize).act(marked.frobeniusWord).equals(marked.element)
  ) {
    throw new Error('PGSp marked mixed formula and descending character specialization');
  }
  checks.push('PGSp variable theta terms through a marked mixed class');

  const keys: string[] = [];
  for (const unipotentLabel of ['2(11)', '2(2)']) {
    const record = rankTwo
      .classInfo({
        primary: [],
        selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel }],
        multiplierSquareClass: 'nonsquare',
        scalarOrder: 2,
      })
      .rationalRepresentative({
        fieldSize: 3,
        eigenvalues: { mu: new Rational(1, 2), rho: new Rational(1, 4) },
      });
    const sameTorus = deligneLusztigExpression(record.group, [1], record.parameter);
    const parameters = torusCharacterPresentation(sameTorus, ['r', 's']);
    const value = sameTorus.specialize({
      fieldSize: record.fieldSize,
      eigenvalues: record.eigenvalues,
      character: parameters.specialize(3).argumentExponents([0n, 1n]),
    });
    if (
      sameTorus.terms.length !== 1 ||
      !sameTorus.terms[0].coefficient.equals(2) ||
      !value.value.equals(-2) ||
      value.rationalKey !== record.rationalKey
    ) {
      throw new Error('PGSp descending character on distinct rational mixed labels');
    }
    keys.push(record.rationalKey);
  }
  if (keys[0] === keys[1]) {
    throw new Error('PGSp rational labels remain distinct when uniform values agree');
  }
  checks.push('PGSp rational mixed labels retained under character selection');
  return Object.freeze(checks);
}
