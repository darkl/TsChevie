import { finiteField } from '../../../../algebra/FiniteField.js';

/** Field and Gauss-root signs for the marked opposition-free GGGR comparisons. */
interface GelfandGraevField {
  readonly fieldSize: bigint;
  readonly characteristic: number;
  readonly exponent: number;
  readonly etaMinusOne: 1 | -1;
  readonly etaTwo: 1 | -1;
  readonly gaussRootRatio: 1 | -1;
}

/** Fix the absolute-trace additive character and the evaluator's positive Gauss root. */
export function gelfandGraevField(
  fieldSize: number | bigint,
  group: 'Sp8' | 'Sp18',
): GelfandGraevField {
  const { q, characteristic: p, exponent: f } = finiteField(fieldSize, 0);
  if (p === 2) {
    throw new RangeError('The ' + group + ' GGGR selector requires odd characteristic');
  }
  let etaMinusOne: 1 | -1 = 1;
  if (q % 4n === 3n) {
    etaMinusOne = -1;
  }
  let etaTwo: 1 | -1 = -1;
  if (q % 8n === 1n || q % 8n === 7n) {
    etaTwo = 1;
  }
  // G = (-1)^(f-1) * i^([p=3 mod 4]*f) * sqrt(q).
  // G0 = i^([q=3 mod 4]) * sqrt(q). Their ratio is real and equal to +/-1.
  const imaginaryExponent = Number(p % 4 === 3) * f - Number(etaMinusOne === -1);
  let gaussRootRatio: 1 | -1 = 1;
  if ((f - 1 + imaginaryExponent / 2) % 2 !== 0) {
    gaussRootRatio = -1;
  }
  return {
    fieldSize: q,
    characteristic: p,
    exponent: f,
    etaMinusOne,
    etaTwo,
    gaussRootRatio,
  };
}
