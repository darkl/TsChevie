import {
  freezeMatrix,
  identity,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { elementProduct } from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicElement } from '../SymbolicElements.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import type { SymplecticFrame } from './SymplecticFrame.js';

/** A torus chart together with its unchanged integral character embedding. */
export interface SymplecticChart {
  readonly kind: 'split' | 'mixed' | 'quadratic' | 'quartic' | 'double-negative';
  readonly action: Matrix;
  readonly rows: Matrix;
  readonly weights: Matrix;
  readonly coordinates: readonly SymbolicElement[];
}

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

/**
 * Use the actual signed Weyl matrix, including its multiplier column. The mixed
 * GSp chart (x,y,z) retains the coupled relation xy=N(z). A
 * hyperbolic quadratic torus uses (a,mu), or a alone in Sp, with no imposed norm.
 * The quartic chart retains N_(4/2)(a)=mu, with intermediate target degree two.
 * Two negative one-cycles share mu and retain both quadratic norm equations.
 */
export function symplecticChart(frame: SymplecticFrame, F: Matrix): SymplecticChart {
  const action = multiply(multiply(frame.weights, F), integerInverse(frame.weights));
  const size = frame.weights.length;
  const unit = symbolicConstant(1);
  const x = symbolicCycleElement('x', 1, 1, unit);
  const y = symbolicCycleElement('y', 1, 1, unit);
  let mu = unit;
  if (frame.similitude) {
    mu = symbolicElement('m', { fieldDegree: 1 });
  }
  let rows: Matrix;
  let kind: SymplecticChart['kind'];
  let coordinates: readonly SymbolicElement[];
  if (action[0][0] === 1 && action[1][1] === 1) {
    kind = 'split';
    rows = identity(size);
    coordinates = [x, y];
    if (frame.similitude) {
      coordinates = [x, y, mu];
    }
  } else if (action[0][0] === -1 && action[1][1] === -1) {
    kind = 'double-negative';
    rows = identity(size);
    coordinates = [symbolicCycleElement('x', 1, -1, mu), symbolicCycleElement('y', 1, -1, mu)];
    if (frame.similitude) {
      coordinates = [...coordinates, mu];
    }
  } else if (action[0][0] * action[1][1] === -1) {
    kind = 'mixed';
    let fixed = 0;
    if (action[1][1] === 1) {
      fixed = 1;
    }
    const other = 1 - fixed;
    const first = Array<number>(size).fill(0);
    first[fixed] = 1;
    const last = Array<number>(size).fill(0);
    last[other] = 1;
    rows = [first, last];
    coordinates = [x, symbolicCycleElement('z', 1, -1, unit)];
    if (frame.similitude) {
      const second = first.map((value) => -value);
      second[2] = 1;
      rows = [first, second, last];
      coordinates = [x, y, symbolicCycleElement('z', 1, -1, elementProduct([x, y]))];
    }
  } else if (action[0][1] * action[1][0] === 1) {
    kind = 'quadratic';
    const first = Array<number>(size).fill(0);
    first[0] = 1;
    rows = [first];
    coordinates = [symbolicCycleElement('z', 2, 1, mu)];
    if (frame.similitude) {
      rows = [first, [0, 0, 1]];
      coordinates = [coordinates[0], mu];
    }
  } else if (action[0][1] * action[1][0] === -1) {
    kind = 'quartic';
    const first = Array<number>(size).fill(0);
    first[0] = 1;
    rows = [first];
    coordinates = [symbolicCycleElement('z', 2, -1, mu)];
    if (frame.similitude) {
      rows = [first, [0, 0, 1]];
      coordinates = [coordinates[0], mu];
    }
  } else {
    throw new RangeError(
      'The symbolic torus action must be a signed permutation in the certified C2 frame',
    );
  }
  return Object.freeze({
    kind,
    action: freezeMatrix(action),
    rows: freezeMatrix(rows),
    weights: freezeMatrix(multiply(rows, frame.weights)),
    coordinates: Object.freeze(coordinates),
  });
}
