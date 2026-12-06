// Ree F4 Green conventions follow MIT Chevie.jl src/Ucl.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { ExactUnipotentCharacterProvider } from '../ExactCharacterTypes.js';
import type { SpringerGreenBlock } from '../green/SpringerGreen.js';
import type { SpringerSeries } from '../UnipotentFamily.js';
import { reeF4CharacterData } from './ReeF4Characters.js';

/** Frozen actual-character rows in the declared rational component-column order. */
export type ReeF4ValueRows = readonly (readonly CyclotomicHalfPolynomial[])[];

/** Cached Green factors and exact component operations used by Ree actual restrictions. */
export interface ReeF4ValueContext {
  /** Actual catalog, almost-character slots and literal family Fourier matrices. */
  readonly characters: ExactUnipotentCharacterProvider;
  /** Stable Springer blocks, retaining geometric local-system indices and row phases. */
  readonly springerSeries: readonly SpringerSeries[];
  /** Ordered [geometric support, component-coset representative] columns. */
  readonly rationalClasses: readonly (readonly [number, number])[];
  /** Read a shared factorization with its native t-parameter X and v-shift. */
  readonly block: (index: number) => SpringerGreenBlock;
  /** Convert t-polynomials to v=sqrt(Q), using t=v/sqrt(2). */
  readonly fieldPolynomial: (value: ValuePolynomial) => CyclotomicHalfPolynomial;
  /** Restore the signed column scale kappa, including the preferred Green/Y sign. */
  readonly columnScale: (series: number, column: number) => CyclotomicNumber;
  /** Expand a local-system row using the declared F-twisted component characters. */
  readonly expand: (
    row: readonly CyclotomicHalfPolynomial[],
    series: number,
    support: number,
    representative: number,
  ) => CyclotomicHalfPolynomial;
}

/**
 * Reconstruct all 21 actual Ree F4 restrictions from the stable Springer blocks.
 * Apply the row comparison phases and signed column scales before the transpose
 * of each literal Fourier matrix. The Levi shift is v^shift with v=sqrt(Q).
 * Input column order and geometric indices pass through unchanged; all output
 * rows are frozen. The context supplies the provider's cached factorizations.
 */
export function reeF4UnipotentValues(context: ReeF4ValueContext): ReeF4ValueRows {
  const data = context.characters;
  const zero = new CyclotomicHalfPolynomial([]);
  const almost: ReeF4ValueRows[number][] = Array.from({ length: data.characters.length }, () =>
    Object.freeze(context.rationalClasses.map(() => zero)),
  );
  const root2 = CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1));

  for (const [index, series] of context.springerSeries.entries()) {
    const hc = series.harishChandraSeries;

    if (hc === null) {
      throw new Error('Missing Ree Springer/almost-character correspondence');
    }

    const rows = data.almostHarishChandraSeries[hc].characterIndices;
    const block = context.block(index);
    const weyl = reeF4CharacterData(series.relativeRank);

    if (rows.length !== block.X.length) {
      throw new Error('Ree Springer/almost-character row counts differ');
    }

    for (const [i, global] of rows.entries()) {
      const phase = series.frobeniusScalars?.[i];
      let scale = CyclotomicNumber.of(1);

      if (weyl.characterNorms[i] === 2n) {
        scale = root2;
      }

      if (phase !== undefined) {
        scale = scale.mul(CyclotomicNumber.rootOfUnity(phase.order, phase.exponent));
      }

      // chi=A*C and kappa_j=(sqrt(2))^b_j/a_j give native X=A*X0*kappa.
      // Preferred Green/Y signs multiply columns; comparison phases multiply
      // rows before Fourier reconstruction. The Levi shift uses v, not Q.
      const local = block.X[i].map((value, j) =>
        context
          .fieldPolynomial(value)
          .scale(scale.mul(context.columnScale(index, j)))
          .shift(block.shift / 2),
      );
      almost[global] = Object.freeze(
        context.rationalClasses.map(([c, a]) => context.expand(local, index, c, a)),
      );
    }
  }

  // The literal Fourier matrix has almost rows and actual columns. Its
  // transpose assembles all 21 restrictions; absent almost slots stay zero.
  const result: ReeF4ValueRows[number][] = [];

  for (const family of data.families) {
    for (const [j, global] of family.characterIndices.entries()) {
      result[global] = Object.freeze(
        context.rationalClasses.map((_, c) =>
          family.characterIndices.reduce(
            (sum, other, i) => sum.add(almost[other][c].scale(family.fourier[i][j])),
            zero,
          ),
        ),
      );
    }
  }

  return Object.freeze(result);
}
