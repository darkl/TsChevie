import { freezeMatrix, integerInverse, multiply, type Matrix } from '../../../../algebra/Matrix.js';
import { elementProduct } from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicElement } from '../SymbolicElements.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import type { SymplecticFrame } from './SymplecticFrame.js';

/** A torus chart together with its unchanged integral character embedding. */
export interface SymplecticChart {
  readonly kind: 'split' | 'mixed' | 'quadratic' | 'quartic';
  readonly action: Matrix;
  readonly rows: Matrix;
  readonly weights: Matrix;
  readonly coordinates: readonly SymbolicElement[];
}

/**
 * Use the actual signed Weyl matrix, including its multiplier column. The mixed
 * GSp chart (x,y,z) retains the coupled relation xy=N(z). A
 * hyperbolic quadratic torus uses (a,mu), or a alone in Sp, with no imposed norm.
 * The quartic chart retains N_(4/2)(a)=mu, with intermediate target degree two.
 */
export function symplecticChart(frame: SymplecticFrame, F: Matrix): SymplecticChart {
  const action = multiply(multiply(frame.weights, F), integerInverse(frame.weights));
  const size = frame.weights.length;
  const x = symbolicElement('x', { fieldDegree: 1 });
  const y = symbolicElement('y', { fieldDegree: 1 });
  const unit = symbolicConstant(1);
  let rows: Matrix;
  let kind: SymplecticChart['kind'];
  let coordinates: readonly SymbolicElement[];
  if (action[0][0] === 1 && action[1][1] === 1) {
    kind = 'split';
    rows = Array.from({ length: size }, (_, i) =>
      Array.from({ length: size }, (_, j) => Number(i === j)),
    );
    coordinates = [x, y];
    if (frame.similitude) {
      coordinates = [x, y, symbolicElement('m', { fieldDegree: 1 })];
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
    coordinates = [x, symbolicElement('z', { fieldDegree: 2, norm: unit })];
    if (frame.similitude) {
      const second = first.map((value) => -value);
      second[2] = 1;
      rows = [first, second, last];
      coordinates = [x, y, symbolicElement('z', { fieldDegree: 2, norm: elementProduct([x, y]) })];
    }
  } else if (action[0][1] * action[1][0] === 1) {
    kind = 'quadratic';
    const first = Array<number>(size).fill(0);
    first[0] = 1;
    rows = [first];
    coordinates = [symbolicElement('z', { fieldDegree: 2 })];
    if (frame.similitude) {
      rows = [first, [0, 0, 1]];
      coordinates = [coordinates[0], symbolicElement('m', { fieldDegree: 1 })];
    }
  } else if (action[0][1] * action[1][0] === -1) {
    kind = 'quartic';
    const first = Array<number>(size).fill(0);
    first[0] = 1;
    let mu = unit;
    if (frame.similitude) {
      mu = symbolicElement('m', { fieldDegree: 1 });
    }
    rows = [first];
    coordinates = [symbolicElement('z', { fieldDegree: 4, norm: mu, normToDegree: 2 })];
    if (frame.similitude) {
      rows = [first, [0, 0, 1]];
      coordinates = [coordinates[0], mu];
    }
  } else {
    throw new RangeError(
      'This symbolic slice supports split, mixed, hyperbolic quadratic and quartic C2 tori',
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
