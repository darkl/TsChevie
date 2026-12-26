import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { finiteField } from '../../../FiniteField.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { evenJordanForm } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import {
  numericJordanRecord,
  orthogonalCentralizerOrder,
  withOrthogonalClass,
} from './OrthogonalJordanData.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { evenOrthogonalDomain } from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import { normalizedPrimary, primaryProfiles, primaryRank } from '../PrimaryProfiles.js';
import { traceOrbitCount } from '../TraceOrbitCounts.js';
import { jordanCycles, traceOrbitKeys, traceOrbitMultiplicity } from '../TraceOrbits.js';
import { totalMultiplicity, realizableProfiles } from '../PrimaryCounting.js';
import {
  characteristicTwoBlock,
  characteristicTwoBlocks,
  type CharacteristicTwoBlock,
} from '../../symbolic/orthogonal/CharacteristicTwoBlocks.js';
import { deligneLusztigExpression } from '../../symbolic/DeligneLusztigExpression.js';
import type {
  EvenOrthogonalCharacteristicTwoInfo,
  EvenOrthogonalCharacteristicTwoProfile,
  NumericEvenOrthogonalCharacteristicTwoInfo,
  EvenOrthogonalCharacteristicTwoParameter,
  EvenOrthogonalCharacteristicTwoExpression,
} from './CharacteristicTwoTypes.js';

/** Check a specialization of a characteristic-two orthogonal family. */
export function evenOrthogonalField(fieldSize: number | bigint): bigint {
  const field = finiteField(fieldSize, 2);
  if (field.characteristic !== 2) {
    throw new RangeError('Select a power of two for this orthogonal catalog');
  }
  return field.q;
}

/** Lazy rational Jordan families of the connected SO vector group at even q. */
export class EvenOrthogonalCharacteristicTwoCatalog {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly rank: number;
  readonly form: 'split' | 'nonsplit';
  /** Defining weights in the supplied character lattice, in signed-cycle order. */
  readonly weightFrame: Matrix;
  readonly characteristic: 2 = 2;
  /** The semisimple scope selects identity unipotence on every primary and fixed space. */
  readonly scope: 'semisimple' | 'all';

  /**
   * Certify the original vector frame and total Frobenius.
   * @param scope Include all Jordan classes by default, or just semisimple classes.
   * @throws RangeError for another lattice, Frobenius or scope.
   */
  constructor(input: RootDatum | RootDatumCoset, scope: 'semisimple' | 'all' = 'all') {
    const { group, coset, frame, form } = evenOrthogonalDomain(input);
    if (scope !== 'all' && scope !== 'semisimple') {
      throw new RangeError('Choose semisimple or all Jordan classes');
    }
    this.group = group;
    this.rank = frame.weights.length;
    this.form = form;
    this.weightFrame = frame.weights;
    this.scope = scope;
    if (coset !== undefined) {
      this.coset = coset;
    }
    Object.freeze(this);
  }

  /** Iterate connected SO labels, retaining both orientations of every split full-isometry orbit. */
  get classTypes(): Iterable<EvenOrthogonalCharacteristicTwoInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<EvenOrthogonalCharacteristicTwoInfo, void, undefined> {
    for (let rank = 0; rank <= this.rank; rank++) {
      const fixed: (CharacteristicTwoBlock | undefined)[] = [];
      if (rank === 0) {
        fixed.push(undefined);
      } else {
        for (const form of ['split', 'nonsplit'] as const) {
          fixed.push(
            ...characteristicTwoBlocks(rank, form).filter(
              (b) => this.scope === 'all' || b.identity,
            ),
          );
        }
      }
      for (const block of fixed) {
        for (const primary of primaryProfiles(this.rank - rank, this.scope)) {
          if (evenJordanForm(primary, block?.info) !== this.form) {
            continue;
          }
          let orientations: readonly ('even' | 'odd' | 'unique')[] = ['even', 'odd'];
          let plus: Pick<EvenOrthogonalCharacteristicTwoProfile, 'plusOne'> = {};
          if (block !== undefined) {
            orientations = [block.orientation];
            plus = { plusOne: block.info };
          }
          for (const orientation of orientations) {
            yield this.classInfo({
              primary,
              ...plus,
              orientation,
            });
          }
        }
      }
    }
  }

