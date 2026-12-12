import { ZERO } from '../../../algebra/LaurentPolynomial.js';
import { SemisimpleTorusIntersection } from '../../../rootdata/semisimple/tori/SemisimpleTorusIntersection.js';
import type { SemisimpleTorusPoint } from '../../../rootdata/semisimple/tori/TorusIntersectionTypes.js';
import { UnipotentClasses } from '../../green/UnipotentClasses.js';
import { integralLeviPolynomialPower } from '../../levi/shared/LeviCharacters.js';
import { connectedGreenContributions } from '../DeligneLusztigContributions.js';
import type {
  DeligneLusztigGreenContribution,
  DeligneLusztigUnipotentClass,
  DeligneLusztigUnipotentClassIndex,
} from '../DeligneLusztigMixedTypes.js';
import type { DeligneLusztigExpressionTerm } from './ExpressionTypes.js';
import { immutableElement, thetaExpression } from './SymbolicElementArithmetic.js';
import type { SymbolicElement } from './SymbolicElementTypes.js';

/** An explicit formal theta chart for one owned, distinct torus point. */
export interface DeligneLusztigPointArgument {
  /** The exact record from intersection.points. Its index determines the output position. */
  readonly point: SemisimpleTorusPoint;
  /** Ordered nonzero chart elements, retaining their fields and norm assumptions. */
  readonly argument: readonly SymbolicElement[];
}

/** One individual transport's exact coefficient and formal theta argument. */
export type DeligneLusztigSymbolicContribution = DeligneLusztigGreenContribution &
  DeligneLusztigExpressionTerm;

// Point indices are dense within one intersection. Verify ownership by object
// identity before using the index, since a different intersection reuses it.
function orderedArguments(
  intersection: SemisimpleTorusIntersection,
  pointArguments: readonly DeligneLusztigPointArgument[],
): readonly DeligneLusztigPointArgument[] {
  // Validate an alias so the readonly parameter keeps its precise element type.
  const supplied = pointArguments;
  if (!Array.isArray(supplied) || pointArguments.length !== intersection.points.length) {
    throw new RangeError('Supply one formal argument for every distinct torus point');
  }

  const remaining = new Set(intersection.points);
  const ordered: DeligneLusztigPointArgument[] = [];
  let width: number | undefined;
  for (const record of pointArguments) {
    if (!remaining.delete(record.point)) {
      throw new RangeError('Formal arguments must select each owned torus point exactly once');
    }

    const elements = Object.freeze(record.argument.map(immutableElement));
    if (width !== undefined && elements.length !== width) {
      throw new RangeError('Formal theta arguments must have one consistent chart width');
    }
    width = elements.length;
    ordered[record.point.index] = Object.freeze({ point: record.point, argument: elements });
  }

  return Object.freeze(ordered);
}

/**
 * Formal Deligne–Lusztig sum above one rational semisimple class.
 * The reference field fixes the branch and transport pattern. Green factors
 * stay polynomial in q. Each point has one term and may have several
 * contributions, even when a second point has the same formal θ argument.
 */
export class DeligneLusztigContributionExpression {
  /** Original rational matching certificate, retaining the owner, lattice and full Frobenius. */
  readonly intersection: SemisimpleTorusIntersection;
  /** Exact connected class record in that centralizer, before component fusion. */
  readonly uc: UnipotentClasses;
  /** Field-aware connected label and its full original geometric/component indices. */
  readonly unipotentClass: DeligneLusztigUnipotentClass;
  /** Immutable chart assignments, in the intersection's point order. */
  readonly pointArguments: readonly DeligneLusztigPointArgument[];
  /** Every weight-one component contribution, including terms with equal Green polynomials. */
  readonly contributions: readonly DeligneLusztigSymbolicContribution[];
  /** One formal term per actual torus point, retaining zero coefficients and distinct point identities. */
  readonly terms: readonly DeligneLusztigExpressionTerm[];

  /**
   * Select a connected rational class by name or geometric/component index
   * pair. Use the centralizer and Frobenius from the intersection. Supply one
   * chart per point, in any order. An empty intersection still validates the
   * class and returns empty terms without constructing a Green table.
   * @throws RangeError for a foreign datum/Frobenius, absent label, missing or
   * repeated points, inconsistent chart widths, unavailable Green rows or
   * coefficients outside integral polynomials in q.
   * @throws TypeError for an invalid intersection or connected class record.
   */
  constructor(
    intersection: SemisimpleTorusIntersection,
    classes: UnipotentClasses,
    selected: string | DeligneLusztigUnipotentClassIndex,
    pointArguments: readonly DeligneLusztigPointArgument[],
  ) {
    if (
      !(intersection instanceof SemisimpleTorusIntersection) ||
      !(classes instanceof UnipotentClasses)
    ) {
      throw new TypeError(
        'A contribution expression requires a rational intersection and connected class record',
      );
    }

    this.pointArguments = orderedArguments(intersection, pointArguments);
    const plan = connectedGreenContributions(intersection, classes, selected);
    const terms = this.pointArguments.map(({ argument }) => ({
      coefficient: ZERO,
      theta: thetaExpression(argument.map((element) => element.expression)),
    }));

    // Different components can give different Green rows at the same point.
    // Add by certified point index, never by equality of the formal arguments.
    this.contributions = Object.freeze(
      plan.entries.map((entry) => {
        const coefficient = integralLeviPolynomialPower(
          entry.green.scale(entry.weight).toRationalPolynomial(),
          1,
        );
        const term = terms[entry.point.index];
        term.coefficient = term.coefficient.add(coefficient);
        return Object.freeze({ ...entry, coefficient, theta: term.theta });
      }),
    );
    this.terms = Object.freeze(terms.map((term) => Object.freeze(term)));
    this.intersection = intersection;
    this.uc = classes;
    this.unipotentClass = plan.unipotentClass;
    Object.freeze(this);
  }
}

/**
 * Sum the component transports over each actual matching torus point.
 * A member of a mixed class can be passed directly as selected. The field
 * and norm constraints on each chart remain available in pointArguments.
 * Reusing the polynomial at another field requires the same rational branch
 * and a valid chart there.
 * @param intersection Owned rational class/torus matching certificate at a reference field.
 * @param classes Class metadata of its embedded connected centralizer and full Frobenius.
 * @param selected Exact connected rational label or original geometric/component index pair.
 * @param pointArguments One ordered formal theta chart for each distinct owned point.
 * @returns The individual transports and their pointwise polynomial sums, with zero coefficients retained.
 * @throws RangeError for incompatible owners, labels, point charts or Green coefficients.
 * @throws TypeError for an invalid intersection or class record.
 */
export function deligneLusztigContributionExpression(
  intersection: SemisimpleTorusIntersection,
  classes: UnipotentClasses,
  selected: string | DeligneLusztigUnipotentClassIndex,
  pointArguments: readonly DeligneLusztigPointArgument[],
): DeligneLusztigContributionExpression {
  return new DeligneLusztigContributionExpression(intersection, classes, selected, pointArguments);
}
