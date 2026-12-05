// Green and ICC assembly follows MIT Chevie.jl src/Ucl.jl and tbl/weylf4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Matrix } from '../algebra/Matrix.js';
import { Rational } from '../algebra/Rational.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../algebra/SquareRootLaurentPolynomial.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { iccFieldBranch } from './ClassicalICC.js';
import { f4CharacterData } from './F4Characters.js';
import type { FiniteField } from './FiniteField.js';
import { polynomialCombination, type WeylCharacterData } from './GreenKernel.js';
import type { ICCSeriesData } from './ICCTypes.js';
import { signedCharacterData } from './SignedCharacters.js';
import { springerGreenBlock, type SpringerGreenInput } from './SpringerGreen.js';
import { springerICCBlock } from './SpringerICC.js';
import {
  RationalValueProvider,
  type UnipotentClass,
  type UnipotentClassMetadata,
} from './UnipotentFamily.js';

interface ComponentCharacters {
  readonly classSizes: readonly bigint[];
  readonly characters: readonly (readonly bigint[])[];
}

// Ordinary component characters in the class provider's declared bases.
// C2 rows are sign,trivial; S4 rows are 1111,211,22,31,4, with trivial last.
const components: ReadonlyMap<number, ComponentCharacters> = new Map([
  [
    1,
    Object.freeze({
      classSizes: Object.freeze([1n]),
      characters: Object.freeze([Object.freeze([1n])]),
    }),
  ],
  [
    2,
    Object.freeze({
      classSizes: Object.freeze([1n, 1n]),
      characters: Object.freeze([Object.freeze([1n, -1n]), Object.freeze([1n, 1n])]),
    }),
  ],
  [
    24,
    Object.freeze({
      classSizes: Object.freeze([1n, 6n, 3n, 8n, 6n]),
      characters: Object.freeze([
        Object.freeze([1n, -1n, 1n, 1n, -1n]),
        Object.freeze([3n, -1n, -1n, 0n, 1n]),
        Object.freeze([2n, 0n, 2n, -1n, 0n]),
        Object.freeze([3n, 1n, -1n, 0n, -1n]),
        Object.freeze([1n, 1n, 1n, 1n, 1n]),
      ]),
    }),
  ],
]);

function componentCharacters(support: UnipotentClass): ComponentCharacters {
  const result = components.get(support.componentGroupOrder);

  if (result === undefined) {
    throw new RangeError('F4 Green component characters require good-characteristic geometry');
  }

  return result;
}

/**
 * Good-characteristic F4 Green and ICC capabilities on the class provider's full geometric indices.
 * Both series reuse the shared exact Springer factors. The rank-zero series is
 * the S4 sign local system on F4(a3); its q^2 Levi shift turns q^dimBu into q^6.
 * Nonabelian component expansion uses ordinary characters and conjugacy-class sizes.
 */
export class F4GreenProvider extends RationalValueProvider {
  readonly #inputs = new Map<number, SpringerGreenInput>();
  readonly #icc = new Map<number, ICCSeriesData>();
  #green: readonly (readonly ValuePolynomial[])[] | undefined;
  #sizes: readonly ValuePolynomial[] | undefined;

  /** Retain the caller's datum, geometric correspondence and compatible-field validator. */
  constructor(
    private readonly group: RootDatum,
    private readonly geometry: readonly UnipotentClass[],
    private readonly metadata: UnipotentClassMetadata,
    private readonly validate: (field: FiniteField) => void,
  ) {
    super();
    Object.freeze(this);
  }

  private input(index: number): SpringerGreenInput {
    const series = this.metadata.springerSeries?.[index];

    if (series === undefined) {
      throw new RangeError('F4 ICC series range is 0 through 1');
    }

    let input = this.#inputs.get(index);

    if (input === undefined) {
      let weyl: WeylCharacterData = signedCharacterData(0);
      let relativePositiveRoots = 0;

      if (index === 0) {
        weyl = f4CharacterData();
        relativePositiveRoots = 24;
      }

      input = Object.freeze({
        rank: this.group.semisimpleRank,
        positiveRoots: this.group.N,
        relativeRank: series.relativeRank,
        relativePositiveRoots,
        weyl,
        dimensions: Object.freeze(series.localSystems.map(([c]) => this.geometry[c].dimBu)),
      });
      this.#inputs.set(index, input);
    }

    return input;
  }

  /** Rational class/component pairs in the class provider's fixed split basis. */
  get rationalClasses(): readonly (readonly [number, number])[] {
    return this.metadata.rationalClasses!;
  }

  /** Bala-Carter labels with the provider's ordinary component-class suffixes. */
  get columnNames(): readonly string[] {
    return this.metadata.rationalClassNames!;
  }

  /** Carter Weyl classes followed by the source's empty rank-zero class label. */
  get greenRowNames(): readonly string[] {
    return Object.freeze([...f4CharacterData().classNames, '']);
  }

