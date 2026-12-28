import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import { safeNumber } from '../../../algebra/Rational.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { factorIndices, tableIndex } from '../../characters/products/TableIndex.js';
import { checkSource, immutableColumn, type Column } from '../../representation/MatrixAction.js';
import { generatorModel } from '../../representation/TableauAction.js';
import type {
  HeckeRepresentationColumn,
  HeckeRepresentationMatrix,
} from '../../representation/Types.js';
import { checkedWord } from '../Words.js';
import type { CosetContext, LocalExtension, LocalModel } from './Context.js';
import type { PreferredWeylExtension, PreferredWeylModel } from './Types.js';

/** Tensor intertwiners use a cyclic permutation, followed by the base Phi.
 * They realize tr((M0 tensor ... tensor Mk) Phi)=tr(M0 ... Mk A). */
export async function preferredModel(
  context: CosetContext,
  extension: PreferredWeylExtension,
  locals: readonly LocalExtension[],
): Promise<PreferredWeylModel> {
  const dimension = safeNumber(extension.row.degree);
  const models = await Promise.all(locals.map((local) => local.model()));
  const slots = Array<{ model: LocalModel; pullback: Word }>(context.factors.length);
  context.orbits.forEach((orbit, i) => {
    orbit.components.forEach((component, j) => {
      slots[component] = { model: models[i], pullback: orbit.pullbacks[j] };
    });
  });
  const sizes = slots.map((slot) => slot.model.dimension);
  if (sizes.reduce((n, d) => n * BigInt(d), 1n) !== extension.row.degree) {
    throw new Error('Preferred tensor basis has inconsistent degree');
  }
  const owner = context.algebra.group.rank.map((s) =>
    context.factors.findIndex((f) => f.generators.includes(s)),
  );
  function encode(tuple: readonly number[]): number {
    return safeNumber(tableIndex(tuple, sizes, extension.row.degree));
  }
  function generator(s: number, source: number): Column {
    const component = owner[s],
      slot = slots[component];
    const local = context.factors[component].generators.indexOf(s);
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
    context.algebra,
    context.algebra.group.rank,
    dimension,
    generator,
    { label: extension.row.label },
    () => context.ordinary.size,
  );
  function phi(source: number): Column {
    checkSource(source, dimension);
    const tuple = factorIndices(BigInt(source), sizes);
    let terms: readonly { tuple: readonly number[]; coefficient: P }[] = [
      { tuple: [...tuple], coefficient: P.of(1) },
    ];
    for (const [i, orbit] of context.orbits.entries()) {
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
  function cosetColumn(word: Word, source: number): HeckeRepresentationColumn {
    const input = checkedWord(word, context.diagram.length),
      result = new Map<number, P>();
    for (const [i, c] of phi(source)) {
      for (const { row, coefficient } of ordinary.column(input, i)) {
        result.set(row, coefficient.mul(c).add(result.get(row) ?? 0));
      }
    }
    return immutableColumn(result);
  }
  return Object.freeze({
    extension,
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
    traceCoset(word: Word): P {
      const input = checkedWord(word, context.diagram.length);
      let sum = P.of(0);
      for (let j = 0; j < dimension; j++) {
        for (const { row, coefficient } of cosetColumn(input, j)) {
          if (row === j) {
            sum = sum.add(coefficient);
          }
        }
      }
      return sum;
    },
  });
}
