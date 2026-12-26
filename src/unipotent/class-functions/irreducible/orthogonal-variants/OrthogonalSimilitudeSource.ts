import { Rational } from '../../../../algebra/Rational.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { OrthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import { CharacteristicTwoOrthogonalCharacterExpression } from '../orthogonal/CharacteristicTwoCharacters.js';
import {
  EvenOrthogonalOuterCharacterExpression,
  outerSymbols,
} from '../full-orthogonal/OuterExpression.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterTerm,
  OrthogonalJordanCharacter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import type {
  EvenOrthogonalSimilitudeCharacter,
  EvenOrthogonalSimilitudeInput,
  EvenOrthogonalSimilitudeIsometryClass,
  EvenOrthogonalSimilitudeSource,
} from './OrthogonalSimilitudeTypes.js';

/** Append independent base-field characters in the given scalar or norm order. */
export function scalarCoordinates(
  source: readonly OrthogonalCharacterCoordinate[],
  names: readonly string[],
): readonly OrthogonalCharacterCoordinate[] {
  const occupied = new Set(source.map((c) => c.name));
  const scalars = names.map((name) => {
    if (typeof name !== 'string' || !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) || occupied.has(name)) {
      throw new RangeError('Scalar characters need distinct identifiers');
    }
    occupied.add(name);
    return Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) });
  });
  return Object.freeze([...source, ...scalars]);
}

function connectedSource(
  input: EvenOrthogonalSimilitudeInput,
  row: EvenOrthogonalSimilitudeCharacter['orthogonal'],
  parameter: EvenOrthogonalSimilitudeIsometryClass,
  budget: number,
): EvenOrthogonalSimilitudeSource {
  if (parameter.kind !== 'even-orthogonal') {
    throw new RangeError('GSO requires a connected SO class');
  }
  if ('characteristic' in row) {
    if (
      parameter.stratum !== 'semisimple-cycles' ||
      parameter.characteristic !== 2 ||
      parameter.minusOne !== undefined
    ) {
      throw new RangeError('Select a characteristic-two connected SO class');
    }
    const { minusOne, ...connected } = parameter;
    return new CharacteristicTwoOrthogonalCharacterExpression(
      input.specialOrthogonal,
      row,
      { ...connected, characteristic: 2 },
      budget,
    );
  }
  if ('characteristic' in parameter && parameter.characteristic === 2) {
    throw new RangeError('Select compatible class and character characteristics');
  }
  return new OrthogonalCharacterExpression(input.specialOrthogonal, row, parameter, budget);
}

/** Delegate outer traces with their existing guards and sum both SO rows for induction. */
export function orthogonalSimilitudeSources(
  input: EvenOrthogonalSimilitudeInput,
  character: Pick<EvenOrthogonalSimilitudeCharacter, 'orthogonal' | 'extension'>,
  parameter: EvenOrthogonalSimilitudeIsometryClass,
  budget: number,
): readonly EvenOrthogonalSimilitudeSource[] {
  const { extension, orthogonal: row } = character;
  if (input.kind !== 'gso' && input.kind !== 'go') {
    throw new RangeError('Select GO or GSO similitudes');
  }
  if (input.kind === 'gso') {
    if (extension !== undefined) {
      throw new RangeError('An O extension choice belongs to GO');
    }
    return [connectedSource(input, row, parameter, budget)];
  }
  if (extension !== 1 && extension !== -1 && extension !== 'induced') {
    throw new RangeError('GO requires an ordered extension or induced pair');
  }
  if (parameter.kind !== 'even-orthogonal') {
    return [
      new EvenOrthogonalOuterCharacterExpression(
        input.specialOrthogonal,
        row,
        parameter,
        extension,
        budget,
      ),
    ];
  }
  const source = connectedSource(input, row, parameter, budget);
  const labels = outerSymbols(source.character);
  if (labels.induced) {
    if (extension !== 'induced') {
      throw new RangeError('The SO row is not invariant. Select induced');
    }
    let orientation: 'even' | 'odd' = 'odd';
    if (source.character.orientation === 'odd') {
      orientation = 'even';
    }
    return [
      source,
      connectedSource(input, { ...source.character, orientation }, parameter, budget),
    ];
  }
  if (extension !== 1 && extension !== -1) {
    throw new RangeError('An invariant SO label requires an extension sign');
  }
  return [source];
}

/** Collect the ordered source terms once, optionally adjoining a scalar or Clifford norm. */
export function orthogonalSourceTerms(
  sources: readonly EvenOrthogonalSimilitudeSource[],
  maximumTerms: number,
  root?: SymbolicElement,
): readonly OrthogonalCharacterTerm[] {
  const terms = new OrthogonalCharacterTerms();
  let count = 0;
  for (const source of sources) {
    for (const t of source.terms) {
      if (++count > maximumTerms) {
        throw new RangeError('Orthogonal character expression exceeds maximumTerms');
      }
      let argument = t.theta.argument;
      if (root !== undefined) {
        argument = [...argument, root.expression];
      }
      terms.add(argument, t.coefficient, new Rational(1), t.quadraticMinusOne, t.orthogonalPhase);
    }
  }
  return terms.finish();
}

/** Kernel character of (c,h) -> c*h on the scalar times isometry central product. */
export function orthogonalScalarDescent(
  row: OrthogonalJordanCharacter,
  rank: number,
  form: 'split' | 'nonsplit',
): Extract<OrthogonalCharacterCondition, { kind: 'scalar-trivial' }> {
  let negativeRank = 0,
    negativeForm: 'split' | 'nonsplit' = 'split';
  if (row.negativePlane) {
    negativeRank = 1;
    negativeForm = row.negativePlane.form;
  } else if (row.negative) {
    negativeRank = row.negative.rank;
    negativeForm = row.negative.form ?? 'split';
  }
  let rankOffset = negativeRank;
  let signOffset = Number(negativeForm === 'nonsplit');
  if (row.spinorTwist) {
    rankOffset += rank;
    signOffset += Number(form === 'nonsplit');
  }
  return Object.freeze({
    kind: 'scalar-trivial',
    weights: Object.freeze([
      ...row.factors.map((f) => f.partition.reduce((sum, x) => sum + x, 0)),
      1,
    ]),
    offset: new RationalLaurentPolynomial(
      q
        .sub(1)
        .mul(rankOffset)
        .add(2 * signOffset),
      2,
    ),
    modulus: q.pow(0).mul(2),
  });
}
