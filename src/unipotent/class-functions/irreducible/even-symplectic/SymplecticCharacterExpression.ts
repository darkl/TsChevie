import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  prepareSymplecticValueClass,
  specializeSymplecticValueClass,
  type PreparedSymplecticValueClass,
} from '../SymplecticValueForms.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type {
  SymplecticJordanValueParameter,
  SymplecticJordanValueData,
} from '../odd-symplectic/OddTypes.js';
import { dualCharacterDomain } from './DualCharacterDomain.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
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
  const branch: { characteristic?: 0 | 2; multiplierCharacter?: string } = {};
  if (input.multiplierCharacter !== undefined) {
    branch.multiplierCharacter = input.multiplierCharacter;
  }
  if (input.characteristic !== undefined) {
    branch.characteristic = input.characteristic;
  }
  return Object.freeze({
    ...branch,
    residual: Object.freeze({ ...residual }),
    factors: Object.freeze(factors),
  });
}

/**
 * Exact ordinary irreducible values in the Levi-centralizer series of split Sp and odd-characteristic GSp and PGSp.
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
  readonly selfDualUnipotentOrbit?: NonNullable<
    SymplecticJordanValueData['selfDualUnipotentOrbit']
  >;
  readonly projectiveParameter?: NonNullable<SymplecticJordanValueData['projectiveParameter']>;
  readonly classInfo?: NonNullable<SymplecticJordanValueData['classInfo']>;
  private readonly prepared: PreparedSymplecticValueClass;

  /** Build the formula without selecting q, eigenvalues, or residues of the dual characters. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: SymplecticJordanCharacter,
    parameter: SymplecticJordanValueParameter,
    maximumTerms: number = 100_000,
  ) {
    const characteristic = character.characteristic ?? 2;
    this.prepared = prepareSymplecticValueClass(input, parameter, { characteristic });
    const { form, data, projective } = this.prepared;
    if (data.selfDualUnipotentOrbit !== undefined) {
      this.selfDualUnipotentOrbit = data.selfDualUnipotentOrbit;
    }
    if (projective !== undefined) {
      this.projectiveParameter = projective.parameter;
      this.classInfo = projective.classInfo;
    }
    const { group } = form;
    if (form.coset !== undefined) {
      this.coset = form.coset;
    }
    if (form.similitude && characteristic === 2) {
      throw new RangeError('This reduction requires the split symplectic isometry lattice');
    }
    const normalized = normalizeCharacter(character, group.semisimpleRank);
    const residual = normalized.residual ?? { rank: 0, characterIndex: 0 };
    const domain = dualCharacterDomain(form, normalized);
    this.characterCoordinates = domain.coordinates;
    this.characterConditions = domain.conditions;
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
          data.multiplier,
          normalized.multiplierCharacter !== undefined,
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
    this.degree = polynomialCombination([[levi.inducedDegrees[source], sign]]);
    let kind: 'characteristic-not' | 'characteristic-is' = 'characteristic-not';
    if (characteristic === 2) {
      kind = 'characteristic-is';
    }
    this.conditions = Object.freeze([
      Object.freeze({
        kind,
        prime: 2,
      } as const),
      ...data.conditions,
    ]);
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

  /** Choose a compatible prime-power field and calibrated character residues after constructing the formula. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedSymplecticCharacterExpression {
    if (this.prepared.projective !== undefined) {
      specializeSymplecticValueClass(this.prepared, options);
    }
    return specializeEvenCharacter(this, this.prepared.data.elements, options);
  }
}

/**
 * Compute actual irreducible values for an arbitrary supplied Jordan class of Sp_(2n), GSp or PGSp.
 * Character coordinates are central determinant characters of its rational dual Levi.
 * Use characteristic 0 for odd fields. PGSp additionally requires scalar-trivial pullback.
 * @throws RangeError for unsupported lattices, invalid Jordan data or exceeded term budgets.
 */
export function symplecticCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: SymplecticJordanCharacter,
  parameter: SymplecticJordanValueParameter,
  maximumTerms: number = 100_000,
): SymplecticCharacterExpression {
  return new SymplecticCharacterExpression(input, character, parameter, maximumTerms);
}
