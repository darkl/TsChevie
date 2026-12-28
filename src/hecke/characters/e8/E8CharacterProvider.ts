import type { HeckeCharacterProviderFactory } from '../HeckeCharacterTypes.js';
import { splitExceptionalProvider } from '../SplitExceptionalProvider.js';
import { e8CharacterParameters, e8CharacterLabels } from './E8CharacterData.js';
import { e8ClassParameters, e8ClassLabels, e8ClassWords, e8ClassSizes } from './E8ClassData.js';
import { e8SchurModels, e8SchurFactors } from './E8SchurData.js';
import { e8TraceIndices, e8TracePolynomials } from './data/TracePolynomials.js';

/** Native E8 class-word traces and standard-trace Schur products in source order. */
export const e8CharacterProvider: HeckeCharacterProviderFactory = splitExceptionalProvider({
  family: 'E8',
  rowParameters: e8CharacterParameters,
  columnParameters: e8ClassParameters,
  rowLabels: e8CharacterLabels,
  columnLabels: e8ClassLabels,
  classWords: e8ClassWords,
  classSizes: e8ClassSizes,
  indices: e8TraceIndices,
  polynomials: e8TracePolynomials,
  schurModels: e8SchurModels,
  schurFactors: e8SchurFactors,
});
