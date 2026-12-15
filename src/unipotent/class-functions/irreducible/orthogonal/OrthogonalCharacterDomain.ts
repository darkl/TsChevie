import { q, ONE } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { oddOrthogonalDomain } from '../../symbolic/orthogonal/OddOrthogonalCycles.js';
import { evenOrthogonalDomain } from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import type { SignedCycleFrame } from '../../symbolic/signed-cycles/SignedCycleFrame.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { rationalLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { rationalValue, valueProduct } from '../even-symplectic/EvenPolynomials.js';
import type {
  OrthogonalJordanCharacter,
  OrthogonalValueParameter,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
} from './OrthogonalCharacterTypes.js';

/** Actual vector frame and total rational Witt form, recovered from the caller's datum. */
export interface OrthogonalCharacterDomain {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly frame: Pick<SignedCycleFrame, 'weights' | 'similitude' | 'rootOrder'>;
  readonly even: boolean;
  readonly nonsplit: boolean;
  readonly rank: number;
}

/** Certify an SO vector lattice before selecting the dual Levi or building its tori. */
export function orthogonalCharacterDomain(
  input: RootDatum | RootDatumCoset,
  parameter: OrthogonalValueParameter,
): OrthogonalCharacterDomain {
  if (parameter.kind === 'odd-orthogonal') {
    const data = oddOrthogonalDomain(input);
    return { ...data, even: false, nonsplit: false, rank: data.frame.weights.length };
  }
  const data = evenOrthogonalDomain(input);
  return {
    ...data,
    even: true,
    nonsplit: data.form === 'nonsplit',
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
    input.factors.length === 0 ||
    (input.orientation !== undefined &&
      input.orientation !== 'even' &&
      input.orientation !== 'odd') ||
    (!domain.even && input.orientation === 'odd')
  ) {
    throw new RangeError('Select type-A dual factors and a compatible SO orientation');
  }
  const names = new Set<string>();
  let rank = 0,
    form = 1;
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
  if (domain.even && form !== 1 - 2 * Number(domain.nonsplit)) {
    throw new RangeError('The dual primary Witt signs must give the ambient SO form');
  }
  return Object.freeze({
    factors: Object.freeze(factors),
    orientation: input.orientation ?? 'even',
  });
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

/** Jordan p-prime index times the exact unipotent degrees of the rational type-A centralizer. */
export function orthogonalCharacterDegree(
  character: OrthogonalJordanCharacter,
  domain: OrthogonalCharacterDomain,
): ValuePolynomial {
  const n = domain.rank;
  let numerator = ONE,
    denominator = ONE;
  for (let i = 1; i <= n - Number(domain.even); i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }
  if (domain.even) {
    numerator = numerator.mul(q.pow(n).sub(1 - 2 * Number(domain.nonsplit)));
  }
  const degrees: ValuePolynomial[] = [];
  for (const factor of character.factors) {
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
    product.denominator,
  );
}
