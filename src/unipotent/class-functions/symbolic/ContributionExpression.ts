import { ZERO, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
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
  readonly point: SemisimpleTorusPoint;
  /** Ordered nonzero chart elements, retaining their fields and norm assumptions. */
  readonly argument: readonly SymbolicElement[];
}

/** One individual transport's exact coefficient and formal theta argument. */
export type DeligneLusztigSymbolicContribution = DeligneLusztigGreenContribution &
  DeligneLusztigExpressionTerm;

/**
 * Assemble formal Green/theta terms for a supplied connected unipotent label
 * above a rational semisimple class, using its existing matching certificate.
 * The reference field fixes the rational branch and transport pattern. Green
 * coefficients remain polynomials in q. The caller supplies an explicit theta
 * chart. Every component transport is retained, and only contributions at the
 * same actual torus point are added. Equal formal arguments at distinct points
 * keep separate terms. Generic validity at other fields needs an independent
 * certificate for the same rational branch and chart.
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
   * Assemble a connected rational unipotent label (or original index pair)
   * through the existing ordinary Green provider. Classes keep the selected
   * connected centralizer's actual owner and Frobenius. Supply exactly one
   * argument record for each owned point, even when arguments coincide.
   * An empty intersection validates the label and constructs no Green table.
   * The intersection identifies an existing rational semisimple class at its
   * reference field. Empty points mean that this torus misses that class.
   * Chart fields/norms remain on pointArguments; coefficients stay formal in q.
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
    // Validate an alias so the readonly parameter keeps its precise element type.
    const supplied = pointArguments;
    if (!Array.isArray(supplied) || pointArguments.length !== intersection.points.length) {
      throw new RangeError('Supply one formal argument for every distinct torus point');
    }
    const argumentsByPoint = new Map<SemisimpleTorusPoint, readonly SymbolicElement[]>();
    let width: number | undefined;
    for (const record of pointArguments) {
      if (!intersection.points.includes(record.point) || argumentsByPoint.has(record.point)) {
        throw new RangeError('Formal arguments must select each owned torus point exactly once');
      }
      const elements = Object.freeze(record.argument.map(immutableElement));
      if (width !== undefined && elements.length !== width) {
        throw new RangeError('Formal theta arguments must have one consistent chart width');
      }
      width = elements.length;
      argumentsByPoint.set(record.point, elements);
    }
    const plan = connectedGreenContributions(intersection, classes, selected);
    const theta = new Map<SemisimpleTorusPoint, DeligneLusztigExpressionTerm['theta']>();
    const sums = new Map<SemisimpleTorusPoint, LaurentPolynomial>();
    this.pointArguments = Object.freeze(
      intersection.points.map((point) => {
        const argument = argumentsByPoint.get(point)!;
        theta.set(point, thetaExpression(argument.map((element) => element.expression)));
        sums.set(point, ZERO);
        return Object.freeze({ point, argument });
      }),
    );
    this.contributions = Object.freeze(
      plan.entries.map((entry) => {
        const coefficient = integralLeviPolynomialPower(
          entry.green.scale(entry.weight).toRationalPolynomial(),
          1,
        );
        sums.set(entry.point, sums.get(entry.point)!.add(coefficient));
        return Object.freeze({ ...entry, coefficient, theta: theta.get(entry.point)! });
      }),
    );
    this.terms = Object.freeze(
      intersection.points.map((point) =>
        Object.freeze({ coefficient: sums.get(point)!, theta: theta.get(point)! }),
      ),
    );
    this.intersection = intersection;
    this.uc = classes;
    this.unipotentClass = plan.unipotentClass;
    Object.freeze(this);
  }
}

/**
 * Reuse exact component transports in a symbolic Deligne-Lusztig sum.
 * The connected label is selected without requiring a full mixed-class fusion
 * catalog. Coefficients stay formal in q, and individual transports remain
 * available beside the pointwise sum. The supplied chart is explicit; this
 * adapter combines an already chosen class and certificate. Generic validity
 * across fields requires the same rational branch and a verified chart.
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
