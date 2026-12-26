import { q, ONE } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { oddOrthogonalDomain } from '../../symbolic/orthogonal/OddOrthogonalCycles.js';
import { evenOrthogonalDomain } from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import type { SignedCycleFrame } from '../../symbolic/signed-cycles/SignedCycleFrame.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { rationalLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { rationalValue, valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import type {
  OrthogonalJordanCharacter,
  OrthogonalCharacterCore,
  OrthogonalValueParameter,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
  OrthogonalCharacterFactor,
} from './OrthogonalCharacterTypes.js';

/** The native vector group used for residual unipotent labels, degrees and torus coefficients. */
export function orthogonalCoreGroup(
  even: boolean,
  core: OrthogonalCharacterCore,
): RootDatum | RootDatumCoset {
  if (!even) {
    return rootdatum('so', 2 * core.rank + 1);
  }
  if (core.rank === 1) {
    if (core.form === 'nonsplit') {
      return rootdatum('u', 1);
    }
    return rootdatum('gl', 1);
  }
  if (core.form === 'nonsplit') {
    return rootdatum('so-', 2 * core.rank);
  }
  return rootdatum('so', 2 * core.rank);
}

/** Actual vector frame and total rational Witt form, recovered from the caller's datum. */
export interface OrthogonalCharacterDomain {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly frame: SignedCycleFrame;
  readonly even: boolean;
  readonly form: 'split' | 'nonsplit';
  readonly rank: number;
}

/** Certify an SO vector lattice before selecting the dual Levi or building its tori. */
export function orthogonalCharacterDomain(
  input: RootDatum | RootDatumCoset,
  parameter: Pick<OrthogonalValueParameter, 'kind'>,
): OrthogonalCharacterDomain {
  if (parameter.kind === 'odd-orthogonal') {
    const data = oddOrthogonalDomain(input);
    return { ...data, even: false, form: 'split', rank: data.frame.weights.length };
  }
  const data = evenOrthogonalDomain(input);
  return {
    ...data,
    even: true,
    rank: data.frame.weights.length,
  };
}

