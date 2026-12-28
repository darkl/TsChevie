// Fork and label conventions of MIT Chevie.jl weyld.jl:37–56,145–150
// and cmplximp.jl:2026–2085. Copyright (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt and docs/hecke-even-signed.md.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import {
  comparePartitions,
  type Bipartition,
  type EvenSignedParameter,
} from '../../../unipotent/classical/characters/ClassicalSymbols.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import type { HeckeEvenSignedParameter } from '../../characters/HeckeCharacterTypes.js';
import { evenSignedLabel, evenSignedParameter } from '../../characters/NativeClassical.js';
import { indexedEvenSigned } from '../../characters/ClassicalAxes.js';
import {
  applyGenerator,
  cachedGenerator,
  generatorModel,
  type Column,
  type GeneratorColumn,
} from '../TableauAction.js';
import type { IndexedHeckeRepresentation } from '../Types.js';
import { bipartitionGenerator } from '../type-b/Action.js';
import { BitableauBasis } from '../type-b/Bitableaux.js';
import { splitBasis } from './SplitBasis.js';

/** The generic D constituent, with fork indices in the identified diagram. */
export interface EvenSignedRepresentation extends IndexedHeckeRepresentation {
  /** Native unordered bipartition and, on equal diagrams, the split index. */
  readonly parameter: HeckeEvenSignedParameter;
  /** Display label including the native + or − suffix when present. */
  readonly label: string;
}

/** U is an involution. The second fork is T1 and the first is U T1 U. */
function restrict(basis: BitableauBasis, roots: HeckeParameters[number]): GeneratorColumn {
  const B = bipartitionGenerator(basis, [P.of(1), P.of(-1)], roots);
  const fork = cachedGenerator(
    1,
    (_s: number, i: number): Column => applyGenerator(B, 0, applyGenerator(B, 1, B(0, i))),
  );
  return (s: number, i: number): Column => (s === 0 ? fork(0, i) : B(s, i));
}

/** At opposite roots the ordinary complement of a binary word commutes
 * with the chain after swapping standardizations. Fold onto the leading
 * zero half for the positive eigenvalue, in the group basis. */
function folded(basis: BitableauBasis, a: P): GeneratorColumn {
  const D = restrict(basis, [P.of(1), P.of(-1)]);
  return cachedGenerator(basis.rank, (s: number, i: number): Column => {
    const out = new Map<number, P>();
    for (const [j, x] of D(s, i)) {
      let k = j;
      if (j >= basis.dimension / 2) {
        const p = basis.position(j);
        k = basis.index(
          p.colours.map((c) => 1 - c),
          p.second,
          p.first,
        );
      }
      out.set(k, a.mul(x).add(out.get(k) ?? 0));
    }
    return out;
  });
}

/** Both labels use the same cyclic basis and differ by the diagram involution. */
const splits = new WeakMap<HeckeAlgebra, Map<string, GeneratorColumn>>();
function split(algebra: HeckeAlgebra, basis: BitableauBasis, sign: 0 | 1): GeneratorColumn {
  const key = basis.first.shape.join(',');
  const roots = algebra.parameters[0];
  function model(): GeneratorColumn {
    let cache = splits.get(algebra);
    if (cache === undefined) {
      cache = new Map<string, GeneratorColumn>();
      splits.set(algebra, cache);
    }
    let result = cache.get(key);
    if (result === undefined) {
      const [a, b] = roots;
      if (a.add(b).isZero) {
        result = folded(basis, a);
      } else {
        const D = restrict(basis, [P.variable('q'), P.of(-1)]);
        result = splitBasis(basis, D, roots);
      }
      cache.set(key, result);
    }
    return result;
  }
  let columns: GeneratorColumn | undefined;
  return (s: number, i: number): Column => {
    columns ??= model();
    if (sign === 0 && s < 2) {
      return columns(1 - s, i);
    }
    return columns(s, i);
  };
}

/**
 * Select a single type D constituent by unordered bipartition. Supply
 * degeneracy 0 (+) or 1 (−) precisely when the two diagrams are equal.
 * The ordered roots may coincide or vanish. A split action constructs
 * its polynomial lattice on first use, with a direct fold at opposite
 * roots. All traces come from the action. Labels denote generic rows.
 * D2 and D3 use the product and type A conventions of heckeRepresentation.
 * @throws RangeError for the wrong type, shape, split index or an unsafe parent dimension.
 */
export function evenSignedRepresentation(
  algebra: HeckeAlgebra,
  pair: Bipartition,
  degeneracy?: 0 | 1,
): EvenSignedRepresentation {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'D') {
    throw new RangeError('An even signed module requires one type D diagram of rank at least four');
  }
  const frame = components[0][1];
  let basis = new BitableauBasis(pair, frame.length);
  const cmp = comparePartitions(...basis.shape);
  if (cmp > 0) {
    basis = new BitableauBasis([basis.shape[1], basis.shape[0]], frame.length);
  }
  if (
    (cmp === 0 && degeneracy !== 0 && degeneracy !== 1) ||
    (cmp !== 0 && degeneracy !== undefined)
  ) {
    throw new RangeError('Supply a split index 0 or 1 exactly for equal partitions');
  }
  const partitions = basis.shape;
  let data: EvenSignedParameter = { partitions };
  let dimension = basis.dimension;
  let generator: GeneratorColumn;
  if (degeneracy === undefined) {
    generator = restrict(basis, algebra.parameters[frame[0]]);
  } else {
    dimension /= 2;
    data = { partitions, degeneracy };
    generator = split(algebra, basis, degeneracy);
  }
  return generatorModel(
    algebra,
    frame,
    dimension,
    generator,
    { parameter: evenSignedParameter(data), label: evenSignedLabel(data) },
    () => indexedEvenSigned(frame.length).size,
  );
}
