// Ree F4 Green conventions follow MIT Chevie.jl src/Ucl.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Matrix } from '../../algebra/Matrix.js';
import { Rational } from '../../algebra/Rational.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import type { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import { iccFieldBranch, iccRelativeFrobenius } from '../classical/springer/ClassicalICC.js';
import { f4ComponentCharacters, f4ComponentTerms } from './F4Components.js';
import type { FiniteField } from '../FiniteField.js';
import { transformGreenRows } from '../green/GreenKernel.js';
import type {
  ExactICCSeriesData,
  ExactICCPolynomialMatrix,
  ICCSeriesData,
} from '../green/ICCTypes.js';
import { reeF4CharacterData } from './ReeF4Characters.js';
import { reeF4UnipotentCharacterProvider } from './ReeF4UnipotentCharacters.js';
import type { ExactUnipotentCharacterProvider } from '../ExactCharacterTypes.js';
import {
  springerGreenBlock,
  type SpringerGreenInput,
  type SpringerGreenBlock,
} from '../green/SpringerGreen.js';
import { springerICCBlock } from '../green/SpringerICC.js';
import {
  RationalValueProvider,
  type UnipotentClass,
  type UnipotentClassMetadata,
  type SpringerSeries,
  type ValueRowParameters,
} from '../UnipotentFamily.js';

type ExactRows = readonly (readonly CyclotomicHalfPolynomial[])[];

/**
 * Ree F4 ICC, generalized Green functions and actual values from the shared kernel in t=2^m.
 * All seven stable series retain full geometric local-system indices. Output
 * uses field size Q=2t² and CHEVIE's v=sqrt(Q), with exact Phi8 coefficients.
 */
export class ReeF4GreenProvider extends RationalValueProvider {
  readonly #inputs = new Map<number, SpringerGreenInput>();
  readonly #scales = new Map<number, readonly CyclotomicNumber[]>();
  readonly #localGreen = new Map<number, ExactRows>();
  readonly #exactICC = new Map<number, ExactICCSeriesData>();
  readonly #rationalICC = new Map<number, ICCSeriesData>();
  #green: ExactRows | undefined;
  #unipotent: ExactRows | undefined;
  #characters: ExactUnipotentCharacterProvider | undefined;
  #sizes: readonly ValuePolynomial[] | undefined;

  /** Retain the caller's paired datum, stable geometric indices and compatible Ree-field validator. */
  constructor(
    private readonly frobenius: ReeFrobenius,
    private readonly geometry: readonly UnipotentClass[],
    private readonly metadata: UnipotentClassMetadata,
    private readonly validate: (field: FiniteField) => void,
  ) {
    super();
    Object.freeze(this);
  }

  private characterData(): ExactUnipotentCharacterProvider {
    this.#characters ??= reeF4UnipotentCharacterProvider(this.frobenius.W);

    return this.#characters;
  }

  private series(index: number): SpringerSeries {
    const series = this.metadata.springerSeries?.[index];

    if (series === undefined) {
      throw new RangeError('Ree F4 ICC series range is 0 through 6');
    }

    return series;
  }

  private input(index: number): SpringerGreenInput {
    let input = this.#inputs.get(index);

    if (input === undefined) {
      const series = this.series(index);
      const weyl = reeF4CharacterData(series.relativeRank);
      input = Object.freeze({
        rank: 4,
        positiveRoots: 24,
        relativeRank: series.relativeRank,
        relativePositiveRoots: weyl.relativePositiveRoots,
        weyl,
        dimensions: Object.freeze(series.localSystems.map(([c]) => this.geometry[c].dimBu)),
      });
      this.#inputs.set(index, input);
    }

    return input;
  }

  private block(index: number): SpringerGreenBlock {
    return springerGreenBlock(this.input(index));
  }

  private scales(index: number): readonly CyclotomicNumber[] {
    let scales = this.#scales.get(index);

    if (scales === undefined) {
      const series = this.series(index);
      const data = reeF4CharacterData(series.relativeRank);
      const root2 = CyclotomicNumber.rootOfUnity(8).sub(CyclotomicNumber.rootOfUnity(8, 3));
      scales = Object.freeze(
        series.localSystems.map(([c], i) => {
          let exponent = this.geometry[c].dimBu;

          if (data.characterNorms[i] === 2n) {
            exponent--;
          }

          return root2.pow(exponent);
        }),
      );
      this.#scales.set(index, scales);
    }

    return scales;
  }

