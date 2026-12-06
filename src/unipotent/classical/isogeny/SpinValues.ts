// Spin correspondence inputs follow MIT Chevie.jl weylbc.jl/weyld.jl/Ucl.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ICCSeriesData } from '../../green/ICCTypes.js';
import { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { SquareRootLaurentPolynomial } from '../../../algebra/SquareRootLaurentPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import {
  classicalValueData,
  bipartitionName,
  type ClassicalFamilyData,
} from '../ClassicalFamily.js';
import { polynomialCombination } from '../../green/GreenKernel.js';
import type { UnipotentClass, UnipotentClassMetadata } from '../../UnipotentFamily.js';
import type { ClassicalSpringerData } from '../springer/ClassicalSpringer.js';
import { spinRationalColumns, type SpinComponent } from './SpinComponents.js';
import type { SpinSpringerSeries } from '../springer/SpinSpringer.js';
import { springerGreenBlock } from '../../green/SpringerGreen.js';
import { signedCharacterData } from '../characters/SignedCharacters.js';
import type { FiniteField } from '../../FiniteField.js';
import {
  RationalValueProvider,
  type UnipotentValueProvider,
  type ValueRowParameters,
} from '../../UnipotentFamily.js';

/** Verified geometric component labels and pure class metadata for one Spin family. */
export interface SpinClassData {
  readonly components: readonly SpinComponent[];
  readonly metadata: UnipotentClassMetadata;
}

/** Family operations supplying central-quotient data and Clifford inputs to one Spin table assembly. */
export interface SpinValueFamily {
  /** Central quotient discriminator: both half-spin forms share adjoint Springer data. */
  readonly key: 'spin' | 'halfspin0' | 'halfspin1';
  /** SO-cover geometric records in the same support order as springer. */
  readonly geometricClasses: readonly UnipotentClass[];
  readonly springer: ClassicalSpringerData;
  /** Lazy quotient Fourier and Weyl data in the same Springer-series order. */
  readonly base: () => ClassicalFamilyData;
  /** Full geometric characters with the selected stable classes and character rows. */
  readonly components: (faithful: boolean) => readonly SpinComponent[];
  /** Kernel-faithful Springer blocks, after the component Frobenius selection. */
  readonly extraSeries: (
    components: readonly SpinComponent[],
    faithful: boolean,
  ) => readonly SpinSpringerSeries[];
  /** Optional pure class operation, independently verified from value-table support. */
  readonly classData?: (field?: FiniteField) => SpinClassData;
  /** Optional standalone ICC operation for a verified split family. */
  readonly iccSeries?: (index: number, field?: FiniteField) => ICCSeriesData;
  /** Whether the field fixes the faithful central characters. */
  readonly faithfulFixed: (q: bigint) => boolean;
}

type ExactMatrix = readonly (readonly CyclotomicHalfPolynomial[])[];
const zero = new CyclotomicHalfPolynomial([]);

// Only the component-character action depends on the selected field branch.
// All q-polynomials remain formal and share the quotient factors and faithful blocks.
function createData(family: SpinValueFamily, faithful: boolean) {
  const springer = family.springer;
  const base = family.base();
  const rank = base.rank;
  const components = family.components(faithful);
  const extra = family.extraSeries(components, faithful);
  const { rationalClasses, columnNames } = spinRationalColumns(springer.classes, components);
  const offsets: number[] = [];
  let offset = 0;

  for (const component of components) {
    offsets.push(offset);
    offset += component.baseOrder;
  }

  const baseColumns = rationalClasses.map(([c, a]) => offsets[c] + components[c].basePoints[a]);
  const greenRowNames = Object.freeze([
    ...base.series.flatMap((ss) => ss.rowNames),
    ...extra.flatMap((ss) =>
      ss.parameters.map((p) => `spin[${ss.phase}]:B${ss.relativeRank}:${bipartitionName(p)}`),
    ),
  ]);
  const rowBipartitions = Object.freeze([
    ...base.series.flatMap((ss) => ss.rowBipartitions),
    ...extra.flatMap((ss) => ss.parameters),
  ]);
  const rowDegeneracies = Object.freeze([
    ...base.series.flatMap((ss) => ss.rowDegeneracies ?? ss.rowNames.map(() => null)),
    ...extra.flatMap((ss) => ss.parameters.map(() => null)),
  ]);

  const systems = new Set(
    [
      ...springer.series.flatMap((ss) => ss.localSystems),
      ...extra.flatMap((ss) => ss.localSystems),
    ].map(([c, chi]) => `${c}:${chi}`),
  );

  for (const [c, component] of components.entries()) {
    if (component.activeCharacters.some((chi) => !systems.has(`${c}:${chi}`))) {
      throw new Error('Incomplete Frobenius-stable Spin Springer correspondence');
    }
  }

  let greenCache: ExactMatrix | undefined;
  const green = (): ExactMatrix => {
    if (greenCache !== undefined) {
      return greenCache;
    }

    // Kernel-trivial local systems inflate from the quotient. Their Green blocks are
    // unchanged; the component descent only repeats or fuses class columns.
    const initial = classicalValueData(base).green.map((row) =>
      Object.freeze(baseColumns.map((j) => CyclotomicHalfPolynomial.of(row[j]))),
    );
    const blocks = extra.flatMap((ss) => {
      const local = springerGreenBlock({
        rank,
        positiveRoots: base.positiveRoots,
        relativeRank: ss.relativeRank,
        relativePositiveRoots: ss.relativeRank ** 2,
        weyl: signedCharacterData(ss.relativeRank),
        dimensions: ss.localSystems.map(([c]) => springer.classes[c].dimBu),
      });

      return local.green.map((row) =>
        Object.freeze(
          rationalClasses.map(([c, a]) => {
            let value = zero;

            for (const [i, [support, chi]] of ss.localSystems.entries()) {
              if (support === c && !row[i].isZero) {
                const character = components[c].characters[chi][a];

                if (!character.isZero) {
                  value = value.add(CyclotomicHalfPolynomial.of(row[i]).scale(character));
                }
              }
            }

            return value.shift(local.shift);
          }),
        ),
      );
    });
    greenCache = Object.freeze([...initial, ...blocks]);

    return greenCache;
  };

  let unipotentCache: readonly (readonly ValuePolynomial[])[] | undefined;
  const unipotent = (): readonly (readonly ValuePolynomial[])[] => {
    if (unipotentCache === undefined) {
      // Odd-characteristic kernel-faithful Springer series have hc=0. The
      // principal Fourier transform is already supplied by the shared quotient data.
      unipotentCache = Object.freeze(
        classicalValueData(base)
          .unipotent()
          .map((row) => Object.freeze(baseColumns.map((j) => row[j]))),
      );
    }

    return unipotentCache;
  };

  let sizesCache: readonly ValuePolynomial[] | undefined;
  const classSizes = (): readonly ValuePolynomial[] => {
    if (sizesCache === undefined) {
      const sizes = classicalValueData(base).classSizes;

      sizesCache = Object.freeze(
        rationalClasses.map(([c, a], j) => {
          if (components[c].covered && faithful) {
            // Central classes split in two above the quotient; noncentral classes {x,zx}
            // retain their quotient size. Outer Frobenius branches have one class per
            // quotient point, including the fused central lifts.
            return polynomialCombination([
              [sizes[baseColumns[j]], new Rational(components[c].classSizes[a], 2)],
            ]);
          }

          return sizes[baseColumns[j]];
        }),
      );
    }

    return sizesCache;
  };

  return Object.freeze({
    rationalClasses,
    columnNames,
    greenRowNames,
    rowBipartitions,
    rowDegeneracies,
    symbols: base.symbols,
    green,
    unipotent,
    classSizes,
    classPartitions: Object.freeze(rationalClasses.map(([c]) => springer.classes[c].partition)),
  });
}

