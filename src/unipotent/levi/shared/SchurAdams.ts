import { Rational } from '../../../algebra/Rational.js';
import { schurProduct } from './LittlewoodRichardson.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../classical/characters/SymmetricCharacters.js';

const adamsCache = new Map<string, ReadonlyMap<string, bigint>>();

/**
 * Expand psi_d(s_lambda) by the Frobenius characteristic formula
 * s_lambda = sum_rho chi_lambda(rho) p_rho/z_rho and psi_d(p_r)=p_(d*r).
 * Murnaghan–Nakayama supplies both character values. Rational intermediate
 * sums cancel to integers; no q specialization or sign guess is involved.
 */
export function adamsSchur(parts: readonly number[], degree: number): ReadonlyMap<string, bigint> {
  const key = `${degree}:${parts}`;
  const previous = adamsCache.get(key);

  if (previous !== undefined) {
    return previous;
  }

  if (degree === 1) {
    const result = new Map([[parts.join(','), 1n]]);
    adamsCache.set(key, result);
    return result;
  }

  const size = parts.reduce((sum, value) => sum + value, 0);
  const powers = integerPartitions(size).flatMap((rho) => {
    const character = symmetricCharacter(parts, rho);

    if (character === 0n) {
      return [];
    }

    return [
      {
        cycles: rho.map((r) => degree * r),
        value: new Rational(character, partitionCentralizer(rho)),
      },
    ];
  });
  const result = new Map<string, bigint>();

  for (const target of integerPartitions(size * degree)) {
    const coefficient = powers
      .reduce(
        (sum, term) => sum.add(term.value.mul(symmetricCharacter(target, term.cycles))),
        new Rational(0),
      )
      .toBigInt();

    if (coefficient !== 0n) {
      result.set(target.join(','), coefficient);
    }
  }

  adamsCache.set(key, result);
  return result;
}

/** Multiply the Adams images for rational Levi factors using the existing exact Schur product. */
export function rationalLeviSchurProduct(
  factors: readonly { readonly parts: readonly number[]; readonly extensionDegree: number }[],
): ReadonlyMap<string, bigint> {
  if (factors.every((factor) => factor.extensionDegree === 1)) {
    return schurProduct(factors.map((factor) => factor.parts));
  }

  let terms = new Map<string, bigint>([['', 1n]]);

  for (const factor of factors) {
    const next = new Map<string, bigint>();

    for (const [left, a] of terms) {
      const inner = left
        .split(',')
        .filter((s) => s.length !== 0)
        .map(Number);

      for (const [right, b] of adamsSchur(factor.parts, factor.extensionDegree)) {
        const outer = right.split(',').map(Number);

        for (const [target, c] of schurProduct([inner, outer])) {
          const value = (next.get(target) ?? 0n) + a * b * c;

          if (value === 0n) {
            next.delete(target);
          } else {
            next.set(target, value);
          }
        }
      }
    }

    terms = next;
  }

  return terms;
}
