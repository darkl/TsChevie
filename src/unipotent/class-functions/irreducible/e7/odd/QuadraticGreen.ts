import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import {
  signedImageCycles,
  signedOrdinaryGreenRow,
} from '../../../../classical/characters/SignedWords.js';
import { partitionStatistic } from '../../../../classical/characters/SymmetricCharacters.js';
import { greenTable, unipotentClasses } from '../../../../green/ValueTables.js';
import { rationalLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import { typeAGreenValue } from '../../../../type-a/TypeAGreenValues.js';
import type { E6Factor } from '../../e6/Factors.js';
import { frame } from '../Factors.js';
import type { OddE7Domain } from './Domains.js';

type LocalDomain = Pick<OddE7Domain, 'centralizer' | 'armOrder'>;
type Green = (word: readonly number[]) => Value;
const supports = new WeakMap<LocalDomain, readonly number[] | null>();
/** The selected orthogonal quartet has half-sum in the ambient root lattice. */
export function quartet(d: LocalDomain): readonly number[] | undefined {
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
export function neighbors(d: LocalDomain, nodes: readonly number[], i: number): readonly number[] {
  const adjacent = nodes.filter((j) => d.centralizer.W.cartan[i][j] === -1);
  if (adjacent.length !== 0 && adjacent.length !== 2) {
    throw new Error('The selected matching is not a quadratic Levi');
  }
  return adjacent;
}

/** Sign on the active blocks, including permutations of whole factors. */
export function blockSign(d: LocalDomain, nodes: readonly number[]): 1 | -1 {
  const image = nodes.map((i) => 1 + nodes.indexOf(d.centralizer.phi[i]));
  const cycles = signedImageCycles(image).partitions[0];
  return ([1, -1] as const)[(nodes.length - cycles.length) % 2];
}

// Read the actual permutation on the small blocks. A cycle of factors
// gives a single return at q^a. A reversed chain gives the Ennola twist
// in that field, even when a is even.
function linear(d: LocalDomain, f: E6Factor, name: string): Green | undefined {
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

// The selected nodes choose the vector series on two forks, or one
// of the two half-spin series on alternating nodes. In the latter case
// the graph involution interchanges precisely the very-even supports.
function orthogonalData(rank: number, graph: boolean, vector: boolean) {
  let group;
  if (graph) {
    group = rootdatum('so-', 2 * rank);
  } else if (vector) {
    group = rootdatum('so', 2 * rank);
  } else {
    group = rootdatum('halfspin', 2 * rank);
  }
  const uc = unipotentClasses(group, 3);
  const table = greenTable(uc, { exact: true });
  const [principal] = uc.springerSeries;
  // D₈ has a separate cuspidal singleton before the spin series.
  const k = uc.springerSeries.findIndex((b) => b.levi.length > 0 && b.levi.length < rank);
  const series = uc.springerSeries[k];
  const start = uc.springerSeries.slice(0, k).reduce((s, b) => s + b.localSystems.length, 0);
  const n = principal.localSystems.length;
  const columns = new Map<string, number[]>();
  for (const k of new Set(series.localSystems.map(([c]) => c))) {
    const matches = table.classes.flatMap(([c], j) => (c === k ? [j] : []));
    columns.set(uc.classes[k].name, matches);
  }
  return {
    columns,
    principal: table.scalar.slice(0, n),
    rows: table.scalar.slice(start, start + series.localSystems.length),
    levi: series.levi,
  };
}
const blocks = new Map<string, ReturnType<typeof orthogonalData>>();
function orthogonal(
  d: LocalDomain,
  nodes: readonly number[],
  f: E6Factor,
  index: number,
): Green | undefined {
  const simple = f.cycle[0],
    rank = simple.length;
  const graph = d.armOrder === 2;
  const vector = nodes.includes(simple[0]) && nodes.includes(simple[1]);
  const key = [rank, graph, vector].join();
  let data = blocks.get(key);
  if (data === undefined) {
    data = orthogonalData(rank, graph, vector);
    blocks.set(key, data);
  }
  const { rows, columns, levi, principal } = data;
  const otherFork = !vector && !nodes.includes(simple[levi[0]]);
  const support = levi.map((i) => (otherFork && i < 2 ? 1 - i : i));
  if (!support.every((i) => nodes.includes(simple[i]))) {
    throw new Error('The local central character does not match the embedded fork');
  }
  let name = f.model.classLabels[index];
  if (otherFork) {
    name = name.replace(/[+-]$/, (s) => (s === '+' ? '-' : '+'));
  }
  const choices = columns.get(name.replace(/\((?:11|2)(?:,(?:11|2))*\)$/, ''));
  if (choices === undefined) {
    return undefined;
  }
  let column = choices[0];
  // When several adjoint columns have the same support, select the
  // first lift of this particular ordinary Green column.
  if (choices.length > 2) {
    const match = choices.find((c) =>
      principal.every((r, i) => r[c].add(Value.of(f.model.green[i][index]).scale(-1)).isZero),
    );
    if (match === undefined) {
      throw new Error('Missing orthogonal lift for ' + name);
    }
    column = match;
    // A noncentral class of the dihedral component has only one lift.
    if (rows.every((r) => r[column].isZero)) {
      return undefined;
    }
  }
  const chain = simple.filter((i) => !nodes.includes(i));
  return (word) => rows[signedOrdinaryGreenRow(chain, word)][column].shift(-levi.length / 2);
}

function perpendicular(f: E6Factor, column: number): Green {
  return (word) => {
    const local = f.cycle.flatMap((copy) =>
      word.flatMap((i) => (copy.includes(i) ? [copy.indexOf(i)] : [])),
    );
    const row = f.model.greenIndex(local);
    return Value.of(rationalLeviPolynomialPower(f.model.green[row][column], f.cycle.length));
  };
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
  return signedSystem(d, columns, nodes);
}

/** Generalized Green product for a specified quadratic matching in a proper centralizer. */
export function signedSystem(
  d: OddE7Domain,
  columns: readonly number[],
  nodes: readonly number[],
): Green | undefined {
  return signedProduct(d, columns, nodes, frame(d));
}

/** Product on a marked matching, retaining its actual component cycles. */
export function signedProduct(
  d: LocalDomain,
  columns: readonly number[],
  nodes: readonly number[],
  parts: readonly E6Factor[],
): Green | undefined {
  const factors: Green[] = [];
  for (const [i, f] of parts.entries()) {
    const simple = f.cycle[0];
    const name = f.model.classLabels[columns[i]];
    let local: Green | undefined;
    if (!simple.some((j) => nodes.includes(j))) {
      local = perpendicular(f, columns[i]);
    } else if (f.model.complementary.length !== 0) {
      local = orthogonal(d, nodes, f, columns[i]);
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
