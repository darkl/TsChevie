import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import {
  signedImageCycles,
  signedOrdinaryGreenRow,
} from '../../../../classical/characters/SignedWords.js';
import { partitionStatistic } from '../../../../classical/characters/SymmetricCharacters.js';
import { greenTable, unipotentClasses } from '../../../../green/ValueTables.js';
import { typeAGreenValue } from '../../../../type-a/TypeAGreenValues.js';
import type { E6Factor } from '../../e6/Factors.js';
import { frame } from '../Factors.js';
import type { OddE7Domain } from './Domains.js';

type Green = (word: readonly number[]) => Value;
const supports = new WeakMap<OddE7Domain, readonly number[] | null>();
/** The selected orthogonal quartet has half-sum in the ambient root lattice. */
export function quartet(d: OddE7Domain): readonly number[] | undefined {
  const known = supports.get(d);
  if (known !== undefined) {
    return known ?? undefined;
  }
  const roots = d.centralizer.W.simpleroots;
  for (let mask = 0; mask < 1 << roots.length; mask++) {
    const nodes = roots.flatMap((_, i) => ((mask & (1 << i)) !== 0 ? [i] : []));
    if (nodes.length !== 4) {
      continue;
    }
    if (!nodes.every((i) => nodes.every((j) => i === j || d.centralizer.W.cartan[i][j] === 0))) {
      continue;
    }
    if (roots[0].every((_, k) => nodes.reduce((s, i) => s + roots[i][k], 0) % 2 === 0)) {
      supports.set(d, Object.freeze(nodes));
      return nodes;
    }
  }
  supports.set(d, null);
  return undefined;
}

/** Omitted nodes meeting the active matching swap the two adjacent blocks. */
export function neighbors(d: OddE7Domain, nodes: readonly number[], i: number): readonly number[] {
  const adjacent = nodes.filter((j) => d.centralizer.W.cartan[i][j] === -1);
  if (adjacent.length !== 0 && adjacent.length !== 2) {
    throw new Error('The selected matching is not a quadratic Levi');
  }
  return adjacent;
}

/** Sign on the active blocks, including permutations of whole factors. */
export function blockSign(d: OddE7Domain, nodes: readonly number[]): 1 | -1 {
  const image = nodes.map((i) => 1 + nodes.indexOf(d.centralizer.phi[i]));
  const cycles = signedImageCycles(image).partitions[0];
  return ([1, -1] as const)[(nodes.length - cycles.length) % 2];
}

// Read the actual permutation on the small blocks. A cycle of factors
// gives a single return at q^a. A reversed chain gives the Ennola twist
// in that field, even when a is even.
function linear(d: OddE7Domain, f: E6Factor, name: string): Green | undefined {
  if (!/^[2468]+$/.test(name)) {
    return undefined;
  }
  const partition = Array.from(name, (x) => Number(x) / 2);
  const degree = f.cycle.length;
  const shift = degree * partitionStatistic(partition);
  const first = f.cycle[0];
  const last = f.cycle[degree - 1];
  const twist = d.centralizer.phi[last[0]] !== first[0];
  const frobenius = ([1, -1] as const)[Number(twist)];
  const size = (first.length + 1) / 2;
  return (word) => {
    const image = Array.from({ length: size }, (_, i) => i + 1);
    for (const copy of f.cycle) {
      for (const node of word) {
        const j = copy.indexOf(node);
        if (j < 0) {
          continue;
        }
        const index = (j + 1) / 2;
        for (let i = 0; i < size; i++) {
          if (image[i] === index) {
            image[i]++;
          } else if (image[i] === index + 1) {
            image[i]--;
          }
        }
      }
    }
    if (twist) {
      for (let i = 0; i < size; i++) {
        image[i] = size + 1 - image[i];
      }
    }
    const cycles = signedImageCycles(image).partitions[0];
    return Value.of(typeAGreenValue({ degree, partition, frobenius }, cycles).shift(shift));
  };
}

// In the embedded split frames the active fork is [1,3] in D4 and
// [0,3,5] in D6. In the graph return the two active arms are the
// exchanged forks of SO8-. Their relative B2 generators are reversed.
function orthogonalData(rank: number, graph: boolean) {
  let group;
  if (graph) {
    group = rootdatum('so-', 2 * rank);
  } else {
    group = rootdatum('halfspin', 2 * rank);
  }
  const uc = unipotentClasses(group, 3);
  const table = greenTable(uc, { exact: true });
  const [principal, series] = uc.springerSeries;
  const rows = table.scalar.slice(principal.localSystems.length);
  const columns = new Map<string, number>();
  for (const [k] of series.localSystems) {
    const index = table.classes.findIndex(([c, a]) => c === k && a === 0);
    if (index < 0) {
      throw new Error('Missing open representative in the quadratic Spin block');
    }
    columns.set(uc.classes[k].name, index);
  }
  return { columns, rows, levi: series.levi };
}
const blocks = new Map<number, ReturnType<typeof orthogonalData>>();
function orthogonal(
  d: OddE7Domain,
  nodes: readonly number[],
  f: E6Factor,
  name: string,
): Green | undefined {
  const simple = f.cycle[0],
    rank = simple.length;
  const graph = d.armOrder === 2;
  const key = rank * d.armOrder;
  let data = blocks.get(key);
  if (data === undefined) {
    data = orthogonalData(rank, graph);
    blocks.set(key, data);
  }
  const { rows, columns, levi } = data;
  if (levi.some((i) => !nodes.includes(simple[i]))) {
    throw new Error('The local central character does not match the embedded fork');
  }
  const column = columns.get(name);
  if (column === undefined) {
    return undefined;
  }
  const chain = simple.filter((i) => !nodes.includes(i));
  return (word) => {
    const i = signedOrdinaryGreenRow(chain, word);
    return rows[i][column].shift(-levi.length / 2);
  };
}

function perpendicular(f: E6Factor, column: number): Green {
  const node = f.cycle[0][0];
  const rows = [[], [0]].map((word) => Value.of(f.model.green[f.model.greenIndex(word)][column]));
  return (word) => rows[word.filter((i) => i === node).length % 2];
}

/**
 * Normalized §4 induction on the positive local mark. The argument is a
 * word of omitted simple nodes in the connected target. Include Bonnafé's
 * permutation character here. The common q² and column sign belong to b_L.
 */
export function quadraticSystem(d: OddE7Domain, columns: readonly number[]): Green | undefined {
  const nodes = quartet(d);
  if (nodes === undefined) {
    return undefined;
  }
  const factors: Green[] = [];
  for (const [i, f] of frame(d).entries()) {
    const simple = f.cycle[0];
    const name = f.model.classLabels[columns[i]];
    let local: Green | undefined;
    if (!simple.some((j) => nodes.includes(j))) {
      local = perpendicular(f, columns[i]);
    } else if (f.model.complementary.length !== 0) {
      local = orthogonal(d, nodes, f, name);
    } else {
      local = linear(d, f, name);
    }
    if (local === undefined) {
      return undefined;
    }
    factors.push(local);
  }
  const swaps = d.centralizer.simpleRootIndices.map((_, i) => neighbors(d, nodes, i).length !== 0);
  return (word) => {
    const gamma = (-1) ** word.filter((i) => swaps[i]).length;
    return factors.reduce((product, f) => product.mul(f(word)), new Value([gamma]));
  };
}