  /** Named exceptional rational columns use empty partition parameters. */
  get classPartitions(): Matrix {
    return Object.freeze(this.rationalClasses.map(([c]) => this.geometry[c].partition));
  }

  /** Named Weyl classes use empty partition parameters. */
  get torusPartitions(): Matrix {
    return Object.freeze(this.greenRowNames.map(() => Object.freeze([] as number[])));
  }

  /** @throws RangeError because actual F4 unipotent-character restrictions are a separate capability. */
  get unipotentRowNames(): readonly string[] {
    throw new RangeError('F4 unipotent values are not yet available');
  }

  /** @throws RangeError because actual F4 unipotent-character restrictions are a separate capability. */
  get characterPartitions(): Matrix {
    throw new RangeError('F4 unipotent values are not yet available');
  }

  /** Split good-characteristic F4 has a single symbolic field branch. */
  residue(): undefined {
    return undefined;
  }

  /** Reject a bad defining prime or a field conflicting with the class record. */
  validateField(field: FiniteField): void {
    this.validate(field);
  }

  /**
   * Expand both cached Green blocks to rational classes, including the cuspidal q^6 sign row.
   * @throws RangeError for unipotent-character values, whose Fourier comparison is separate.
   */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    if (kind === 'unipotent') {
      throw new RangeError('F4 unipotent values are not yet available');
    }

    if (this.#green === undefined) {
      this.#green = Object.freeze(
        this.metadata.springerSeries!.flatMap((series, index) => {
          const block = springerGreenBlock(this.input(index));

          return block.green.map((row) =>
            Object.freeze(
              this.rationalClasses.map(([c, a]) => {
                const characters = componentCharacters(this.geometry[c]).characters;
                const value = polynomialCombination(
                  series.localSystems.flatMap(([support, chi], i) => {
                    if (support === c) {
                      return [[row[i], characters[chi][a]] as const];
                    }

                    return [];
                  }),
                );

                return SquareRootLaurentPolynomial.of(value)
                  .shift(block.shift)
                  .toRationalPolynomial();
              }),
            ),
          );
        }),
      );
    }

    return this.#green;
  }

  /**
   * Rational-class cardinalities from the trivial local-system Y pairing.
   * Weight an S4 column by its conjugacy-class size divided by 24; equal weights
   * would give incorrect class sizes even though the Green character expansion agrees.
   */
  get classSizes(): readonly ValuePolynomial[] {
    if (this.#sizes === undefined) {
      const series = this.metadata.springerSeries![0];
      const factors = springerGreenBlock(this.input(0));
      this.#sizes = Object.freeze(
        this.rationalClasses.map(([c, a]) => {
          const support = this.geometry[c];
          const component = componentCharacters(support);
          const trivial = component.characters.findIndex((row) => row.every((x) => x === 1n));
          const row = series.localSystems.findIndex(([s, chi]) => s === c && chi === trivial);

          if (row < 0) {
            throw new Error('Missing trivial F4 component local system');
          }

          return polynomialCombination(
            series.localSystems.flatMap(([s, chi], i) => {
              if (s === c) {
                return [
                  [
                    factors.Y[row][i],
                    new Rational(
                      component.characters[chi][a] * component.classSizes[a],
                      BigInt(support.componentGroupOrder),
                    ),
                  ] as const,
                ];
              }

              return [];
            }),
          );
        }),
      );
    }

    return this.#sizes;
  }

  /**
   * Normalize one cached ICC block without evaluating a Green row transform.
   * Principal columns use literal CHEVIE phi labels in Alvis-Carter order;
   * the sign singleton has P=1 and L=omega=q^12, with its q^2 Green shift separate.
   * @throws RangeError for an index outside 0,1 or an incompatible constructor field.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const input = this.input(index);
    let result = this.#icc.get(index);

    if (result === undefined) {
      const series = this.metadata.springerSeries![index];
      let columnNames: readonly string[] = Object.freeze(['Id']);

      if (index === 0) {
        columnNames = f4CharacterData().characterNames;
      }

      result = Object.freeze({
        ...springerICCBlock(
          input,
          series.localSystems.map((_, i) => i),
        ),
        seriesCount: 2,
        centralCharacter: series.centralCharacter,
        localSystems: series.localSystems,
        rowNames: Object.freeze(
          series.localSystems.map(([c, a]) => {
            const support = this.geometry[c];
            const character = componentCharacters(support).characters[a];

            if (character.every((x) => x === 1n)) {
              return support.name;
            }

            return `${support.name}^(${support.componentCharacterNames![a]})`;
          }),
        ),
        columnNames,
        classPartitions: Object.freeze(this.geometry.map((c) => c.partition)),
        relativeRank: series.relativeRank,
        relativeCartan: series.relativeCartan,
        levi: series.levi,
        validateField: (value: FiniteField): void => this.validateField(value),
      });
      this.#icc.set(index, result);
    }

    return iccFieldBranch(result, field);
  }
}
