import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterTableOptions,
  HeckeCharacterValues,
} from '../HeckeCharacterTypes.js';
import { cachedSchurElements } from '../SchurElementCache.js';
import { e7CharacterParameters, e7CharacterLabels } from './E7CharacterData.js';
import { e7ClassParameters, e7ClassLabels, e7ClassWords, e7ClassSizes } from './E7ClassData.js';
import { e7CharacterValue, e7CharacterValues, e7TraceNeedsRoot } from './E7CharacterValues.js';
import { e7RootParameter, requireE7RootParameter } from './E7Parameters.js';
import { e7SchurElement } from './E7SchurElements.js';

/**
 * Select one E7 component, snapshot the root choice and transport its class words.
 * Metadata and Schur products need no splitting root. Entrywise access evaluates
 * the invariant entries over the base ring. The complete matrix requires the root
 * and retains both ordered labels. An explicit hint is checked at the first trace.
 */
export function e7CharacterProvider(
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions,
): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'E' || components[0][1].length !== 7) {
    return undefined;
  }
  const frame = components[0][1];
  const roots = algebra.parameters[frame[0]];
  let chosen: Polynomial | undefined;
  if (options.rootParameter !== undefined) {
    chosen = Polynomial.of(options.rootParameter);
  }
  const schurs = cachedSchurElements(e7CharacterParameters.length, (row) =>
    e7SchurElement(row, roots),
  );
  let values: HeckeCharacterValues | undefined;
  const entries = new Map<number, Polynomial>();
  let root: Polynomial | undefined;
  let checkedRoot = false;
  function splittingRoot(): Polynomial | undefined {
    if (!checkedRoot) {
      root = e7RootParameter(roots, chosen);
      checkedRoot = true;
    }
    return root;
  }
  function completeValues(): HeckeCharacterValues {
    values ??= e7CharacterValues(roots, requireE7RootParameter(splittingRoot()));
    return values;
  }
  return Object.freeze({
    family: 'E7',
    rowParameters: e7CharacterParameters,
    columnParameters: e7ClassParameters,
    rowLabels: e7CharacterLabels,
    columnLabels: e7ClassLabels,
    classWords: Object.freeze(e7ClassWords.map((word) => Object.freeze(word.map((s) => frame[s])))),
    centralizers: Object.freeze(e7ClassSizes.map((size) => algebra.group.orderBigInt / size)),
    classSizes: e7ClassSizes,
    ...schurs,
    value(row: number, column: number): Polynomial {
      if (values !== undefined) {
        return values[row][column];
      }
      if (splittingRoot() !== undefined) {
        return completeValues()[row][column];
      }
      if (e7TraceNeedsRoot(row, column)) {
        requireE7RootParameter(undefined);
      }
      const key = row * e7ClassWords.length + column;
      let entry = entries.get(key);
      if (entry === undefined) {
        entry = e7CharacterValue(row, column, roots);
        entries.set(key, entry);
      }
      return entry;
    },
    values(): HeckeCharacterValues {
      return completeValues();
    },
  });
}
