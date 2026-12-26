import {
  q,
  symbolicConstant,
  symbolicElement,
  unipotentCharacters,
  type OrthogonalCharacterCore,
} from '../../src/index.js';
import { goOuterDatum, type OrthogonalForm } from '../fixtures/OrthogonalSimilitudes.ts';

export const forms = ['split', 'nonsplit'] as const;
export const reflection = { kind: 'even-field', cycles: [], fixed: 'reflection' } as const;
export const regular = { ...reflection, fixed: 'regular' } as const;
export const one = symbolicConstant(1);
export const x = symbolicElement('x', { fieldDegree: 1 });
export const y = symbolicElement('y', { fieldDegree: 2, norm: one });

/** Sign of an even-dimensional orthogonal space in the chosen Witt form. */
export function wittSign(form: OrthogonalForm): 1 | -1 {
  if (form === 'split') {
    return 1;
  }
  return -1;
}

/** Witt form left after removing a summand of the indicated sign. */
export function complement(form: OrthogonalForm, sign: 1 | -1): OrthogonalForm {
  if (wittSign(form) === sign) {
    return 'split';
  }
  return 'nonsplit';
}

/** Locate the trivial or Steinberg character by degree in the native SO table. */
export function core(
  rank: number,
  form: OrthogonalForm,
  steinberg: boolean = false,
): OrthogonalCharacterCore {
  const group = goOuterDatum(rank, form);
  let degree = q.pow(0);
  if (steinberg) {
    degree = q.pow(rank * (rank - 1));
  }
  const characterIndex = unipotentCharacters(group).characters.findIndex((c) =>
    c.degree.equals(degree),
  );
  if (characterIndex < 0) {
    throw new Error('Missing SO label of degree ' + String(degree));
  }
  return { rank, form, characterIndex };
}
