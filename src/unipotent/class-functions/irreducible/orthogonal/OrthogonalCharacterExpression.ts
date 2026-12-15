import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { integer, Rational, safeNumber } from '../../../../algebra/Rational.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { rationalValue } from '../even-symplectic/EvenPolynomials.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  enumerationBudget,
  moduloOne,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  evenCharacterArguments,
  evenCharacterExpansions,
} from '../even-symplectic/EvenCharacterExpansion.js';
import { orthogonalTraceMatches } from './OrthogonalTraceMatches.js';
import type { SignedCycleMatch } from '../../symbolic/signed-cycles/SignedCycleData.js';
import { orthogonalCoreExpansion } from './OrthogonalCoreExpansion.js';
import { characterExponents } from '../even-symplectic/EvenCharacterSpecialization.js';
import { oddOrthogonalExpressionData } from '../../symbolic/orthogonal/OddOrthogonalCycles.js';
import { evenOrthogonalExpressionData } from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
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
} from './OrthogonalCharacterDomain.js';
import { orthogonalDeterminantArgument } from './OrthogonalCharacterArguments.js';
import { orthogonalCharacterWord, orthogonalInductionSign } from './OrthogonalCharacterTori.js';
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
 * Exact ordinary SO irreducibles whose full dual centralizer is a Levi with an optional orthogonal core.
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
   * @param character Distinct full reciprocal dual primaries and an optional unipotent orthogonal core.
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
    const { coordinates, conditions } = orthogonalCharacterCoordinates(normalized);
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const free = evenCharacterExpansions(normalized.factors, budget);
    const core = orthogonalCoreExpansion(domain, normalized, budget);
    if (core.length * free.length > budget) {
      throw new RangeError('Orthogonal character expansion exceeds maximumTerms');
    }
    const expansions = core.flatMap((c) =>
      free.map((f) => ({
        height: c.height ?? 0,
        coefficient: c.coefficient.mul(f.coefficient),
        cycles: [...c.cycles, ...f.cycles],
        reverseOrthogonalFrame: c.reverseOrthogonalFrame === true,
      })),
    );
    const sign = orthogonalInductionSign(domain, normalized.factors, normalized.residual);
    const unit = symbolicConstant(1);
    const sums = new Map<
      string,
      {
        argument: OrthogonalCharacterTerm['theta']['argument'];
        coefficient: RationalLaurentPolynomial;
        quadraticMinusOne: boolean;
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
      if (expansion.height === 0) {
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
        );
      }
      const elements = data.elements;
      for (const term of matches) {
        if (++count > budget) {
          throw new RangeError('Ordinary orthogonal expression exceeds maximumTerms');
        }
        const argument = evenCharacterArguments(
          normalized.factors,
          expansion.cycles,
          term.point,
          unit,
          false,
        ).map((v) => orthogonalDeterminantArgument(v, elements));
        const quadraticMinusOne = domain.even && expansion.height % 4 === 2;
        const key = JSON.stringify([quadraticMinusOne, argument.map(expressionKey)]);
        const coefficient = new RationalLaurentPolynomial(
          term.coefficient.mul(expansion.coefficient.numerator * BigInt(sign)),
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
        sums.set(key, { argument, coefficient: combined, quadraticMinusOne });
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
          const term = { coefficient: t.coefficient, theta: thetaExpression(t.argument) };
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
      const phase = moduloOne(
        term.theta.argument.reduce(
          (sum, argument, i) =>
            sum.add(eigenvaluePhase(argument, q, values).mul(integer(exponents[i]))),
          new Rational(0),
        ),
      );
      const theta = CyclotomicNumber.rootOfUnity(
        safeNumber(phase.denominator),
        safeNumber(phase.numerator),
      );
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
 * Evaluate a marked ordinary irreducible of odd SO or either even SO vector form at odd q.
 * The full dual centralizer must be a Levi of GL/unitary factors and an optional
 * positive orthogonal core. The projection and localized Fourier columns must
 * recover the full norm. The orientation retains the two SO embeddings.
 * Dual negative eigenspaces and disconnected dual centralizers are outside this route.
 * @throws RangeError for invalid vector data, dual rank, Witt form or a term-budget overflow.
 */
export function orthogonalCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: OrthogonalJordanCharacter,
  parameter: OrthogonalValueParameter,
  maximumTerms: number = 100_000,
): OrthogonalCharacterExpression {
  return new OrthogonalCharacterExpression(input, character, parameter, maximumTerms);
}
