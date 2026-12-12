import type { Matrix } from '../../../algebra/Matrix.js';
import type { UnitaryJordanParameter } from '../catalogs/UnitaryClassCatalog.js';
import type { EvenOrthogonalJordanParameter } from '../catalogs/EvenOrthogonalJordanTypes.js';
import type { DeligneLusztigExpression } from './DeligneLusztigExpression.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedParameter,
  SymplecticExpressionParameter,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanParameter,
  EvenOrthogonalRegularCycleParameter,
} from './ConstrainedExpressionTypes.js';
import { evenOrthogonalFrame, signedCycleFrame } from './signed-cycles/SignedCycleFrame.js';

/** Supported formulas with a certified full defining-weight character basis. */
export type TorusCharacterExpression =
  | DeligneLusztigExpression
  | ConstrainedDeligneLusztigExpression<
      | UnitaryJordanParameter
      | SymplecticExpressionParameter
      | OddOrthogonalRegularCycleParameter
      | OddOrthogonalJordanParameter
      | EvenOrthogonalRegularCycleParameter
      | EvenOrthogonalJordanParameter
    >;

/** Original integral basis and the formula's possibly shorter torus-coordinate chart. */
export interface TorusCharacterChart {
  readonly frame: Matrix;
  readonly coordinates: Matrix;
  /** Index of the common multiplier weight in frame, when present. */
  readonly similitudeCoordinate?: number;
}

type ConstrainedChart = ConstrainedDeligneLusztigExpression<ConstrainedParameter>;
type ChartProvider = (expression: ConstrainedChart) => TorusCharacterChart;

const chartProviders: Partial<Record<ConstrainedParameter['kind'], ChartProvider>> = {
  unitary: (expression) => ({
    frame: expression.weightFrame,
    coordinates: expression.coordinateWeights,
  }),
  'odd-orthogonal': (expression) => ({
    frame: signedCycleFrame(expression.group, expression.coset, 'B').weights,
    coordinates: expression.coordinateWeights,
  }),
  'even-orthogonal': (expression) => ({
    frame: evenOrthogonalFrame(expression.group).weights,
    coordinates: expression.coordinateWeights,
  }),
  symplectic: (expression) => {
    const frame = signedCycleFrame(expression.group, expression.coset, 'C');
    if (frame.similitude) {
      return {
        frame: frame.weights,
        coordinates: expression.coordinateWeights,
        similitudeCoordinate: frame.weights.length - 1,
      };
    }
    return { frame: frame.weights, coordinates: expression.coordinateWeights };
  },
};

/**
 * Resolve a GL, U, split Sp/GSp or supported SO chart in the caller's integral lattice.
 * The paired-lattice certificates preserve the SO vector form and the coupled GSp multiplier row.
 * Even SO charts use the expression's full torus Frobenius, including a nonsplit outer sign.
 * @throws RangeError for determinant-kernel or central-quotient charts without this basis.
 */
export function torusCharacterChart(expression: TorusCharacterExpression): TorusCharacterChart {
  if ('torusCycles' in expression) {
    return {
      frame: expression.naturalWeights,
      coordinates: expression.torusCycles.map((cycle) => expression.naturalWeights[cycle[0]]),
    };
  }
  const provider = chartProviders[expression.parameter.kind];
  if (provider === undefined) {
    throw new RangeError(
      'Character parameters require a full GL or U expression or certified split Sp/GSp or SO vector chart',
    );
  }
  return provider(expression);
}

/**
 * Validate one distinct ASCII identifier per ordered character generator.
 * Omitted names become k1, k2, ...; returned names are independent of the field size.
 * @throws RangeError for a wrong count, invalid identifier or repeated name.
 */
export function characterParameterNames(
  size: number,
  names?: readonly string[],
): readonly string[] {
  let labels: readonly string[];
  if (names === undefined) {
    labels = Array.from({ length: size }, (_, i) => 'k' + (i + 1));
  } else {
    labels = names;
  }
  if (labels.length !== size) {
    throw new RangeError('A torus character needs one name per generator');
  }
  const used = new Set<string>();
  for (const name of labels) {
    if (typeof name !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
      throw new RangeError('A character parameter name must be an identifier');
    }
    if (used.has(name)) {
      throw new RangeError('Character parameter names must be distinct');
    }
    used.add(name);
  }
  return Object.freeze([...labels]);
}