/** Validate full, distinct type-A dual primaries and their embedding in the rational vector form. */
export function normalizedOrthogonalCharacter(
  input: OrthogonalJordanCharacter,
  domain: OrthogonalCharacterDomain,
): OrthogonalJordanCharacter {
  if (
    !Array.isArray(input.factors) ||
    (input.factors.length === 0 &&
      input.residual === undefined &&
      input.negativePlane === undefined) ||
    (input.spinorTwist !== undefined && typeof input.spinorTwist !== 'boolean') ||
    (input.orientation !== undefined &&
      input.orientation !== 'even' &&
      input.orientation !== 'odd') ||
    (!domain.even && input.orientation === 'odd')
  ) {
    throw new RangeError('Select type-A dual factors and a compatible SO orientation');
  }
  const core = input.residual;
  let plane = input.negativePlane;
  let negative = input.negative;
  if (negative !== undefined && (core === undefined || plane !== undefined)) {
    throw new RangeError('Select one negative space alongside a positive residual');
  }
  if (plane !== undefined) {
    if (!domain.even || (plane.form !== 'split' && plane.form !== 'nonsplit')) {
      throw new RangeError('A negative dual plane requires even SO and its split or nonsplit form');
    }
    if (core !== undefined) {
      negative = { rank: 1, form: plane.form, characterIndex: 0 };
      plane = undefined;
    }
  }
  if (
    input.constituent !== undefined &&
    (!domain.even ||
      negative === undefined ||
      (input.constituent !== '+' && input.constituent !== '-'))
  ) {
    throw new RangeError('Choose + or - only for a disconnected dual centralizer');
  }
  for (const space of [core, negative]) {
    if (
      space !== undefined &&
      (!Number.isSafeInteger(space.rank) ||
        space.rank < 1 ||
        space.rank > domain.rank ||
        !Number.isSafeInteger(space.characterIndex) ||
        space.characterIndex < 0 ||
        (space.form !== undefined && space.form !== 'split' && space.form !== 'nonsplit') ||
        (!domain.even && space.form === 'nonsplit'))
    ) {
      throw new RangeError('Select a valid residual orthogonal rank, form and unipotent row');
    }
  }
  const names = new Set<string>();
  let rank = (core?.rank ?? 0) + (negative?.rank ?? Number(plane !== undefined)),
    form =
      (1 - 2 * Number(core?.form === 'nonsplit')) *
      (1 - 2 * Number((negative ?? plane)?.form === 'nonsplit'));
  const factors = input.factors.map((factor) => {
    const { degree, sign, partition, character } = factor;
    if (
      !Number.isSafeInteger(degree) ||
      degree < 1 ||
      (sign !== 1 && sign !== -1) ||
      !Array.isArray(partition) ||
      partition.length === 0 ||
      partition.some(
        (p, i) => !Number.isSafeInteger(p) || p < 1 || (i > 0 && p > partition[i - 1]),
      ) ||
      !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(character) ||
      names.has(character)
    ) {
      throw new RangeError(
        'Dual factors require positive degrees, partitions, signs and distinct names',
      );
    }
    const parts: readonly number[] = partition;
    const m = parts.reduce((sum, p) => sum + p, 0);
    rank += degree * m;
    form *= sign ** m;
    names.add(character);
    return Object.freeze({ degree, sign, partition: Object.freeze([...parts]), character });
  });
  if (!Number.isSafeInteger(rank) || rank !== domain.rank) {
    throw new RangeError(
      'Type-A dual factors must fill the vector rank; fixed dual spaces need local orthogonal traces',
    );
  }
  if (domain.even && form !== 1 - 2 * Number(domain.form === 'nonsplit')) {
    throw new RangeError('The dual primary Witt signs must give the ambient SO form');
  }
  const extra: {
    residual?: OrthogonalCharacterCore;
    negativePlane?: NonNullable<OrthogonalJordanCharacter['negativePlane']>;
    spinorTwist?: boolean;
    negative?: OrthogonalCharacterCore;
    constituent?: '+' | '-';
  } = {};
  if (core !== undefined) {
    extra.residual = Object.freeze({ ...core });
  }
  if (plane !== undefined) {
    extra.negativePlane = Object.freeze({ ...plane });
  }
  if (negative !== undefined) {
    extra.negative = Object.freeze({ ...negative });
  }
  if (input.constituent !== undefined) {
    extra.constituent = input.constituent;
  }
  if (input.spinorTwist !== undefined) {
    extra.spinorTwist = input.spinorTwist;
  }
  return Object.freeze({
    ...extra,
    factors: Object.freeze(factors),
    orientation: input.orientation ?? 'even',
  });
}

/** Normalize an even-field SO row once for the connected traces and both outer orders.
 * Only the positive fixed space survives in characteristic two. */
export function normalizedEvenFieldCharacter(
  character: EvenOrthogonalCharacteristicTwoCharacter,
  domain: OrthogonalCharacterDomain,
): EvenOrthogonalCharacteristicTwoCharacter {
  if (
    character.characteristic !== 2 ||
    ['negative', 'negativePlane', 'constituent', 'spinorTwist'].some((k) => k in character)
  ) {
    throw new RangeError('Select characteristic-two positive-core SO character labels');
  }
  const row = normalizedOrthogonalCharacter(character, domain);
  return Object.freeze({ ...row, characteristic: 2 });
}

/** The isolated negative plane is one torus factor, with its quadratic phase fixed separately. */
export function orthogonalLeviFactors(
  character: OrthogonalJordanCharacter,
): readonly OrthogonalCharacterFactor[] {
  if (character.negativePlane === undefined) {
    return character.factors;
  }
  let sign: 1 | -1 = 1;
  if (character.negativePlane.form === 'nonsplit') {
    sign = -1;
  }
  return [...character.factors, { degree: 1, sign, partition: [1], character: '_negative_plane' }];
}

