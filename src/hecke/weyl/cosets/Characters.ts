import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { exactFactorIndices, tableIndex } from '../../characters/products/TableIndex.js';
import type { WeylTableIndex } from '../Types.js';
import { checkedWord } from '../Words.js';
import { characterImage } from './CharacterAction.js';
import type { CosetContext } from './Context.js';
import type { WeylCosetCharacters, PreferredWeylExtension, PreferredWeylModel } from './Types.js';

/** Invariant ordinary rows with native preferred local normalizations. */
export function preferredCharacters(
  coset: RootDatumCoset,
  context: CosetContext,
): WeylCosetCharacters {
  const { ordinary, factors, diagram, diagramOrder, orbits } = context;
  const sizes = factors.map((f) => f.table.size);
  const images = new Map<bigint, bigint>(),
    extensions = new Map<bigint, PreferredWeylExtension>();
  function index(row: WeylTableIndex): bigint {
    return tableIndex(row, sizes, ordinary.size);
  }
  function rowImage(row: WeylTableIndex): bigint {
    const i = index(row),
      previous = images.get(i);
    if (previous !== undefined) {
      return previous;
    }
    const tuple = exactFactorIndices(i, sizes);
    const image = factors.map((f) => {
      const next = factors.findIndex((g) => g.generators.includes(diagram[f.generators[0]]));
      const action = f.generators.map((s) => factors[next].generators.indexOf(diagram[s]));
      return characterImage(factors[next].table, tuple[next], f.table, action);
    });
    const result = index(image);
    images.set(i, result);
    return result;
  }
  const result: WeylCosetCharacters = {
    coset,
    ordinary,
    diagram,
    diagramOrder,
    rowImage,
    isInvariant: (row: WeylTableIndex) => rowImage(row) === index(row),
    extension(row: WeylTableIndex): PreferredWeylExtension {
      const i = index(row),
        previous = extensions.get(i);
      if (previous !== undefined) {
        return previous;
      }
      if (rowImage(i) !== i) {
        throw new RangeError('An ordinary row must be invariant to admit an extension');
      }
      const tuple = exactFactorIndices(i, sizes),
        locals = orbits.map((orbit) => orbit.provider.extension(tuple[orbit.components[0]]));
      let model: Promise<PreferredWeylModel> | undefined;
      const extension: PreferredWeylExtension = Object.freeze({
        characters: result,
        row: ordinary.row(i),
        preferredLabels: Object.freeze(
          orbits.map((orbit, k) =>
            Object.freeze({
              components: orbit.components,
              family: locals[k].family,
              label: locals[k].label,
            }),
          ),
        ),
        trace(word: Word): bigint {
          const input = checkedWord(word, diagram.length);
          return orbits.reduce((value, orbit, k) => {
            const norm = orbit.components.flatMap((component, j) => {
              const generators = factors[component].generators;
              return input
                .filter((s) => generators.includes(s))
                .map((s) => orbit.pullbacks[j][generators.indexOf(s)]);
            });
            return value * locals[k].trace(norm);
          }, 1n);
        },
        model: () =>
          (model ??= import('./Models.js').then(({ preferredModel }) =>
            preferredModel(context, extension, locals),
          )),
      });
      extensions.set(i, extension);
      return extension;
    },
  };
  return Object.freeze(result);
}
