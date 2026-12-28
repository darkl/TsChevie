import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { cyclotomicSchurElement, type CyclotomicSchurModel } from './CyclotomicSchur.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterProviderFactory,
  HeckeCharacterTableOptions,
  HeckeCharacterValues,
} from './HeckeCharacterTypes.js';
import { homogeneousTraceEvaluator, type HeckeTracePolynomial } from './HomogeneousTraces.js';
import { cachedSchurElements } from './SchurElementCache.js';
import { commonRootParameter } from './SplittingRoot.js';

interface SplitTable
  extends Pick<
    HeckeCharacterProvider,
    | 'rowParameters'
    | 'columnParameters'
    | 'rowLabels'
    | 'columnLabels'
    | 'classWords'
    | 'classSizes'
  > {
  readonly family: 'E7' | 'E8';
  readonly polynomials: readonly HeckeTracePolynomial[];
  readonly indices: readonly (readonly number[])[];
  readonly schurModels: readonly CyclotomicSchurModel[];
  readonly schurFactors: Readonly<Record<number, readonly bigint[]>>;
}

/**
 * The two split exceptional tables share one ordered pair and a single
 * square-root choice. Transport class words through the identified frame.
 * Keep the Schur cache independent of validation of the trace parameters.
 */
export function splitExceptionalProvider(data: SplitTable): HeckeCharacterProviderFactory {
  const rank = { E7: 7, E8: 8 }[data.family];
  return (
    algebra: HeckeAlgebra,
    options: HeckeCharacterTableOptions,
  ): HeckeCharacterProvider | undefined => {
    const components = algebra.group.cartantype;
    if (components.length !== 1 || components[0][0] !== 'E' || components[0][1].length !== rank) {
      return undefined;
    }
    const frame = components[0][1];
    const roots = algebra.parameters[frame[0]];
    const evaluate = homogeneousTraceEvaluator(roots);
    const schurs = cachedSchurElements(data.schurModels.length, (i) =>
      cyclotomicSchurElement(data.schurModels[i], data.schurFactors, roots),
    );
    let chosen: Polynomial | undefined;
    if (options.rootParameter !== undefined) {
      chosen = Polynomial.of(options.rootParameter);
    }
    let checked = false;
    let root: Polynomial | undefined;
    function splittingRoot(): Polynomial | undefined {
      if (!checked) {
        root = commonRootParameter(roots, chosen);
        checked = true;
      }
      return root;
    }
    const entries: Polynomial[][] = data.indices.map(() => []);
    let matrix: HeckeCharacterValues | undefined;
    function value(i: number, j: number): Polynomial {
      const trace = data.polynomials[data.indices[i][j]];
      return (entries[i][j] ??= evaluate(trace, data.classWords[j].length, splittingRoot()));
    }
    function values(): HeckeCharacterValues {
      if (matrix !== undefined) {
        return matrix;
      }
      if (splittingRoot() === undefined) {
        throw new RangeError(
          data.family +
            ' traces need a splitting root. Supply rootParameter with r^2=-ab or use squared parameters',
        );
      }
      for (let i = 0; i < entries.length; i++) {
        for (let j = 0; j < data.classWords.length; j++) {
          value(i, j);
        }
        Object.freeze(entries[i]);
      }
      matrix = Object.freeze(entries);
      return matrix;
    }
    return Object.freeze({
      family: data.family,
      rowParameters: data.rowParameters,
      columnParameters: data.columnParameters,
      rowLabels: data.rowLabels,
      columnLabels: data.columnLabels,
      classWords: Object.freeze(
        data.classWords.map((word) => Object.freeze(word.map((s) => frame[s]))),
      ),
      centralizers: Object.freeze(data.classSizes.map((size) => algebra.group.orderBigInt / size)),
      classSizes: data.classSizes,
      ...schurs,
      value,
      values,
    });
  };
}
