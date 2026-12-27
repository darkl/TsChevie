import { geometricSign } from '../transport/Comparisons.js';
import type { SpinCharacterFamily } from '../../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import type { SpinDualCoordinate } from '../../irreducible/spin-catalog/DualOrbits.js';
import { ComparisonNeeded } from '../Requests.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { orthogonalBlockChoices } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import { returnBlock } from '../../irreducible/ordinary-return/ReturnPoint.js';
import type { MixedSpinTest, MixedSpinTestMarks } from '../../irreducible/mixed/MixedSpinTypes.js';
import type { MixedComparisons } from '../../irreducible/mixed/MixedSpinLocal.js';
import type { ExchangedSpinStart } from '../../irreducible/spin-packets/PacketAssignments.js';
import type { SignedSpinPacketPoint } from '../../irreducible/spin-exchange/ExchangeSpectrum.js';
import type { HalfSpinTorusMarks } from '../../irreducible/spin-catalog/torus/ExpressionTypes.js';
import type { HalfSpinRowMarks } from '../../irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
import type { PairedSpinTransport } from '../../irreducible/paired/PairedSpinTypes.js';
import type {
  ConnectedComparison,
  SpinComparisonRequest,
  SpinPositionData,
  OrdinarySpinChoices,
} from './Types.js';

/** On the odd positive space a partition can admit several connected
 * origins. Keep the comparison separate from the Cayley determinants. */
export function connected(primary: SignedSpinPacketPoint['primary'], residue: number) {
  const comparisons: ConnectedComparison[] = [];
  const column: { plusOne?: string; minusOne?: string } = {};
  if (primary.some((block) => 'eigenvalue' in block && primaryBlockSize(block) % 2 !== 0)) {
    for (const block of primary) {
      if (!('eigenvalue' in block)) {
        continue;
      }
      let slot: ConnectedComparison['slot'] = 'plusOne';
      let choices: readonly string[];
      if (block.eigenvalue === -1) {
        slot = 'minusOne';
        choices = returnBlock(block, quadraticSigns(BigInt(residue))).orbit.labels;
      } else {
        const rank = (primaryBlockSize(block) - 1) / 2;
        choices = orthogonalBlockChoices(rank)
          .filter((c) => c.orbit.partition.join() === block.partition.join())
          .flatMap((c) => c.orbit.labels);
      }
      if (choices.length === 0) {
        throw new Error('Missing connected orthogonal column');
      }
      if (choices.length === 1) {
        column[slot] = choices[0];
      } else {
        comparisons.push({ slot, choices });
      }
    }
  }
  return { comparisons, column };
}

type Kind = SpinComparisonRequest['kind'];
type Sign = 1 | -1;
const signs = [1, -1] as const;

/** Resolve only actual contributing positions. A repeated flag uses one answer.
 * The key includes its rational position, with the outer subgroup test when present. */
export class Comparisons {
  readonly #choices: OrdinarySpinChoices;
  readonly #used = new Set<string>();
  readonly #source: SpinCharacterFamily;
  #fieldSize?: bigint;
  constructor(source: SpinCharacterFamily, input: OrdinarySpinChoices = {}) {
    this.#source = source;
    for (const key of Object.keys(input)) {
      if (
        ![
          'transport',
          'geometry',
          'answers',
          'conjugateLift',
          'conjugateSpinor',
          'diagonalCocycle',
        ].includes(key)
      ) {
        throw new RangeError('Unknown Spin comparison ' + key);
      }
    }
    for (const s of [input.transport, input.conjugateLift, input.conjugateSpinor]) {
      if (s !== undefined && s !== 1 && s !== -1) {
        throw new RangeError('A Spin transport requires a sign');
      }
    }
    if (
      input.diagonalCocycle !== undefined &&
      input.diagonalCocycle !== 0 &&
      input.diagonalCocycle !== 1
    ) {
      throw new RangeError('Use the diagonal cocycle 0 or 1');
    }
    this.#choices = input;
  }

