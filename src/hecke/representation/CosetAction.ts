import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { safeNumber } from '../../algebra/Rational.js';
import type { Word } from '../../coxeter/Coxeter.js';
import { HeckeElement } from '../HeckeElement.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeCharacterTable } from '../characters/HeckeCharacterTable.js';
import { factorIndices, tableIndex } from '../characters/products/TableIndex.js';
import { checkedWord } from '../weyl/Words.js';
import { checkSource, immutableColumn, type Column } from './Columns.js';
import { generatorModel } from './TableauAction.js';
import type {
  IndexedHeckeRepresentation,
  HeckeRepresentationColumn,
  HeckeRepresentationMatrix,
} from './Types.js';

/** A local sparse representation and its return-action intertwiner. */
export interface CosetLocalAction {
  readonly dimension: number;
  generator(s: number, source: number): Column;
  phi(source: number): Column;
}
/** Generator/frame data needed for cyclic tensor contraction. */
export interface CosetActionLayout {
  readonly algebra: HeckeAlgebra;
  readonly factors: readonly { readonly generators: Word }[];
  readonly orbits: readonly {
    readonly components: readonly number[];
    readonly pullbacks: readonly Word[];
  }[];
}
/** Actual sparse generator and Phi matrices, with matrix-derived traces. */
export interface CosetHeckeRepresentation extends IndexedHeckeRepresentation {
  /** Phi satisfies Phi^-1 rho(T_s) Phi = rho(T_sigma(s)). */
  phiColumn(source: number): HeckeRepresentationColumn;
  /** Column of the given written product or same-parent element times Phi. */
  cosetColumn(input: Word | HeckeElement, source: number): HeckeRepresentationColumn;
  /** Exact diagonal sum of the sparse coset action. */
  traceCoset(input: Word | HeckeElement): P;
}
/** Assemble cyclic tensor intertwiners without dense matrices. */
export function cosetAction<T>(
  layout: CosetActionLayout,
  degree: bigint,
  label: string,
  axisSize: () => bigint,
  models: readonly CosetLocalAction[],
  metadata: T,
  selectTable?: () => HeckeCharacterTable,
): T & CosetHeckeRepresentation {
  const dimension = safeNumber(degree);
  const slots = Array<{ model: CosetLocalAction; pullback: Word }>(layout.factors.length);
  layout.orbits.forEach((orbit, i) => {
    orbit.components.forEach((component, j) => {
      slots[component] = { model: models[i], pullback: orbit.pullbacks[j] };
    });
  });
  const sizes = slots.map((slot) => slot.model.dimension);
  if (sizes.reduce((n, d) => n * BigInt(d), 1n) !== degree) {
    throw new Error('Preferred tensor basis has inconsistent degree');
  }
  const owner = layout.algebra.group.rank.map((s) =>
    layout.factors.findIndex((f) => f.generators.includes(s)),
  );
  function encode(tuple: readonly number[]): number {
    return safeNumber(tableIndex(tuple, sizes, degree));
  }
  function generator(s: number, source: number): Column {
    const component = owner[s],
      slot = slots[component];
    const local = layout.factors[component].generators.indexOf(s);
    const tuple = [...factorIndices(BigInt(source), sizes)];
    const result = new Map<number, P>();
    for (const [row, c] of slot.model.generator(slot.pullback[local], tuple[component])) {
      const next = [...tuple];
      next[component] = row;
      result.set(encode(next), c);
    }
    return result;
  }
  const ordinary = generatorModel(
    layout.algebra,
    layout.algebra.group.rank,
    dimension,
    generator,
    { label },
    axisSize,
    selectTable,
  );
  function phi(source: number): Column {
    checkSource(source, dimension);
    const tuple = factorIndices(BigInt(source), sizes);
    let terms: readonly { tuple: readonly number[]; coefficient: P }[] = [
      { tuple: [...tuple], coefficient: P.of(1) },
    ];
    for (const [i, orbit] of layout.orbits.entries()) {
      const components = orbit.components,
        first = components[0],
        last = components[components.length - 1];
      const next: { tuple: readonly number[]; coefficient: P }[] = [];
      for (const term of terms) {
        for (const [row, c] of models[i].phi(tuple[first])) {
          const target = [...term.tuple];
          for (let j = 0; j < components.length - 1; j++) {
            target[components[j]] = tuple[components[j + 1]];
          }
          target[last] = row;
          next.push({ tuple: target, coefficient: term.coefficient.mul(c) });
        }
      }
      terms = next;
    }
    return new Map(terms.map((term) => [encode(term.tuple), term.coefficient]));
  }
  function cosetColumn(input: Word | HeckeElement, source: number): HeckeRepresentationColumn {
    const result = new Map<number, P>();
    let checked: Word | HeckeElement = input;
    if (input instanceof HeckeElement) {
      if (input.algebra !== layout.algebra) {
        throw new RangeError('A coset action requires the same parent Hecke algebra');
      }
    } else {
      checked = checkedWord(input, layout.algebra.group.rank.length);
    }
    for (const [i, c] of phi(source)) {
      for (const { row, coefficient } of ordinary.column(checked, i)) {
        result.set(row, coefficient.mul(c).add(result.get(row) ?? 0));
      }
    }
    return immutableColumn(result);
  }
  return Object.freeze({
    ...metadata,
    algebra: ordinary.algebra,
    dimension,
    get generators(): readonly HeckeRepresentationMatrix[] {
      return ordinary.generators;
    },
    generator: ordinary.generator,
    matrix: ordinary.matrix,
    column: ordinary.column,
    trace: ordinary.trace,
    character: ordinary.character,
    phiColumn: (source: number) => immutableColumn(phi(source)),
    cosetColumn,
    traceCoset(input: Word | HeckeElement): P {
      let checked: Word | HeckeElement = input;
      if (input instanceof HeckeElement) {
        if (input.algebra !== layout.algebra) {
          throw new RangeError('A coset action requires the same parent Hecke algebra');
        }
      } else {
        checked = checkedWord(input, layout.algebra.group.rank.length);
      }
      let sum = P.of(0);
      for (let j = 0; j < dimension; j++) {
        for (const { row, coefficient } of cosetColumn(checked, j)) {
          if (row === j) {
            sum = sum.add(coefficient);
          }
        }
      }
      return sum;
    },
  });
}
