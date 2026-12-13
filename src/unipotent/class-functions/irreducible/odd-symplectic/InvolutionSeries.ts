import {
  CyclotomicHalfPolynomial,
  type CyclotomicRadicalValue,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  ClassicalSymbol,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { expressionKey, thetaExpression } from '../../symbolic/SymbolicElementArithmetic.js';
import { symplecticIdentityGreenDegree } from '../../symbolic/symplectic/SymplecticGreen.js';
import {
  prepareSymplecticValueClass,
  specializeSymplecticValueClass,
} from '../SymplecticValueForms.js';
import { dualCharacterDomain, symplecticLeviSign } from '../even-symplectic/DualCharacterDomain.js';
import {
  evenCharacterArguments,
  evenCharacterExpansions,
} from '../even-symplectic/EvenCharacterExpansion.js';
import {
  characterExponents,
  characterTermPhase,
} from '../even-symplectic/EvenCharacterSpecialization.js';
import type {
  SymplecticCharacterFactor,
  SymplecticCharacterTerm,
  SymplecticCharacterExpressionData,
} from '../even-symplectic/EvenCharacterTypes.js';
import { evenClassBlocks, mixedTorusPositions } from '../even-symplectic/EvenMixedPositions.js';
import { normalizeCharacter } from '../even-symplectic/SymplecticCharacterExpression.js';
import { phaseKey } from './OrthogonalSeries.js';
import { orderedSymbolTerms } from './OrderedSymbolExpansion.js';
import {
  localPositionValue,
  quadraticAssignments,
  residualSize,
  seedCoefficient,
  supportIndices,
} from './InvolutionSeriesPositions.js';

/** Ordinary Sp character with a nonzero dual −1 space, in Waldspurger's ordered symbol convention. */
export interface SymplecticInvolutionSeriesCharacter {
  /** Odd-defect symbol for the dual +1 space. Omit for rank zero. */
  readonly positive?: ClassicalSymbol;
  /** Two increasing beta sets for the dual −1 space. Order distinguishes diagonal conjugates. */
  readonly negative: SymbolRows;
  /** Other, mutually disjoint reciprocal dual orbits, with their GL or U partitions. */
  readonly factors: readonly SymplecticCharacterFactor[];
  /** Require scalar-triviality on the lift to Sp when specializing. */
  readonly descent?: 'psp';
}

/** An exact Gauss-polynomial coefficient times fixed quadratic powers and the free determinant arguments. */
export interface SymplecticInvolutionSeriesTerm
  extends Omit<SymplecticCharacterTerm, 'coefficient'> {
  readonly coefficient: CyclotomicHalfPolynomial;
}

/** Field residue, central sign of the core, and the actual constituent's symbolic terms. */
export interface SymplecticInvolutionSeriesBranch {
  readonly qMod4: 1 | 3;
  /** Multiply by (−1) to the weighted sum of determinant exponents for the full central sign. */
  readonly coreCentralSign: 1 | -1;
  readonly terms: readonly SymplecticInvolutionSeriesTerm[];
}

/** Exact character formula with independent class, character and theorem domains. */
export interface SymplecticInvolutionSeriesExpression
  extends Pick<
    SymplecticCharacterExpressionData,
    | 'group'
    | 'coset'
    | 'parameter'
    | 'conditions'
    | 'characterCoordinates'
    | 'characterConditions'
    | 'degree'
  > {
  readonly character: SymplecticInvolutionSeriesCharacter;
  /** Exclusive lower bound on odd q for the chosen core, separate from class existence. */
  readonly qGreaterThan: number;
  readonly branches: readonly SymplecticInvolutionSeriesBranch[];
  /** Check the comparison range, orbit, class and descent before evaluating exactly. */
  specialize(options: DeligneLusztigExpressionSpecialization): {
    readonly fieldSize: bigint;
    readonly degree: bigint;
    readonly value: CyclotomicRadicalValue;
  };
}

/**
 * Evaluate one individual Sp character or its PSp descent at a marked Jordan class.
 * The character's involution core and the element's semisimple part are independent.
 * The Fourier normalization uses Waldspurger §§2.1, 3.10, 4.11, 5.1 and 13.2,
 * with positive real or positive imaginary sqrt(κ(−1)q) on the split IC frame.
 * The odd field must satisfy q > twice the core rank. The Weil API also
 * covers smaller odd fields for its four constituents.
 */
export function symplecticInvolutionSeriesExpression(
  input: RootDatum | RootDatumCoset,
  character: SymplecticInvolutionSeriesCharacter,
  parameter: SymplecticSemisimpleCycleParameter,
  maximumTerms: number = 100_000,
): SymplecticInvolutionSeriesExpression {
  const prepared = prepareSymplecticValueClass(input, parameter, { characteristic: 0 });
  const { form, data } = prepared;
  if (form.kind !== 'sp' || (character.descent !== undefined && character.descent !== 'psp')) {
    throw new RangeError('Choose an Sp lift, optionally with PSp descent');
  }
  const rank = form.group.semisimpleRank;
  const positive = character.positive ?? new ClassicalSymbol([[0], []]);
  const orthogonal = new ClassicalSymbol(character.negative);
  if (
    !(positive instanceof ClassicalSymbol) ||
    positive.defect % 2 !== 1 ||
    orthogonal.defect % 2 !== 0 ||
    orthogonal.rank === 0
  ) {
    throw new RangeError(
      'Use an odd-defect positive symbol and a nonzero negative symbol of even defect',
    );
  }
  const coreRank = positive.rank + orthogonal.rank;
  const qGreaterThan = 2 * coreRank;
  const negative: SymbolRows = Object.freeze([
    Object.freeze([...character.negative[0]]),
    Object.freeze([...character.negative[1]]),
  ]);
  const { factors } = normalizeCharacter(
    { characteristic: 0, factors: character.factors },
    rank - coreRank,
  );
  const descent: { descent?: 'psp' } = {};
  if (character.descent !== undefined) {
    descent.descent = character.descent;
  }
  const selection = Object.freeze({
    positive,
    negative,
    factors,
    ...descent,
  });
  const domain = dualCharacterDomain(form, { characteristic: 0, factors });
  const weights = factors.map((f) => f.partition.reduce((sum, p) => sum + p, 0));
  const leviSign = symplecticLeviSign(factors);
  const budget = enumerationBudget(maximumTerms, 'maximumTerms');
  const blocks = evenClassBlocks(data);
  const powers = quadraticAssignments(data, blocks);
  const outer = evenCharacterExpansions(factors, budget);
  const zero = CyclotomicHalfPolynomial.of(ZERO);
  const values = ([1, 3] as const).map(() => new Map<string, SymplecticInvolutionSeriesTerm>());
  const degrees: [LaurentPolynomial, Rational][] = [];
  let count = 0;
  for (const term of orderedSymbolTerms(positive, negative, budget)) {
    const residual = residualSize(term);
    const indices = supportIndices(blocks, term);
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
      if (residual === 0) {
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
          false,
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
  const degree: ValuePolynomial = polynomialCombination(degrees);
  const branches = Object.freeze(
    ([1, 3] as const).map((qMod4, i): SymplecticInvolutionSeriesBranch => {
      const sign = ([1, -1] as const)[(orthogonal.defect / 2 + i * orthogonal.rank) % 2];
      const terms = [...values[i].values()]
        .filter((t) => !t.coefficient.isZero)
        .map((t) => Object.freeze(t));
      return Object.freeze({
        qMod4,
        coreCentralSign: sign,
        terms: Object.freeze(terms),
      });
    }),
  );
  const characterData = {
    character: selection,
    characterCoordinates: domain.coordinates,
    characterConditions: domain.conditions,
  };
  const specialize: SymplecticInvolutionSeriesExpression['specialize'] = (options) => {
    const { q, values: marks } = specializeSymplecticValueClass(prepared, options);
    if (q <= BigInt(qGreaterThan)) {
      throw new RangeError('The involution series requires q > ' + qGreaterThan);
    }
    const branch = branches[Number(q % 4n === 3n)];
    const exponents = characterExponents(characterData, q, options);
    const parity = weights.reduce((sum, w, i) => sum + BigInt(w) * exponents[i], 0n);
    if (
      selection.descent === 'psp' &&
      branch.coreCentralSign !== (-1) ** Number(parity % 2n !== 0n)
    ) {
      throw new RangeError('The character must be trivial on the center to descend to PSp');
    }
    const value = branch.terms.reduce(
      (sum, t) => sum.add(t.coefficient.scale(characterTermPhase(t, q, marks, exponents))),
      zero,
    );
    return Object.freeze({
      fieldSize: q,
      degree: degree.evaluate(q).toBigInt(),
      value: value.evaluate(q),
    });
  };
  const frame: { coset?: RootDatumCoset } = {};
  if (form.coset !== undefined) {
    frame.coset = form.coset;
  }
  return Object.freeze({
    group: form.group,
    ...frame,
    parameter: data.parameter,
    ...characterData,
    qGreaterThan,
    degree,
    branches,
    conditions: Object.freeze([
      Object.freeze({ kind: 'characteristic-not', prime: 2 } as const),
      ...data.conditions,
    ]),
    specialize,
  });
}
