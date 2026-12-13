import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { Rational } from '../../../../algebra/Rational.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { signedCycleFrame } from '../../symbolic/signed-cycles/SignedCycleFrame.js';
import { symplecticSemisimpleClassData } from '../../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import { evenSymplecticLevi, evenLeviRow } from './EvenLeviModels.js';
import { evenClassBlocks, evenMixedPositions } from './EvenMixedPositions.js';
import { evenCharacterExpansions, evenCharacterArguments } from './EvenCharacterExpansion.js';
import { specializeEvenCharacter } from './EvenCharacterSpecialization.js';
import type {
  SymplecticJordanCharacter,
  SymplecticCharacterExpressionData,
  SymplecticCharacterCoordinate,
  SymplecticCharacterCondition,
  SymplecticCharacterTerm,
  SpecializedSymplecticCharacterExpression,
} from './EvenCharacterTypes.js';

function normalizeCharacter(
  input: SymplecticJordanCharacter,
  rank: number,
): SymplecticJordanCharacter {
  const residual = input.residual ?? { rank: 0, characterIndex: 0 };
  if (
    !Number.isSafeInteger(residual.rank) ||
    residual.rank < 0 ||
    !Number.isSafeInteger(residual.characterIndex) ||
    residual.characterIndex < 0
  ) {
    throw new RangeError(
      'Residual rank and unipotent character index must be nonnegative integers',
    );
  }
  if (
    residual.rank > 0 &&
    unipotentCharacters(rootdatum('sp', 2 * residual.rank)).characters[residual.characterIndex] ===
      undefined
  ) {
    throw new RangeError('Invalid residual symplectic unipotent character index');
  }
  if (residual.rank === 0 && residual.characterIndex !== 0) {
    throw new RangeError('Rank zero has only the trivial residual character');
  }
  const names = new Set<string>();
  const factors = input.factors.map((factor) => {
    if (
      !Number.isSafeInteger(factor.degree) ||
      factor.degree < 1 ||
      (factor.sign !== 1 && factor.sign !== -1) ||
      !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(factor.character) ||
      names.has(factor.character) ||
      factor.partition.length === 0 ||
      factor.partition.some((part) => !Number.isSafeInteger(part) || part < 1)
    ) {
      throw new RangeError(
        'Character factors require distinct names, positive degrees and partitions, and a cycle sign',
      );
    }
    names.add(factor.character);
    return Object.freeze({
      ...factor,
      partition: Object.freeze([...factor.partition].sort((a, b) => b - a)),
    });
  });
  if (
    factors.reduce(
      (sum, factor) => sum + factor.degree * factor.partition.reduce((a, b) => a + b, 0),
      residual.rank,
    ) !== rank
  ) {
    throw new RangeError('Jordan character factors must fill the ambient symplectic rank');
  }
  return Object.freeze({
    residual: Object.freeze({ ...residual }),
    factors: Object.freeze(factors),
  });
}

/**
 * Exact ordinary irreducible values in every Lusztig series of split Sp in p=2.
 * The Jordan parameter is epsilon_G epsilon_M R_M^G(lambda tensor rho), under
 * the recorded full dual orbit conditions. The class side accepts the existing
 * arbitrary-rank symplectic Jordan parameters, including rational unipotent labels.
 */
