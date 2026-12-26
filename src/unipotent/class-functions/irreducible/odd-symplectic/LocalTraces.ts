import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import {
  rationalSignedLeviSchurProduct,
  bipartitionKey,
} from '../../../levi/shared/SignedSchur.js';
import { ZERO } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../../../../algebra/SquareRootLaurentPolynomial.js';
import {
  bipartitions,
  type ClassicalSymbol,
} from '../../../classical/characters/ClassicalSymbols.js';
import { symbolBipartition } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import { classicalSpringerData } from '../../../classical/springer/ClassicalSpringer.js';
import { littlewoodRichardson } from '../../../levi/shared/LittlewoodRichardson.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { springerGreenBlock } from '../../../green/SpringerGreen.js';
import type { InvolutionBlockData } from '../SymplecticInvolution.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';

const localCache = new Map<string, readonly ValuePolynomial[]>();

/** Indices of one geometric class and its rational component representative. */
export type LocalComponent = Pick<InvolutionBlockData, 'geometric' | 'component'>;

/**
 * Local normalized intersection-cohomology traces Z_(h,alpha) in signed-character order.
 * The cached kernel X has diagonal q^dimBu. Waldspurger's b is dimBu+(t_h-e_h)/2,
 * so the only conversion is this integral shift. Its sgn_CD^h twist is already
 * encoded by the existing symplectic Springer bipartition convention.
 */
export function localTraces(
  m: number,
  choice: LocalComponent,
  h: number,
): readonly ValuePolynomial[] {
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

export function remainingRank(full: number, cycles: readonly RelativeSignedCycle[]): number {
  return full - cycles.reduce((sum, c) => sum + c.length, 0);
}

/**
 * Induce a local trace together with the assigned torus cycles. The signed
 * power sums act in the relative Weyl group of the SAME Springer block.
 * The preferred extension contributes the coordinate sign to power h on
 * the added cycles, even when the return field is quadratic.
 */
export function inducedLocalTraces(
  full: number,
  choice: LocalComponent,
  h: number,
  cycles: readonly RelativeSignedCycle[],
): readonly ValuePolynomial[] {
  const traces = localTraces(full, choice, h);
  if (cycles.length === 0) {
    return traces;
  }
  const relative = full - (h * (h + 1)) / 2;
  const keys = bipartitions(relative).map(bipartitionKey);
  const factors = cycles.map((c) => ({
    parts: [1],
    extensionDegree: c.length,
    negative: c.sign === -1,
  }));
  const phase = cycles.reduce((prod, c) => prod * BigInt(c.sign) ** BigInt(h), 1n);
  return bipartitions(remainingRank(relative, cycles)).map((pair) => {
    const expanded = rationalSignedLeviSchurProduct(pair, factors);
    return polynomialCombination(
      keys.map((key, j) => [traces[j], phase * (expanded.get(key) ?? 0n)] as const),
    );
  });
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
  plusCycles: readonly RelativeSignedCycle[] = [],
  minusCycles: readonly RelativeSignedCycle[] = [],
): ValuePolynomial {
  const h = (symbol.defect - 1) / 2;
  const t = (h * (h + 1)) / 2;
  const a = remainingRank(plus.block.rank, plusCycles) - t;
  const b = remainingRank(minus.block.rank, minusCycles) - t;
  if (a < 0 || b < 0) {
    return ZERO;
  }
  const e = (h * (h + 1) * (2 * h + 1)) / 6;
  const left = inducedLocalTraces(plus.block.rank, plus, h, plusCycles),
    right = inducedLocalTraces(minus.block.rank, minus, h, minusCycles);
  const alpha = bipartitions(a),
    beta = bipartitions(b);
  const pair = symbolBipartition(symbol);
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
        const x = rationalValue(left[i]),
          y = rationalValue(right[j]);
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