/** Independent primary residues, with their full reciprocal orbit and disjointness conditions. */
export function orthogonalCharacterCoordinates(character: OrthogonalJordanCharacter): {
  readonly coordinates: readonly OrthogonalCharacterCoordinate[];
  readonly conditions: readonly OrthogonalCharacterCondition[];
} {
  const coordinates = character.factors.map((f) =>
    Object.freeze({
      name: f.character,
      degree: f.degree,
      sign: f.sign,
      modulus: q.pow(f.degree).sub(f.sign),
    }),
  );
  const conditions: OrthogonalCharacterCondition[] = character.factors.map((f, i) =>
    Object.freeze({
      kind: 'full-reciprocal-orbit',
      coordinate: i,
      degree: f.degree,
      sign: f.sign,
    }),
  );
  for (const [left, a] of character.factors.entries()) {
    for (let right = left + 1; right < character.factors.length; right++) {
      const b = character.factors[right];
      if (a.degree === b.degree && a.sign === b.sign) {
        conditions.push(Object.freeze({ kind: 'distinct-dual-orbits', left, right }));
      }
    }
  }
  return { coordinates: Object.freeze(coordinates), conditions: Object.freeze(conditions) };
}

/** Jordan degree, divided by the stabilizer of the connected labels.
 * A quadratic return evaluates each fixed-space order and degree at q². */
export function orthogonalCharacterDegree(
  character: OrthogonalJordanCharacter,
  domain: Pick<OrthogonalCharacterDomain, 'rank' | 'form' | 'even'>,
  fixedDegree: 1 | 2 = 1,
): ValuePolynomial {
  const n = domain.rank;
  let numerator = ONE,
    denominator = ONE;
  for (let i = 1; i <= n - Number(domain.even); i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }
  if (domain.even) {
    numerator = numerator.mul(q.pow(n).sub(1 - 2 * Number(domain.form === 'nonsplit')));
  }
  const degrees: ValuePolynomial[] = [];
  for (const core of [character.residual, character.negative]) {
    if (core === undefined) {
      continue;
    }
    for (let i = 1; i <= core.rank - Number(domain.even); i++) {
      denominator = denominator.mul(q.pow(2 * i * fixedDegree).sub(1));
    }
    if (domain.even) {
      denominator = denominator.mul(
        q.pow(core.rank * fixedDegree).sub(1 - 2 * Number(core.form === 'nonsplit')),
      );
    }
    const row = unipotentCharacters(orthogonalCoreGroup(domain.even, core)).characters[
      core.characterIndex
    ];
    if (!row) {
      throw new RangeError('Invalid residual orthogonal unipotent character index');
    }
    degrees.push(rationalLeviPolynomialPower(row.degree, fixedDegree));
  }
  for (const factor of orthogonalLeviFactors(character)) {
    const m = factor.partition.reduce((sum, p) => sum + p, 0);
    for (let i = 1; i <= m; i++) {
      denominator = denominator.mul(q.pow(factor.degree * i).sub(factor.sign ** i));
    }
    let G: RootDatum | RootDatumCoset;
    if (factor.sign === 1) {
      G = rootdatum('gl', m);
    } else {
      G = rootdatum('u', m);
    }
    const row = unipotentCharacters(G).characters.find(
      (c) =>
        c.parameter.kind === 'partition' &&
        c.parameter.parts.join(',') === factor.partition.join(','),
    );
    if (!row) {
      throw new Error('Missing type-A unipotent partition for the orthogonal series');
    }
    degrees.push(rationalLeviPolynomialPower(row.degree, factor.degree));
  }
  // The index alone need not be a polynomial. Divide after multiplying the local degrees.
  const product = rationalValue(valueProduct([numerator, ...degrees]));
  return new RationalLaurentPolynomial(
    product.numerator.divExact(denominator),
    product.denominator * (1n + BigInt(character.constituent !== undefined)),
  );
}
