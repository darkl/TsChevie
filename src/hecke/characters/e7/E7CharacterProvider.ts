import type { HeckeCharacterProviderFactory } from '../HeckeCharacterTypes.js';
import { splitExceptionalProvider } from '../SplitExceptionalProvider.js';
import { e7CharacterParameters, e7CharacterLabels } from './E7CharacterData.js';
import { e7ClassParameters, e7ClassLabels, e7ClassWords, e7ClassSizes } from './E7ClassData.js';
import { e7SchurModels, e7SchurFactors } from './E7SchurData.js';
import { e7TraceIndices, e7TracePolynomials } from './data/TracePolynomials.js';

/** Native E7 class-word traces and standard-trace Schur products in source order. */
export const e7CharacterProvider: HeckeCharacterProviderFactory = splitExceptionalProvider({
  family: 'E7',
  rowParameters: e7CharacterParameters,
  columnParameters: e7ClassParameters,
  rowLabels: e7CharacterLabels,
  columnLabels: e7ClassLabels,
  classWords: e7ClassWords,
  classSizes: e7ClassSizes,
  indices: e7TraceIndices,
  polynomials: e7TracePolynomials,
  schurModels: e7SchurModels,
  schurFactors: e7SchurFactors,
});
