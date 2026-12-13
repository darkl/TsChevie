import { ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { classicalFourier } from '../../../classical/characters/ClassicalSymbols.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { signedCycleFrame } from '../../symbolic/signed-cycles/SignedCycleFrame.js';
import { symplecticSemisimpleClassData } from '../../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import { symplecticLeviModel, characterParameterKey } from '../SymplecticLeviModel.js';
import { valueProduct } from '../even-symplectic/EvenPolynomials.js';
import { symplecticCoreValues } from './CoreValues.js';
import { primaryUnipotentValue } from './TypeAValues.js';
import { jordanFourierSymbol } from './JordanCharacters.js';
import type {
  SymplecticInvolutionBlock,
  UnipotentCharacterValueOptions,
  UnipotentCharacterValueCondition,
} from '../UnipotentCharacterValueTypes.js';
import type {
  SymplecticJordanValueData,
  SymplecticUnipotentValueSpecialization,
  SpecializedSymplecticJordanValues,
} from './OddTypes.js';

type JordanCharacterRecord = SymplecticJordanValueData['characters'][number];

/**
 * Actual unipotent values on arbitrary supplied Jordan classes of split Sp in odd characteristic.
 * Spectral Levi restriction leaves the two-sign symplectic core; its full normalized
 * Fourier reconstruction records the sufficient q>2*coreRank comparison hypothesis.
 */
export class SymbolicSymplecticJordanValues implements SymplecticJordanValueData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly parameter: SymplecticSemisimpleCycleParameter;
  readonly characters: SymplecticJordanValueData['characters'];
  readonly characterIndices: readonly number[];
  readonly scalar: readonly ValuePolynomial[];
  readonly uniform: readonly ValuePolynomial[];
  readonly almost: readonly ValuePolynomial[];
  readonly classConditions: SymplecticJordanValueData['classConditions'];
  readonly conditions: SymplecticJordanValueData['conditions'];
  private readonly elements: readonly SymbolicElement[];

  /** Construct exact polynomials without selecting a field or concrete primary eigenvalues. */
  constructor(
    input: RootDatum | RootDatumCoset,
    parameter: SymplecticSemisimpleCycleParameter,
    options: UnipotentCharacterValueOptions = {},
  ) {
    let group: RootDatum;
    if (input instanceof RootDatumCoset) {
      group = input.W;
      this.coset = input;
    } else {
      group = input;
    }
    const frame = signedCycleFrame(group, this.coset, 'C');
    if (frame.similitude) {
      throw new RangeError('This reduction requires the split Sp isometry lattice');
    }
    if (
      options.scope !== undefined &&
      options.scope !== 'all' &&
      options.scope !== 'four-symbols'
    ) {
      throw new RangeError('Select all or four-symbols unipotent rows');
    }
    const blocks = (parameter.selfDualBlocks ?? []).map((block) => ({
      ...block,
      unipotentClass: block.unipotentClass ?? {
        characteristic: 0 as const,
        label: '1'.repeat(2 * block.rank),
      },
    }));
    const data = symplecticSemisimpleClassData(frame, group.semisimpleRank, {
      ...parameter,
      selfDualBlocks: blocks,
    });
    let plus: SymplecticInvolutionBlock | undefined, minus: SymplecticInvolutionBlock | undefined;
    for (const block of data.parameter.selfDualBlocks ?? []) {
      const element = block.element.expression;
      if (
        element.kind !== 'constant' ||
        (element.value !== 1 && element.value !== -1) ||
        block.unipotentClass?.characteristic !== 0
      ) {
        throw new RangeError(
          'Select the +1 or -1 eigenspace and an odd-characteristic rational Sp label',
        );
      }
      const choice = { rank: block.rank, unipotentLabel: block.unipotentClass.label };
      if (element.value === 1) {
        plus = choice;
      } else {
        minus = choice;
      }
    }
    const rank = (plus?.rank ?? 0) + (minus?.rank ?? 0),
      core = symplecticCoreValues(plus, minus);
    const factors = data.parameter.cycles.map((block) => ({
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
      const values: ValuePolynomial[] = [core.scalar[index]];
      for (const block of data.parameter.cycles) {
        const parameter = product.factors[at++];
        if (parameter.kind !== 'partition') {
          throw new Error('A primary factor requires its unipotent partition');
        }
        values.push(
          primaryUnipotentValue(
            block.length,
            block.sign,
            block.unipotentPartition ?? Array<number>(block.multiplicity).fill(1),
            parameter.parts,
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
    if (options.scope === 'four-symbols') {
      const n = group.semisimpleRank;
      const keys = [
        [[0, n], [1]],
        [[1, n], [0]],
        [[0, 1], [n]],
        [[0, 1, n], []],
      ].map((rows) => JSON.stringify(rows));
      indices = keys.map((key) =>
        symbols.findIndex((symbol) => JSON.stringify(symbol.rows) === key),
      );
      if (indices.some((i) => i < 0)) {
        throw new RangeError('The four-symbol family requires rank at least two');
      }
    }
    this.group = group;
    this.parameter = data.parameter;
    this.elements = data.elements;
    this.characters = Object.freeze(indices.map((i) => characters[i]));
    this.characterIndices = Object.freeze(indices);
    this.scalar = Object.freeze(indices.map((i) => scalar[i]));
    this.uniform = Object.freeze(indices.map((i) => uniform[i]));
    this.almost = Object.freeze(indices.map((i) => almost[i]));
    this.classConditions = data.conditions;
    const conditions: UnipotentCharacterValueCondition[] = [
      Object.freeze({ kind: 'characteristic-not', prime: 2 }),
    ];
    if (core.bound > 0) {
      conditions.push(Object.freeze({ kind: 'field-size-greater-than', bound: core.bound }));
    }
    this.conditions = Object.freeze(conditions);
    Object.freeze(this);
  }

  /** Validate class existence and the recorded comparison bound before evaluating every row. */
  specialize(options: SymplecticUnipotentValueSpecialization): SpecializedSymplecticJordanValues {
    const { q } = validatedEigenvalues(
      this.elements,
      [{ kind: 'characteristic-not', prime: 2 }, ...this.classConditions],
      options,
    );
    for (const condition of this.conditions) {
      if (condition.kind === 'field-size-greater-than' && q <= BigInt(condition.bound)) {
        throw new RangeError(
          'The full character-sheaf comparison requires q greater than the recorded core bound',
        );
      }
    }
    return Object.freeze({
      fieldSize: q,
      scalar: Object.freeze(this.scalar.map((value) => Rational.of(value.evaluate(q)).toBigInt())),
      uniform: Object.freeze(this.uniform.map((value) => Rational.of(value.evaluate(q)))),
    });
  }
}
