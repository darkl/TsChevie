import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { q, ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import {
  bipartitions,
  classicalSymbols,
  symbolFamilyData,
  type ClassicalSymbol,
} from '../../../classical/characters/ClassicalSymbols.js';
import { classicalSpringerData } from '../../../classical/springer/ClassicalSpringer.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { symbolBipartition } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { rationalLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { adamsSchur } from '../../../levi/shared/SchurAdams.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { inducedLocalTraces, remainingRank, type LocalComponent } from './LocalTraces.js';

// The principal series and the negative two-cycle flag count fix the two initial signs.
const signs = new Map<number, bigint>([
  [0, 1n],
  [1, 1n],
]);

/**
 * Normalize the exchange on the split return label of the cuspidal support.
 * In its special Fourier row the lower defects are known recursively. At
 * formal q=1, adding the correct sign must give a multiple of 2^h in Z_2.
 * For h >= 2 the two signs have different residues. This augmentation
 * requires no field input and does not specialize the output polynomial.
 */
function exchangeSign(h: number): bigint {
  const cached = signs.get(h);
  if (cached !== undefined) {
    return cached;
  }

  const rank = (h * (h + 1)) / 2;
  const series = classicalSpringerData('C', rank, false, 0).series.find(
    (s) => s.relativeRank === 0,
  );
  if (series === undefined) {
    throw new Error('Missing cuspidal symplectic local system');
  }
  const split = { geometric: series.localSystems[0][0], component: 0 };
  const symbols = classicalSymbols(2 * rank);
  const cusp = symbols.find((s) => s.defect === 2 * h + 1);
  if (cusp === undefined) {
    throw new Error('Missing cuspidal symplectic symbol');
  }
  const family = symbolFamilyData(cusp);
  let known = new Rational(0);
  for (const symbol of symbols) {
    if (symbol !== cusp && symbolFamilyData(symbol).key === family.key) {
      known = known.add(localizedExchangedAlmost(symbol, rank, split).evaluate(1));
    }
  }

  const candidates = [1n, -1n].filter(
    (sign) => known.add(sign).div(family.denominator).denominator % 2n === 1n,
  );
  if (candidates.length !== 1) {
    throw new Error('The special Fourier row must determine one cuspidal exchange sign');
  }
  signs.set(h, candidates[0]);
  return candidates[0];
}

/**
 * Localize on an exchanged pair of rank-r symplectic factors. Each signed
 * cycle in the return Weyl group doubles in length with its sign unchanged.
 * The resulting character pairing is the second Adams operation on each
 * alphabet. The preferred coordinate-sign twists cancel across the pairing.
 */
export function localizedExchangedAlmost(
  symbol: ClassicalSymbol,
  rank: number,
  label: LocalComponent,
  cycles: readonly RelativeSignedCycle[] = [],
): ValuePolynomial {
  const h = (symbol.defect - 1) / 2;
  const relative = remainingRank(rank, cycles) - (h * (h + 1)) / 2;
  if (relative < 0) {
    return ZERO;
  }

  const [left, right] = symbolBipartition(symbol).map((parts) => parts.join(','));
  const traces = inducedLocalTraces(rank, label, h, cycles);
  const terms: (readonly [ValuePolynomial, bigint])[] = [];
  for (const [i, [a, b]] of bipartitions(relative).entries()) {
    if (traces[i].isZero) {
      continue;
    }
    const weight = (adamsSchur(a, 2).get(left) ?? 0n) * (adamsSchur(b, 2).get(right) ?? 0n);
    if (weight !== 0n) {
      terms.push([traces[i], weight]);
    }
  }
  if (terms.length === 0) {
    return ZERO;
  }

  const e = (h * (h + 1) * (2 * h + 1)) / 6;
  const returned = rationalLeviPolynomialPower(polynomialCombination(terms), 2);
  return valueProduct([q.pow(e).mul(exchangeSign(h)), returned]);
}
