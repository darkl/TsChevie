import { integerInverse, multiply } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { immutableElement, expressionPower } from '../SymbolicElementArithmetic.js';
import { rationalWeylExpressionPoints, symbolicMatrixImage } from '../WeylExpressionOrbit.js';
import type {
  ConstrainedExpressionData,
  SymplecticExpressionParameter,
  SymplecticRankTwoParameter,
} from '../ConstrainedExpressionTypes.js';
import type { EigenvalueExpression } from '../ExpressionTypes.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import { symplecticFrame } from './SymplecticFrame.js';
import { symplecticChart } from './SymplecticCharts.js';
import { symplecticStratum } from './SymplecticStrata.js';
import { symplecticGreenCoefficient } from './SymplecticGreen.js';
import { symplecticScalarGreenCoefficient } from './SymplecticScalarGreen.js';
import { symplecticPairClass, type SymplecticPairClassData } from './SymplecticPairClasses.js';
import { regularSymplecticCycleData } from './SymplecticRegularCycles.js';
import { semisimpleSymplecticCycleData } from './SymplecticSemisimpleCycles.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';

function normalizedParameter(parameter: SymplecticRankTwoParameter): SymplecticRankTwoParameter {
  if (parameter.stratum === 'mixed-involution') {
    return Object.freeze({ ...parameter });
  }
  let extra: { readonly multiplier?: SymbolicElement } = {};
  if (parameter.multiplier !== undefined) {
    extra = { multiplier: immutableElement(parameter.multiplier) };
  }
  if ('eigenvalues' in parameter) {
    const eigenvalues: readonly [SymbolicElement, SymbolicElement] = Object.freeze([
      immutableElement(parameter.eigenvalues[0]),
      immutableElement(parameter.eigenvalues[1]),
    ]);
    return Object.freeze({ ...parameter, ...extra, eigenvalues });
  }
  if (parameter.stratum === 'fixed-norm' || parameter.stratum === 'fixed-split') {
    return Object.freeze({
      ...parameter,
      ...extra,
      element: immutableElement(parameter.element),
      fixed: immutableElement(parameter.fixed),
    });
  }
  if (parameter.stratum === 'self-dual-pair') {
    let selection: {
      readonly unipotentClass?: { readonly label: string; readonly characteristic: 0 };
    } = {};
    if (parameter.unipotentClass !== undefined) {
      selection = { unipotentClass: Object.freeze({ ...parameter.unipotentClass }) };
    }
    return Object.freeze({
      ...parameter,
      ...extra,
      ...selection,
      element: immutableElement(parameter.element),
    });
  }
  if (
    'relation' in parameter &&
    parameter.relation === 'scalar' &&
    parameter.unipotentClass !== undefined
  ) {
    return Object.freeze({
      ...parameter,
      ...extra,
      element: immutableElement(parameter.element),
      unipotentClass: Object.freeze({
        label: parameter.unipotentClass.label,
        characteristic: parameter.unipotentClass.characteristic,
      }),
    });
  }
  return Object.freeze({ ...parameter, ...extra, element: immutableElement(parameter.element) });
}

/**
 * Route regular signed cycles to direct matching and rank-two strata to Weyl
 * matching with the shared exact Green providers, keeping the original datum.
 */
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
  if (parameter.stratum === 'regular-cycles') {
    return regularSymplecticCycleData(
      { group, frame, torus: subspets(input, [], word), ...extra },
      parameter,
      maximumTerms,
    );
  }
  if (parameter.stratum === 'semisimple-cycles') {
    return semisimpleSymplecticCycleData(
      { group, frame, torus: subspets(input, [], word), ...extra },
      parameter,
      maximumTerms,
    );
  }
  if (group.semisimpleRank !== 2) {
    throw new RangeError('The selected nonregular symplectic chart requires rank two');
  }
  const normalized = normalizedParameter(parameter);
  const torus = subspets(input, [], word);
  const chart = symplecticChart(frame, torus.F);
  const stratum = symplecticStratum(normalized, frame.similitude);
  let pair: SymplecticPairClassData | undefined;
  let centralizer: Pick<
    ConstrainedExpressionData,
    'connectedCentralizer' | 'centralizerUnipotentClass'
  > = {};
  if (normalized.stratum === 'self-dual-pair') {
    pair = symplecticPairClass(input, frame, normalized, stratum.normalize);
    centralizer = {
      connectedCentralizer: pair.connectedCentralizer,
      centralizerUnipotentClass: pair.centralizerUnipotentClass,
    };
  }
  const points = rationalWeylExpressionPoints(
    group,
    frame.weights,
    torus.F,
    stratum.initial,
    maximumTerms,
    stratum.normalize,
  );
  // An empty exact intersection needs no Green provider. Keep its class
  // conditions on the result so invalid specializations still fail separately.
  if (points.length !== 0) {
    if (
      chart.kind === 'quartic' &&
      normalized.stratum !== 'quartic' &&
      normalized.stratum !== 'self-dual-pair'
    ) {
      throw new RangeError(
        'Nonzero Green terms on a quartic torus require a verified quartic stratum',
      );
    }
    if (normalized.stratum === 'quartic' && chart.kind !== 'quartic') {
      throw new RangeError(
        'Nonzero Green terms for quartic parameters require a verified quartic torus',
      );
    }
  }
  const roots = multiply(group.roots.slice(0, group.N), integerInverse(frame.weights));
  const terms = points.map((point) => {
    let coefficient: LaurentPolynomial;
    if ('relation' in normalized && normalized.relation === 'scalar') {
      coefficient = symplecticScalarGreenCoefficient(input, word, frame, normalized);
    } else {
      coefficient = symplecticGreenCoefficient(
        normalized,
        stratum,
        roots,
        chart.action,
        point,
        pair?.regularAt,
      );
    }
    return Object.freeze({
      coefficient,
      theta: Object.freeze({
        kind: 'theta' as const,
        argument: Object.freeze(
          symbolicMatrixImage(chart.rows, point, stratum.normalize).map(
            (value) => value.expression,
          ),
        ),
      }),
    });
  });
  let determinant: EigenvalueExpression = Object.freeze({ kind: 'constant', value: 1 });
  if (frame.similitude) {
    determinant = expressionPower(stratum.multiplier.expression, 2);
  }
  return Object.freeze({
    ...extra,
    ...centralizer,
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