  /**
   * Count primitive trace orbits y=x+1/x, excluding the unique self-dual trace zero.
   * @throws RangeError for an invalid degree or sign.
   */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return traceOrbitCount(degree, sign, 'square', 2);
  }

  /**
   * Mark one actual connected class before choosing q or eigenvalues.
   * @throws RangeError for incompatible ranks, Witt type, local labels, scope or orientation.
   */
  classInfo(input: EvenOrthogonalCharacteristicTwoProfile): EvenOrthogonalCharacteristicTwoInfo {
    if ('minusOne' in input) {
      throw new RangeError('Characteristic two has a single fixed eigenvalue one');
    }
    const primary = normalizedPrimary(input.primary);
    let block: CharacteristicTwoBlock | undefined;
    if (input.plusOne !== undefined) {
      block = characteristicTwoBlock(
        input.plusOne.rank,
        input.plusOne.form,
        input.plusOne.unipotentLabel,
      );
    }
    const rank = primary.reduce((n, b) => n + primaryRank(b), block?.info.rank ?? 0);
    if (rank !== this.rank) {
      throw new RangeError('The primary and fixed blocks must fill the SO vector rank');
    }
    if (evenJordanForm(primary, block?.info) !== this.form) {
      throw new RangeError('The block Witt signs must give the ambient SO form');
    }
    let orientation = input.orientation;
    if (block !== undefined) {
      if (orientation !== undefined && orientation !== block.orientation) {
        throw new RangeError('The SO orientation must agree with its connected unipotent label');
      }
      orientation = block.orientation;
    } else if (orientation !== 'even' && orientation !== 'odd') {
      throw new RangeError('Choose the connected SO orientation without a fixed space');
    }
    const isSemisimple =
      (block === undefined || block.identity) && primary.every((b) => b.partition[0] === 1);
    if (this.scope === 'semisimple' && !isSemisimple) {
      throw new RangeError('The semisimple scope requires identity unipotence');
    }
    let fixed: Pick<EvenOrthogonalCharacteristicTwoProfile, 'plusOne'> = {};
    let fused: Pick<EvenOrthogonalCharacteristicTwoProfile, 'plusOne'> = {};
    let fields: Pick<EvenOrthogonalCharacteristicTwoInfo, 'plusOne'> = {};
    let label: { readonly plusOne?: string } = {};
    if (block !== undefined) {
      const { rank, form, unipotentLabel, orthogonalLabels } = block.info;
      fixed = { plusOne: { rank, form, unipotentLabel } };
      fused = { plusOne: { rank, form, unipotentLabel: orthogonalLabels[0] } };
      fields = { plusOne: block.info };
      label = { plusOne: unipotentLabel };
    }
    const profile = Object.freeze({ primary, ...fixed, orientation });
    const supply = traceOrbitMultiplicity(primary, (d, s) => this.orbitCount(d, s));
    let parameter: EvenOrthogonalCharacteristicTwoParameter | undefined;
    let semisimpleOrder: LaurentPolynomial | undefined;
    let order: LaurentPolynomial | undefined;
    const parameterFor = (): EvenOrthogonalCharacteristicTwoParameter =>
      (parameter ??= Object.freeze({
        kind: 'even-orthogonal',
        stratum: 'semisimple-cycles',
        characteristic: 2,
        cycles: jordanCycles(primary, symbolicConstant(1)),
        ...fixed,
        orientation,
      }));
    return Object.freeze({
      name: JSON.stringify(profile),
      orthogonalName: JSON.stringify({ primary, ...fused }),
      profile,
      ...fields,
      connectedLabels: Object.freeze([Object.freeze(label)]),
      componentGroupOrder: 1n,
      componentStabilizerOrder: 1n,
      isSemisimple,
      classMultiplicity: supply.multiplicity,
      conditions: Object.freeze([
        { kind: 'characteristic-is', prime: 2 } as const,
        ...supply.conditions,
      ]),
      get parameter() {
        return parameterFor();
      },
      get traceOrbits() {
        return traceOrbitKeys(parameterFor().cycles, symbolicConstant(1));
      },
      get connectedOrderPolynomial() {
        return (semisimpleOrder ??= orthogonalCentralizerOrder(
          primary,
          block,
          undefined,
          1n,
          true,
        ));
      },
      get centralizerOrderPolynomial() {
        return (order ??= orthogonalCentralizerOrder(primary, block, undefined, 1n, false));
      },
    });
  }

  /**
   * Evaluate the ordinary torus Green sum with typed formal character arguments.
   * @throws RangeError for invalid torus words, class marks or the term limit.
   */
  expression(
    word: readonly number[],
    profile: EvenOrthogonalCharacteristicTwoProfile,
    maximumTerms?: number,
  ): EvenOrthogonalCharacteristicTwoExpression {
    const classInfo = this.classInfo(profile);
    const formula = deligneLusztigExpression(
      this.coset ?? this.group,
      word,
      classInfo.parameter,
      maximumTerms,
    );
    return withOrthogonalClass(
      { ...formula, parameter: classInfo.parameter },
      classInfo,
      evenOrthogonalField,
    );
  }

  /**
   * Stream classes with positive multiplicity at a power of two.
   * @throws RangeError for another characteristic or a non-prime-power field.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericEvenOrthogonalCharacteristicTwoInfo, void, undefined> {
    const q = evenOrthogonalField(fieldSize);
    return this.#numeric(q);
  }

  *#numeric(q: bigint): Generator<NumericEvenOrthogonalCharacteristicTwoInfo, void, undefined> {
    for (const [info, count] of realizableProfiles(this.classTypes, q)) {
      let fixed: Pick<EvenOrthogonalCharacteristicTwoInfo, 'plusOne'> = {};
      if (info.plusOne !== undefined) {
        fixed = { plusOne: info.plusOne };
      }
      yield numericJordanRecord(info, q, count, {
        orthogonalName: info.orthogonalName,
        ...fixed,
        connectedLabels: info.connectedLabels,
      });
    }
  }

  /**
   * Count all connected rational classes in the selected scope.
   * @throws RangeError unless fieldSize is a power of two.
   */
  classCount(fieldSize: number | bigint): bigint {
    return totalMultiplicity(this.specialize(fieldSize));
  }
}
