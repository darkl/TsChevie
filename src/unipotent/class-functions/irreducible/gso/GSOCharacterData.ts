import { q } from '../../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { OuterSymbols } from '../full-orthogonal/OuterTypes.js';
import { outerSymbols } from '../full-orthogonal/OuterExpression.js';
import {
  normalizedOrthogonalCharacter,
  orthogonalCharacterDomain,
  orthogonalCharacterDegree,
  orthogonalCharacterCoordinates,
} from '../orthogonal/OrthogonalCharacterDomain.js';
import type { OrthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import type { GSOCharacter, GOGraphAction } from './GSOTypes.js';

/** Complete connected similitude row metadata, independent of the class being evaluated. */
export interface GSOCharacterData {
  readonly domain: OrthogonalCharacterDomain;
  readonly character: GSOCharacter;
  readonly symbols: OuterSymbols;
  /** Graph conjugation can change the SO embedding or just the GSO multiplier lift. */
  readonly graphAction: GOGraphAction;
  readonly degree: ValuePolynomial;
  readonly coordinates: readonly OrthogonalCharacterCoordinate[];
  readonly conditions: readonly OrthogonalCharacterCondition[];
}

/** Degree of either GO extension, or of the irreducible induced from a graph pair. */
export function goCharacterDegree(source: GSOCharacterData): ValuePolynomial {
  if (source.graphAction === 'invariant') {
    return source.degree;
  }
  return polynomialCombination([[source.degree, 2]]);
}

/** Normalize the SO source, its GSO Clifford label and the common multiplier character once. */
export function gsoCharacterData(
  input: RootDatum | RootDatumCoset,
  character: GSOCharacter,
): GSOCharacterData {
  return gsoRowData(orthogonalCharacterDomain(input, { kind: 'even-orthogonal' }), character);
}

/** Select a GSO row when the vector frame has already been certified for a GO class. */
export function gsoRowData(
  domain: OrthogonalCharacterDomain,
  character: GSOCharacter,
): GSOCharacterData {
  const row = normalizedOrthogonalCharacter(character.orthogonal, domain);
  const symbols = outerSymbols(row);
  let graphAction: GSOCharacterData['graphAction'] = 'invariant';
  if (symbols.induced) {
    graphAction = 'orientation';
  } else if (
    (row.spinorTwist && symbols.secondDegenerate) ||
    (!row.spinorTwist && symbols.firstDegenerate)
  ) {
    graphAction = 'multiplier';
  }
  const induced = character.extension === 'induced';
  if (
    induced !== (row.constituent !== undefined) ||
    (!induced && character.extension !== 1 && character.extension !== -1)
  ) {
    throw new RangeError(
      'Select induced exactly for two nondegenerate fixed symbols, otherwise an extension sign',
    );
  }
  const name = character.multiplierCharacter;
  const { coordinates, conditions } = orthogonalCharacterCoordinates(row);
  if (
    typeof name !== 'string' ||
    !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(name) ||
    coordinates.some((c) => c.name === name)
  ) {
    throw new RangeError('Choose a distinct multiplier character identifier');
  }
  return {
    domain,
    character: Object.freeze({ ...character, orthogonal: row }),
    symbols,
    graphAction,
    degree: polynomialCombination([[orthogonalCharacterDegree(row, domain), 1 + Number(induced)]]),
    coordinates: Object.freeze([
      ...coordinates.map((coord, i) => {
        if (coord.sign === 1) {
          return coord;
        }
        return Object.freeze({
          ...coord,
          multiplierPower: row.factors[i].partition.reduce((a, b) => a + b, 0),
        });
      }),
      Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) }),
    ]),
    conditions,
  };
}