  private greenScale(index: number, column: number): CyclotomicNumber {
    const sign = this.series(index).greenSigns?.[column] ?? 1;

    return this.scales(index)[column].mul(sign);
  }

  private localGreen(index: number): ExactRows {
    let result = this.#localGreen.get(index);

    if (result === undefined) {
      const series = this.series(index);
      const data = reeF4CharacterData(series.relativeRank);
      const factors = this.block(index);
      // chi=A*C, kappa_i=(sqrt(2))^b_i/a_i. The kernel factors M0 with
      // diagonal t^b, so chi^T*X_native=C^T*A²*X0*kappa. Restore each
      // column before component expansion. The Levi shift is v^shift,
      // hence Q^(shift/2); preferred-extension signs belong to Green/Y only.
      const green = transformGreenRows(
        factors.X,
        data.classWords.map((_, c) =>
          data.characters.map((row, i) => row[c] * data.characterNorms[i]),
        ),
      );
      result = Object.freeze(
        green.map((row) =>
          Object.freeze(
            row.map((value, i) =>
              this.toFieldPolynomial(value)
                .scale(this.greenScale(index, i))
                .shift(factors.shift / 2),
            ),
          ),
        ),
      );
      this.#localGreen.set(index, result);
    }

    return result;
  }

  private expand(
    row: readonly CyclotomicHalfPolynomial[],
    index: number,
    support: number,
    representative: number,
  ): CyclotomicHalfPolynomial {
    let value = new CyclotomicHalfPolynomial([]);

    for (const [i, weight] of f4ComponentTerms(
      this.geometry[support],
      this.series(index).localSystems,
      support,
      representative,
    )) {
      value = value.add(row[i].scale(weight));
    }

    return value;
  }

  private toFieldPolynomial(value: ValuePolynomial): CyclotomicHalfPolynomial {
    const root2 = CyclotomicNumber.rootOfUnity(8).sub(CyclotomicNumber.rootOfUnity(8, 3));

    return new CyclotomicHalfPolynomial(
      value.coefficients.map((coefficient, i) =>
        CyclotomicNumber.of(coefficient).mul(root2.pow(-value.valuation - i)),
      ),
      value.valuation / 2,
    );
  }

  private fieldMatrix(
    matrix: readonly (readonly ValuePolynomial[])[],
    scale: (i: number, j: number) => CyclotomicNumber,
  ): ExactICCPolynomialMatrix {
    return Object.freeze(
      matrix.map((row, i) =>
        Object.freeze(row.map((value, j) => this.toFieldPolynomial(value).scale(scale(i, j)))),
      ),
    );
  }

  /** Frobenius-twisted rational component indices, preserving the full geometric supports. */
  get rationalClasses(): readonly (readonly [number, number])[] {
    return this.metadata.rationalClasses!;
  }

  /** Nineteen rational labels in the class provider's preferred component-coset basis. */
  get columnNames(): readonly string[] {
    return this.metadata.rationalClassNames!;
  }

  /** Relative coset class labels for all seven blocks; rowSeries and rowWords identify repeated names. */
  get greenRowNames(): readonly string[] {
    return Object.freeze(
      this.metadata.springerSeries!.flatMap(
        (series) => reeF4CharacterData(series.relativeRank).classNames,
      ),
    );
  }

  /** All 21 actual CHEVIE labels, with the two Suzuki pairs and ten cuspidal characters. */
  get unipotentRowNames(): readonly string[] {
    return Object.freeze(this.characterData().characters.map((c) => c.name));
  }

  /** Empty Jordan parameters for the named exceptional rational classes. */
  get classPartitions(): Matrix {
    return Object.freeze(this.rationalClasses.map(([c]) => this.geometry[c].partition));
  }

  /** Empty partition parameters for the nineteen named relative coset classes. */
  get torusPartitions(): Matrix {
    return Object.freeze(this.greenRowNames.map(() => Object.freeze([] as number[])));
  }

  /** Named Ree characters have empty partitions; standalone records retain their inducing parameters. */
  get characterPartitions(): Matrix {
    return Object.freeze(this.unipotentRowNames.map(() => Object.freeze([] as number[])));
  }

  /** The Ree family has one compatible-field catalog and no q-mod3 branch. */
  residue(): undefined {
    return undefined;
  }

  /** Validate field size Q=2^(2m+1) against the characteristic-two class record. */
  validateField(field: FiniteField): void {
    this.validate(field);
  }

