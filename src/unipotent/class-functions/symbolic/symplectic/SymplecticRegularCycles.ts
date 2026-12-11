import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import { freezeMatrix, integerInverse, multiply } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import type {
  ConstrainedExpressionData,
  SymplecticRegularCycle,
  SymplecticRegularCycleParameter,
} from '../ConstrainedExpressionTypes.js';
import {
  elementPower,
  elementProduct,
  expressionKey,
  expressionPower,
  immutableElement,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicElement, symbolicFrobenius } from '../SymbolicElements.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import type { SymplecticFrame } from './SymplecticFrame.js';
import { regularSignedCycleMatches, torusSignedCycles } from './SignedCycleMatching.js';

/** Resolved split datum and actual embedded torus, shared with the C2 provider. */
export interface SymplecticCycleContext {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly frame: SymplecticFrame;
  readonly torus: RootDatumSubcoset;
}

/** All 2n defining eigenvalues are distinct exactly when these reciprocal-pair conditions hold. */
function regularConditions(
  cycles: readonly SymplecticRegularCycle[],
  mu: SymbolicElement,
): readonly SymbolicClassCondition[] {
  const values = cycles.flatMap((cycle) =>
    Array.from({ length: cycle.length }, (_, power) => symbolicFrobenius(cycle.element, power)),
  );
  const result: SymbolicClassCondition[] = [];
  const different = (left: SymbolicElement, right: SymbolicElement): void => {
    if (expressionKey(left.expression) === expressionKey(right.expression)) {
      throw new RangeError('A known symbolic eigenvalue collision violates regular semisimplicity');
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
 * Validate containing fields and signed return norms before torus matching.
 * Norm relations use the same Frobenius operation as arbitrary symbolic
 * elements, so prescribed norms survive a conjugate or multiplicative rewrite.
 */
function normalizedCycles(
  parameter: SymplecticRegularCycleParameter,
  rank: number,
  mu: SymbolicElement,
): readonly SymplecticRegularCycle[] {
  if ('unipotent' in parameter || 'unipotentClass' in parameter || 'relation' in parameter) {
    throw new RangeError('A regular semisimple class has a torus centralizer');
  }
  if (!Array.isArray(parameter.cycles) || parameter.cycles.length === 0) {
    throw new RangeError('Regular signed cycles must fill the defining rank');
  }
  let total = 0;
  const cycles = parameter.cycles.map((cycle: SymplecticRegularCycle) => {
    if (
      !Number.isSafeInteger(cycle.length) ||
      cycle.length < 1 ||
      (cycle.sign !== 1 && cycle.sign !== -1)
    ) {
      throw new RangeError('A signed cycle requires positive integer length and sign +1 or -1');
    }
    total += cycle.length;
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
  });
  if (total !== rank) {
    throw new RangeError('Signed cycle lengths must sum to the defining rank');
  }
  return Object.freeze(cycles);
}

/**
 * Construct the regular Sp_(2n)/GSp_(2n) Weyl sum in cycle coordinates.
 * Torus cycles are ordered by their first defining-weight position. Each uses
 * that weight and one extension-field coordinate; GSp appends mu. Class regularity remains separate from the
 * containing fields and prescribed norms. Distinct signed types give an empty
 * intersection. Equal types are matched directly, with coefficient one at
 * every point because a regular connected centralizer is a torus.
 * @throws RangeError for incompatible fields, norms, rank, multiplier or term budget.
 */
export function regularSymplecticCycleData(
  context: SymplecticCycleContext,
  parameter: SymplecticRegularCycleParameter,
  maximumTerms: number,
): ConstrainedExpressionData {
  const { group, frame, torus } = context;
  const rank = group.semisimpleRank;
  const mu = immutableElement(parameter.multiplier ?? symbolicConstant(1));
  if (
    mu.field.degree !== 1 ||
    (!frame.similitude && (mu.expression.kind !== 'constant' || mu.expression.value !== 1))
  ) {
    throw new RangeError('The multiplier belongs to F_q; Sp requires multiplier one');
  }
  const cycles = normalizedCycles(parameter, rank, mu);
  const conditions = regularConditions(cycles, mu);
  const action = multiply(multiply(frame.weights, torus.F), integerInverse(frame.weights));
  const target = torusSignedCycles(action, rank, frame.similitude);
  const weights = target.map((cycle) => frame.weights[cycle.indices[0]]);
  // Fresh chart placeholders keep norm records in one consistent declaration namespace.
  const names = new Set(
    [...mu.variables, ...cycles.flatMap((cycle) => cycle.element.variables)].map(
      (variable) => variable.name,
    ),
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
    if (cycle.sign === 1) {
      return symbolicElement(name, { fieldDegree: cycle.length });
    }
    return symbolicElement(name, {
      fieldDegree: 2 * cycle.length,
      norm: mu,
      normToDegree: cycle.length,
    });
  });
  if (frame.similitude) {
    weights.push(frame.weights[rank]);
    coordinates.push(mu);
  }
  const terms = regularSignedCycleMatches(cycles, target, mu, maximumTerms).map((point) => {
    let argument = point.map((value) => value.expression);
    if (frame.similitude) {
      argument = [...argument, mu.expression];
    }
    return Object.freeze({
      coefficient: ONE,
      theta: Object.freeze({ kind: 'theta' as const, argument: Object.freeze(argument) }),
    });
  });
  let extra: { readonly coset?: RootDatumCoset } = {};
  if (context.coset !== undefined) {
    extra = { coset: context.coset };
  }
  return Object.freeze({
    ...extra,
    group,
    torus,
    weightFrame: frame.weights,
    coordinateWeights: freezeMatrix(weights),
    coordinates: Object.freeze(coordinates),
    parameter: Object.freeze({ ...parameter, multiplier: mu, cycles }),
    elements: Object.freeze([...cycles.map((cycle) => cycle.element), mu]),
    conditions,
    determinant: expressionPower(mu.expression, rank),
    terms: Object.freeze(terms),
  });
}
