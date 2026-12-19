import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { q } from '../../../../../algebra/LaurentPolynomial.js';
import { trialityCosetClass } from '../../../../levi/shared/TrialityLevi.js';
import { hasCyclicTrialityA1 } from '../TrialityInput.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import type { TrialityJordanClass } from '../TrialityJordanClass.js';
import type { TrialityClassData, TrialityOrdinaryClass } from './TrialityClassTypes.js';

/** Published class-family mark, independent of the native character and rational-class indices. */
export type PublishedClass =
  | readonly [1, number]
  | TrialityInvolutionClass['publishedClass']
  | readonly [3 | 5 | 7 | 10, 0 | 1]
  | readonly [4 | 9, 0 | 1 | 2]
  | readonly [6 | 8 | 11 | 12 | 13 | 14 | 15, 0];

// Regular class families in the seven preferred Weyl-coset classes, independently
// marked by |G|/classlength in the generic tables. These are label metadata only.
const regularFamilies = [11, 6, 15, 8, 14, 12, 13] as const;

// Published u0..u6/u7 order differs from the native Green column order.
// The rational suffixes retain the independently checked split and twisted marks.
const oddUnipotentLabels: readonly string[] = [
  '11111111',
  '221111',
  '3221',
  '3311(11)',
  '3311(2)',
  '53',
  '71',
];
const evenUnipotentLabels: readonly string[] = [
  '11111111',
  '(22)1111',
  '2222',
  '3311(11)',
  '3311(2)',
  '44',
  '62(11)',
  '62(2)',
];

/** The normalized action is identity or reversal on the simple roots. Certify the
 * remaining two directions as Phi3 or Phi6 even if the containing torus changes. */
function a2Column(parameter: TrialityJordanClass): readonly [4 | 9, 0 | 1 | 2] {
  const C = parameter.centralizer;
  const action = characteristicPolynomial(C.F);
  let family: 4 | 9;
  if (
    C.phi[0] === 0 &&
    C.phi[1] === 1 &&
    action.equals(q.sub(1).pow(2).mul(q.pow(2).add(q).add(1)))
  ) {
    family = 4;
  } else if (
    C.phi[0] === 1 &&
    C.phi[1] === 0 &&
    action.equals(q.pow(2).sub(1).mul(q.pow(2).sub(q).add(1)))
  ) {
    family = 9;
  } else {
    throw new RangeError('The A2 diagram and center require a certified split or unitary action');
  }
  const label = parameter.unipotentClass.label;
  if (label === '111') {
    return Object.freeze([family, 0] as const);
  }
  if (label === '21') {
    return Object.freeze([family, 1] as const);
  }
  if (label === '3') {
    return Object.freeze([family, 2] as const);
  }
  throw new RangeError('Select an A2 unipotent label 111, 21 or 3');
}

/** The A1 root is fixed. Certify the cubic action on its full central complement. */
function cubicA1Column(parameter: TrialityJordanClass): readonly [5 | 10, 0 | 1] {
  const C = parameter.centralizer;
  const action = characteristicPolynomial(C.F);
  let family: 5 | 10;
  if (C.phi[0] !== 0) {
    throw new RangeError('The cubic-center A1 root requires normalized split Frobenius');
  }
  if (action.equals(q.pow(3).sub(1).mul(q.sub(1)))) {
    family = 5;
  } else if (action.equals(q.pow(3).add(1).mul(q.sub(1)))) {
    family = 10;
  } else {
    throw new RangeError('The A1 center requires a certified cubic Frobenius action');
  }
  const label = parameter.unipotentClass.label;
  if (label === '11') {
    return Object.freeze([family, 0] as const);
  }
  if (label === '2') {
    return Object.freeze([family, 1] as const);
  }
  throw new RangeError('Select the identity or regular cubic-center A1 unipotent label');
}

/** Identify a validated supplied class using its full rational centralizer action.
 * @throws RangeError for an uncertified center or unrecognized native rational mark. */
export function trialityUnipotentClassMark(
  data: TrialityClassData<TrialityOrdinaryClass>,
): PublishedClass {
  const parameter = data.parameter;
  if (parameter.kind === 'unipotent') {
    let labels = oddUnipotentLabels;
    if (data.characteristic === 2) {
      labels = evenUnipotentLabels;
    }
    const column = labels.indexOf(parameter.label);
    if (column < 0) {
      throw new RangeError('Missing published mark for the native triality unipotent class');
    }
    return Object.freeze([1, column] as const);
  }
  if (parameter.kind === 'regular-semisimple') {
    const family = regularFamilies[trialityCosetClass(data.coset.W, parameter.torus.F)];
    return Object.freeze([family, 0] as const);
  }
  if (parameter instanceof TrialityInvolutionClass) {
    return parameter.publishedClass;
  }
  const C = parameter.centralizer;
  if (
    C.W.components.length === 1 &&
    C.W.components[0].type === 'A' &&
    C.W.rootLattice.quotient.torsion.length === 0
  ) {
    if (C.W.semisimpleRank === 1) {
      return cubicA1Column(parameter);
    }
    if (C.W.semisimpleRank === 2) {
      return a2Column(parameter);
    }
  }
  if (!hasCyclicTrialityA1(C)) {
    throw new RangeError(
      'Select a cyclic A1^3, cubic-center A1 or A2 Jordan class, or a marked triality involution',
    );
  }
  // The three simple roots contribute trace zero. Only the one-dimensional center remains.
  const trace = C.F.reduce((sum, row, i) => sum + BigInt(row[i]), 0n);
  let family: 3 | 7;
  if (trace === 1n) {
    family = 3;
  } else if (trace === -1n) {
    family = 7;
  } else {
    throw new RangeError('The cyclic A1^3 center requires split or norm-one Frobenius');
  }
  const label = parameter.unipotentClass.label;
  if (label === '11,11,11') {
    return Object.freeze([family, 0] as const);
  }
  if (label === '2,2,2') {
    return Object.freeze([family, 1] as const);
  }
  throw new RangeError('Select the identity or regular cyclic A1^3 unipotent label');
}