  /**
   * Identify each relative coset row by its Springer block and zero-based word.
   * Principal words use caller-root indices; nonprincipal words index relative generators.
   * Actual-character rows use their catalog names and empty partition parameters.
   */
  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    if (kind === 'unipotent') {
      return Object.freeze({});
    }

    const indices = this.frobenius.W.components[0].indices;
    const words: number[][] = [];
    const rowSeries: number[] = [];

    for (const [i, series] of this.metadata.springerSeries!.entries()) {
      for (const word of reeF4CharacterData(series.relativeRank).classWords) {
        rowSeries.push(i);

        if (i === 0) {
          words.push(word.map((generator) => indices[generator]));
        } else {
          words.push([...word]);
        }
      }
    }

    return Object.freeze({
      rowWords: Object.freeze(words.map((word) => Object.freeze(word))),
      rowSeries: Object.freeze(rowSeries),
    });
  }

  /**
   * Return nineteen generalized Green or 21 actual-character rows on nineteen rational classes.
   * Phi8 coefficients retain the Suzuki extension and regular C4 phases; sqrt(2)
   * and sqrt(Q) use positive real embeddings. The first eleven Green rows are ordinary.
   * Actual rows use the distinct almost-character comparison phases and the catalog Fourier families.
   */
  override exactTable(kind: 'green' | 'unipotent'): ExactRows {
    if (kind === 'unipotent') {
      return this.unipotentTable();
    }

    this.#green ??= Object.freeze(
      this.metadata.springerSeries!.flatMap((_, index) =>
        this.localGreen(index).map((row) =>
          Object.freeze(this.rationalClasses.map(([c, a]) => this.expand(row, index, c, a))),
        ),
      ),
    );

    return this.#green;
  }

  /**
   * Select the exact scalar API for formal sqrt(Q) and cyclotomic terms.
   * @throws RangeError directing Green and actual-value callers to exact:true.
   */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    throw new RangeError(`Ree F4 ${kind} coefficients require { exact: true }`);
  }

  private unipotentTable(): ExactRows {
    if (this.#unipotent !== undefined) {
      return this.#unipotent;
    }

    const data = this.characterData();
    const zero = new CyclotomicHalfPolynomial([]);
    const almost: ExactRows[number][] = Array.from({ length: data.characters.length }, () =>
      Object.freeze(this.rationalClasses.map(() => zero)),
    );
    const root2 = CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1));

    for (const [index, series] of this.metadata.springerSeries!.entries()) {
      const hc = series.harishChandraSeries;

      if (hc === null) {
        throw new Error('Missing Ree Springer/almost-character correspondence');
      }

      const rows = data.almostHarishChandraSeries[hc].characterIndices;
      const block = this.block(index);
      const weyl = reeF4CharacterData(series.relativeRank);

      if (rows.length !== block.X.length) {
        throw new Error('Ree Springer/almost-character row counts differ');
      }

      for (const [i, global] of rows.entries()) {
        const phase = series.frobeniusScalars?.[i];
        let scale = CyclotomicNumber.of(1);

        if (weyl.characterNorms[i] === 2n) {
          scale = root2;
        }

        if (phase !== undefined) {
          scale = scale.mul(CyclotomicNumber.rootOfUnity(phase.order, phase.exponent));
        }

        // chi=A*C and kappa_j=(sqrt(2))^b_j/a_j give native X=A*X0*kappa.
        // Preferred Green/Y signs multiply columns; comparison phases multiply
        // rows before Fourier reconstruction. The Levi shift uses v, not Q.
        const local = block.X[i].map((value, j) =>
          this.toFieldPolynomial(value)
            .scale(scale.mul(this.greenScale(index, j)))
            .shift(block.shift / 2),
        );
        almost[global] = Object.freeze(
          this.rationalClasses.map(([c, a]) => this.expand(local, index, c, a)),
        );
      }
    }

    // The literal Fourier matrix has almost rows and actual columns. Its
    // transpose assembles all 21 restrictions; absent almost slots stay zero.
    const result: ExactRows[number][] = [];

    for (const family of data.families) {
      for (const [j, global] of family.characterIndices.entries()) {
        result[global] = Object.freeze(
          this.rationalClasses.map((_, c) =>
            family.characterIndices.reduce(
              (sum, other, i) => sum.add(almost[other][c].scale(family.fourier[i][j])),
              zero,
            ),
          ),
        );
      }
    }

    this.#unipotent = Object.freeze(result);

    return this.#unipotent;
  }

  /**
   * Recover rational class sizes from the shared principal Y pairing.
   * Restore both signed column scales and use twisted class sizes/|A(u)|;
   * the D8 packet has weights 1/2,1/4,1/4 and regular C4 has four weights 1/4.
   */
  get classSizes(): readonly ValuePolynomial[] {
    if (this.#sizes === undefined) {
      const series = this.series(0);
      const pairing = this.block(0).Y;
      this.#sizes = Object.freeze(
        this.rationalClasses.map(([c, a]) => {
          const support = this.geometry[c];
          const component = f4ComponentCharacters(support);
          const trivial = component.characters.findIndex((row) =>
            row.every((value) => value.equals(1)),
          );
          const geometricTrivial = component.geometricCharacterIndices[trivial];
          const index = series.localSystems.findIndex(
            ([classIndex, character]) => classIndex === c && character === geometricTrivial,
          );

          if (index < 0) {
            throw new Error('Missing trivial Ree principal component local system');
          }

          const row = pairing[index].map((value, j) =>
            this.toFieldPolynomial(value).scale(
              CyclotomicNumber.of(1).div(this.greenScale(0, index).mul(this.greenScale(0, j))),
            ),
          );

          return this.expand(row, 0, c, a)
            .scale(new Rational(component.classSizes[a], support.componentGroupOrder))
            .toRationalPolynomial();
        }),
      );
    }

    return this.#sizes;
  }

  /**
   * Normalize cached factors as exact P[y,x], L and omega in v=sqrt(Q).
   * For kappa_i=(sqrt(2))^b_i/a_i, P=kappa*P0*kappa^-1 and both
   * pairings are kappa^-1*(pairing0)*kappa^-1 after t=v/sqrt(2).
   * Green signs and cuspidal-Levi shifts are separate and never enter these matrices.
   * @throws RangeError for an invalid series or an incompatible Ree field.
   */
  exactICCSeries(index: number, field?: FiniteField): ExactICCSeriesData {
    let result = this.#exactICC.get(index);

    if (result === undefined) {
      const series = this.series(index);
      const data = reeF4CharacterData(series.relativeRank);
      const factors = springerICCBlock(
        this.input(index),
        series.localSystems.map((_, i) => i),
      );
      const scales = this.scales(index);
      const pairingScale = (i: number, j: number): CyclotomicNumber =>
        CyclotomicNumber.of(1).div(scales[i].mul(scales[j]));
      result = Object.freeze({
        ...factors,
        scalar: this.fieldMatrix(factors.scalar, (i, j) => scales[i].div(scales[j])),
        L: this.fieldMatrix(factors.L, pairingScale),
        omega: this.fieldMatrix(factors.omega, pairingScale),
        ...iccRelativeFrobenius(series.relativeFrobenius),
        seriesCount: this.metadata.springerSeries!.length,
        centralCharacter: series.centralCharacter,
        localSystems: series.localSystems,
        rowNames: Object.freeze(
          series.localSystems.map(([c, a]) => {
            const support = this.geometry[c];
            const component = f4ComponentCharacters(support);
            const character = component.characters[component.geometricCharacterIndices.indexOf(a)];

            if (character === undefined) {
              throw new RangeError('Ree ICC local system is not Frobenius-stable');
            }

            if (character.every((value) => value.equals(1))) {
              return support.name;
            }

            return `${support.name}^(${support.componentCharacterNames![a]})`;
          }),
        ),
        columnNames: data.iccCharacterNames,
        classPartitions: Object.freeze(this.geometry.map((c) => c.partition)),
        relativeRank: series.relativeRank,
        relativeCartan: series.relativeCartan,
        levi: series.levi,
        validateField: (value: FiniteField): void => this.validateField(value),
      });
      this.#exactICC.set(index, result);
    }

    return iccFieldBranch(result, field);
  }

  /**
   * Return ICC matrices with rational coefficients and integral Q exponents.
   * Principal and singleton blocks keep the existing rational API contract.
   * @throws RangeError requesting exact:true for the genuine Suzuki B2 half-powers.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    let result = this.#rationalICC.get(index);

    if (result === undefined) {
      const exact = this.exactICCSeries(index);
      const rational = (matrix: ExactICCPolynomialMatrix): ICCSeriesData['scalar'] =>
        Object.freeze(
          matrix.map((row) => Object.freeze(row.map((value) => value.toRationalPolynomial()))),
        );
      result = Object.freeze({
        ...exact,
        scalar: rational(exact.scalar),
        L: rational(exact.L),
        omega: rational(exact.omega),
      });
      this.#rationalICC.set(index, result);
    }

    return iccFieldBranch(result, field);
  }
}
