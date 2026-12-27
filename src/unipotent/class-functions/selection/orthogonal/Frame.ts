import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { OrdinaryOrthogonalGroup } from './Types.js';

export type Datum = RootDatum | RootDatumCoset;
export type Sign = 1 | -1;
export const names = ['SO', 'O', 'GSO', 'GO', 'PSO', 'PGO', 'PSO-image', 'PO-image'] as const;

/** The SO vector frame locates the two forks, including for an adjoint target. */
export interface Frame {
  readonly group: OrdinaryOrthogonalGroup;
  readonly vector: Datum;
  readonly rank: number;
  readonly witt: Sign;
  readonly full: boolean;
  readonly scalar: boolean;
  readonly image: boolean;
  readonly adjoint?: Datum;
}

export function frame(group: OrdinaryOrthogonalGroup): Frame {
  const { form, dimension, group: name } = group;
  if (!Number.isSafeInteger(dimension) || dimension < 3) {
    throw new RangeError('Use dimension at least three or select the orthogonal plane');
  }
  if (!names.includes(name) || !['split', 'nonsplit'].includes(form)) {
    throw new RangeError('Choose an orthogonal group and a Witt form');
  }
  if (dimension % 2 === 1 && form !== 'split') {
    throw new RangeError('Odd dimension has a single split vector frame');
  }
  const full = name === 'O' || name === 'PO-image' || name === 'GO' || name === 'PGO';
  const scalar = name === 'GSO' || name === 'GO';
  const image = name === 'PSO-image' || name === 'PO-image';
  let adjoint: Datum | undefined;
  if (dimension % 2 === 0 && (name === 'PSO' || name === 'PGO')) {
    if (form === 'split') {
      adjoint = rootdatum('pso', dimension);
    } else {
      adjoint = rootdatum('pso-', dimension);
    }
  }
  let vector: Datum = rootdatum('so', dimension);
  if (form === 'nonsplit') {
    vector = rootdatum('so-', dimension);
  }
  return {
    group,
    vector,
    rank: Math.floor(dimension / 2),
    witt: (1 - 2 * Number(form === 'nonsplit')) as Sign,
    full,
    scalar,
    image,
    ...(adjoint !== undefined && { adjoint }),
  };
}
