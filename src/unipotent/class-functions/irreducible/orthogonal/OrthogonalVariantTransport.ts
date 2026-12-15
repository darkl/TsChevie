import {
  fractions,
  freezeMatrix,
  identity,
  integerInverse,
  inverse,
  multiply,
  rationalMultiply,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { classicalDGraphFrames } from '../../../type-d/TypeDClassFrames.js';
import { isD2RootSystem } from '../../../type-d/so4/SO4Datum.js';
import { signedRootFrame } from '../../../classical/characters/SignedWords.js';
import { orthogonalCharacterDomain } from './OrthogonalCharacterDomain.js';
import type {
  OrthogonalVariantInput,
  OrthogonalVariantTransport,
} from './OrthogonalVariantTypes.js';

/** Original datum and the SO source, with the certified finite scalar factors. */
export interface OrthogonalVariantDomain {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
  readonly transport: OrthogonalVariantTransport;
  readonly scalarCount: number;
  readonly finiteSign: boolean;
}

function same(a: Matrix, b: Matrix): boolean {
  return (
    a.length === b.length &&
    a.every((row, i) => row.length === b[i].length && row.every((x, j) => x === b[i][j]))
  );
}

/** Recognize pinned B/D roots and their total Frobenius action, independent of the lattice basis. */
export function orthogonalVariantDomain(
  input: OrthogonalVariantInput,
  even: boolean,
  characteristicTwo: boolean,
): OrthogonalVariantDomain {
  if (!(input instanceof RootDatum) && !(input instanceof RootDatumCoset)) {
    if (even || characteristicTwo || (input.kind !== 'o' && input.kind !== 'go')) {
      throw new RangeError(
        'Odd O and GO scalar extensions require odd dimension and odd characteristic',
      );
    }
    const domain = orthogonalCharacterDomain(input.specialOrthogonal, { kind: 'odd-orthogonal' });
    return {
      group: domain.group,
      ...(domain.coset && { coset: domain.coset }),
      specialOrthogonal: input.specialOrthogonal,
      scalarCount: 1,
      finiteSign: input.kind === 'o',
      transport: Object.freeze({
        kind: 'odd-scalar-extension',
        rootOrder: Object.freeze(Array.from({ length: domain.group.semisimpleRank }, (_, i) => i)),
        rootPullback: Object.freeze(
          fractions(identity(domain.group.rank)).map((row) => Object.freeze(row)),
        ),
        centralCocharacters: freezeMatrix([]),
      }),
    };
  }
  if (!characteristicTwo) {
    throw new RangeError(
      'Connected orthogonal isogeny transport requires characteristic two; odd-q adjoint fixed points need separate data',
    );
  }
  let group: RootDatum;
  let coset: RootDatumCoset | undefined;
  if (input instanceof RootDatumCoset) {
    group = input.W;
    coset = input;
  } else {
    group = input;
  }
  const n = group.semisimpleRank;
  if (n < 1 || (even && n < 2) || (coset && coset.order > 2)) {
    throw new RangeError(
      'Expected B/D Frobenius of order at most two; triality requires another source',
    );
  }
  const component = group.components[0];
  let frames: readonly (readonly number[])[] = [];
  if (even) {
    if (isD2RootSystem(group) || (group.components.length === 1 && component.type === 'D')) {
      frames = classicalDGraphFrames(group);
    } else if (group.components.length === 1 && component.type === 'A' && n === 3) {
      const [a, b, c] = component.indices;
      frames = [[a, c, b]];
    }
  } else if (
    group.components.length === 1 &&
    (component.type === 'B' ||
      (n === 2 && component.type === 'C') ||
      (n === 1 && component.type === 'A'))
  ) {
    let order = component.indices;
    if (n > 1) {
      order = signedRootFrame(group, 'B');
    }
    frames = [order];
  }
  const source = rootdatum('so', 2 * n + Number(!even));
  const central = group.centralCocharacters.basis;
  const F = coset?.F ?? identity(group.rank);
  if (!same(multiply(central, transpose(integerInverse(F))), central)) {
    throw new RangeError('The connected scalar center must have split Frobenius');
  }
  for (const rootOrder of frames) {
    if (
      !same(
        rootOrder.map((i) => rootOrder.map((j) => group.cartan[i][j])),
        source.cartan,
      )
    ) {
      continue;
    }
    const permutation = rootOrder.map((i) => rootOrder.indexOf(coset?.phi[i] ?? i));
    const split = permutation.every((x, i) => x === i);
    const nonsplit = even && permutation.every((x, i) => x === (i < 2 ? 1 - i : i));
    if (!split && !nonsplit) {
      continue;
    }
    let specialOrthogonal: RootDatum | RootDatumCoset = source;
    if (nonsplit) {
      specialOrthogonal = rootdatum('so-', 2 * n);
    }
    const roots = rootOrder.map((i) => group.simpleroots[i]);
    const pullback = rationalMultiply(inverse(fractions(source.simpleroots)), fractions(roots));
    let sourceF: Matrix = identity(n);
    if (specialOrthogonal instanceof RootDatumCoset) {
      sourceF = specialOrthogonal.F;
    }
    const left = rationalMultiply(fractions(sourceF), pullback);
    const right = rationalMultiply(pullback, fractions(F));
    if (left.some((row, i) => row.some((x, j) => !x.equals(right[i][j])))) {
      throw new RangeError('The SO root transport must intertwine the full Frobenius');
    }
    return {
      group,
      ...(coset && { coset }),
      specialOrthogonal,
      scalarCount: group.rank - n,
      finiteSign: false,
      transport: Object.freeze({
        kind: 'characteristic-two-isogeny',
        rootOrder: Object.freeze([...rootOrder]),
        rootPullback: Object.freeze(pullback.map((row) => Object.freeze(row))),
        centralCocharacters: central,
      }),
    };
  }
  throw new RangeError('No compatible B/D root frame with the supplied SO Frobenius was certified');
}
