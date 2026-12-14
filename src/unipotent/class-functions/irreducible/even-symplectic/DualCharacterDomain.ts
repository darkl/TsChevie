import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { LaurentPolynomial, q } from '../../../../algebra/LaurentPolynomial.js';
import type { SymplecticValueForm } from '../SymplecticValueForms.js';
import type {
  SymplecticCharacterCondition,
  SymplecticCharacterCoordinate,
  SymplecticJordanCharacter,
  SymplecticOrthogonalCharacter,
} from './EvenCharacterTypes.js';

/** Central scalar weight of the negative dual factor, in the marked determinant frame. */
export function orthogonalScalarExponent(
  input: SymplecticOrthogonalCharacter,
): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(
    q
      .sub(1)
      .mul(input.rank)
      .add(1 - input.sign),
    2,
  );
}

/**
 * In characteristic two every determinant is taken on the normalized isometry.
 * In odd characteristic a unitary similitude block of size m has determinant norm mu^m.
 * Consequently its character generator has (q^d+1)-st power omega^m.
 * One multiplier generator serves the entire Levi.
 */
export function dualCharacterDomain(
  form: SymplecticValueForm,
  input: SymplecticJordanCharacter,
): {
  readonly coordinates: readonly SymplecticCharacterCoordinate[];
  readonly conditions: readonly SymplecticCharacterCondition[];
} {
  if (input.orthogonal && (!form.similitude || input.characteristic !== 0)) {
    throw new RangeError('A dual orthogonal factor requires odd-characteristic GSp or PGSp');
  }
  const coordinates: SymplecticCharacterCoordinate[] = [];
  const conditions: SymplecticCharacterCondition[] = [];
  const weights: number[] = [];
  const oddSimilitude = form.similitude && input.characteristic === 0;
  for (const [i, factor] of input.factors.entries()) {
    const { degree, sign, partition } = factor;
    const size = partition.reduce((sum, x) => sum + x, 0);
    // Z acts on the normalized isometry trivially and on mu by z^2.
    if (form.similitude && !oddSimilitude) {
      weights.push(0);
    } else {
      weights.push(size);
    }
    const extra: { multiplierPower?: number } = {};
    if (oddSimilitude && sign === -1) {
      extra.multiplierPower = size;
    }
    coordinates.push(
      Object.freeze({
        name: factor.character,
        degree,
        sign,
        modulus: q.pow(degree).sub(sign),
        ...extra,
      }),
    );
    // In GSpin and Spin a single projected -1 plane has toral connected
    // centralizer. In SO it also has a determinant-reversing component.
    let kind: 'full-reciprocal-orbit' | 'full-or-isolated-quadratic' = 'full-reciprocal-orbit';
    if (oddSimilitude && !input.orthogonal && degree === 1 && size === 1) {
      kind = 'full-or-isolated-quadratic';
    }
    conditions.push(Object.freeze({ kind, coordinate: i, degree, sign }));
  }
  for (const [left, a] of input.factors.entries()) {
    for (let right = left + 1; right < input.factors.length; right++) {
      const b = input.factors[right];
      if (a.degree === b.degree && (a.sign === b.sign || (oddSimilitude && a.degree === 1))) {
        conditions.push(Object.freeze({ kind: 'distinct-dual-orbits', left, right }));
      }
    }
  }
  if (input.multiplierCharacter !== undefined) {
    const name = input.multiplierCharacter;
    if (
      !form.similitude ||
      !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) ||
      coordinates.some((c) => c.name === name)
    ) {
      throw new RangeError('Select a distinct multiplier character name on a similitude form');
    }
    coordinates.push(Object.freeze({ name, degree: 1, sign: 1, modulus: q.sub(1) }));
    weights.push(2);
  }
  if (input.descent !== undefined && (input.descent !== 'psp' || form.kind !== 'sp')) {
    throw new RangeError('Finite-image PSp descent requires an Sp lift');
  }
  // In characteristic two the scalar kernel has only the identity rational point.
  if (input.descent === 'psp' && input.characteristic === 0) {
    conditions.push(
      Object.freeze({
        kind: 'scalar-trivial',
        weights: Object.freeze(weights),
        modulus: LaurentPolynomial.of(2),
      }),
    );
  }
  if (form.kind === 'pgsp') {
    const offset: { offset?: RationalLaurentPolynomial } = {};
    if (input.orthogonal) {
      offset.offset = orthogonalScalarExponent(input.orthogonal);
    }
    conditions.push(
      Object.freeze({
        kind: 'scalar-trivial',
        weights: Object.freeze(weights),
        modulus: q.sub(1),
        ...offset,
      }),
    );
  }
  return { coordinates: Object.freeze(coordinates), conditions: Object.freeze(conditions) };
}

/** The sign epsilon_G epsilon_L for the GL and unitary factors outside the core. */
export function symplecticLeviSign(factors: SymplecticJordanCharacter['factors']): number {
  let difference = 0;
  for (const factor of factors) {
    const size = factor.partition.reduce((a, b) => a + b, 0);
    let split = size;
    if (factor.sign === -1) {
      split = Math.floor(size / 2);
    }
    difference += factor.degree * size - split;
  }
  return (-1) ** difference;
}
