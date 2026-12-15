import { CharacteristicTwoOrthogonalCharacterExpression } from '../../catalogs/orthogonal/CharacteristicTwoCharacters.js';
import type {
  EvenOrthogonalCharacteristicTwoCharacter,
  EvenOrthogonalCharacteristicTwoParameter,
} from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import { OddOrthogonalPolarExpression } from './PolarOrthogonalExpression.js';
import type {
  OddOrthogonalPolarCharacter,
  OddOrthogonalPolarParameter,
} from './PolarOrthogonalTypes.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { rationalValue } from '../even-symplectic/EvenPolynomials.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  evenCharacterArguments,
  evenCharacterExpansions,
} from '../even-symplectic/EvenCharacterExpansion.js';
import { orthogonalTraceMatches } from './OrthogonalTraceMatches.js';
import type { SignedCycleMatch } from '../../symbolic/signed-cycles/SignedCycleData.js';
import { orthogonalPairedExpansion } from './OrthogonalPairedExpansion.js';
import { orthogonalCoreExpansion } from './OrthogonalCoreExpansion.js';
import {
  characterExponents,
  characterTermPhase,
} from '../even-symplectic/EvenCharacterSpecialization.js';
import { oddOrthogonalExpressionData } from '../../symbolic/orthogonal/OddOrthogonalCycles.js';
import { evenOrthogonalExpressionData } from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import {
  elementRecord,
  elementPower,
  expressionKey,
  thetaExpression,
} from '../../symbolic/SymbolicElementArithmetic.js';
import type { ConstrainedExpressionData } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import {
  orthogonalCharacterDomain,
  normalizedOrthogonalCharacter,
  orthogonalCharacterDegree,
  orthogonalCharacterCoordinates,
  orthogonalLeviFactors,
} from './OrthogonalCharacterDomain.js';
import { orthogonalDeterminantArgument } from './OrthogonalCharacterArguments.js';
import { orthogonalCharacterWord, orthogonalInductionSign } from './OrthogonalCharacterTori.js';
import { orthogonalSpinorPhase } from './OrthogonalSpinorPhase.js';
import type {
  OrthogonalCharacterExpressionData,
  OrthogonalValueParameter,
  OrthogonalCharacterTerm,
  OrthogonalJordanCharacter,
  SpecializedOrthogonalCharacterExpression,
} from './OrthogonalCharacterTypes.js';

function valueData(
  input: RootDatum | RootDatumCoset,
  parameter: OrthogonalValueParameter,
  word: readonly number[],
  budget: number,
): ConstrainedExpressionData<OrthogonalValueParameter> {
  if (parameter.kind === 'odd-orthogonal') {
    return oddOrthogonalExpressionData(input, word, parameter, budget);
  }
  return evenOrthogonalExpressionData(input, word, parameter, budget);
}

/**
 * Exact ordinary SO irreducibles from a marked dual series, with optional spinor-norm twist.
 * Constructing the expression selects no field or eigenvalues. The formula uses
 * signed Lusztig induction and the existing rational Green and transport providers.
 */
