import { ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { typeDSpringerData } from '../../../type-d/TypeDSpringer.js';
import { typeDFamilyData } from '../../../type-d/TypeDData.js';
import { so4ClassAxis } from '../../../type-d/so4/SO4Data.js';
import {
  effectiveRationalColumns,
  type ClassicalFamilyData,
} from '../../../classical/ClassicalFamily.js';
import { classicalDOrderProduct } from '../../../type-d/ClassicalDProducts.js';
import { typeDUnipotentColumn } from '../../../type-d/TypeDColumn.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import type { EvenOrthogonalCharacteristicTwoBlock } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';

/** Native selected column and the full-isometry orbit in connected SO order. */
export interface CharacteristicTwoBlock {
  readonly info: EvenOrthogonalCharacteristicTwoBlock;
  readonly orientation: 'even' | 'odd' | 'unique';
  /** Direct and (when distinct) reversed columns in native orientation order. */
  readonly greenColumns: readonly number[];
  /** The selected connected column, which can be the reversed one. */
  readonly column: number;
  readonly family: (() => ClassicalFamilyData) | undefined;
  readonly order: LaurentPolynomial;
  readonly identity: boolean;
}

const cache = new Map<string, readonly CharacteristicTwoBlock[]>();

function vectorGroup(rank: number, form: 'split' | 'nonsplit'): RootDatum | RootDatumCoset {
  if (form === 'nonsplit') {
    return rootdatum('so-', 2 * rank);
  }
  return rootdatum('so', 2 * rank);
}

/** Read exact connected columns. In low rank the native A labels use the same D vector frame. */
export function characteristicTwoBlocks(
  rank: number,
  form: 'split' | 'nonsplit',
): readonly CharacteristicTwoBlock[] {
  const key = rank + ':' + form;
  const prior = cache.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const order = classicalDOrderProduct(rank, form === 'nonsplit').shift(rank * (rank - 1));
  if (rank === 1) {
    const result = Object.freeze([
      Object.freeze({
        info: Object.freeze({
          rank,
          form,
          unipotentLabel: '11',
          partition: Object.freeze([1, 1]),
          epsilonZeroParts: Object.freeze([]),
          geometricClassIndex: 0,
          componentRepresentative: 0,
          orthogonalLabels: Object.freeze(['11']),
        }),
        orientation: 'unique' as const,
        greenColumns: Object.freeze([0]),
        column: 0,
        family: undefined,
        order,
        identity: true,
      }),
    ]);
    cache.set(key, result);
    return result;
  }
  const U = unipotentClasses(vectorGroup(rank, form), 2);
  const raw = typeDSpringerData(rank, 2, false, form === 'nonsplit');
  const supports = new Map<string, number>();
  for (const [i, c] of raw.classes.entries()) {
    if (!supports.has(c.name)) {
      supports.set(c.name, i);
    }
  }
  const columns = raw.classes.map(() => new Map<number, number>());
  for (const [index, [support, component]] of effectiveRationalColumns(raw).entries()) {
    columns[support].set(component, index);
  }

  // Group the connected labels once, in native encounter order. A paired-block
  // invariant and a rational component can each distinguish equal partitions.
  const orbits = new Map<string, number[]>();
  let data: ClassicalFamilyData | undefined;
  const family = () => (data ??= typeDFamilyData(rank, 2, raw, form === 'nonsplit'));
  const entries = U.rationalClasses.map(([geometric, component], i) => {
    const native = U.classes[geometric];
    let support = supports.get(native.name);
    if (rank === 2 && form === 'split') {
      support = so4ClassAxis[geometric];
    }
    if (support === undefined) {
      const matches = raw.classes.flatMap((c, j) =>
        c.dimBu === native.dimBu && c.componentGroupOrder === native.componentGroupOrder ? [j] : [],
      );
      if (matches.length !== 1) {
        throw new RangeError('Cannot certify the native orthogonal vector partition');
      }
      support = matches[0];
    }
    const column = columns[support]?.get(component);
    if (column === undefined) {
      throw new Error('The native connected class must occur in the D Springer basis');
    }
    const physical = raw.classes[support];
    const invariant = JSON.stringify([
      physical.partition,
      physical.epsilonZeroParts,
      physical.dimBu,
      component,
    ]);
    const orbit = orbits.get(invariant) ?? [];
    orbit.push(i);
    orbits.set(invariant, orbit);
    return { geometric, component, column, physical, orbit, label: U.rationalClassNames[i] };
  });
  const result = entries.map((entry, i) => {
    const { physical, component, orbit } = entry;
    if (orbit.length > 2) {
      throw new Error('An orthogonal orbit splits into at most two connected classes');
    }
    let orientation: 'even' | 'odd' | 'unique' = 'unique';
    if (orbit.length === 2) {
      orientation = 'even';
      if (orbit[1] === i) {
        orientation = 'odd';
      }
    }
    return Object.freeze({
      info: Object.freeze({
        rank,
        form,
        unipotentLabel: entry.label,
        partition: physical.partition,
        epsilonZeroParts: physical.epsilonZeroParts ?? Object.freeze([]),
        geometricClassIndex: entry.geometric,
        componentRepresentative: component,
        orthogonalLabels: Object.freeze(orbit.map((index) => entries[index].label)),
      }),
      orientation,
      greenColumns: Object.freeze(orbit.map((index) => entries[index].column)),
      column: entry.column,
      family,
      order,
      identity: physical.partition[0] === 1,
    });
  });
  cache.set(key, Object.freeze(result));
  return result;
}

/**
 * Keep the native connected label. An omitted label selects identity.
 * @throws RangeError for an invalid rank, Witt form or connected label.
 */
export function characteristicTwoBlock(
  rank: number,
  form: 'split' | 'nonsplit',
  label?: string,
): CharacteristicTwoBlock {
  if (!Number.isSafeInteger(rank) || rank < 1 || (form !== 'split' && form !== 'nonsplit')) {
    throw new RangeError('Select a positive orthogonal rank and Witt form');
  }
  const choices = characteristicTwoBlocks(rank, form);
  const choice = choices.find((x) =>
    label === undefined ? x.identity : x.info.unipotentLabel === label,
  );
  if (choice === undefined) {
    throw new RangeError('Select an exact characteristic-two connected SO class label');
  }
  return choice;
}

/** One exact actual-character column in the native connected vector order. */
export function characteristicTwoColumn(block: CharacteristicTwoBlock): readonly ValuePolynomial[] {
  if (block.info.rank === 1) {
    return Object.freeze([ONE]);
  }
  if (block.info.rank >= 4) {
    return typeDUnipotentColumn(block.info.rank, block.info.form === 'nonsplit', block.column)
      .values;
  }
  const G = vectorGroup(block.info.rank, block.info.form);
  const table = unipotentValues(unipotentClasses(G, 2));
  const j = table.columnNames.indexOf(block.info.unipotentLabel);
  if (j < 0) {
    throw new Error('Missing native connected unipotent column');
  }
  return table.scalar.map((row) => row[j]);
}
