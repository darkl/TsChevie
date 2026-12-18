import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational, integer } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { typeAOrderProduct } from '../../../type-a/TypeAProducts.js';
import {
  integralLeviPolynomialPower,
  rationalLeviPolynomialPower,
} from '../../../levi/shared/LeviCharacters.js';
import { valueProduct } from '../even-symplectic/EvenPolynomials.js';
import { scalarStabilizer } from '../../catalogs/projective/ScalarStabilizer.js';
import type {
  GeneralLinearJordanCharacter,
  LinearCharacterFactor,
  LinearCharacterCoordinate,
  LinearCharacterCondition,
} from './LinearCharacterTypes.js';

function size(parts: readonly number[]): number {
  return parts.reduce((a, b) => a + b, 0);
}

/** Validate primary partitions and create cyclic dual-character coordinates without choosing q. */
export function linearCharacterDomain(n: number, character: GeneralLinearJordanCharacter) {
  if (!Array.isArray(character.factors) || character.factors.length === 0) {
    throw new RangeError('Select the GL dual primary factors');
  }
  const names = new Set<string>();
  let total = 0;
  const supplied: readonly LinearCharacterFactor[] = character.factors;
  const factors = supplied.map((f): LinearCharacterFactor => {
    if (
      !Number.isSafeInteger(f.degree) ||
      f.degree < 1 ||
      !Array.isArray(f.partition) ||
      f.partition.length === 0 ||
      f.partition.some(
        (x: number, i: number) =>
          !Number.isSafeInteger(x) || x < 1 || (i > 0 && x > f.partition[i - 1]),
      ) ||
      !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(f.character) ||
      names.has(f.character)
    ) {
      throw new RangeError(
        'Dual GL factors require degrees, ordered partitions and distinct character names',
      );
    }
    names.add(f.character);
    total += f.degree * size(f.partition);
    const partition: readonly number[] = f.partition;
    return Object.freeze({ ...f, partition: Object.freeze([...partition]) });
  });
  if (total !== n) {
    throw new RangeError('The GL dual primary factors must fill the natural dimension');
  }
  const coordinates: LinearCharacterCoordinate[] = factors.map((f) =>
    Object.freeze({
      name: f.character,
      degree: f.degree,
      modulus: q.pow(f.degree).sub(1),
    }),
  );
  const conditions: LinearCharacterCondition[] = factors.map((f, i) =>
    Object.freeze({
      kind: 'full-frobenius-orbit' as const,
      coordinate: i,
      degree: f.degree,
    }),
  );
  for (const [left, a] of factors.entries()) {
    for (let right = left + 1; right < factors.length; right++) {
      if (a.degree === factors[right].degree) {
        conditions.push(Object.freeze({ kind: 'distinct-dual-orbits', left, right }));
      }
    }
  }
  let denominator = ONE;
  const values: ValuePolynomial[] = [];
  for (const f of factors) {
    const m = size(f.partition);
    denominator = denominator.mul(integralLeviPolynomialPower(typeAOrderProduct(m), f.degree));
    const row = unipotentCharacters(rootdatum('gl', m)).characters.find(
      (c) =>
        c.parameter.kind === 'partition' && c.parameter.parts.join(',') === f.partition.join(','),
    );
    if (!row) {
      throw new Error('Missing a GL unipotent partition degree');
    }
    values.push(rationalLeviPolynomialPower(row.degree, f.degree));
  }
  const degree = valueProduct([typeAOrderProduct(n).divExact(denominator), ...values]);
  return {
    character: Object.freeze({ factors: Object.freeze(factors) }),
    degree,
    coordinates: Object.freeze(coordinates),
    conditions: Object.freeze(conditions),
  };
}

/** Check full Frobenius orbits, disjoint dual factors, central descent and the SL restriction index. */
export function linearCharacterResidues(
  character: GeneralLinearJordanCharacter,
  coordinates: readonly LinearCharacterCoordinate[],
  conditions: readonly LinearCharacterCondition[],
  fieldSize: bigint,
  selected?: readonly (number | bigint)[],
) {
  const residues = (selected ?? coordinates.map(() => 0n)).map(integer);
  if (residues.length !== coordinates.length) {
    throw new RangeError('Choose one exponent for each GL dual character coordinate');
  }
  const orbits = character.factors.map((f, i) => {
    const phase = new Rational(residues[i], coordinates[i].modulus.evaluate(fieldSize).toBigInt());
    const orbit = Array.from({ length: f.degree }, (_, j) =>
      moduloOne(phase.mul(fieldSize ** BigInt(j))),
    );
    if (new Set(orbit.map(String)).size !== f.degree) {
      throw new RangeError('A GL dual character must have its full Frobenius orbit');
    }
    return orbit;
  });
  for (const condition of conditions) {
    if (
      condition.kind === 'distinct-dual-orbits' &&
      orbits[condition.left].some((a) => orbits[condition.right].some((b) => a.equals(b)))
    ) {
      throw new RangeError('Distinct GL dual factors must have disjoint Frobenius orbits');
    }
    if (condition.kind === 'scalar-trivial') {
      const exponent = condition.weights.reduce((sum, m, i) => sum + BigInt(m) * residues[i], 0n);
      if (exponent % condition.modulus.evaluate(fieldSize).toBigInt() !== 0n) {
        throw new RangeError('The GL character must be scalar-trivial to descend');
      }
    }
  }
  const phases = orbits.flat();
  const labels = character.factors.flatMap((f) =>
    Array<string>(f.degree).fill(f.partition.join(',')),
  );
  const stabilizer = scalarStabilizer(phases, fieldSize, labels, 1);
  if (
    conditions.some((c) => c.kind === 'determinant-stabilizer-trivial') &&
    stabilizer.rationalOrder !== 1
  ) {
    throw new RangeError(
      'The GL restriction splits; an ordered individual SL constituent trace is required',
    );
  }
  return { residues, stabilizer };
}
