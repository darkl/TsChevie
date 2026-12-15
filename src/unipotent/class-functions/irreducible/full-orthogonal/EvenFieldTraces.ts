import { Rational } from '../../../../algebra/Rational.js';
import { lineRow, outerLineTerms } from './SingularLines.js';
import { ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { selectOrthogonalBlock } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalMatchingBlock } from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import {
  signedBlockMatches,
  type SignedMatchingBlock,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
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

// A symmetry has fixed connected group of type B/C on the polar
// quotient. At a cyclic outer unipotent every twisted torus gives 1.
function foldedBlock(data: EvenFieldData): SignedMatchingBlock {
  const capacity = data.fixedRank - 1;
  if (data.shape === 'reflection') {
    return orthogonalMatchingBlock(selectOrthogonalBlock(capacity), 1);
  }
  return {
    capacity,
    phases: [symbolicConstant(1)],
    relativeCycle: (c) => c,
    greenValue: () => ONE,
  };
}

/** Twisted uniform projection with trivial or Steinberg fixed dual label. */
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
  if (!steinberg && !degree.equals(1)) {
    const line = lineRow(residual);
    if (line && factors.length === 0) {
      return outerLineTerms(data, extension, budget, line);
    }
    throw new RangeError(
      'Characteristic-two outer traces require a trivial or Steinberg fixed dual label',
    );
  }
  if (data.shape === 'other') {
    if (factors.length === 0) {
      const terms = new OrthogonalCharacterTerms();
      if (!steinberg) {
        terms.add([], ONE, new Rational(extension));
      }
      return terms.finish();
    }
    if (
      !steinberg &&
      factors.length === 1 &&
      factors[0].degree === 1 &&
      factors[0].partition[0] === 1 &&
      factors[0].partition.length === 1
    ) {
      return outerLineTerms(data, extension, budget, factors[0].sign);
    }
    throw new RangeError('The twisted Green trace on these fixed summands is not implemented');
  }
  const blocks = [...data.linear, foldedBlock(data)];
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
    let determinant = 1;
    if (steinberg) {
      determinant = (-1) ** (rank - 1 - core.cycles.filter((c) => c.sign === 1).length);
    }
    for (const extra of free) {
      const cycles = [...core.cycles, ...extra.cycles];
      const target = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
      const weight = core.weight.mul(extra.coefficient).mul(extension * sign * determinant);
      for (const { point, coefficient } of signedBlockMatches(blocks, target, budget)) {
        if (++terms > budget) {
          throw new RangeError('Outer orthogonal expression exceeds maximumTerms');
        }
        sums.add(
          orthogonalCharacterArguments(factors, cycles, point, data.elements),
          coefficient,
          weight,
        );
      }
    }
  }
  return sums.finish();
}
