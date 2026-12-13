import { ZERO } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../../../../algebra/SquareRootLaurentPolynomial.js';
import type {
  ClassicalSymbol,
  Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import { bipartitions } from '../../../classical/characters/ClassicalSymbols.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import { classicalSpringerData } from '../../../classical/springer/ClassicalSpringer.js';
import { littlewoodRichardson } from '../../../levi/shared/LittlewoodRichardson.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { springerGreenBlock } from '../../../green/SpringerGreen.js';
import type { InvolutionBlockData } from '../SymplecticInvolution.js';

function rationalPolynomial(value: ValuePolynomial): RationalLaurentPolynomial {
  if (value instanceof RationalLaurentPolynomial) {
    return value;
  }
  return new RationalLaurentPolynomial(value);
}

const localCache = new Map<string, readonly ValuePolynomial[]>();

/** Remove each beta-set staircase in the longer-first, unordered-symbol convention. */
function relativeCharacter(symbol: ClassicalSymbol): Bipartition {
  const rows = symbol.rows.map((row) =>
    row
      .map((v, i) => v - i)
      .reverse()
      .filter((v) => v !== 0),
  );
  return [rows[0], rows[1]];
}

/**
 * Local normalized intersection-cohomology traces Z_(h,alpha) in signed-character order.
 * The cached kernel X has diagonal q^dimBu. Waldspurger's b is dimBu+(t_h-e_h)/2,
 * so the only conversion is this integral shift. Its sgn_CD^h twist is already
 * encoded by the existing symplectic Springer bipartition convention.
 */
function localTraces(choice: InvolutionBlockData, h: number): readonly ValuePolynomial[] {
  const m = choice.block.rank;
  const t = (h * (h + 1)) / 2;
  const e = (h * (h + 1) * (2 * h + 1)) / 6;
  const key = [m, h, choice.geometric, choice.component].join(':');
  const cached = localCache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const data = classicalSpringerData('C', m, false, 0);
  const series = data.series.find((s) => s.relativeRank === m - t);
  if (series === undefined) {
    throw new Error('Missing local symplectic Springer block');
  }
  const factors = springerGreenBlock({
    rank: m,
    positiveRoots: m * m,
    relativeRank: series.relativeRank,
    relativePositiveRoots: series.relativeRank ** 2,
    weyl: signedCharacterData(series.relativeRank),
    dimensions: series.localSystems.map(([c]) => data.classes[c].dimBu),
  });
  const values = Object.freeze(
    factors.X.map((row) => {
      const value = polynomialCombination(
        series.localSystems.flatMap(([c, chi], i) => {
          if (c !== choice.geometric) {
            return [];
          }
          return [[row[i], data.classes[c].componentCharacters[chi][choice.component]] as const];
        }),
      );
      return SquareRootLaurentPolynomial.of(value)
        .shift((t - e) / 2)
        .toRationalPolynomial();
    }),
  );
  localCache.set(key, values);
  return values;
}

/**
 * Waldspurger §§5.1,13.2 specialized to the empty second symbol and ±1 eigenspaces.
 * A defect 2h+1 column has cuspidal rank h(h+1), one allocation, local seed ranks
 * t_h in both factors and scalar q^e_h. The two quadratic local phases cancel.
 * Frobenius power compatibility extends the normalization to every odd q.
 */
export function localizedInvolutionAlmost(
  symbol: ClassicalSymbol,
  plus: InvolutionBlockData,
  minus: InvolutionBlockData,
): ValuePolynomial {
  const h = (symbol.defect - 1) / 2;
  const t = (h * (h + 1)) / 2;
  const a = plus.block.rank - t;
  const b = minus.block.rank - t;
  if (a < 0 || b < 0) {
    return ZERO;
  }
  const e = (h * (h + 1) * (2 * h + 1)) / 6;
  const left = localTraces(plus, h),
    right = localTraces(minus, h);
  const alpha = bipartitions(a),
    beta = bipartitions(b);
  const pair = relativeCharacter(symbol);
  const terms: (readonly [ValuePolynomial, bigint])[] = [];
  for (const [i, x] of alpha.entries()) {
    if (left[i].isZero) {
      continue;
    }
    for (const [j, y] of beta.entries()) {
      if (right[j].isZero) {
        continue;
      }
      const multiplicity =
        littlewoodRichardson(pair[0], x[0], y[0]) * littlewoodRichardson(pair[1], x[1], y[1]);
      if (multiplicity !== 0n) {
        const x = rationalPolynomial(left[i]),
          y = rationalPolynomial(right[j]);
        const value = new RationalLaurentPolynomial(
          x.numerator.mul(y.numerator).shift(e),
          x.denominator * y.denominator,
        );
        terms.push([value, multiplicity]);
      }
    }
  }
  return polynomialCombination(terms);
}
