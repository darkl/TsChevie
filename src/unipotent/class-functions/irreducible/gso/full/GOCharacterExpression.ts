import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../../symbolic/SymbolicElementTypes.js';
import { oddOuterTerms } from '../../full-orthogonal/OddFieldTraces.js';
import { specializeOrthogonalCharacter } from '../../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterTerm,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
  SpecializedOrthogonalCharacterExpression,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { gsoCharacterData, type GSOCharacterData } from '../GSOCharacterData.js';
import { gsoClassValue, squareSimilitudeTerms } from '../GSOCharacterExpression.js';
import { nonsquareOuterClass } from '../GSOClass.js';
import type { GOOrdinaryCharacter, GSOCharacter } from '../GSOTypes.js';
import { GOInducedCharacterExpression } from './GOInducedExpression.js';
import type { GOClass } from './GOInducedTypes.js';
import { goOuterOrdinaryTerms } from './GOOuterOrdinary.js';
import { squareOuterClass } from './GOSquareOuter.js';

/** An odd-field GO label on every component. A signed extension fixes its ordered
 * restriction to O. Use 'induced' at this level exactly for a graph pair of GSO rows. */
export type GOCharacter =
  | GOOrdinaryCharacter
  | {
      readonly row: 'ordinary';
      /** Either member of the graph pair. Its connected lift is part of the label. */
      readonly connected: GSOCharacter;
      readonly extension: 'induced';
    };

/** A full GO irreducible on one supplied rational class with its original marks. */
export interface GOCharacterExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Normalized connected row and its independent GO Clifford choice. */
  readonly character: GOCharacter;
  readonly parameter: GOClass;
  /** The connected degree for an extension, twice that degree for induction. */
  readonly degree: ValuePolynomial;
  /** Free determinant coordinates in input order, then the multiplier. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  /** Collected nonzero terms with their exact phases and polynomial coefficients. */
  readonly terms: readonly OrthogonalCharacterTerm[];
  /** Check the field, class and dual orbits and evaluate in exact cyclotomic arithmetic. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression;
}

interface GOValue {
  readonly parameter: GOClass;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly elements: readonly SymbolicElement[];
  readonly terms: readonly OrthogonalCharacterTerm[];
}

function extensionValue(
  source: GSOCharacterData,
  extension: 1 | -1,
  parameter: GOClass,
  budget: number,
): GOValue {
  if (source.graphAction !== 'invariant') {
    throw new RangeError('A graph pair requires GO Clifford induction');
  }
  if (parameter.kind === 'connected') {
    const value = gsoClassValue(source, parameter.class, budget);
    return { ...value, parameter: Object.freeze({ kind: 'connected', class: value.parameter }) };
  }
  const { domain, character, symbols } = source;
  if (parameter.kind === 'nonsquare-outer') {
    const data = nonsquareOuterClass(domain.rank, parameter);
    return {
      parameter: Object.freeze({ kind: 'nonsquare-outer', ...data.parameter }),
      conditions: data.conditions,
      elements: data.elements,
      terms: goOuterOrdinaryTerms(source, extension, data, budget),
    };
  }
  if (parameter.kind !== 'square-outer') {
    throw new RangeError('Select a connected, square-outer or nonsquare-outer GO class');
  }
  const data = squareOuterClass(domain, parameter);
  const { multiplier, scalarRoot } = data.parameter;
  const row = character.orthogonal;
  const sources: { readonly terms: readonly OrthogonalCharacterTerm[] }[] = [];
  if (character.extension === 'induced') {
    // The ordered conjugate of the plus O extension is the minus one
    // twisted by the component character exactly for a spinor twist.
    let conjugate = extension;
    if (row.spinorTwist) {
      conjugate = -extension as 1 | -1;
    }
    sources.push(
      {
        terms: oddOuterTerms(
          domain,
          { ...row, constituent: '+' },
          symbols,
          data.isometry,
          extension,
          budget,
        ),
      },
      {
        terms: oddOuterTerms(
          domain,
          { ...row, constituent: '-' },
          symbols,
          data.isometry,
          conjugate,
          budget,
        ),
      },
    );
  } else {
    sources.push({ terms: oddOuterTerms(domain, row, symbols, data.isometry, extension, budget) });
  }
  return {
    ...data,
    terms: squareSimilitudeTerms(domain, character, multiplier, scalarRoot, sources, budget),
  };
}

/** Evaluate an ordinary GO irreducible at odd q on any supplied proper or improper class.
 * Use the SO vector datum in either Witt form. The two extension fields refer to
 * SO inside GSO and GSO inside GO respectively. On square classes supply g/c.
 * @see GOCharacter
 * @see GOClass
 * @throws RangeError for a wrong Clifford choice, incompatible class or term overflow. */
export function goCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GOCharacter,
  parameter: GOClass,
  maximumTerms: number = 100_000,
): GOCharacterExpression {
  const budget = enumerationBudget(maximumTerms, 'maximumTerms');
  if (character.row !== 'ordinary') {
    throw new RangeError('Select an ordinary GO row');
  }
  const { extension } = character;
  if (extension === 'induced') {
    const induced = new GOInducedCharacterExpression(input, character.connected, parameter, budget);
    return Object.freeze({
      ...induced,
      character: Object.freeze({
        row: 'ordinary' as const,
        extension,
        connected: induced.character,
      }),
      specialize: induced.specialize.bind(induced),
    });
  }
  if (extension !== 1 && extension !== -1) {
    throw new RangeError('Choose an extension sign or GO induction');
  }
  const source = gsoCharacterData(input, character.connected);
  const value = extensionValue(source, extension, parameter, budget);
  const { group, coset } = source.domain;
  const evaluation = {
    degree: source.degree,
    characterCoordinates: source.coordinates,
    characterConditions: source.conditions,
    terms: value.terms,
    conditions: value.conditions,
  };
  return Object.freeze({
    group,
    ...(coset && { coset }),
    character: Object.freeze({ row: 'ordinary' as const, extension, connected: source.character }),
    parameter: value.parameter,
    ...evaluation,
    specialize(
      options: DeligneLusztigExpressionSpecialization,
    ): SpecializedOrthogonalCharacterExpression {
      return specializeOrthogonalCharacter(
        { ...evaluation, character: source.character.orthogonal },
        value.elements,
        options,
      );
    },
  });
}
