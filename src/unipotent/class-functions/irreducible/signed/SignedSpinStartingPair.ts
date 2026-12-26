import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../../../FiniteField.js';
import { checkedSign, signedVectorClass, supported } from './SignedSpinDomain.js';
import type {
  SignedSpinStart,
  SignedSpinStartingPair,
  StartingModel,
} from './StartingPairTypes.js';
import { typeAStartingModel } from './TypeAStartingPair.js';
import { weilStartingModel } from './WeilStartingPair.js';

/**
 * Construct the ordered pair of Corollary 16.8 on Spin or Ω in dimension three through six.
 * Call `at(point)` for both values on a marked class in the low-dimensional model.
 * Pass the pair as `residual` to `signedSpinInduction` for the reference difference.
 * In dimension six the form is split for q ≡ 1 and nonsplit for q ≡ 3 modulo four.
 * A supplied determinant-cut origin fixes the primitive class used for row zero.
 * @throws RangeError for an even field, invalid sign, dimension, factor or ordering.
 * @example
 * const pair = signedSpinStartingPair(9, { dimension: 3, coveringSign: -1 });
 * const delta = pair.residual([{ eigenvalue: 1, partition: [3], signs: [1] }], 'unique');
 * delta.evaluate(9).toBigInt(); // 3n
 */
export function signedSpinStartingPair(
  fieldSize: number | bigint,
  selection: SignedSpinStart,
): SignedSpinStartingPair {
  const { q, characteristic } = finiteField(fieldSize, 0);
  if (characteristic === 2) {
    throw new RangeError('Spin starting pairs require an odd field');
  }
  const start = Object.freeze({ ...selection });
  const { dimension, coveringSign } = start;
  checkedSign(coveringSign, 'Covering sign');
  let model: StartingModel;
  if (start.dimension === 5) {
    model = weilStartingModel(q, start);
  } else if (start.dimension === 3 || start.dimension === 4 || start.dimension === 6) {
    model = typeAStartingModel(q, start);
  } else {
    throw new RangeError('Select a starting dimension from three through six');
  }

  const residual: SignedSpinStartingPair['residual'] = (primary, orientation) => {
    const vector = signedVectorClass(primary, q, orientation, dimension);
    if (supported(vector.primary, coveringSign)) {
      const point = model.reference(vector.primary, vector.orientation);
      if (point !== undefined) {
        return model.at(point).difference;
      }
    }
    return new CyclotomicHalfPolynomial([]);
  };
  return Object.freeze({ fieldSize: q, start, dimension, coveringSign, at: model.at, residual });
}
