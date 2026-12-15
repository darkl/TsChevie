import type { SpecialLinearParameter } from '../../catalogs/SpecialLinearClassCatalog.js';
import type { SpecialUnitaryParameter } from '../../catalogs/SpecialUnitaryDomain.js';
import type { UnitaryJordanParameter } from '../../catalogs/UnitaryClassCatalog.js';
import type { EigenvalueExpression } from '../ExpressionTypes.js';
import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { freezeMatrix, integerInverse, multiply } from '../../../../algebra/Matrix.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import type {
  ConstrainedExpressionData,
  SignedEigenvalueCycle,
  EvenOrthogonalRegularCycleParameter,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanParameter,
  SymplecticRegularCycleParameter,
  SymplecticSemisimpleCycleParameter,
  SymbolicSelfDualUnipotentOrbit,
} from '../ConstrainedExpressionTypes.js';
import {
  elementPower,
  elementProduct,
  expressionKey,
  expressionPower,
  immutableElement,
  thetaExpression,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicElement, symbolicFrobenius } from '../SymbolicElements.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import type { SignedCycleFrame } from './SignedCycleFrame.js';
import { torusSignedCycles, type TorusSignedCycle } from './SignedCycleMatching.js';

/**
 * A positive cycle of length d has coordinates in F_(q^d). A negative cycle
 * has coordinates in F_(q^(2d)) with N_(2d/d)=mu. Keep d as the norm target,
 * including when mu belongs to F_q. The shared element factory validates degrees.
 */
export function symbolicCycleElement(
  name: string,
  length: number,
  sign: 1 | -1,
  mu: SymbolicElement,
): SymbolicElement {
  if (sign === 1) {
    return symbolicElement(name, { fieldDegree: length });
  }
  return symbolicElement(name, { fieldDegree: 2 * length, norm: mu, normToDegree: length });
}

/** Resolved datum and actual embedded torus in the original integral basis. */
export interface SignedCycleContext {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly frame: Pick<SignedCycleFrame, 'weights' | 'similitude'>;
  readonly torus: RootDatumSubcoset;
  /** Cycles recovered directly from defining weights when those weights can be dependent. */
  readonly cycles?: readonly TorusSignedCycle[];
}

/** One distinct torus point with the exact Green coefficient of its centralizer torus. */
export interface SignedCycleMatch {
  readonly point: readonly SymbolicElement[];
  readonly coefficient: LaurentPolynomial;
}

type CycleParameter =
  | UnitaryJordanParameter
  | SpecialLinearParameter
  | SpecialUnitaryParameter
  | SymplecticRegularCycleParameter
  | SymplecticSemisimpleCycleParameter
  | EvenOrthogonalRegularCycleParameter
  | EvenOrthogonalJordanParameter
  | OddOrthogonalRegularCycleParameter
  | OddOrthogonalJordanParameter;

/** Certified symbolic domains and class conditions shared by cycle-based providers. */
interface SignedCycleClass<P extends CycleParameter> {
  readonly parameter: P;
  readonly multiplier: SymbolicElement;
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  /** Type-A determinants use the norms of the marked eigenvalue orbits. */
  readonly determinant?: EigenvalueExpression;
  readonly selfDualUnipotentOrbit?: SymbolicSelfDualUnipotentOrbit | undefined;
}

/** Retain the base-field multiplier and certify the Sp/GSp lattice convention. */
export function cycleMultiplier(
  frame: Pick<SignedCycleContext['frame'], 'similitude'>,
  supplied?: SymbolicElement,
): SymbolicElement {
  const mu = immutableElement(supplied ?? symbolicConstant(1));
  if (
    mu.field.degree !== 1 ||
    (!frame.similitude && (mu.expression.kind !== 'constant' || mu.expression.value !== 1))
  ) {
    throw new RangeError('The multiplier belongs to F_q; Sp requires multiplier one');
  }
  return mu;
}

/** Validate a primitive cycle's containing field and signed return norm, preserving its domain. */
export function normalizedSignedCycle(
  cycle: SignedEigenvalueCycle,
  mu: SymbolicElement,
): SignedEigenvalueCycle {
  if (
    !Number.isSafeInteger(cycle.length) ||
    cycle.length < 1 ||
    (cycle.sign !== 1 && cycle.sign !== -1)
  ) {
    throw new RangeError('A signed cycle requires positive integer length and sign +1 or -1');
  }
  const element = immutableElement(cycle.element);
  let degree = cycle.length;
  if (cycle.sign === -1) {
    degree *= 2;
    const norm = elementProduct([element, symbolicFrobenius(element, cycle.length)]);
    if (expressionKey(norm.expression) !== expressionKey(mu.expression)) {
      throw new RangeError(
        'A negative cycle requires the prescribed intermediate norm N_(2d/d)=mu',
      );
    }
  }
  if (!Number.isSafeInteger(degree) || element.field.degree !== degree) {
    throw new RangeError('Each signed cycle must retain its declared field degree d or 2d');
  }
  return Object.freeze({ length: cycle.length, sign: cycle.sign, element });
}