  #select<T extends number | string>(
    kind: Kind,
    data: unknown,
    choices: readonly T[],
    preset?: T,
    block?: SpinDualCoordinate,
  ): T {
    const encoded = JSON.stringify(data, (_key: string, value: unknown) => {
      if (typeof value === 'bigint') {
        return String(value);
      }
      return value;
    });
    const id = kind + '/' + encoded;
    this.#used.add(id);
    const answers = this.#choices.answers;
    let pick: string | number | undefined = preset;
    if (answers !== undefined && Object.hasOwn(answers, id)) {
      pick = answers[id];
    }
    const geometry = this.#choices.geometry;
    if (geometry !== undefined && Object.hasOwn(geometry, id)) {
      if (answers !== undefined && Object.hasOwn(answers, id)) {
        throw new RangeError('Do not supply both the comparison sign and its geometry');
      }
      const { q, sign } = geometricSign(kind, geometry[id], this.#source.residue, block);
      if (this.#fieldSize !== undefined && this.#fieldSize !== q) {
        throw new RangeError('Supply all Spin comparisons over the same base field');
      }
      this.#fieldSize = q;
      pick = sign;
    }
    if (pick === undefined) {
      // Reuse the key's exact wire representation, including rational and bigint conversions.
      const value: unknown = JSON.parse(encoded);
      const position = value as SpinPositionData;
      throw new ComparisonNeeded({ id, kind, position, choices });
    }
    const result = choices.find((x) => x === pick);
    if (result === undefined) {
      throw new RangeError('Invalid ' + kind + ' comparison');
    }
    return result;
  }

  /** Reject answers left over from a different pair or an inapplicable branch. */
  finish(): bigint | undefined {
    for (const key of [
      ...Object.keys(this.#choices.answers ?? {}),
      ...Object.keys(this.#choices.geometry ?? {}),
    ]) {
      if (!this.#used.has(key)) {
        throw new RangeError('Unexpected comparison for the selected Spin position');
      }
    }
    return this.#fieldSize;
  }

  #cut(tuple: { readonly block: number }) {
    return this.#select(
      'determinant-cut',
      tuple,
      signs,
      undefined,
      this.#source.coordinates[tuple.block],
    );
  }

  #flag(position: unknown) {
    const sign = this.#select('flag-spinor', position, signs);
    const family = () => this.#select('flag-family', position, signs);
    return {
      spinor: sign,
      get family() {
        return family();
      },
    };
  }

  #transport(data: unknown) {
    return this.#select('transport', data, signs, this.#choices.transport);
  }

  #regular(data: unknown): PairedSpinTransport {
    const select = (kind: Kind) => this.#select(kind, data, signs);
    return {
      sign: this.#transport(data),
      get positiveFamily() {
        return select('positive-family');
      },
      get negativeFamily() {
        return select('negative-family');
      },
    };
  }

  #mixed(subgroup?: MixedSpinTest): MixedComparisons<ExchangedSpinStart> {
    return {
      transportTuple: (tuple) => this.#regular({ subgroup, mixed: tuple }),
      complete: (flag) => this.#select('flag-spinor', { subgroup, triangular: flag }, signs),
      completeVacuum: (flag) => this.#flag({ subgroup, vacuum: flag }),
    };
  }

  /** All placements are indexed in the native symbolic four-set frame. */
  image(): NonNullable<HalfSpinRowMarks['image']> {
    const { conjugateSpinor, conjugateLift } = this.#choices;
    return {
      ...(conjugateSpinor !== undefined && { conjugateSpinor }),
      ...(conjugateLift !== undefined && { conjugateLift }),
      pullbackSpinor: () => this.#select('pullback-spinor', {}, signs),
      cut: (tuple) => this.#cut(tuple),
      comparisons: this.#mixed(),
      free: {
        transport: (tuple) => this.#regular({ free: tuple }),
        complete: (flag) => this.#flag({ free: flag }),
      },
      domino: {
        complete: (flag) => this.#flag({ domino: flag }),
        transport: (tuple) => this.#regular({ domino: tuple }),
      },
      staircaseTransport: (tuple) => this.#transport({ staircase: tuple }),
    };
  }

  /** The pullback action for two unequal pairs is independent of the central kernel. */
  diagonal(): 0 | 1 {
    return this.#select('diagonal-cocycle', {}, [0, 1] as const, this.#choices.diagonalCocycle);
  }

  /** Retain chain identities and the independent spinor comparison at each subgroup element. */
  subgroup(
    test: MixedSpinTest,
    residue: number,
  ): MixedSpinTestMarks & {
    readonly comparisons: MixedComparisons<ExchangedSpinStart>;
  } {
    const { column, comparisons } = connected(test.primary, residue);
    for (const { slot, choices } of comparisons) {
      column[slot] = this.#select('subgroup-column', { test, slot }, choices);
    }
    const spinor = this.#select('subgroup-spinor', test, signs);
    return { column, spinor, comparisons: this.#mixed(test) };
  }

  /** Compare the local frames in the nonlifting quotient torus. */
  torus(): HalfSpinTorusMarks {
    return {
      complete: (flag) => this.#select('flag-spinor', { triangular: flag }, signs),
      completeMaximal: (flag) => this.#flag({ maximal: flag }),
      cut: (tuple) => this.#cut(tuple),
      family: (tuple) => this.#select('maximal-family', tuple, signs),
      transportTuple: (tuple) => this.#transport({ torus: tuple }),
    };
  }
}
