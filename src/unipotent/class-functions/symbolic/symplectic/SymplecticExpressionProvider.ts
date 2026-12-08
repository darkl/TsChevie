import { ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { generalLinearGreenValue } from '../../GeneralLinearDeligneLusztig.js';
import {
  immutableElement,
  elementNorm,
  elementPower,
  elementProduct,
  expressionKey,
  expressionPower,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import { rationalWeylExpressionPoints, symbolicMatrixImage } from '../WeylExpressionOrbit.js';
import type {
  ConstrainedExpressionData,
  SymplecticExpressionParameter,
} from '../ConstrainedExpressionTypes.js';
import type { EigenvalueExpression } from '../ExpressionTypes.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import { symplecticFrame } from './SymplecticFrame.js';
import { symplecticChart } from './SymplecticCharts.js';

interface StratumData {
  readonly initial: readonly SymbolicElement[];
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly multiplier: SymbolicElement;
  readonly normBranch: boolean;
}

function different(
  left: EigenvalueExpression,
  right: EigenvalueExpression,
): SymbolicClassCondition {
  return Object.freeze({ kind: 'not-equal', left, right });
}

function isUnit(expression: EigenvalueExpression): boolean {
  return expression.kind === 'constant' && expression.value === 1;
}

function normalizedParameter(
  parameter: SymplecticExpressionParameter,
): SymplecticExpressionParameter {
  if (parameter.stratum === 'mixed-involution') {
    return Object.freeze({ ...parameter });
  }
  let extra: { readonly multiplier?: SymbolicElement } = {};
  if (parameter.multiplier !== undefined) {
    extra = { multiplier: immutableElement(parameter.multiplier) };
  }
  if (parameter.stratum === 'regular-split') {
    const eigenvalues: readonly [SymbolicElement, SymbolicElement] = Object.freeze([
      immutableElement(parameter.eigenvalues[0]),
      immutableElement(parameter.eigenvalues[1]),
    ]);
    return Object.freeze({ ...parameter, ...extra, eigenvalues });
  }
  return Object.freeze({ ...parameter, ...extra, element: immutableElement(parameter.element) });
}

function stratumData(parameter: SymplecticExpressionParameter, similitude: boolean): StratumData {
  const unit = symbolicConstant(1);
  let mu = unit;
  if (parameter.stratum !== 'mixed-involution' && parameter.multiplier !== undefined) {
    mu = parameter.multiplier;
  }
  if (mu.field.degree !== 1 || (!similitude && !isUnit(mu.expression))) {
    throw new RangeError('The multiplier lies in F_q; Sp requires multiplier one');
  }
  let initial: readonly SymbolicElement[];
  let elements: readonly SymbolicElement[];
  let conditions: readonly SymbolicClassCondition[];
  let normBranch = false;
  if (parameter.stratum === 'mixed-involution') {
    const minus = symbolicConstant(-1);
    initial = [minus, unit];
    elements = [minus, unit];
    conditions = [Object.freeze({ kind: 'characteristic-not', prime: 2 })];
  } else if (parameter.stratum === 'regular-split') {
    const [a, b] = parameter.eigenvalues;
    if (a.field.degree !== 1 || b.field.degree !== 1) {
      throw new RangeError('The split regular eigenvalue parameters must belong to F_q');
    }
    initial = [a, b];
    elements = [a, b, mu];
    conditions = [
      different(a.expression, b.expression),
      different(elementProduct([a, b]).expression, mu.expression),
      different(expressionPower(a.expression, 2), mu.expression),
      different(expressionPower(b.expression, 2), mu.expression),
    ];
  } else {
    const a = parameter.element;
    if (a.field.degree !== 2) {
      throw new RangeError('The hyperbolic quadratic parameter must belong to F_(q^2)');
    }
    const Fa = symbolicFrobenius(a);
    initial = [a, elementProduct([mu, elementPower(Fa, -1)])];
    elements = [a, mu];
    const norm = elementNorm(a);
    normBranch = expressionKey(norm) === expressionKey(mu.expression);
    if (normBranch) {
      conditions = [different(expressionPower(a.expression, 2), mu.expression)];
    } else {
      if (parameter.unipotent === 'regular') {
        throw new RangeError(
          'A regular centralizer-unipotent branch requires the prescribed norm N(a)=mu',
        );
      }
      conditions = [
        different(a.expression, Fa.expression),
        different(expressionPower(a.expression, 2), mu.expression),
        different(norm, mu.expression),
      ];
    }
  }
  if (similitude) {
    initial = [...initial, mu];
  }
  return Object.freeze({
    initial: Object.freeze(initial),
    elements: Object.freeze(elements),
    conditions: Object.freeze(conditions),
    multiplier: mu,
    normBranch,
  });
}

/** Centralizing positive root lines in the original paired-root order. */
function centralizerLines(roots: Matrix, point: readonly SymbolicElement[]): Matrix {
  return roots.filter((root) => isUnit(symbolicMatrixImage([root], point)[0].expression));
}

/**
 * Each supported nontrivial connected centralizer is a product of rank-one factors.
 * Its torus acts on each root line by +1 (split) or -1 (anisotropic). The shared
 * ordinary A1 Green factor supplies the exact coefficient and sign.
 */
function greenCoefficient(
  parameter: SymplecticExpressionParameter,
  stratum: StratumData,
  roots: Matrix,
  action: Matrix,
  point: readonly SymbolicElement[],
): LaurentPolynomial {
  const lines = centralizerLines(roots, point);
  let expected = 0;
  if (stratum.normBranch) {
    expected = 1;
  }
  if (parameter.stratum === 'mixed-involution') {
    expected = 2;
  }
  if (lines.length !== expected) {
    throw new RangeError(
      'The symbolic stratum requires its verified rank-one centralizer decomposition',
    );
  }
  let result = ONE;
  for (const root of lines) {
    const image = multiply([root], action);
    let cycles: readonly number[];
    if (equalMatrices(image, [root])) {
      cycles = [1, 1];
    } else if (equalMatrices(image, [root.map((value) => -value)])) {
      cycles = [2];
    } else {
      throw new RangeError('A factor-permuting symbolic centralizer Green block is not supported');
    }
    let regular = parameter.stratum === 'quadratic' && parameter.unipotent === 'regular';
    if (parameter.stratum === 'mixed-involution') {
      const axis = root.slice(0, 2).findIndex((value) => value !== 0);
      regular = isUnit(point[axis].expression);
    }
    let partition: readonly number[] = [1, 1];
    if (regular) {
      partition = [2];
    }
    result = result.mul(generalLinearGreenValue({ degree: 1, partition }, cycles));
  }
  return result;
}

/** Build C2 formulas by exact Weyl-orbit matching and shared rank-one Green factors. */
export function symplecticExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: SymplecticExpressionParameter,
  maximumTerms: number,
): ConstrainedExpressionData {
  let group: RootDatum;
  let extra: { readonly coset?: RootDatumCoset } = {};
  if (input instanceof RootDatumCoset) {
    group = input.W;
    extra = { coset: input };
  } else {
    group = input;
  }
  const frame = symplecticFrame(group, extra.coset);
  const normalized = normalizedParameter(parameter);
  const torus = subspets(input, [], word);
  const chart = symplecticChart(frame, torus.F);
  const stratum = stratumData(normalized, frame.similitude);
  const points = rationalWeylExpressionPoints(
    group,
    frame.weights,
    torus.F,
    stratum.initial,
    maximumTerms,
  );
  const roots = multiply(group.roots.slice(0, group.N), integerInverse(frame.weights));
  const terms = points.map((point) =>
    Object.freeze({
      coefficient: greenCoefficient(normalized, stratum, roots, chart.action, point),
      theta: Object.freeze({
        kind: 'theta' as const,
        argument: Object.freeze(
          symbolicMatrixImage(chart.rows, point).map((value) => value.expression),
        ),
      }),
    }),
  );
  let determinant: EigenvalueExpression = Object.freeze({ kind: 'constant', value: 1 });
  if (frame.similitude) {
    determinant = expressionPower(stratum.multiplier.expression, 2);
  }
  return Object.freeze({
    ...extra,
    group,
    torus,
    weightFrame: frame.weights,
    coordinateWeights: chart.weights,
    coordinates: chart.coordinates,
    parameter: normalized,
    elements: stratum.elements,
    conditions: stratum.conditions,
    determinant,
    terms: Object.freeze(terms),
  });
}
