import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition } from '../../../../classical/characters/ClassicalSymbols.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import { specializeExpressionTerms } from '../../../symbolic/EigenvalueSpecialization.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
  SpecializedDeligneLusztigExpression,
} from '../../../symbolic/ExpressionTypes.js';
import { signedCycles } from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import { thetaExpression } from '../../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import { orthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import { outerClassData } from '../OuterClasses.js';
import { principalFixedBlock } from './OuterGreenColumns.js';
import { orderedOuterTorus } from '../OuterPrincipalGreen.js';
import { outerTorusMatches } from './OuterTorusWeights.js';
import type { EvenFieldOrthogonalOuterClass } from '../OuterTypes.js';

type WittForm = 'split' | 'nonsplit';

/**
 * Raw disconnected Deligne–Lusztig trace in characteristic two.
 * The torus character is trivial on the final inverted plane and extends
 * with value +1 on its symmetry. The trace retains its cohomological sign.
 */
export class EvenOrthogonalOuterTorusExpression {
  /** Natural vector datum of the connected group. */
  readonly group: RootDatum;
  /** Supplied rational structure, if given as a coset. */
  readonly coset?: RootDatumCoset;
  /** Ordered positive and negative cycle lengths in the folded torus. */
  readonly torus: Bipartition;
  /** One q^j−e per character coordinate, positive slots followed by negative slots. */
  readonly characterModuli: readonly LaurentPolynomial[];
  /** Complementary rational form of the final torus plane. */
  readonly planeForm: WittForm;
  /** Supplied rational class with normalized Jordan partitions. */
  readonly parameter: EvenFieldOrthogonalOuterClass;
  /** Half the dimension of the one-eigenspace. */
  readonly fixedRank: number;
  /** Witt form on that one-eigenspace, including the contribution of unitary returns. */
  readonly fixedForm: WittForm;
  /** Field and reciprocal-orbit constraints, also present on a torus miss. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** One theta evaluation per distinct torus point, with the product of local Green factors. */
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  readonly #elements: readonly SymbolicElement[];

  /**
   * Construct the trace for one signed torus on a Dickson-odd class of O(2n).
   * @param input Split or nonsplit SO vector datum. For a plane use GL₁ or U₁.
   * @param torus Ordered positive and negative lists of total length n−1.
   * @param parameter One-space summands and nonidentity GL/U primaries.
   * @param maximumTerms Limit on distinct torus points and on entries in a required principal matrix.
   * @throws RangeError for an incompatible datum, torus, class or calculation budget.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    torus: Bipartition,
    parameter: EvenFieldOrthogonalOuterClass,
    maximumTerms: number = 100_000,
  ) {
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const data = outerClassData(domain, parameter);
    if (!('fixedRank' in data)) {
      throw new RangeError('Select a characteristic-two outer class');
    }
    this.group = domain.group;
    if (domain.coset !== undefined) {
      this.coset = domain.coset;
    }
    this.torus = orderedOuterTorus(torus, domain.rank - 1);
    const cycles = signedCycles(this.torus);
    this.characterModuli = Object.freeze(cycles.map((c) => q.pow(c.length).sub(c.sign)));
    this.planeForm = 'split';
    if ((this.torus[1].length % 2 === 1) !== (domain.form === 'nonsplit')) {
      this.planeForm = 'nonsplit';
    }
    this.parameter = data.parameter;
    this.fixedRank = data.fixedRank;
    this.fixedForm = data.fixedForm;
    this.conditions = data.conditions;
    this.#elements = data.elements;

    const blocks = [...data.linear, principalFixedBlock(data, budget)];
    const matches = outerTorusMatches(blocks, cycles, budget);
    this.terms = Object.freeze(
      matches.map(({ point, coefficient }) =>
        Object.freeze({
          coefficient,
          theta: thetaExpression(point.map((x) => x.expression)),
        }),
      ),
    );
    Object.freeze(this);
  }

  /**
   * Evaluate the phases and Green coefficients after checking all rational class conditions.
   * Supply one integral exponent per cycle, or omit character for the trivial weight.
   * @throws RangeError for a wrong field, incompatible eigenvalues or a wrong exponent count.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedDeligneLusztigExpression {
    const { q: fieldSize, values } = validatedEigenvalues(this.#elements, this.conditions, options);
    return specializeExpressionTerms(
      fieldSize,
      values,
      symbolicConstant(1).expression,
      this.characterModuli.length,
      this.terms,
      options.character,
    );
  }
}

/**
 * Evaluate a single signed outer torus on a marked unipotent or mixed class in either Witt form.
 * Character exponents follow the supplied cycle order, positive first. The omitted inverted
 * coordinate is one. See Theorem 2.1 and Corollary 2.2 of the characteristic-two paper.
 * @throws RangeError for incompatible data or an exceeded term budget.
 * @example
 * const point = {kind: 'even-field', cycles: [], fixed: 'reflection'} as const;
 * const trace = evenOrthogonalOuterTorusExpression(rootdatum('so-', 4), [[], [1]], point);
 * trace.terms[0].coefficient.toString(); // '-q + 1'
 */
export function evenOrthogonalOuterTorusExpression(
  input: RootDatum | RootDatumCoset,
  torus: Bipartition,
  parameter: EvenFieldOrthogonalOuterClass,
  maximumTerms?: number,
): EvenOrthogonalOuterTorusExpression {
  return new EvenOrthogonalOuterTorusExpression(input, torus, parameter, maximumTerms);
}