export class SymplecticCharacterExpression implements SymplecticCharacterExpressionData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: SymplecticJordanCharacter;
  readonly parameter: SymplecticSemisimpleCycleParameter;
  readonly degree: SymplecticCharacterExpressionData['degree'];
  readonly characterCoordinates: readonly SymplecticCharacterCoordinate[];
  readonly characterConditions: readonly SymplecticCharacterCondition[];
  readonly conditions: SymplecticCharacterExpressionData['conditions'];
  readonly terms: readonly SymplecticCharacterTerm[];
  private readonly elements: readonly SymbolicElement[];

  /** Build the formula without selecting q, eigenvalues, or residues of the dual characters. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: SymplecticJordanCharacter,
    parameter: SymplecticSemisimpleCycleParameter,
    maximumTerms: number = 100_000,
  ) {
    let group: RootDatum;
    if (input instanceof RootDatumCoset) {
      group = input.W;
      this.coset = input;
    } else {
      group = input;
    }
    const frame = signedCycleFrame(group, this.coset, 'C');
    if (frame.similitude) {
      throw new RangeError('This reduction requires the split symplectic isometry lattice');
    }
    const normalized = normalizeCharacter(character, group.semisimpleRank);
    const residual = normalized.residual ?? { rank: 0, characterIndex: 0 };
    const blocks = (parameter.selfDualBlocks ?? []).map((block) => ({
      ...block,
      unipotentClass: block.unipotentClass ?? {
        characteristic: 2 as const,
        label: '1'.repeat(2 * block.rank),
      },
    }));
    const data = symplecticSemisimpleClassData(frame, group.semisimpleRank, {
      ...parameter,
      selfDualBlocks: blocks,
    });
    const classBlocks = evenClassBlocks(data);
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    let sign = 1n;
    const leviSplitRank = normalized.factors.reduce((sum, factor) => {
      const size = factor.partition.reduce((a, b) => a + b, 0);
      if (factor.sign === 1) {
        return sum + size;
      }
      return sum + Math.floor(size / 2);
    }, residual.rank);
    if ((group.semisimpleRank - leviSplitRank) % 2 !== 0) {
      sign = -1n;
    }
    const levi = evenSymplecticLevi(
      group.semisimpleRank,
      residual.rank,
      normalized.factors.map((factor) => ({
        size: factor.partition.reduce((a, b) => a + b, 0),
        degree: factor.degree,
        sign: factor.sign,
      })),
    );
    const source = evenLeviRow(
      levi,
      residual.rank,
      residual.characterIndex,
      normalized.factors.map((factor) => factor.partition),
    );
    const terms = new Map<
      string,
      {
        argument: SymplecticCharacterTerm['theta']['argument'];
        values: (readonly [SymplecticCharacterTerm['coefficient'], Rational])[];
      }
    >();
    for (const expansion of evenCharacterExpansions(normalized.factors, budget)) {
      for (const position of evenMixedPositions(
        classBlocks,
        expansion.cycles,
        residual.rank,
        residual.characterIndex,
        budget,
      )) {
        const argument = evenCharacterArguments(
          normalized.factors,
          expansion.cycles,
          position.point,
        );
        const key = argument.map(expressionKey).join('|');
        let term = terms.get(key);
        if (term === undefined) {
          if (terms.size >= budget) {
            throw new RangeError('Mixed character expression exceeds maximumTerms');
          }
          term = { argument, values: [] };
          terms.set(key, term);
        }
        term.values.push([position.coefficient, expansion.coefficient.mul(sign)]);
      }
    }
    this.group = group;
    this.character = normalized;
    this.parameter = data.parameter;
    this.elements = data.elements;
    this.degree = polynomialCombination([[levi.inducedDegrees[source], sign]]);
    this.conditions = Object.freeze([
      Object.freeze({ kind: 'characteristic-is', prime: 2 } as const),
      ...data.conditions,
    ]);
    this.characterCoordinates = Object.freeze(
      normalized.factors.map((factor) =>
        Object.freeze({
          name: factor.character,
          degree: factor.degree,
          sign: factor.sign,
          modulus: q.pow(factor.degree).sub(factor.sign),
        }),
      ),
    );
    const conditions: SymplecticCharacterCondition[] = this.characterCoordinates.map(
      (coordinate, i) =>
        Object.freeze({
          kind: 'full-reciprocal-orbit',
          coordinate: i,
          degree: coordinate.degree,
          sign: coordinate.sign,
        }),
    );
    for (let left = 0; left < normalized.factors.length; left++) {
      for (let right = left + 1; right < normalized.factors.length; right++) {
        if (
          normalized.factors[left].degree === normalized.factors[right].degree &&
          normalized.factors[left].sign === normalized.factors[right].sign
        ) {
          conditions.push(Object.freeze({ kind: 'distinct-dual-orbits', left, right }));
        }
      }
    }
    this.characterConditions = Object.freeze(conditions);
    this.terms = Object.freeze(
      [...terms.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .flatMap(([, term]) => {
          const coefficient = polynomialCombination(term.values);
          if (coefficient.isZero) {
            return [];
          }
          return [
            Object.freeze({
              coefficient,
              theta: Object.freeze({ kind: 'theta' as const, argument: term.argument }),
            }),
          ];
        }),
    );
    Object.freeze(this);
  }

  /** Choose an even prime-power field and calibrated character residues after constructing the formula. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedSymplecticCharacterExpression {
    return specializeEvenCharacter(this, this.elements, options);
  }
}

/**
 * Compute actual irreducible values for an arbitrary supplied Jordan class of Sp_(2n) in p=2.
 * Character coordinates are central determinant characters of its rational dual Levi.
 * Their full reciprocal and disjoint orbit conditions ensure irreducibility.
 * @throws RangeError for unsupported lattices, invalid Jordan data or exceeded term budgets.
 */
export function symplecticCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: SymplecticJordanCharacter,
  parameter: SymplecticSemisimpleCycleParameter,
  maximumTerms: number = 100_000,
): SymplecticCharacterExpression {
  return new SymplecticCharacterExpression(input, character, parameter, maximumTerms);
}
