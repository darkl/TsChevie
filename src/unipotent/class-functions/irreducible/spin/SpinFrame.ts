import {
  fractions,
  identity,
  inverse,
  rationalMultiply,
  transpose,
  type RationalMatrix,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset, spets } from '../../../../rootdata/RootDatumCoset.js';
import { spinDiagram, spinExtensionPresentation } from './SpinExtension.js';
import { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import type { TorsionCoordinate } from '../../../../rootdata/semisimple/geometric/SemisimpleTypes.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { spinIsogeny } from '../../../classical/isogeny/OrthogonalIsogeny.js';
import { finiteField, type FiniteField } from '../../../FiniteField.js';

/** Paired natural and integral torus coordinates for the specified covering group. */
export interface SpinFrame {
  readonly group: RootDatum;
  readonly ambient: RootDatumCoset;
  readonly field: FiniteField;
  readonly rank: number;
  readonly even: boolean;
  readonly form: 'split' | 'nonsplit';
  readonly rootOrder: readonly number[];
  readonly kernel: SemisimpleElement;
  readonly lattice: RationalMatrix;
  readonly logarithm: readonly Rational[];
  readonly coveringSign: 1 | -1;
  readonly normalized: readonly Rational[];
}

// Pair natural coordinates with the simple coroots. Solve the same
// equations in the supplied X, retaining the actual half-spin node.
function derivedFrame(group: RootDatum, even: boolean): RationalMatrix {
  const rank = group.rank;
  if (spinIsogeny(group) === undefined && group.corootLattice.quotient.torsion.length !== 0) {
    throw new RangeError('The character lattice must retain the Spin covering sign');
  }
  const natural = identity(rank);
  for (let i = 1; i < rank; i++) {
    natural[i][i - 1] = 1;
    natural[i][i] = -1;
  }
  natural[0][0] = -2;
  if (even) {
    natural[0][0] = -1;
    natural[0][1] = -1;
  }
  return rationalMultiply(
    fractions(transpose(natural)),
    inverse(fractions(transpose(group.simplecoroots))),
  );
}

/** Convert a physical logarithm into X tensor Q and retain the sign in Y tensor Q/Z. */
export function spinFrame(
  input: RootDatum | RootDatumCoset,
  q: number | bigint,
  coordinates: readonly TorsionCoordinate[],
  coveringSign: 1 | -1 = -1,
  centralBasis?: Matrix,
): SpinFrame {
  const field = finiteField(q, 0);
  if (field.characteristic === 2) {
    throw new RangeError('Faithful Spin rows require an odd field');
  }
  let ambient: RootDatumCoset;
  if (input instanceof RootDatum) {
    ambient = spets(input);
  } else {
    ambient = input;
  }
  const group = ambient.W;
  const rank = group.semisimpleRank;
  const { even, graph } = spinDiagram(ambient);
  const rootOrder = Array.from({ length: rank }, (_, i) => i);
  if (coordinates.length !== group.rank) {
    throw new RangeError('Supply a logarithm on the full Spin character lattice');
  }
  const physical = Array.from(coordinates, Rational.of);
  const center = group.rank - rank;
  const half = new Rational(1, 2);
  let lattice: RationalMatrix;
  let normalized: readonly Rational[];
  let kernel: SemisimpleElement;
  if (center === 0) {
    if (centralBasis !== undefined) {
      throw new RangeError('A semisimple Spin datum has no central torus basis');
    }
    lattice = derivedFrame(group, even);
    normalized = physical.map(moduloOne);
    kernel = new SemisimpleElement(
      group,
      inverse(lattice).map((row) => row[0]),
    );
  } else {
    const presentation = spinExtensionPresentation(ambient, centralBasis);
    lattice = fractions(presentation.characterMap);
    if (!moduloOne(physical[0].mul(field.q - 1n).div(2)).equals(half)) {
      throw new RangeError('A faithful GSpin label needs a rational nonsquare multiplier');
    }
    normalized = physical.slice(center).map((x) => moduloOne(x.sub(physical[0].div(2))));
    kernel = new SemisimpleElement(
      group,
      presentation.centralBasis[0].map((x) => half.mul(x)),
    );
  }
  if (kernel.order !== 2n) {
    throw new RangeError('The Spin covering sign must survive the central map');
  }
  let form: 'split' | 'nonsplit' = 'split';
  if (graph) {
    form = 'nonsplit';
  }
  const logarithm = rationalMultiply([physical], lattice)[0];
  return {
    group,
    ambient,
    rank,
    even,
    form,
    field,
    kernel,
    lattice,
    rootOrder,
    logarithm,
    normalized,
    coveringSign,
  };
}

/** Compute v(qE−1) before any reduction. The vector lattice would lose covering phases. */
export function spinTorusWeight(frame: SpinFrame, action: Matrix): readonly bigint[] {
  const { logarithm, field, kernel } = frame;
  const image = rationalMultiply([logarithm], fractions(action))[0];
  const character = image.map((x, i) => {
    const weight = x.mul(field.q).sub(logarithm[i]);
    if (weight.denominator !== 1n) {
      throw new RangeError('The dual point is not rational in the supplied character lattice');
    }
    return weight.numerator;
  });
  const expected = new Rational(1 - frame.coveringSign, 4);
  if (!kernel.evaluate(character).equals(expected)) {
    if (frame.coveringSign === -1) {
      throw new RangeError('The torus character must be faithful on the Spin kernel');
    }
    throw new RangeError('The vector-sector torus character must kill the Spin kernel');
  }
  return Object.freeze(character);
}