export class OrthogonalCharacterExpression implements OrthogonalCharacterExpressionData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: OrthogonalJordanCharacter;
  readonly parameter: OrthogonalValueParameter;
  readonly degree: OrthogonalCharacterExpressionData['degree'];
  readonly characterCoordinates: OrthogonalCharacterExpressionData['characterCoordinates'];
  readonly characterConditions: OrthogonalCharacterExpressionData['characterConditions'];
  readonly conditions: OrthogonalCharacterExpressionData['conditions'];
  readonly terms: readonly OrthogonalCharacterTerm[];
  private readonly data: ConstrainedExpressionData<OrthogonalValueParameter>;

  /**
   * Preserve the supplied vector lattice, Frobenius and rational Jordan label.
   * @param character Full reciprocal dual primaries and marked fixed spaces. Select the constituent for two nondegenerate even symbols.
   * @param parameter A marked record from oddOrthogonalClassTypes or evenOrthogonalClassTypes.
   * @param maximumTerms Bound on torus expansion and emitted contributions, default 100,000.
   * @throws RangeError for unsupported lattices, fixed dual spaces, invalid labels or term limits.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: OrthogonalJordanCharacter,
    parameter: OrthogonalValueParameter,
    maximumTerms: number = 100_000,
  ) {
    const domain = orthogonalCharacterDomain(input, parameter);
    const normalized = normalizedOrthogonalCharacter(character, domain);
    const factors = orthogonalLeviFactors(normalized);
    const { coordinates, conditions } = orthogonalCharacterCoordinates(normalized);
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const free = evenCharacterExpansions(factors, budget);
    let expand = orthogonalCoreExpansion;
    if (normalized.negative !== undefined) {
      expand = orthogonalPairedExpansion;
    }
    const core = expand(domain, normalized, budget);
    if (core.length * free.length > budget) {
      throw new RangeError('Orthogonal character expansion exceeds maximumTerms');
    }
    const expansions = core.flatMap((c) =>
      free.map((f) => ({
        height: c.height ?? 0,
        defects: c.defects,
        coefficient: c.coefficient.mul(f.coefficient),
        cycles: [...c.cycles, ...f.cycles],
        reverseOrthogonalFrame: c.reverseOrthogonalFrame === true,
      })),
    );
    const sign = orthogonalInductionSign(domain, factors, normalized.residual, normalized.negative);
    const unit = symbolicConstant(1);
    const sums = new Map<
      string,
      {
        argument: OrthogonalCharacterTerm['theta']['argument'];
        coefficient: RationalLaurentPolynomial;
        quadraticMinusOne: boolean;
        orthogonalPhase: NonNullable<OrthogonalCharacterTerm['orthogonalPhase']>;
      }
    >();
    let data: ConstrainedExpressionData<OrthogonalValueParameter> | undefined;
    let count = 0;
    for (const expansion of expansions) {
      let orientation = normalized.orientation ?? 'even';
      if (expansion.reverseOrthogonalFrame) {
        if (orientation === 'even') {
          orientation = 'odd';
        } else {
          orientation = 'even';
        }
      }
      let matches: readonly SignedCycleMatch[];
      if (expansion.height === 0 && !expansion.defects) {
        const word = orthogonalCharacterWord(domain, expansion.cycles, orientation);
        const current = valueData(input, parameter, word, budget);
        data ??= current;
        matches = current.terms.map((term) => ({
          coefficient: term.coefficient,
          point: term.theta.argument.map((argument, i) => {
            const cycle = expansion.cycles[i];
            const degree = cycle.length * (1 + Number(cycle.sign === -1));
            const element = elementRecord(argument, degree, current.elements);
            // Transport the character together with the torus in the other embedding.
            if (orientation === 'odd' && i === 0) {
              return elementPower(element, -1);
            }
            return element;
          }),
        }));
      } else {
        if (data === undefined) {
          throw new Error('An SO row needs a nonempty uniform projection');
        }
        matches = orthogonalTraceMatches(
          domain,
          data.parameter,
          expansion.height,
          expansion.cycles,
          budget,
          expansion.defects,
        );
      }
      const elements = data.elements;
      for (const term of matches) {
        const spinor = orthogonalSpinorPhase(
          data.parameter,
          normalized.spinorTwist === true,
          normalized.negative && expansion.cycles,
          term.point,
        );
        if (++count > budget) {
          throw new RangeError('Ordinary orthogonal expression exceeds maximumTerms');
        }
        const determinants = evenCharacterArguments(
          factors,
          expansion.cycles,
          term.point,
          unit,
          false,
        ).map((v) => orthogonalDeterminantArgument(v, elements));
        const argument = determinants.slice(0, normalized.factors.length);
        const orthogonalPhase = [...spinor.powers];
        if (normalized.negativePlane !== undefined) {
          orthogonalPhase.push(
            Object.freeze({
              argument: determinants[normalized.factors.length],
              exponent: new RationalLaurentPolynomial(q.sub(factors.at(-1)!.sign), 2),
            }),
          );
        }
        const quadraticMinusOne =
          (domain.even && Math.abs(expansion.defects?.[0] ?? expansion.height) % 4 === 2) !==
          spinor.quadraticMinusOne;
        const key = JSON.stringify([
          quadraticMinusOne,
          argument.map(expressionKey),
          orthogonalPhase.map((p) => [expressionKey(p.argument), String(p.exponent)]),
        ]);
        const coefficient = new RationalLaurentPolynomial(
          term.coefficient.mul(expansion.coefficient.numerator * BigInt(sign * spinor.sign)),
          expansion.coefficient.denominator,
        );
        const previous = sums.get(key)?.coefficient;
        let combined = coefficient;
        if (previous !== undefined) {
          combined = rationalValue(
            polynomialCombination([
              [coefficient, 1],
              [previous, 1],
            ]),
          );
        }
        sums.set(key, { argument, coefficient: combined, quadraticMinusOne, orthogonalPhase });
      }
    }
    if (data === undefined) {
      throw new Error('An SO row needs a nonempty uniform projection');
    }
    this.group = domain.group;
    if (domain.coset !== undefined) {
      this.coset = domain.coset;
    }
    this.character = normalized;
    this.parameter = data.parameter;
    this.degree = orthogonalCharacterDegree(normalized, domain);
    this.characterCoordinates = coordinates;
    this.characterConditions = conditions;
    this.conditions = data.conditions;
    this.terms = Object.freeze(
      [...sums.values()]
        .filter((t) => !t.coefficient.isZero)
        .map((t) => {
          let phase: Pick<OrthogonalCharacterTerm, 'orthogonalPhase'> = {};
          if (t.orthogonalPhase.length !== 0) {
            phase = { orthogonalPhase: Object.freeze(t.orthogonalPhase) };
          }
          const term = { ...phase, coefficient: t.coefficient, theta: thetaExpression(t.argument) };
          if (t.quadraticMinusOne) {
            return Object.freeze({ ...term, quadraticMinusOne: true as const });
          }
          return Object.freeze(term);
        }),
    );
    this.data = data;
    Object.freeze(this);
  }

  /** Validate the rational class and the dual character orbits before evaluating exact cyclotomic terms. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    const { q, values } = validatedEigenvalues(this.data.elements, this.conditions, options);
    const exponents = characterExponents(this, q, options);
    let value = CyclotomicNumber.of(0);
    const terms = this.terms.map((term) => {
      const theta = characterTermPhase(term, q, values, exponents);
      let coefficient = Rational.of(term.coefficient.evaluate(q));
      if (term.quadraticMinusOne && q % 4n === 3n) {
        coefficient = coefficient.neg();
      }
      const contribution = theta.mul(coefficient);
      value = value.add(contribution);
      return Object.freeze({ coefficient, theta, contribution });
    });
    return Object.freeze({
      fieldSize: q,
      degree: this.degree.evaluate(q).toBigInt(),
      value,
      terms: Object.freeze(terms),
    });
  }
}

/**
 * Evaluate a characteristic-two even SO row on a supplied connected rational class.
 * Uniform residual rows use the exact torus expansion; pure-unipotent classes in
 * the unipotent series reuse the full value table. Other nonuniform mixed traces
 * remain guarded until an independently normalized comparison is established.
 * @throws RangeError for invalid vector data, unsupported local traces or budget overflow.
 */
