import { ONE, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { classicalBCFamilyData } from '../../../classical/ClassicalBCData.js';
import {
  effectiveRationalColumns,
  type ClassicalFamilyData,
} from '../../../classical/ClassicalFamily.js';
import {
  classicalSpringerData,
  type ClassicalSpringerData,
} from '../../../classical/springer/ClassicalSpringer.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import { classicalDOrderProduct } from '../../../type-d/ClassicalDProducts.js';
import { orthogonalClassPermutation } from '../../../type-d/OrthogonalClassActions.js';
import { typeDFamilyData } from '../../../type-d/TypeDData.js';
import { typeDSpringerData } from '../../../type-d/TypeDSpringer.js';
import type {
  SignedJordanCycle,
  OddOrthogonalJordanParameter,
  OddOrthogonalMinusBlock,
  OddOrthogonalPlusBlock,
} from '../ConstrainedExpressionTypes.js';

import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import type { DecoratedTraceOrbit } from '../../catalogs/TraceOrbits.js';

type WittForm = OddOrthogonalMinusBlock['form'];

/**
 * A GL pair is hyperbolic. Every copy of a unitary orbit reverses the
 * Witt sign, regardless of the trace degree. In odd dimension this same
 * product determines the discriminant of the remaining odd space.
 */
export function orthogonalWittSign(
  primary: readonly (DecoratedTraceOrbit | SignedJordanCycle)[],
  ...blocks: readonly (Pick<OrthogonalBlockChoice, 'form'> | undefined)[]
): 1 | -1 {
  let parity = 0;
  for (const block of blocks) {
    if (block?.form === 'nonsplit') {
      parity++;
    }
  }
  for (const p of primary) {
    if (p.sign === -1) {
      if ('multiplicity' in p) {
        parity += p.multiplicity;
      } else {
        parity += primaryBlockSize(p);
      }
    }
  }
  if (parity % 2 === 0) {
    return 1;
  }
  return -1;
}

/** A full isometry orbit of rational unipotent classes in one connected SO factor. */
export interface OrthogonalBlockOrbit {
  /** Rank of the connected factor, including rank zero for the +1 line. */
  readonly rank: number;
  /** Jordan sizes in the orthogonal vector representation, including in type A frames. */
  readonly partition: readonly number[];
  /** Canonical representative, the first entry of labels in native SO order. */
  readonly unipotentLabel: string;
  /** Connected rational labels. A very-even orbit retains both orientations here. */
  readonly labels: readonly string[];
  /** Native [geometric support, component representative] pairs parallel to labels. */
  readonly columns: readonly (readonly [number, number])[];
}

/** The connected SO factor and the columns of its B/D Green calculation in vector coordinates. */
export interface OrthogonalBlockChoice {
  readonly orbit: OrthogonalBlockOrbit;
  readonly form: WittForm | undefined;
  readonly order: LaurentPolynomial;
  readonly identity: boolean;
  readonly greenColumns: readonly number[];
  readonly family?: () => ClassicalFamilyData;
}

const choices = new Map<string, readonly OrthogonalBlockChoice[]>();

/** Order polynomial of the connected SO factor, including a line or a torus. */
export function orthogonalFactorOrder(rank: number, form: WittForm | undefined): LaurentPolynomial {
  if (form !== undefined) {
    return classicalDOrderProduct(rank, form === 'nonsplit').shift(rank * (rank - 1));
  }
  let order = ONE;
  for (let i = 1; i <= rank; i++) {
    order = order.mul(q.pow(2 * i).sub(1));
  }
  return order.shift(rank * rank);
}

// The identity has trivial component and first support. In an A-chain
// presentation the native identity labels are columns of height rank+1
// for each factor. Read those labels without constructing every class.
function identityBlock(
  rank: number,
  form: WittForm | undefined,
  dimension: number,
): OrthogonalBlockChoice {
  let label = '1'.repeat(dimension);
  if (dimension > 2) {
    const { components } = rootdatum('so', dimension);
    if (components.every((c) => c.type === 'A')) {
      label = components.map((c) => '1'.repeat(c.indices.length + 1)).join(',');
    }
  }
  return Object.freeze({
    orbit: Object.freeze({
      rank,
      partition: Object.freeze(Array<number>(dimension).fill(1)),
      unipotentLabel: label,
      labels: Object.freeze([label]),
      columns: Object.freeze([Object.freeze([0, 0] as const)]),
    }),
    form,
    order: orthogonalFactorOrder(rank, form),
    identity: true,
    greenColumns: Object.freeze([]),
  });
}

interface NativeOrbit {
  readonly labels: string[];
  readonly columns: (readonly [number, number])[];
}

function nativeDatum(dimension: number, form: WittForm | undefined) {
  if (form === 'nonsplit') {
    return rootdatum('so-', dimension);
  }
  return rootdatum('so', dimension);
}

// Native SO3 and SO6 labels use the covering A-chain partition. In these
// chains the Springer fibre dimension distinguishes the geometric supports.
// Certify uniqueness before transferring a component index. The centre is
// trivial or of order two here, so the identity fixes its entire indexing.
function nativeOrbits(
  dimension: number,
  form: WittForm | undefined,
  data: ClassicalSpringerData,
): Map<string, NativeOrbit> {
  const uc = unipotentClasses(nativeDatum(dimension, form), 0);
  const orbits = new Map<string, NativeOrbit>();
  for (const [i, pair] of uc.rationalClasses.entries()) {
    const [support, component] = pair;
    const native = uc.classes[support];
    let partition = native.partition;
    if (partition.reduce((sum, part) => sum + part, 0) !== dimension) {
      const matches = data.classes.filter(
        (c) => c.dimBu === native.dimBu && c.componentGroupOrder === native.componentGroupOrder,
      );
      if (
        uc.group.components.length !== 1 ||
        uc.group.components[0].type !== 'A' ||
        matches.length !== 1
      ) {
        throw new Error('Cannot certify the vector partition of this orthogonal class');
      }
      partition = matches[0].partition;
    }
    const key = JSON.stringify([partition, component]);
    const entry = orbits.get(key) ?? { labels: [], columns: [] };
    entry.labels.push(uc.rationalClassNames[i]);
    entry.columns.push(pair);
    orbits.set(key, entry);
  }
  return orbits;
}

function rootedBlocks(
  rank: number,
  form: WittForm | undefined,
  dimension: number,
): readonly OrthogonalBlockChoice[] {
  const twisted = form === 'nonsplit';
  let data: ClassicalSpringerData;
  let build: () => ClassicalFamilyData;
  if (form === undefined) {
    data = classicalSpringerData('B', rank, true, 0);
    build = () => classicalBCFamilyData('B', rank, 0, data);
  } else {
    data = typeDSpringerData(rank, 0, false, twisted);
    build = () => typeDFamilyData(rank, 0, data, twisted);
  }
  const native = nativeOrbits(dimension, form, data);
  const raw = effectiveRationalColumns(data);
  const order = orthogonalFactorOrder(rank, form);
  let cache: ClassicalFamilyData | undefined;
  const family = (): ClassicalFamilyData => (cache ??= build());

  // A reflection on an even space acts by the natural fork. Retain
  // both connected labels of a very-even partition so a larger group
  // can impose its determinant constraint on the joint tuple.
  let action: readonly number[] = raw.map((_, i) => i);
  if (form !== undefined) {
    const fork = Array.from({ length: rank }, (_, i) => i);
    fork[0] = 1;
    fork[1] = 0;
    const outer = orthogonalClassPermutation(fork, [0, 1], data.classes, raw);
    if (outer === undefined) {
      throw new Error('Expected the natural orthogonal component action');
    }
    action = outer;
  }
  const result: OrthogonalBlockChoice[] = [];
  for (const [i, [support, component]] of raw.entries()) {
    if (action[i] < i) {
      continue;
    }
    const partition = data.classes[support].partition;
    const key = JSON.stringify([partition, component]);
    const record = native.get(key);
    const greenColumns = [i];
    if (action[i] !== i) {
      greenColumns.push(action[i]);
    }
    if (record === undefined || record.labels.length !== greenColumns.length) {
      throw new Error('Native orthogonal labels must match the certified component orbit');
    }
    native.delete(key);
    const orbit = Object.freeze({
      rank,
      partition,
      unipotentLabel: record.labels[0],
      labels: Object.freeze(record.labels),
      columns: Object.freeze(record.columns),
    });
    result.push(
      Object.freeze({
        orbit,
        form,
        order,
        identity: partition[0] === 1,
        greenColumns: Object.freeze(greenColumns),
        family,
      }),
    );
  }
  if (native.size !== 0) {
    throw new Error('Unmatched rational orthogonal class labels');
  }
  return Object.freeze(result);
}

/** Iterate one representative per full orthogonal orbit, independently of q and the Green solver. */
export function orthogonalBlockChoices(
  rank: number,
  form?: WittForm,
  identityOnly: boolean = false,
): readonly OrthogonalBlockChoice[] {
  const key = String(rank) + ':' + (form ?? 'odd') + ':' + String(identityOnly);
  let result = choices.get(key);
  if (result === undefined) {
    let dimension = 2 * rank;
    if (form === undefined) {
      dimension++;
    }
    if (identityOnly || dimension <= 2) {
      result = Object.freeze([identityBlock(rank, form, dimension)]);
    } else {
      result = rootedBlocks(rank, form, dimension);
    }
    choices.set(key, result);
  }
  return result;
}

/** Choose the same connected representative for direct expressions and catalog lookups. */
export function orthogonalParameters(
  positive: OrthogonalBlockChoice,
  negative?: OrthogonalBlockChoice,
): Pick<OddOrthogonalJordanParameter, 'plusOne' | 'minusOne'> {
  const plusOne = Object.freeze({
    rank: positive.orbit.rank,
    unipotentLabel: positive.orbit.unipotentLabel,
  });
  if (negative?.form === undefined) {
    return { plusOne };
  }
  return {
    plusOne,
    minusOne: Object.freeze({
      rank: negative.orbit.rank,
      form: negative.form,
      unipotentLabel: negative.orbit.unipotentLabel,
    }),
  };
}

/** Accept either native label in a full isometry orbit. Defer class data for identity. */
export function selectOrthogonalBlock(
  size: number,
  label?: string,
  form?: WittForm,
): OrthogonalBlockChoice {
  const [identity] = orthogonalBlockChoices(size, form, true);
  if (label === undefined || label === identity.orbit.unipotentLabel) {
    return identity;
  }
  const choice = orthogonalBlockChoices(size, form).find((c) => c.orbit.labels.includes(label));
  if (choice === undefined) {
    throw new RangeError('Select a native rational unipotent label on this orthogonal space');
  }
  return choice;
}

/** Validate the two eigenspace ranks before constructing any class metadata. */
export function orthogonalSelections(
  rank: number,
  plus: OddOrthogonalPlusBlock,
  minus?: OddOrthogonalMinusBlock,
) {
  if (!Number.isSafeInteger(plus?.rank) || plus.rank < 0 || plus.rank > rank) {
    throw new RangeError(
      'The +1 space requires an integral rank between zero and the ambient rank',
    );
  }
  if (
    minus !== undefined &&
    (!Number.isSafeInteger(minus.rank) ||
      minus.rank < 1 ||
      minus.rank > rank - plus.rank ||
      (minus.form !== 'split' && minus.form !== 'nonsplit'))
  ) {
    throw new RangeError('The −1 space requires a positive rank and a split or nonsplit form');
  }
  let negative: OrthogonalBlockChoice | undefined;
  if (minus !== undefined) {
    negative = selectOrthogonalBlock(minus.rank, minus.unipotentLabel, minus.form);
  }
  return { positive: selectOrthogonalBlock(plus.rank, plus.unipotentLabel), negative };
}
