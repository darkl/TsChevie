// Ree F4 Green conventions follow MIT Chevie.jl src/Ucl.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Matrix } from '../algebra/Matrix.js';
import { Rational } from '../algebra/Rational.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import type { ReeFrobenius } from '../rootdata/ReeFrobenius.js';
import { f4ComponentCharacters } from './F4Components.js';
import type { FiniteField } from './FiniteField.js';
import { polynomialCombination, transformGreenRows } from './GreenKernel.js';
import { reeF4CharacterData } from './ReeF4Characters.js';
import { springerGreenBlock, type SpringerGreenBlock } from './SpringerGreen.js';
import {
  RationalValueProvider,
  type UnipotentClass,
  type UnipotentClassMetadata,
  type ValueRowParameters,
} from './UnipotentFamily.js';

/** Ordinary Ree F4 values, using the shared exact kernel in the rational parameter t=2^m. */
export class ReeF4GreenProvider extends RationalValueProvider {
  #block: SpringerGreenBlock | undefined;
  #localGreen: readonly (readonly ValuePolynomial[])[] | undefined;
  #green: readonly (readonly CyclotomicHalfPolynomial[])[] | undefined;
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

  private block(): SpringerGreenBlock {
    if (this.#block === undefined) {
      const series = this.metadata.springerSeries![0];
      this.#block = springerGreenBlock({
        rank: 4,
        positiveRoots: 24,
        relativeRank: 4,
        relativePositiveRoots: 24,
        weyl: reeF4CharacterData(),
        dimensions: series.localSystems.map(([c]) => this.geometry[c].dimBu),
      });
    }

    return this.#block;
  }

  private columnScale(index: number): bigint {
    const series = this.metadata.springerSeries![0];
    const [c] = series.localSystems[index];

    return BigInt(series.greenSigns![index]) * 2n ** BigInt(Math.floor(this.geometry[c].dimBu / 2));
  }

  private localGreen(): readonly (readonly ValuePolynomial[])[] {
    if (this.#localGreen === undefined) {
      const data = reeF4CharacterData();
      // If chi_i=a_i*C_i, the rationalized pairing factors as
      // A^-1*M*A^-1 = X0*Y0*X0^T. Recover the Green transform with a_i²*C_i,
      // then restore the local-system columns by (sqrt(2))^dimBu/a_i.
      // Here a_i² is 1 or 2 according to dimBu parity, so this final scale is integral.
      const green = transformGreenRows(
        this.block().X,
        data.classWords.map((_, c) =>
          data.characters.map((row, i) => row[c] * data.characterNorms[i]),
        ),
      );
      this.#localGreen = Object.freeze(
        green.map((row) =>
          Object.freeze(
            row.map((value, i) => polynomialCombination([[value, this.columnScale(i)]])),
          ),
        ),
      );
    }

    return this.#localGreen;
  }

  private componentTerms(
    row: readonly ValuePolynomial[],
    support: number,
    representative: number,
  ): ValuePolynomial {
    const component = f4ComponentCharacters(this.geometry[support]);
    const terms: (readonly [ValuePolynomial, Rational])[] = [];

    for (const [i, [c, a]] of this.metadata.springerSeries![0].localSystems.entries()) {
      if (c !== support) {
        continue;
      }

      const index = component.geometricCharacterIndices.indexOf(a);
      if (index < 0) {
        throw new Error('Ree principal component character is not Frobenius-stable');
      }

      // Only integral component characters occur in the principal block.
      // The D8 two-dimensional extension belongs to the deferred B2 block.
      const weight = component.characters[index][representative].toRational();
      terms.push([row[i], weight]);
    }

    return polynomialCombination(terms);
  }

  private toFieldPolynomial(value: ValuePolynomial): CyclotomicHalfPolynomial {
    const root2 = CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1));

    return new CyclotomicHalfPolynomial(
      value.coefficients.map((coefficient, i) => {
        const exponent = value.valuation + i;

        return CyclotomicNumber.of(coefficient).mul(root2.pow(-exponent));
      }),
      value.valuation / 2,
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

  /** Eleven principal coset labels; rowParameters supplies words for the duplicate 8a names. */
  get greenRowNames(): readonly string[] {
    return reeF4CharacterData().classNames;
  }

  /**
   * Request the separately tracked actual-character capability.
   * @throws RangeError because Ree actual values are outside ordinary Green coverage.
   */
  get unipotentRowNames(): readonly string[] {
    throw new RangeError('Ree F4 actual unipotent values are not yet available');
  }

  /** Empty Jordan parameters for the named exceptional rational classes. */
  get classPartitions(): Matrix {
    return Object.freeze(this.rationalClasses.map(([c]) => this.geometry[c].partition));
  }

  /** Empty partition parameters for the eleven named Weyl coset classes. */
  get torusPartitions(): Matrix {
    return Object.freeze(this.greenRowNames.map(() => Object.freeze([] as number[])));
  }

  /** Empty character parameters; actual values remain a separate capability. */
  get characterPartitions(): Matrix {
    return Object.freeze([]);
  }

  /** The Ree family has one compatible-field catalog and no q-mod3 branch. */
  residue(): undefined {
    return undefined;
  }

  /** Validate Q=2^(2m+1) against the characteristic-two class record. */
  validateField(field: FiniteField): void {
    this.validate(field);
  }

  /** Zero-based CHEVIE class words, transported to the caller's simple-root indices. */
  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    if (kind !== 'green') {
      throw new RangeError('Ree F4 actual unipotent values are not yet available');
    }

    const indices = this.frobenius.W.components[0].indices;

    return Object.freeze({
      rowWords: Object.freeze(
        reeF4CharacterData().classWords.map((word) =>
          Object.freeze(word.map((generator) => indices[generator])),
        ),
      ),
    });
  }

  /**
   * Expand the shared principal Green block on all nineteen F-twisted rational classes.
   * Output uses exact Phi8 coefficients and half-integral powers of the field size Q;
   * sqrt(2)=zeta8-zeta8^3 and sqrt(Q) use their positive real embeddings.
   * @throws RangeError for the separately deferred actual unipotent values.
   */
  override exactTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly CyclotomicHalfPolynomial[])[] {
    if (kind !== 'green') {
      throw new RangeError('Ree F4 actual unipotent values are not yet available');
    }

    this.#green ??= Object.freeze(
      this.localGreen().map((row) =>
        Object.freeze(
          this.rationalClasses.map(([c, a]) =>
            this.toFieldPolynomial(this.componentTerms(row, c, a)),
          ),
        ),
      ),
    );

    return this.#green;
  }

  /**
   * Select the exact scalar API for the formal sqrt(2Q) terms.
   * @throws RangeError directing Green callers to exact:true; actual values have separate coverage.
   */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    if (kind !== 'green') {
      throw new RangeError('Ree F4 actual unipotent values are not yet available');
    }

    throw new RangeError('Ree F4 Green coefficients require { exact: true }');
  }

  /**
   * Compute rational class sizes from the trivial component row of the shared Y pairing.
   * Restore both local-system column scales and use F-twisted class sizes/|A(u)|;
   * the D8 packet has weights 1/2,1/4,1/4 and the regular C4 packet has four weights 1/4.
   */
  get classSizes(): readonly ValuePolynomial[] {
    if (this.#sizes === undefined) {
      const series = this.metadata.springerSeries![0];
      const pairing = this.block().Y;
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
            polynomialCombination([
              [value, new Rational(1n, this.columnScale(index) * this.columnScale(j))],
            ]),
          );
          const size = polynomialCombination([
            [
              this.componentTerms(row, c, a),
              new Rational(component.classSizes[a], support.componentGroupOrder),
            ],
          ]);

          return this.toFieldPolynomial(size).toRationalPolynomial();
        }),
      );
    }

    return this.#sizes;
  }
}