export function orthogonalCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: EvenOrthogonalCharacteristicTwoCharacter,
  parameter: EvenOrthogonalCharacteristicTwoParameter,
  maximumTerms?: number,
): CharacteristicTwoOrthogonalCharacterExpression;
/** Pull back an ordinary Sp row along the odd SO polar quotient at even q.
 * @throws RangeError for an invalid vector frame or quotient class. */
export function orthogonalCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: OddOrthogonalPolarCharacter,
  parameter: OddOrthogonalPolarParameter,
  maximumTerms?: number,
): OddOrthogonalPolarExpression;
/**
 * Evaluate an odd-characteristic SO irreducible in the caller's vector lattice.
 * Fixed dual spaces use the classical unipotent indices and all localized
 * Fourier terms. The class retains its Witt, component and orientation labels.
 * @throws RangeError for invalid vector data, character labels or a term-budget overflow.
 */
export function orthogonalCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: OrthogonalJordanCharacter,
  parameter: OrthogonalValueParameter,
  maximumTerms?: number,
): OrthogonalCharacterExpression;
export function orthogonalCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character:
    | OrthogonalJordanCharacter
    | OddOrthogonalPolarCharacter
    | EvenOrthogonalCharacteristicTwoCharacter,
  parameter: OrthogonalValueParameter | OddOrthogonalPolarParameter,
  maximumTerms: number = 100_000,
):
  | OrthogonalCharacterExpression
  | OddOrthogonalPolarExpression
  | CharacteristicTwoOrthogonalCharacterExpression {
  if ('characteristic' in character) {
    if (
      parameter.kind === 'even-orthogonal' &&
      parameter.stratum === 'semisimple-cycles' &&
      parameter.characteristic === 2
    ) {
      const { minusOne, ...marked } = parameter;
      if (minusOne !== undefined) {
        throw new RangeError('Characteristic two has only one fixed eigenvalue');
      }
      return new CharacteristicTwoOrthogonalCharacterExpression(
        input,
        character,
        { ...marked, characteristic: 2 },
        maximumTerms,
      );
    }

    if (character.characteristic !== 2 || parameter.stratum !== 'polar-quotient') {
      throw new RangeError('Characteristic-two odd SO requires a polar-quotient class');
    }
    return new OddOrthogonalPolarExpression(input, character, parameter, maximumTerms);
  }
  if (parameter.stratum === 'polar-quotient') {
    throw new RangeError('A polar-quotient class requires a characteristic-two character');
  }
  if (
    parameter.kind === 'even-orthogonal' &&
    parameter.stratum === 'semisimple-cycles' &&
    parameter.characteristic === 2
  ) {
    throw new RangeError('Select characteristic-two SO character labels');
  }
  return new OrthogonalCharacterExpression(input, character, parameter, maximumTerms);
}
