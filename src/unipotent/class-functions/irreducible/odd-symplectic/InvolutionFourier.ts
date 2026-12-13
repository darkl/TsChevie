import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type {
  ClassicalSymbol,
  SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import type { SymplecticSemisimpleClassData } from '../../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import { expressionKey, thetaExpression } from '../../symbolic/SymbolicElementArithmetic.js';
import { symplecticIdentityGreenDegree } from '../../symbolic/symplectic/SymplecticGreen.js';
import { symplecticLeviSign } from '../even-symplectic/DualCharacterDomain.js';
import {
  evenCharacterArguments,
  evenCharacterExpansions,
} from '../even-symplectic/EvenCharacterExpansion.js';
import type { SymplecticCharacterFactor } from '../even-symplectic/EvenCharacterTypes.js';
import { evenClassBlocks, mixedTorusPositions } from '../even-symplectic/EvenMixedPositions.js';
import type { SymplecticInvolutionSeriesTerm } from './InvolutionSeries.js';
import { phaseKey } from './OrthogonalSeries.js';
import { orderedSymbolTerms } from './OrderedSymbolExpansion.js';
import {
  fixedSigns,
  localPositionValue,
  quadraticAssignments,
  residualSize,
  seedCoefficient,
  supportIndices,
} from './InvolutionSeriesPositions.js';

/**
 * Localize one ordered Sp row or its diagonal orbit sum. In the latter
 * case keep actual similitude determinants and raw quadratic arguments.
 * The scalar correction is common to all allocations with a given key.
 */
export function involutionFourierSum(
  data: SymplecticSemisimpleClassData,
  rank: number,
  positive: ClassicalSymbol,
  negative: SymbolRows,
  factors: readonly SymplecticCharacterFactor[],
  budget: number,
  mode: 'individual' | 'pair' | 'pair-with-multiplier',
): {
  readonly values: readonly ReadonlyMap<string, SymplecticInvolutionSeriesTerm>[];
  readonly degrees: readonly (readonly [LaurentPolynomial, Rational])[];
} {
  const sumTransposes = mode !== 'individual';
  const leviSign = symplecticLeviSign(factors);
  const blocks = evenClassBlocks(data);
  const signs = fixedSigns(blocks, sumTransposes);
  const powers = quadraticAssignments(data, blocks, signs);
  const outer = evenCharacterExpansions(factors, budget);
  const zero = CyclotomicHalfPolynomial.of(ZERO);
  const values = ([1, 3] as const).map(() => new Map<string, SymplecticInvolutionSeriesTerm>());
  const degrees: [LaurentPolynomial, Rational][] = [];
  let count = 0;
  for (const term of orderedSymbolTerms(positive, negative, budget, sumTransposes)) {
    const residual = residualSize(term);
    const indices = supportIndices(blocks, signs, term);
    if (indices === undefined) {
      continue;
    }
    const seeds = [seedCoefficient(term, 1), seedCoefficient(term, -1)];
    for (const piece of outer) {
      if (++count > budget) {
        throw new RangeError('Combined torus expansion exceeds maximumTerms');
      }
      const cycles = [...piece.cycles, ...term.cycles];
      const scalar = piece.coefficient.mul(leviSign);
      if (!sumTransposes && residual === 0) {
        degrees.push([symplecticIdentityGreenDegree(rank, 1, cycles), term.weight.mul(scalar)]);
      }
      const positions = mixedTorusPositions(blocks, cycles, residual, budget, (remaining, local) =>
        localPositionValue(blocks, indices, remaining, local),
      );
      for (const position of positions) {
        const argument = evenCharacterArguments(
          factors,
          cycles,
          position.point,
          data.multiplier,
          mode === 'pair-with-multiplier',
        );
        const phase = powers(cycles, position.point);
        const key = JSON.stringify([argument.map(expressionKey), phaseKey(phase.powers)]);
        for (const [i, map] of values.entries()) {
          if (map.size >= budget && !map.has(key)) {
            throw new RangeError('Character formula exceeds maximumTerms');
          }
          const sign = phase.sign * (-1) ** (i * phase.degree);
          const partial = seeds[i].mul(position.coefficient).scale(scalar.mul(sign));
          const coefficient = (map.get(key)?.coefficient ?? zero).add(partial);
          const fixed: { orthogonalPhase?: typeof phase.powers } = {};
          if (phase.powers.length > 0) {
            fixed.orthogonalPhase = phase.powers;
          }
          map.set(key, {
            coefficient,
            theta: thetaExpression(argument),
            ...fixed,
          });
        }
      }
    }
  }
  return { values, degrees };
}
