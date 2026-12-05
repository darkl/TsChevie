// Green and ICC assembly follows MIT Chevie.jl src/Ucl.jl and tbl/weylf4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ZERO } from '../algebra/LaurentPolynomial.js';
import type { Matrix } from '../algebra/Matrix.js';
import { Rational } from '../algebra/Rational.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { Cyclotomic3 } from '../algebra/Cyclotomic3.js';
import { CyclotomicLaurentPolynomial } from '../algebra/CyclotomicLaurentPolynomial.js';
import { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { iccFieldBranch } from './ClassicalICC.js';
import { f4CharacterData } from './F4Characters.js';
import { f4UnipotentCharacterData } from './F4UnipotentCharacters.js';
import type { FiniteField } from './FiniteField.js';
import { transformRows, type WeylCharacterData } from './GreenKernel.js';
import { partitionName } from './PartitionNames.js';
import type { ICCSeriesData } from './ICCTypes.js';
import { signedCharacterData } from './SignedCharacters.js';
import { springerGreenBlock, type SpringerGreenInput } from './SpringerGreen.js';
import { springerICCBlock } from './SpringerICC.js';
import {
  RationalValueProvider,
  type UnipotentClass,
  type UnipotentClassMetadata,
  type SpringerSeries,
} from './UnipotentFamily.js';

interface IntegralComponentCharacters {
  readonly classSizes: readonly bigint[];
  readonly characters: readonly (readonly bigint[])[];
}

// Ordinary component characters in the class provider's declared bases.
// C2 rows are sign,trivial; S3 rows are sign,standard,trivial.
// D8 uses signed-cycle order 11.,1.1,.11,2.,.2; S4 uses 1111,211,22,31,4.
const integralComponents: ReadonlyMap<number, IntegralComponentCharacters> = new Map([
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
    6,
    Object.freeze({
      classSizes: Object.freeze([1n, 3n, 2n]),
      characters: Object.freeze([
        Object.freeze([1n, -1n, 1n]),
        Object.freeze([2n, 0n, -1n]),
        Object.freeze([1n, 1n, 1n]),
      ]),
    }),
  ],
  [
    8,
    Object.freeze({
      classSizes: Object.freeze([1n, 2n, 1n, 2n, 2n]),
      characters: Object.freeze([
        Object.freeze([1n, 1n, 1n, -1n, -1n]),
        Object.freeze([2n, 0n, -2n, 0n, 0n]),
        Object.freeze([1n, -1n, 1n, -1n, 1n]),
        Object.freeze([1n, 1n, 1n, 1n, 1n]),
        Object.freeze([1n, -1n, 1n, 1n, -1n]),
      ]),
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

interface ComponentCharacters {
  readonly classSizes: readonly bigint[];
  readonly characters: readonly (readonly CyclotomicNumber[])[];
}

const componentCache = new Map<number, ComponentCharacters>();

function componentCharacters(support: UnipotentClass): ComponentCharacters {
  const order = support.componentGroupOrder;
  let result = componentCache.get(order);

  if (result === undefined) {
    const integral = integralComponents.get(order);

    if (integral !== undefined) {
      result = Object.freeze({
        classSizes: integral.classSizes,
        characters: Object.freeze(
          integral.characters.map((row) => Object.freeze(row.map(CyclotomicNumber.of))),
        ),
      });
    } else {
      if (order !== 3 && order !== 4) {
        throw new RangeError('Unsupported F4 component character table');
      }

      // These bad-characteristic cyclic bases put the trivial character first;
      // unlike C2 above, both axes are literal powers of the declared generator.
      result = Object.freeze({
        classSizes: Object.freeze(Array<bigint>(order).fill(1n)),
        characters: Object.freeze(
          Array.from({ length: order }, (_, a) =>
            Object.freeze(
              Array.from({ length: order }, (_, b) => CyclotomicNumber.rootOfUnity(order, a * b)),
            ),
          ),
        ),
      });
    }

    componentCache.set(order, result);
  }

  return result;
}

/**
 * Split F4 Green, ICC and unipotent values on the class provider's full geometric indices.
 * Every series reuses the shared exact Springer factors. The F4(a3) sign uses
 * S4 in good characteristic/p=3 and S3 in p=2; its q^2 Levi shift gives q^6.
 * Nonabelian component expansion uses ordinary characters and conjugacy-class sizes.
 * C3/C4 regular components retain exact roots of unity in the general cyclotomic API.
 */
export class F4GreenProvider extends RationalValueProvider {
  readonly #inputs = new Map<number, SpringerGreenInput>();
  readonly #icc = new Map<number, ICCSeriesData>();
  #green: readonly (readonly ValuePolynomial[])[] | undefined;
  #unipotent: readonly (readonly ValuePolynomial[])[] | undefined;
  #exactUnipotent: readonly (readonly CyclotomicHalfPolynomial[])[] | undefined;
  #exactGreen: readonly (readonly CyclotomicHalfPolynomial[])[] | undefined;
  #sizes: readonly ValuePolynomial[] | undefined;
  readonly #cyclotomic = new Map<
    'green' | 'unipotent',
    readonly (readonly CyclotomicLaurentPolynomial[])[]
  >();

  /** Retain the caller's datum, geometric correspondence and compatible-field validator. */
  constructor(
    private readonly group: RootDatum,
    private readonly geometry: readonly UnipotentClass[],
    private readonly metadata: UnipotentClassMetadata,
    private readonly characteristic: number,
    private readonly validate: (field: FiniteField) => void,
  ) {
    super();
    Object.freeze(this);
  }

  private input(index: number): SpringerGreenInput {
    const series = this.metadata.springerSeries?.[index];

    if (series === undefined) {
      throw new RangeError(
        `F4 ICC series range is 0 through ${this.metadata.springerSeries!.length - 1}`,
      );
    }

    let input = this.#inputs.get(index);

    if (input === undefined) {
      let weyl: WeylCharacterData;
      let relativePositiveRoots: number;

      if (index === 0) {
        weyl = f4CharacterData();
        relativePositiveRoots = 24;
      } else {
        weyl = signedCharacterData(series.relativeRank);
        relativePositiveRoots = series.relativeRank ** 2;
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

  /** Carter principal classes, then the literal class labels of each relative Weyl group. */
  get greenRowNames(): readonly string[] {
    return Object.freeze(
      this.metadata.springerSeries!.flatMap((series, index) => {
        if (index === 0) {
          return f4CharacterData().classNames;
        }

        if (series.relativeRank === 0) {
          return [''];
        }

        return signedCharacterData(series.relativeRank).partitions.map(
          ([a, b]) => `${partitionName(a)}.${partitionName(b)}`,
        );
      }),
    );
  }

  /** Named exceptional rational columns use empty partition parameters. */
  get classPartitions(): Matrix {
    return Object.freeze(this.rationalClasses.map(([c]) => this.geometry[c].partition));
  }

  /** Named Weyl classes use empty partition parameters. */
  get torusPartitions(): Matrix {
    return Object.freeze(this.greenRowNames.map(() => Object.freeze([] as number[])));
  }

  /** CHEVIE's 37 actual character names, including the B2 induction and seven cuspidal labels. */
  get unipotentRowNames(): readonly string[] {
    return Object.freeze(f4UnipotentCharacterData().characters.map((c) => c.name));
  }

  /** Named F4 characters have empty partition parameters; their standalone records retain relative parameters. */
  get characterPartitions(): Matrix {
    return Object.freeze(this.unipotentRowNames.map(() => Object.freeze([] as number[])));
  }

  /** The split F4 catalog is fixed within its recorded defining characteristic. */
  residue(): undefined {
    return undefined;
  }

  /** Validate specialization against the defining-characteristic class record. */
  validateField(field: FiniteField): void {
    this.validate(field);
  }

  private expand(
    row: readonly ValuePolynomial[],
    systems: SpringerSeries['localSystems'],
    support: number,
    representative: number,
  ): CyclotomicHalfPolynomial {
    const characters = componentCharacters(this.geometry[support]).characters;
    let value = CyclotomicHalfPolynomial.of(ZERO);

    for (const [i, [c, chi]] of systems.entries()) {
      if (c === support) {
        value = value.add(
          CyclotomicHalfPolynomial.of(row[i]).scale(characters[chi][representative]),
        );
      }
    }

    return value;
  }

  /**
   * Expand every cached Green block in Q(zeta_N)[sqrt(q),sqrt(q)^-1].
   * The characteristic-three C3 and characteristic-two C4 phases stay exact;
   * all F4 Levi shifts are integral powers of q.
   * Actual values use the same exact scalar boundary in every characteristic.
   */
  override exactTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly CyclotomicHalfPolynomial[])[] {
    if (kind === 'unipotent') {
      return this.exactUnipotentTable();
    }

    if (this.#exactGreen === undefined) {
      this.#exactGreen = Object.freeze(
        this.metadata.springerSeries!.flatMap((series, index) => {
          const block = springerGreenBlock(this.input(index));

          return block.green.map((row) =>
            Object.freeze(
              this.rationalClasses.map(([c, a]) =>
                this.expand(row, series.localSystems, c, a).shift(block.shift),
              ),
            ),
          );
        }),
      );
    }

    return this.#exactGreen;
  }

  /**
   * Return rational Green or actual values when every coefficient lies in Q.
   * @throws RangeError directing bad-characteristic callers to exact:true for C3/C4 phases.
   */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    if (kind === 'unipotent') {
      this.#unipotent ??= Object.freeze(
        this.exactUnipotentTable().map((row) =>
          Object.freeze(row.map((value) => value.toRationalPolynomial())),
        ),
      );
      return this.#unipotent;
    }

    if (this.#green === undefined) {
      this.#green = Object.freeze(
        this.exactTable(kind).map((row) =>
          Object.freeze(row.map((value) => value.toRationalPolynomial())),
        ),
      );
    }

    return this.#green;
  }

  private exactUnipotentTable(): readonly (readonly CyclotomicHalfPolynomial[])[] {
    if (this.#exactUnipotent !== undefined) {
      return this.#exactUnipotent;
    }

    const characters = f4UnipotentCharacterData();
    const almost: (readonly CyclotomicHalfPolynomial[])[] = Array.from(
      { length: characters.characters.length },
      () => Object.freeze(this.rationalClasses.map(() => CyclotomicHalfPolynomial.of(ZERO))),
    );

    // Springer rows index almost Harish-Chandra series, not actual induction.
    // All recorded blocks contribute in their characteristic, including the B2
    // series at p=2 and regular cyclic phases at p=2,3. In good characteristic
    // only the principal 25 and slot 36 occur. Keep the cached X normalization
    // and its separate Levi shift, as in Geck §§7.8–7.9 (arXiv:2105.00722).
    for (const [index, series] of this.metadata.springerSeries!.entries()) {
      const hc = series.harishChandraSeries;

      if (hc === null) {
        throw new Error('Missing F4 Springer/almost-character correspondence');
      }

      const rows = characters.almostHarishChandraSeries[hc].characterIndices;
      const block = springerGreenBlock(this.input(index));

      if (rows.length !== block.X.length) {
        throw new Error('F4 Springer/almost-character row counts differ');
      }

      for (const [i, global] of rows.entries()) {
        almost[global] = Object.freeze(
          this.rationalClasses.map(([c, a]) =>
            this.expand(block.X[i], series.localSystems, c, a).shift(block.shift),
          ),
        );
      }
    }

    const result: (readonly CyclotomicHalfPolynomial[])[] = [];

    for (const family of characters.families) {
      const members = family.characterIndices;
      // Actual values use S^T times the almost restrictions in literal family
      // order, the same orientation that recovers generic degrees from fakes.
      const values = transformRows(
        members.map((i) => almost[i]),
        members.map((_, j) => family.fourier.map((row) => row[j])),
        (terms) =>
          terms.reduce(
            (sum, [value, weight]) => sum.add(value.scale(weight)),
            CyclotomicHalfPolynomial.of(ZERO),
          ),
      );

      for (const [i, global] of members.entries()) {
        result[global] = values[i];
      }
    }

    this.#exactUnipotent = Object.freeze(result);
    return this.#exactUnipotent;
  }

  /**
   * Project good-characteristic and characteristic-three tables to the existing
   * Q(zeta3) polynomial API. Integral q exponents and exact rational coordinates
   * are retained. Characteristic two requires the general exact:true mode for i.
   * @throws RangeError when a coefficient lies outside the represented Q(zeta3) domain.
   */
  cyclotomicTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly CyclotomicLaurentPolynomial[])[] {
    if (this.characteristic === 2) {
      throw new RangeError(
        'F4 characteristic-two coefficients require { exact: true } rather than Q(zeta3)',
      );
    }

    let table = this.#cyclotomic.get(kind);

    if (table === undefined) {
      table = Object.freeze(
        this.exactTable(kind).map((row) =>
          Object.freeze(
            row.map((value) => {
              if (
                !Number.isInteger(value.valuation) ||
                value.coefficients.some((c, i) => i % 2 !== 0 && !c.isZero)
              ) {
                throw new RangeError('F4 cyclotomic values require integral q exponents');
              }

              const coefficients = value.coefficients
                .filter((_, i) => i % 2 === 0)
                .map((c) => {
                  if (c.order !== 1 && c.order !== 3) {
                    throw new RangeError('These F4 coefficients require { exact: true }');
                  }

                  return new Cyclotomic3(c.coefficients[0], c.coefficients[1] ?? 0);
                });
              return new CyclotomicLaurentPolynomial(coefficients, value.valuation);
            }),
          ),
        ),
      );
      this.#cyclotomic.set(kind, table);
    }

    return table;
  }

  /**
   * Rational-class cardinalities from the trivial local-system Y pairing.
   * Weight each component column by its conjugacy-class size divided by |A(u)|,
   * retaining the nonuniform S3, S4 and D8 class weights.
   */
  get classSizes(): readonly ValuePolynomial[] {
    if (this.#sizes === undefined) {
      const series = this.metadata.springerSeries![0];
      const factors = springerGreenBlock(this.input(0));
      this.#sizes = Object.freeze(
        this.rationalClasses.map(([c, a]) => {
          const support = this.geometry[c];
          const component = componentCharacters(support);
          const trivial = component.characters.findIndex((row) => row.every((x) => x.equals(1)));
          const row = series.localSystems.findIndex(([s, chi]) => s === c && chi === trivial);

          if (row < 0) {
            throw new Error('Missing trivial F4 component local system');
          }

          return this.expand(factors.Y[row], series.localSystems, c, a)
            .scale(new Rational(component.classSizes[a], BigInt(support.componentGroupOrder)))
            .toRationalPolynomial();
        }),
      );
    }

    return this.#sizes;
  }

  /**
   * Normalize one cached ICC block without evaluating a Green row transform.
   * Principal columns use literal CHEVIE phi labels in Alvis-Carter order;
   * the sign singleton has P=1 and L=omega=q^12, with its q^2 Green shift separate.
   * @throws RangeError for an index outside the recorded catalog or an incompatible field.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const input = this.input(index);
    let result = this.#icc.get(index);

    if (result === undefined) {
      const series = this.metadata.springerSeries![index];
      let columnNames: readonly string[] = series.characterNames!;

      if (index === 0) {
        columnNames = f4CharacterData().characterNames;
      }

      result = Object.freeze({
        ...springerICCBlock(
          input,
          series.localSystems.map((_, i) => i),
        ),
        seriesCount: this.metadata.springerSeries!.length,
        centralCharacter: series.centralCharacter,
        localSystems: series.localSystems,
        rowNames: Object.freeze(
          series.localSystems.map(([c, a]) => {
            const support = this.geometry[c];
            const character = componentCharacters(support).characters[a];

            if (character.every((x) => x.equals(1))) {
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
