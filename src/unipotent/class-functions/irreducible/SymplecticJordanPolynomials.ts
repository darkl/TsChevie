import { ZERO } from '../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { classicalFourier } from '../../classical/characters/ClassicalSymbols.js';
import { unipotentCharacters } from '../../UnipotentCharacters.js';
import { polynomialCombination } from '../../green/GreenKernel.js';
import type { SymplecticSemisimpleCycleParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import { symplecticLeviModel, characterParameterKey } from './SymplecticLeviModel.js';
import { valueProduct } from './even-symplectic/EvenPolynomials.js';
import { symplecticCoreValues } from './odd-symplectic/CoreValues.js';
import { primaryUnipotentValue } from './odd-symplectic/TypeAValues.js';
import { jordanFourierSymbol } from './odd-symplectic/JordanCharacters.js';
import type {
  SymplecticInvolutionBlock,
  UnipotentCharacterValueOptions,
} from './UnipotentCharacterValueTypes.js';
import type { SymplecticJordanValueData } from './odd-symplectic/OddTypes.js';

type JordanCharacterRecord = SymplecticJordanValueData['characters'][number];

/** The canonical symbol-ordered reconstruction, independent of covering eigenvalue marks. */
export interface SymplecticJordanPolynomials {
  readonly characters: SymplecticJordanValueData['characters'];
  readonly characterIndices: readonly number[];
  readonly scalar: readonly ValuePolynomial[];
  readonly uniform: readonly ValuePolynomial[];
  readonly almost: readonly ValuePolynomial[];
}

/**
 * Apply spectral Levi restriction to validated primary partitions and the
 * residual symplectic labels. Isogeny transport changes neither the canonical
 * unipotent character indexing nor these exact Green and Fourier coefficients.
 */
export function symplecticJordanPolynomials(
  input: RootDatum | RootDatumCoset,
  parameter: SymplecticSemisimpleCycleParameter,
  characteristic: 0 | 2,
  scope: UnipotentCharacterValueOptions['scope'],
): SymplecticJordanPolynomials {
  let group: RootDatum;
  if (input instanceof RootDatumCoset) {
    group = input.W;
  } else {
    group = input;
  }
  const choices: SymplecticInvolutionBlock[] = (parameter.selfDualBlocks ?? []).map((block) => {
    if (block.unipotentClass === undefined) {
      throw new Error('A normalized self-dual factor must retain its rational unipotent label');
    }
    return { rank: block.rank, unipotentLabel: block.unipotentClass.label };
  });
  const [plus, minus] = choices;
  const rank = (plus?.rank ?? 0) + (minus?.rank ?? 0),
    core = symplecticCoreValues(plus, minus, characteristic);
  const factors = parameter.cycles.map((block) => ({
    size: block.multiplicity,
    degree: block.length,
    sign: block.sign,
  }));
  const levi = symplecticLeviModel(group.semisimpleRank, rank, factors);
  const characters = unipotentCharacters(input).characters.map(
    (character): JordanCharacterRecord => {
      if (
        character.parameter.kind !== 'symbol' &&
        !(group.semisimpleRank === 1 && character.parameter.kind === 'partition')
      ) {
        throw new Error('A symplectic row requires its symbol');
      }
      return Object.freeze({ ...character, parameter: character.parameter });
    },
  );
  let coreKeys: readonly string[] = [];
  if (rank > 0) {
    coreKeys = unipotentCharacters(rootdatum('sp', 2 * rank)).characters.map((c) =>
      characterParameterKey(c.parameter),
    );
  }
  const inputs = levi.sourceCharacters.map((character) => {
    const product = character.parameter;
    if (product.kind !== 'product') {
      throw new Error('A rational Levi row requires its tensor parameters');
    }
    let at = 0,
      index = 0;
    if (rank > 0) {
      index = coreKeys.indexOf(characterParameterKey(product.factors[at++]));
    }
    if (index < 0) {
      throw new Error('Missing residual symplectic row');
    }
    const values: ValuePolynomial[] = [core[index]];
    for (const block of parameter.cycles) {
      const factorParameter = product.factors[at++];
      if (factorParameter.kind !== 'partition') {
        throw new Error('A primary factor requires its unipotent partition');
      }
      values.push(
        primaryUnipotentValue(
          block.length,
          block.sign,
          block.unipotentPartition ?? Array<number>(block.multiplicity).fill(1),
          factorParameter.parts,
        ),
      );
    }
    return valueProduct(values);
  });
  const scalar = characters.map((_, i) =>
    polynomialCombination(inputs.map((value, j) => [value, levi.scalar[j][i]] as const)),
  );
  const symbols = characters.map((c) => jordanFourierSymbol(c, group.semisimpleRank));
  const fourier = classicalFourier(symbols);
  const almost = fourier.map((row) =>
    polynomialCombination(row.map((c, i) => [scalar[i], c] as const)),
  );
  const uniform = fourier.map((row) =>
    polynomialCombination(
      row.map((c, i) => {
        let value: ValuePolynomial = ZERO;
        if (symbols[i].defect === 1) {
          value = almost[i];
        }
        return [value, c] as const;
      }),
    ),
  );
  let indices = symbols.map((_, i) => i);
  if (scope === 'four-symbols') {
    const n = group.semisimpleRank;
    const keys = [
      [[0, n], [1]],
      [[1, n], [0]],
      [[0, 1], [n]],
      [[0, 1, n], []],
    ].map((rows) => JSON.stringify(rows));
    indices = keys.map((key) => symbols.findIndex((symbol) => JSON.stringify(symbol.rows) === key));
    if (indices.some((i) => i < 0)) {
      throw new RangeError('The four-symbol family requires rank at least two');
    }
  }
  return Object.freeze({
    characters: Object.freeze(indices.map((i) => characters[i])),
    characterIndices: Object.freeze(indices),
    scalar: Object.freeze(indices.map((i) => scalar[i])),
    uniform: Object.freeze(indices.map((i) => uniform[i])),
    almost: Object.freeze(indices.map((i) => almost[i])),
  });
}
