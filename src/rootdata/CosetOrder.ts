import { checkedWord } from '../coxeter/Words.js';
import { permutationOrder } from '../coxeter/WeylEnumeration.js';
import { gcd, lcm } from '../algebra/Rational.js';
import { equalMatrices, identity, matrixPower, multiply, type Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from './RootDatum.js';
import type { RootDatumCoset } from './RootDatumCoset.js';

/** A construction witness, checked as a full lattice equality before use.
 * Ambient words give derived reflection subcosets; powers give the same datum. */
export type RootDatumCosetOrigin =
  | { readonly kind: 'ambient'; readonly parent: RootDatumCoset; readonly word: readonly number[] }
  | { readonly kind: 'power'; readonly parent: RootDatumCoset; readonly exponent: number | bigint };

/** Return an exact-order evaluator only after verifying the construction witness.
 * The ambient action splits rationally into its root span and central directions.
 * Positive-base diagram automorphisms intersect W trivially, so their order
 * divides the order of every root action in W Phi. The joint root/Phi order
 * is consequently the actual full lattice order, without an order search. */
export function verifiedCosetOrder(
  W: RootDatum,
  input: Matrix,
  origin: RootDatumCosetOrigin | undefined,
): ((normalized: Matrix) => bigint) | undefined {
  if (origin === undefined) {
    return undefined;
  }
  if (origin.kind !== 'ambient' && origin.kind !== 'power') {
    throw new RangeError('A coset origin must be an ambient word or a same-datum power');
  }
  const parent = origin.parent;
  if (origin.kind === 'power') {
    if (W !== parent.W || !equalMatrices(matrixPower(parent.F, origin.exponent), input)) {
      throw new RangeError(
        'A coset power origin must reproduce the same full paired datum and matrix',
      );
    }
    const exponent = BigInt(origin.exponent);
    return (normalized: Matrix): bigint => {
      if (!equalMatrices(normalized, input)) {
        throw new Error('A power of a positive-base Frobenius changed its chamber');
      }
      return parent.orderBigInt / gcd(parent.orderBigInt, exponent);
    };
  }
  if (W.rank !== parent.W.rank) {
    throw new RangeError('An ambient coset origin must retain the full lattice rank');
  }
  const word = checkedWord(origin.word, parent.W.semisimpleRank, 'Ambient origin word'),
    positions = new Map(parent.W.roots.map((r, i) => [r.join(','), i]));
  for (const [s, root] of W.simpleroots.entries()) {
    const index = positions.get(root.join(','));
    if (
      index === undefined ||
      !W.simplecoroots[s].every((x, i) => x === parent.W.coroots[index][i])
    ) {
      throw new RangeError('An ambient origin requires the actual paired subsystem embedding');
    }
  }
  let action = identity(W.rank);
  for (const s of word) {
    action = multiply(action, parent.W.reflectionMatrices[s]);
  }
  if (!equalMatrices(multiply(action, parent.F), input)) {
    throw new RangeError('The ambient word origin does not reproduce the full input Frobenius');
  }
  return (normalized: Matrix): bigint => {
    const permutation = multiply(parent.W.roots, normalized).map((root) => {
      const index = positions.get(root.join(','));
      if (index === undefined) {
        throw new Error('An ambient-derived Frobenius left its certified parent root system');
      }
      return index;
    });
    if (new Set(permutation).size !== permutation.length) {
      throw new Error('An ambient-derived root action is not a permutation');
    }
    return lcm(permutationOrder(permutation), parent.orderBigInt);
  };
}
