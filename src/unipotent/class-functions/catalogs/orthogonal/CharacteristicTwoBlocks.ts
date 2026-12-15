import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { q, ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { typeDSpringerData } from '../../../type-d/TypeDSpringer.js';
import { typeDFamilyData } from '../../../type-d/TypeDData.js';
import { so4ClassAxis, so4PositiveSwapRow } from '../../../type-d/so4/SO4Data.js';
import {
  classicalValueData,
  type ClassicalFamilyData,
} from '../../../classical/ClassicalFamily.js';
import { effectiveRationalColumns } from '../../../classical/ClassicalFamily.js';
import { classicalDOrderProduct } from '../../../type-d/ClassicalDProducts.js';
import { typeDUnipotentColumn } from '../../../type-d/TypeDColumn.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import type { EvenOrthogonalCharacteristicTwoBlock } from './CharacteristicTwoTypes.js';
export interface CharacteristicTwoBlock {
  readonly info: EvenOrthogonalCharacteristicTwoBlock;
  readonly orientation: 'even' | 'odd' | 'unique';
  readonly columns: readonly number[];
  readonly column: number;
  readonly family: (() => ClassicalFamilyData) | undefined;
  readonly order: LaurentPolynomial;
  readonly identity: boolean;
}
const cache = new Map<string, readonly CharacteristicTwoBlock[]>();
/** Read exact connected columns. In low rank the native A labels use the same D vector frame. */
export function characteristicTwoBlocks(
  rank: number,
  form: 'split' | 'nonsplit',
): readonly CharacteristicTwoBlock[] {
  const key = rank + ':' + form,
    prior = cache.get(key);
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
        columns: Object.freeze([0]),
        column: 0,
        family: undefined,
        order,
        identity: true,
      }),
    ]);
    cache.set(key, result);
    return result;
  }
  let input: RootDatum | RootDatumCoset = rootdatum('so', 2 * rank);
  if (form === 'nonsplit') {
    input = rootdatum('so-', 2 * rank);
  }
  const U = unipotentClasses(input, 2);
  const raw = typeDSpringerData(rank, 2, false, form === 'nonsplit'),
    columns = effectiveRationalColumns(raw);
  let data: ClassicalFamilyData | undefined;
  const family = () => (data ??= typeDFamilyData(rank, 2, raw, form === 'nonsplit'));
  const entries = U.rationalClasses.map(([geometric, component], i) => {
    const native = U.classes[geometric];
    let support = raw.classes.findIndex((c) => c.name === native.name);
    if (rank === 2 && form === 'split') {
      support = so4ClassAxis[geometric];
    }
    if (support < 0) {
      const matches = raw.classes.flatMap((c, j) =>
        c.dimBu === native.dimBu && c.componentGroupOrder === native.componentGroupOrder ? [j] : [],
      );
      if (matches.length !== 1) {
        throw new RangeError('Cannot certify the native orthogonal vector partition');
      }
      support = matches[0];
    }
    const column = columns.findIndex(([c, a]) => c === support && a === component);
    if (column < 0) {
      throw new Error('The native connected class must occur in the D Springer basis');
    }
    const physical = raw.classes[support];
    return { geometric, component, column, native, physical, label: U.rationalClassNames[i] };
  });
  const result = entries.map((entry) => {
    const { physical, component } = entry;
    const invariant = JSON.stringify([
      physical.partition,
      physical.epsilonZeroParts,
      physical.dimBu,
      component,
    ]);
    const orbit = entries.filter(
      (x) =>
        JSON.stringify([
          x.physical.partition,
          x.physical.epsilonZeroParts,
          x.physical.dimBu,
          x.component,
        ]) === invariant,
    );
    if (orbit.length > 2) {
      throw new Error('An orthogonal orbit splits into at most two connected classes');
    }
    let orientation: 'even' | 'odd' | 'unique' = 'unique';
    if (orbit.length === 2) {
      orientation = 'even';
      if (orbit[1] === entry) {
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
        orthogonalLabels: Object.freeze(orbit.map((x) => x.label)),
      }),
      orientation,
      columns: Object.freeze(orbit.map((x) => x.column)),
      column: entry.column,
      family,
      order,
      identity: physical.partition[0] === 1,
    });
  });
  cache.set(key, Object.freeze(result));
  return cache.get(key)!;
}
/** Keep the native connected label; an omitted label selects identity.
 * @throws RangeError for an invalid rank, Witt form or connected label. */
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
/** Exact connected centralizer order, sharing the existing Green factorization lazily. */
export function characteristicTwoUnipotentOrder(block: CharacteristicTwoBlock): LaurentPolynomial {
  if (block.identity) {
    return block.order;
  }
  if (block.family === undefined) {
    throw new Error('A torus has only identity unipotence');
  }
  const size = classicalValueData(block.family()).classSizes[block.column];
  if ('denominator' in size) {
    return block.order.mul(size.denominator).divExact(size.numerator);
  }
  return block.order.divExact(size);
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
  let G;
  if (block.info.form === 'nonsplit') {
    G = rootdatum('so-', 2 * block.info.rank);
  } else {
    G = rootdatum('so', 2 * block.info.rank);
  }
  const table = unipotentValues(unipotentClasses(G, 2));
  const j = table.columnNames.indexOf(block.info.unipotentLabel);
  if (j < 0) {
    throw new Error('Missing native connected unipotent column');
  }
  return table.scalar.map((row) => row[j]);
}
/** Signed ordinary Green values for a marked connected label and either D torus orientation. */
export function characteristicTwoGreen(
  block: CharacteristicTwoBlock,
  cycles: readonly {
    readonly length: number;
    readonly sign: 1 | -1;
  }[],
  reverse: boolean,
): LaurentPolynomial {
  if (block.identity) {
    let result = block.order.shift(-block.order.valuation),
      parity = block.info.rank - Number(block.info.form === 'nonsplit');
    for (const c of cycles) {
      result = result.divExact(q.pow(c.length).sub(c.sign));
      if (c.sign === 1) {
        parity--;
      }
    }
    if (parity % 2 !== 0) {
      result = result.neg();
    }
    return result;
  }
  if (block.info.rank >= 4) {
    const parts = (sign: 1 | -1) =>
      cycles
        .filter((c) => c.sign === sign)
        .map((c) => c.length)
        .sort((a, b) => b - a);
    let column;
    if (reverse && block.columns.length === 2) {
      column = block.columns[1];
    } else {
      column = block.columns[0];
    }
    return integralLeviPolynomialPower(
      typeDUnipotentColumn(block.info.rank, block.info.form === 'nonsplit', column).green(
        [parts(1), parts(-1)],
        1,
      ),
      1,
    );
  }
  if (block.family === undefined) {
    throw new Error('Expected a rooted connected orthogonal factor');
  }
  const family = block.family(),
    series = family.series[0];
  const parts = [1, -1].map((sign) =>
    cycles
      .filter((c) => c.sign === sign)
      .map((c) => c.length)
      .sort((a, b) => b - a),
  );
  const key = JSON.stringify(parts);
  // The pure permutation uses the second fork. The other fork is read by
  // the full-isometry partner of the connected unipotent column.
  let row = series.rowBipartitions.findIndex(
    (pair, i) => JSON.stringify(pair) === key && series.rowDegeneracies?.[i] !== 0,
  );
  if (series.rowDegeneracies?.[row] === 1 && block.info.rank === 2) {
    row = so4PositiveSwapRow;
  }
  if (row < 0) {
    throw new RangeError('No characteristic-two ordinary Green row has this torus type');
  }
  let column = block.columns[0];
  if (reverse && block.columns.length === 2) {
    column = block.columns[1];
  }
  return integralLeviPolynomialPower(
    classicalValueData(family).green[row][column].toRationalPolynomial(),
    1,
  );
}