type SpinData = ReturnType<typeof createData>;
type SpinBranch = `${SpinValueFamily['key']}:${boolean}`;
const cache = new WeakMap<ClassicalSpringerData, Map<SpinBranch, SpinData>>();

/** Field-selected Spin and half-spin table operations, preserving the full geometric class record. */
export class SpinValues extends RationalValueProvider implements UnipotentValueProvider {
  readonly fieldBranch?: bigint;
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  private readonly data: SpinData;
  private readonly faithful: boolean;

  /** Select the supplied family's Frobenius branch; omitted field means q=1, still formal. */
  constructor(
    private readonly family: SpinValueFamily,
    field?: FiniteField,
  ) {
    super();
    const springer = family.springer;
    let q = 1n;

    if (field !== undefined) {
      q = field.q;
      this.fieldBranch = q;
    }

    this.faithful = family.faithfulFixed(q);
    let branches = cache.get(springer);

    if (branches === undefined) {
      branches = new Map<SpinBranch, SpinData>();
      cache.set(springer, branches);
    }

    // The two half-spin orientations share the split PSO Springer cache but
    // retain different faithful phases and very-even supports.
    const key: SpinBranch = `${family.key}:${this.faithful}`;
    let data = branches.get(key);

    if (data === undefined) {
      data = createData(family, this.faithful);
      branches.set(key, data);
    }

    this.data = data;
    this.rationalClasses = data.rationalClasses;
    this.columnNames = data.columnNames;
    this.classPartitions = data.classPartitions;
    this.greenRowNames = data.greenRowNames;
    this.unipotentRowNames = Object.freeze(data.symbols.map(String));
    this.characterPartitions = Object.freeze(data.symbols.map(() => Object.freeze([] as number[])));
    this.torusPartitions = Object.freeze(
      data.rowBipartitions.map(() => Object.freeze([] as number[])),
    );
    Object.freeze(this);
  }

  /** Exact conjugacy-class sizes; central splitting uses the full Clifford class weights. */
  get classSizes(): readonly ValuePolynomial[] {
    return this.data.classSizes();
  }

  /** Return complete Q(i)[sqrt(q),sqrt(q)^-1] Green values, or lift rational unipotent values. */
  override exactTable(kind: 'green' | 'unipotent'): ExactMatrix {
    if (kind === 'green') {
      return this.data.green();
    }

    return this.data.unipotent().map((row) => row.map(CyclotomicHalfPolynomial.of));
  }

  /** Return rational q-polynomials, rejecting Green rows that require the exact scalar option. */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    if (kind === 'green') {
      return this.data.green().map((row) => row.map((p) => p.toRationalPolynomial()));
    }

    return this.data.unipotent();
  }

  /** Retain real half-powers; nonreal C4 coefficients require exactTable. */
  override squareRootTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    return this.exactTable(kind).map((row) => row.map((p) => p.toSquareRootPolynomial()));
  }

  /** Signed Weyl-class parameters for Green rows, or actual classical symbols for unipotent rows. */
  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    if (kind === 'green') {
      return {
        rowBipartitions: this.data.rowBipartitions,
        rowDegeneracies: this.data.rowDegeneracies,
      };
    }

    return { rowSymbols: this.data.symbols };
  }

  /** Spin and half-spin tables have no q-mod-3 residue selector. */
  residue(): undefined {
    return undefined;
  }

  /** Require the same stable central characters when specializing a formal field branch. */
  validateField(field: FiniteField): void {
    if (this.family.faithfulFixed(field.q) !== this.faithful) {
      throw new RangeError(
        'Field selects a different Spin central-character branch; request fieldSize for that branch',
      );
    }
  }
}
