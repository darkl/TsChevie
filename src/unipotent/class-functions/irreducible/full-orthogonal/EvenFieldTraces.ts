import { Rational } from '../../../../algebra/Rational.js';
import { OuterGreenAverages } from './OuterGreenAverages.js';
import { cyclicComplementTrace, foldedBlock } from './OuterGreenColumns.js';
import { twistedWeight, outerTorusMatches } from './OuterTorusWeights.js';
import { cuspidalWeight } from './OuterCuspidal.js';
import { lineRow, outerLineTerms } from './SingularLines.js';
import { ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { signedTerms } from '../ClassicalSymbolExpansion.js';
import { evenCharacterExpansions } from '../even-symplectic/EvenCharacterExpansion.js';
import {
  orthogonalCoreGroup,
  type OrthogonalCharacterDomain,
} from '../orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalCharacterArguments } from '../orthogonal/OrthogonalCharacterArguments.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterTerm,
  OrthogonalJordanCharacter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import type { EvenFieldData } from './OuterTypes.js';

/** Ordered twisted averages with a certified unipotent core. */
export function evenOuterTerms(
  domain: OrthogonalCharacterDomain,
  character: OrthogonalJordanCharacter,
  data: EvenFieldData,
  extension: 1 | -1,
  budget: number,
): readonly OrthogonalCharacterTerm[] {
  const { residual, factors } = character;
  if (!residual) {
    throw new Error('An invariant even-field row requires a fixed dual space');
  }
  const { rank, characterIndex } = residual;
  const degree = unipotentCharacters(orthogonalCoreGroup(true, residual)).characters[characterIndex]
    .degree;
  const steinberg = rank > 1 && degree.equals(q.pow(rank * (rank - 1)));
  // The semisimple rows exhaust column orthogonality at a single
  // cyclic block. This vanishing needs no choice of extension sign.
  if (data.shape === 'regular' && data.parameter.cycles.length === 0 && !degree.equals(1)) {
    return Object.freeze([]);
  }
  const line = lineRow(residual);
  const dual = lineRow(residual, true);
  const cuspidal = cuspidalWeight(residual);
  if (!steinberg && !degree.equals(1)) {
    if (line && factors.length === 0) {
      return outerLineTerms(data, extension, budget, line);
    }
    if (!line && !dual && !cuspidal) {
      throw new RangeError(
        'The fixed dual label needs a twisted expansion beyond the certified trivial, Steinberg, line and cuspidal rows',
      );
    }
  }
  if (data.shape === 'other') {
    if (factors.length === 0 && !dual && !cuspidal) {
      const terms = new OrthogonalCharacterTerms();
      if (!steinberg) {
        terms.add([], ONE, new Rational(extension));
      }
      return terms.finish();
    }
    if (
      degree.equals(1) &&
      factors.length === 1 &&
      factors[0].degree === 1 &&
      factors[0].partition[0] === 1 &&
      factors[0].partition.length === 1
    ) {
      return outerLineTerms(data, extension, budget, factors[0].sign);
    }
  }
  const fixedTrace = cyclicComplementTrace(data);
  const blocks = [...data.linear, foldedBlock(data, fixedTrace ?? (() => ONE))];
  // For other fixed primaries the matcher supplies only the type-A
  // coefficients. Resolve the remaining linear form after all allocations.
  let averages: OuterGreenAverages | undefined;
  if (data.shape === 'other' && !fixedTrace) {
    averages = new OuterGreenAverages(data, budget);
  }
  // The ambient and residual ranks on the outer component are n−1
  // and r−1 in both forms. Their shifts cancel in the induction sign.
  const sign = orthogonalInductionSign({ ...domain, form: 'split' }, factors, {
    ...residual,
    form: 'split',
  });
  const free = evenCharacterExpansions(factors, budget);
  const sums = new OrthogonalCharacterTerms();
  let columns = 0,
    terms = 0;
  const row: number[] = [];
  if (rank > 1) {
    row.push(rank - 1);
  }
  for (const core of signedTerms([row, []], 0, -2)) {
    if (++columns * free.length > budget) {
      throw new RangeError('Folded torus expansion exceeds maximumTerms');
    }
    const trace =
      cuspidal?.(core.cycles) ??
      twistedWeight(
        core.cycles,
        line || dual || 'trivial',
        steinberg || (dual !== undefined && line === undefined),
      );
    if (trace === 0) {
      continue;
    }
    for (const extra of free) {
      const cycles = [...core.cycles, ...extra.cycles];
      const weight = core.weight.mul(extra.coefficient).mul(extension * sign * trace);
      for (const { point, coefficient } of outerTorusMatches(blocks, cycles, budget)) {
        if (++terms > budget) {
          throw new RangeError('Outer orthogonal expression exceeds maximumTerms');
        }
        const argument = orthogonalCharacterArguments(factors, cycles, point, data.elements);
        if (averages) {
          const fixed = cycles.filter((_, i) => point[i].expression.kind === 'constant');
          averages.add(argument, fixed, coefficient, weight);
        } else {
          sums.add(argument, coefficient, weight);
        }
      }
    }
  }
  averages?.collect(sums);
  return sums.finish();
}
