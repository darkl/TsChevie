import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { multiplierBranch, type PreparedSymplecticValueClass } from '../SymplecticValueForms.js';
import { orthogonalScalarExponent } from '../even-symplectic/DualCharacterDomain.js';
import type {
  OrthogonalCharacterPower,
  SymplecticCharacterTerm,
  SymplecticJordanCharacter,
  SymplecticSquareRestriction,
} from '../even-symplectic/EvenCharacterTypes.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { involutionFourierSum } from './InvolutionFourier.js';
import { jordanFourierSymbol } from './JordanCharacters.js';

function positiveSymbol(rank: number, index: number): ClassicalSymbol {
  if (rank === 0) {
    return new ClassicalSymbol([[0], []]);
  }
  const row = unipotentCharacters(rootdatum('sp', 2 * rank)).characters[index];
  if (row.parameter.kind !== 'symbol' && row.parameter.kind !== 'partition') {
    throw new Error('Expected a symplectic unipotent symbol');
  }
  return jordanFourierSymbol({ ...row, parameter: row.parameter }, rank);
}

/**
 * Write g = c h with c² = μ and h in Sp. The free determinant arguments
 * already include the central scalar. For each quadratic power on x/c
 * subtract its exponent from the orthogonal scalar weight on c.
 */
function scalarPhase(
  { data }: PreparedSymplecticValueClass,
  offset: ValuePolynomial,
  powers: readonly OrthogonalCharacterPower[],
  residue: 1 | 3,
): Pick<SymplecticCharacterTerm, 'orthogonalPhase'> {
  const corrections: [ValuePolynomial, number][] = [[offset, 1]];
  for (const p of powers) {
    corrections.push([p.exponent, -1]);
  }
  let exponent = polynomialCombination(corrections);
  const root = data.parameter.selfDualBlocks?.[0]?.element.expression;
  const argument = root ?? data.multiplier.expression;
  if (!root) {
    // With no self-dual support both ordered defects are minimal. The
    // signed cycles on the negative side have product equal to its Witt
    // sign, so the remaining power of c descends to a power of μ.
    if (exponent.evaluate(residue).toBigInt() % 2n !== 0n) {
      throw new Error('Orthogonal phase depends on the choice of a multiplier root');
    }
    const value = rationalValue(exponent);
    exponent = new RationalLaurentPolynomial(value.numerator, 2n * value.denominator);
  }
  if (!exponent.isZero && !(argument.kind === 'constant' && argument.value === 1)) {
    return { orthogonalPhase: Object.freeze([...powers, Object.freeze({ argument, exponent })]) };
  }
  if (powers.length === 0) {
    return {};
  }
  return { orthogonalPhase: powers };
}

/**
 * A nonuniform D symbol is nondegenerate. By the regular-embedding
 * stabilizer rule (Li, arXiv:2005.03916, Remark 2.4), the row is fixed by
 * the quadratic multiplier twist. Clifford theory gives zero off the square
 * coset and the two ordered Sp rows on it, times the central character.
 */
export function nonuniformSimilitude(
  prepared: PreparedSymplecticValueClass,
  character: SymplecticJordanCharacter,
  negative: ClassicalSymbol,
  budget: number,
): {
  readonly terms: readonly SymplecticCharacterTerm[];
  readonly squareRestriction: SymplecticSquareRestriction;
} {
  const { data, form } = prepared;
  const block = character.orthogonal;
  if (
    !block ||
    !form.similitude ||
    negative.degeneracy !== undefined ||
    negative.defect % 4 !== 1 - block.sign
  ) {
    throw new Error('Expected a nondegenerate orthogonal symbol in its rational Witt form');
  }
  const residual = character.residual ?? { rank: 0, characterIndex: 0 };
  const squareRestriction = Object.freeze({
    multiplierSquareClass: multiplierBranch(prepared),
    // In GSp, Jordan torus multiplicities distinguish the unordered label.
    // Prime-degree Glauberman descent preserves this row and its scalar
    // phase. The two ordered Sp constituents need not be distinguished.
    qGreaterThan: 0,
  });
  if (squareRestriction.multiplierSquareClass === 'nonsquare') {
    return { squareRestriction, terms: Object.freeze([]) };
  }
  const positive = positiveSymbol(residual.rank, residual.characterIndex);
  const offset = orthogonalScalarExponent(block);
  let mode: 'pair' | 'pair-with-multiplier' = 'pair';
  if (character.multiplierCharacter !== undefined) {
    mode = 'pair-with-multiplier';
  }
  const { values } = involutionFourierSum(
    data,
    form.group.semisimpleRank,
    positive,
    negative.rows,
    character.factors,
    budget,
    mode,
  );
  const terms: SymplecticCharacterTerm[] = [];
  for (const [i, map] of values.entries()) {
    const qMod4 = ([1, 3] as const)[i];
    for (const term of map.values()) {
      if (term.coefficient.isZero) {
        continue;
      }
      terms.push(
        Object.freeze({
          qMod4,
          theta: term.theta,
          coefficient: term.coefficient.toRationalPolynomial(),
          ...scalarPhase(prepared, offset, term.orthogonalPhase ?? [], qMod4),
        }),
      );
    }
  }
  return { squareRestriction, terms: Object.freeze(terms) };
}