/** Certify primitive disjoint cycles with no self-dual eigenvalue, before applying multiplicity. */
export function nonSelfDualCycleConditions(
  cycles: readonly SignedEigenvalueCycle[],
  mu: SymbolicElement,
): readonly SymbolicClassCondition[] {
  const values = cycles.flatMap((cycle) =>
    Array.from({ length: cycle.length }, (_, power) => symbolicFrobenius(cycle.element, power)),
  );
  const result: SymbolicClassCondition[] = [];
  const different = (left: SymbolicElement, right: SymbolicElement): void => {
    if (expressionKey(left.expression) === expressionKey(right.expression)) {
      throw new RangeError(
        'A known symbolic eigenvalue collision violates primitive non-self-dual orbit conditions',
      );
    }
    result.push(
      Object.freeze({ kind: 'not-equal', left: left.expression, right: right.expression }),
    );
  };
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      different(values[i], values[j]);
      different(elementProduct([values[i], values[j]]), mu);
    }
  }
  for (const value of values) {
    different(elementPower(value, 2), mu);
  }
  return Object.freeze(result);
}

/**
 * Assemble ordered torus coordinates, exact terms and immutable domains in the
 * original lattice. Chart names are fresh relative to every class variable;
 * GSp appends its multiplier character and determinant mu^n. The supplied
 * matcher supplies torus, GL/U, symplectic and orthogonal Green coefficients.
 */
export function cycleExpressionData<P extends CycleParameter>(
  context: SignedCycleContext,
  data: SignedCycleClass<P>,
  matches: (target: readonly TorusSignedCycle[]) => readonly SignedCycleMatch[],
): ConstrainedExpressionData<P> {
  const { group, frame, torus } = context;
  const { parameter, elements, conditions, multiplier: mu } = data;
  // SO₂ has one defining pair and no roots. Only GSp has a separate multiplier row.
  const rank = frame.weights.length - Number(frame.similitude);
  const target =
    context.cycles ??
    torusSignedCycles(
      multiply(multiply(frame.weights, torus.F), integerInverse(frame.weights)),
      rank,
      frame.similitude,
    );
  const weights = target.map((cycle) => frame.weights[cycle.indices[0]]);
  // Fresh chart placeholders keep norm records in one consistent declaration namespace.
  const names = new Set(
    elements.flatMap((element) => element.variables.map((variable) => variable.name)),
  );
  const coordinateName = (index: number): string => {
    let name = 'z' + String(index + 1);
    while (names.has(name)) {
      name = '_' + name;
    }
    names.add(name);
    return name;
  };
  const coordinates = target.map((cycle, index) => {
    const name = coordinateName(index);
    return symbolicCycleElement(name, cycle.length, cycle.sign, mu);
  });
  if (frame.similitude) {
    weights.push(frame.weights[rank]);
    coordinates.push(mu);
  }
  const terms = matches(target).map(({ point, coefficient }) => {
    let argument = point.map((value) => value.expression);
    if (frame.similitude) {
      argument = [...argument, mu.expression];
    }
    return Object.freeze({
      coefficient,
      theta: thetaExpression(argument),
    });
  });
  let extra: { readonly coset?: RootDatumCoset } = {};
  if (context.coset !== undefined) {
    extra = { coset: context.coset };
  }
  let unipotence: Pick<ConstrainedExpressionData, 'selfDualUnipotentOrbit'> = {};
  if (data.selfDualUnipotentOrbit !== undefined) {
    unipotence = { selfDualUnipotentOrbit: data.selfDualUnipotentOrbit };
  }
  return Object.freeze({
    ...extra,
    ...unipotence,
    group,
    torus,
    weightFrame: frame.weights,
    coordinateWeights: freezeMatrix(weights),
    coordinates: Object.freeze(coordinates),
    parameter,
    elements: Object.freeze([...elements]),
    conditions,
    determinant: data.determinant ?? expressionPower(mu.expression, rank),
    terms: Object.freeze(terms),
  });
}
