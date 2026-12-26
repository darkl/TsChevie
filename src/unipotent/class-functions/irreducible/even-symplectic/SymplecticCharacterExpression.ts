import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  prepareSymplecticValueClass,
  type PreparedSymplecticValueClass,
} from '../SymplecticValueForms.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type {
  SymplecticJordanValueParameter,
  SymplecticJordanValueData,
} from '../odd-symplectic/OddTypes.js';
import { q, ONE } from '../../../../algebra/LaurentPolynomial.js';
import { classicalDOrderProduct } from '../../../type-d/ClassicalDProducts.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import {
  orthogonalCharacterPhase,
  orthogonalExpansion,
  phaseKey,
  withOrthogonalCycles,
} from '../odd-symplectic/OrthogonalSeries.js';
import { nonuniformSimilitude } from '../odd-symplectic/SimilitudeSeries.js';
import { dualCharacterDomain, symplecticLeviSign } from './DualCharacterDomain.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import { evenSymplecticLevi, evenLeviRow } from './EvenLeviModels.js';
import { ordinaryClassChart, evenMixedPositions } from './EvenMixedPositions.js';
import { evenCharacterExpansions, evenCharacterArguments } from './EvenCharacterExpansion.js';
import { specializeEvenCharacter } from './EvenCharacterSpecialization.js';
import type {
  SymplecticJordanCharacter,
  SymplecticCharacterExpressionData,
  SymplecticCharacterCoordinate,
  SymplecticCharacterCondition,
  SymplecticCharacterTerm,
  SymplecticSquareRestriction,
  SpecializedSymplecticCharacterExpression,
} from './EvenCharacterTypes.js';

export function normalizeCharacter(
  input: SymplecticJordanCharacter,
  rank: number,
): SymplecticJordanCharacter {
  const orthogonal = input.orthogonal;
  if (
    orthogonal &&
    (!Number.isSafeInteger(orthogonal.rank) ||
      orthogonal.rank < 2 ||
      orthogonal.rank > rank ||
      (orthogonal.sign !== 1 && orthogonal.sign !== -1) ||
      !Number.isSafeInteger(orthogonal.characterIndex) ||
      orthogonal.characterIndex < 0)
  ) {
    throw new RangeError(
      'A dual orthogonal block needs rank at least two, Witt sign and a valid unipotent row',
    );
  }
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
      residual.rank + (orthogonal?.rank ?? 0),
    ) !== rank
  ) {
    throw new RangeError('Jordan character factors must fill the ambient symplectic rank');
  }
  const branch: { characteristic?: 0 | 2; multiplierCharacter?: string; descent?: 'psp' } = {};
  if (input.descent !== undefined) {
    branch.descent = input.descent;
  }
  if (input.multiplierCharacter !== undefined) {
    branch.multiplierCharacter = input.multiplierCharacter;
  }
  if (input.characteristic !== undefined) {
    branch.characteristic = input.characteristic;
  }
  const extra: { orthogonal?: NonNullable<SymplecticJordanCharacter['orthogonal']> } = {};
  if (orthogonal) {
    extra.orthogonal = Object.freeze({ ...orthogonal });
  }
  return Object.freeze({
    ...branch,
    ...extra,
    residual: Object.freeze({ ...residual }),
    factors: Object.freeze(factors),
  });
}

/**
 * Exact ordinary values for all even-field symplectic series, odd-field Levi series
 * and supported orthogonal factors in the dual of odd GSp and PGSp.
 * For Levi centralizers use epsilon_G epsilon_M R_M^G(lambda tensor rho), under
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
  /** For a nonuniform D factor, apply the residue terms on square multipliers only. */
  readonly squareRestriction?: SymplecticSquareRestriction;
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
    const normalized = normalizeCharacter(character, group.semisimpleRank);
    const residual = normalized.residual ?? { rank: 0, characterIndex: 0 };
    const domain = dualCharacterDomain(form, normalized);
    this.characterCoordinates = domain.coordinates;
    this.characterConditions = domain.conditions;
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const orthogonal = normalized.orthogonal;
    const rank = group.semisimpleRank - (orthogonal?.rank ?? 0);
    const leviSign = BigInt(symplecticLeviSign(normalized.factors));
    const sign = leviSign * BigInt(orthogonal?.sign ?? 1);
    let degree: SymplecticCharacterExpressionData['degree'] = ONE;
    if (rank > 0) {
      const levi = evenSymplecticLevi(
        rank,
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
      degree = polynomialCombination([[levi.inducedDegrees[source], leviSign]]);
    }
    const projection = orthogonal && orthogonalExpansion(orthogonal);
    if (orthogonal && projection) {
      let index = ONE;
      for (let i = rank + 1; i <= group.semisimpleRank; i++) {
        index = index.mul(q.pow(2 * i).sub(1));
      }
      degree = valueProduct([
        degree,
        index.divExact(classicalDOrderProduct(orthogonal.rank, orthogonal.sign === -1)),
        projection.degree,
      ]);
    }
    this.group = group;
    this.character = normalized;
    this.parameter = data.parameter;
    this.degree = degree;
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
    if (projection?.kind === 'nonuniform') {
      const pair = nonuniformSimilitude(this.prepared, normalized, projection.symbol, budget);
      this.squareRestriction = pair.squareRestriction;
      this.terms = pair.terms;
      Object.freeze(this);
      return;
    }
    const { blocks: classBlocks, determinantMultiplier } = ordinaryClassChart(this.prepared);
    const terms = new Map<
      string,
      {
        argument: SymplecticCharacterTerm['theta']['argument'];
        values: (readonly [SymplecticCharacterTerm['coefficient'], Rational])[];
        phase: SymplecticCharacterTerm['orthogonalPhase'];
      }
    >();
    const base = evenCharacterExpansions(normalized.factors, budget);
    for (const expansion of withOrthogonalCycles(base, projection?.terms, budget)) {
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
          determinantMultiplier,
        );
        let phase: SymplecticCharacterTerm['orthogonalPhase'];
        let key = argument.map(expressionKey).join('|');
        if (orthogonal) {
          phase = orthogonalCharacterPhase(orthogonal, expansion, position.point, data.multiplier);
          key += phaseKey(phase);
        }
        let term = terms.get(key);
        if (term === undefined) {
          if (terms.size >= budget) {
            throw new RangeError('Mixed character expression exceeds maximumTerms');
          }
          term = { argument, values: [], phase };
          terms.set(key, term);
        }
        term.values.push([position.coefficient, expansion.coefficient.mul(sign)]);
      }
    }
    this.terms = Object.freeze(
      [...terms.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .flatMap(([, term]) => {
          const coefficient = polynomialCombination(term.values);
          if (coefficient.isZero) {
            return [];
          }
          const extra: { orthogonalPhase?: NonNullable<typeof term.phase> } = {};
          if (term.phase !== undefined && term.phase.length > 0) {
            extra.orthogonalPhase = term.phase;
          }
          return [
            Object.freeze({
              coefficient,
              ...extra,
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
    return specializeEvenCharacter(this, this.prepared, options);
  }
}

/**
 * Compute actual irreducible values for an arbitrary supplied Jordan class of Sp_(2n), GSp or PGSp.
 * Free parameters select determinant and multiplier characters. An orthogonal row adds fixed character powers.
 * For every odd q, nonuniform orthogonal factors vanish off the square
 * coset and use the sum of the two ordered Sp rows on the square coset.
 * In characteristic two the determinants act on g/sqrt(mu) and the optional
 * last coordinate acts on mu. Use characteristic 0 for odd fields.
 * PGSp additionally requires scalar-trivial pullback.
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
