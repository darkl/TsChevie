import { geometricSign } from '../transport/Comparisons.js';
import type { SignedSpinFixed } from '../../irreducible/signed/SignedSpinTypes.js';
import { triangularFlagSign } from '../transport/ChainFlags.js';
import type { QuadraticSpinFlag } from '../../irreducible/elliptic/TriangularTargets.js';
import type { SpinCharacterFamily } from '../../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import type { SpinDualCoordinate } from '../../irreducible/spin-catalog/DualOrbits.js';
import { ComparisonNeeded } from '../Requests.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import { returnBlock } from '../../irreducible/ordinary-return/ReturnPoint.js';
import type { MixedSpinTest, MixedSpinTestMarks } from '../../irreducible/mixed/MixedSpinTypes.js';
import type { MixedComparisons } from '../../irreducible/mixed/MixedSpinLocal.js';
import type { ExchangedSpinStart } from '../../irreducible/spin-packets/PacketAssignments.js';
import type { SignedSpinPacketPoint } from '../../irreducible/spin-exchange/ExchangeSpectrum.js';
import type { HalfSpinTorusMarks } from '../../irreducible/spin-catalog/torus/ExpressionTypes.js';
import type { HalfSpinRowMarks } from '../../irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
import type {
  PairedSpinTransport,
  PairedSpinFlag,
} from '../../irreducible/paired/PairedSpinTypes.js';
import type { SpinColumn } from './Catalog.js';
import { splitCompletions } from './Split.js';
import { imageColumn, tensorFrame } from './Tensor.js';
import { subgroupSpinor } from './Subgroup.js';
import type {
  ConnectedComparison,
  SpinComparisonRequest,
  SpinPositionData,
  OrdinarySpinChoices,
} from './Types.js';

/** In B the primitive determinants determine the positive Green column.
 * A negative very-even fork has two representatives of one vector orbit.
 * Choose the first as the covering reference unless explicitly changed.
 * The D packet normally infers its columns in the proper frame. Its
 * calibration subgroup records both columns and has only odd chains. */
export function connected(
  primary: SignedSpinPacketPoint['primary'],
  residue: number,
  frame: 'class' | 'subgroup' = 'class',
) {
  const comparisons: ConnectedComparison[] = [];
  const column: { plusOne?: string; minusOne?: string } = {};
  if (
    frame === 'subgroup' ||
    primary.some((block) => 'eigenvalue' in block && primaryBlockSize(block) % 2 !== 0)
  ) {
    for (const block of primary) {
      if (!('eigenvalue' in block)) {
        continue;
      }
      const { orbit } = returnBlock(block, quadraticSigns(BigInt(residue)), primary);
      if (block.eigenvalue === -1) {
        column.minusOne = orbit.unipotentLabel;
        if (orbit.labels.length > 1) {
          comparisons.push({ slot: 'minusOne', choices: orbit.labels });
        }
      } else {
        column.plusOne = orbit.unipotentLabel;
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
  readonly #split: ReturnType<typeof splitCompletions>;
  readonly #tensor: ReturnType<typeof tensorFrame>;
  readonly #diagonal: 0 | 1 | undefined;
  readonly #scaledSpinor: Sign | undefined;
  #fieldSize: bigint | undefined;
  constructor(
    source: SpinCharacterFamily,
    column: SpinColumn,
    input: OrdinarySpinChoices = {},
    alternateMinus: boolean = false,
  ) {
    this.#source = source;
    this.#split = splitCompletions(column, source.residue, input, alternateMinus);
    this.#tensor = tensorFrame(column, source.coveringSign, input.leviFrame);
    const image = imageColumn(column);
    const data = source.source;
    if (image && data.kind === 'paired' && data.orderedCocycle !== undefined) {
      const { symbol, blocks, exceptional } = data.label;
      const positive = symbol[0].length !== symbol[1].length;
      const vacuum = !positive && (blocks?.length ?? 0) === 0 && (exceptional?.length ?? 0) === 0;
      if (this.#tensor || vacuum) {
        this.#diagonal = data.orderedCocycle;
      }
      if (this.#tensor && positive) {
        // The second class origin is the inverse V₀ translate.
        // The h used for HΔ can differ by a nonsquare spinor.
        this.#scaledSpinor = (image.marks.spinor * (-1) ** data.orderedCocycle) as Sign;
      }
    }
    this.#fieldSize = this.#split.q;
    for (const key of Object.keys(input)) {
      if (
        ![
          'transport',
          'splitFlags',
          'flagFrame',
          'leviFrame',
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
    regularDegrees?: readonly number[],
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
      const { q, sign } = geometricSign(
        kind,
        geometry[id],
        this.#source.residue,
        this.#source.dimension,
        block,
        regularDegrees,
      );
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
      throw new ComparisonNeeded({
        id,
        kind,
        position,
        choices,
        ...(regularDegrees && { regularDegrees }),
      });
    }
    const result = choices.find((x) => x === pick);
    if (result === undefined) {
      throw new RangeError('Invalid ' + kind + ' comparison');
    }
    return result;
  }

  /** Reject answers left over from a different pair or an inapplicable branch. */
  finish(): bigint | undefined {
    this.#split.finish();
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
      this.#tensor?.cut,
      this.#source.coordinates[tuple.block],
    );
  }

  #triangular(
    position: unknown,
    flag: Pick<QuadraticSpinFlag, 'columns'>,
    quadratic: boolean = false,
  ) {
    let sign: Sign | undefined;
    if (this.#choices.flagFrame !== 'external') {
      let field = quadraticSigns(BigInt(this.#source.residue));
      if (quadratic) {
        field = quadraticSigns(1n);
      }
      sign = triangularFlagSign(field, flag.columns);
    }
    return this.#select('flag-spinor', position, signs, sign);
  }

  #flag(
    position: unknown,
    flag: PairedSpinFlag,
    subgroup?: MixedSpinTest,
    current?: SignedSpinFixed,
  ) {
    const mark = this.#split.mark(flag, subgroup?.primary, current);
    const sign = this.#select('flag-spinor', position, signs, mark?.spinor);
    const family = () => this.#select('flag-family', position, signs, mark?.family);
    return {
      spinor: sign,
      get family() {
        return family();
      },
    };
  }

  // A cycle of length k on a degree-d primary of a degree-e Levi
  // factor returns on one plane over q^(edk). The signed letters
  // already record their full degrees in the word.
  #cycles(
    primaries: readonly ExchangedSpinStart[],
    cycles: readonly (readonly number[])[],
  ): number[] {
    return primaries.flatMap(({ degree, block }, i) => {
      const coordinate = this.#source.coordinates[block];
      if (coordinate === undefined) {
        return [];
      }
      return cycles[i].map((k) => coordinate.degree * degree * k);
    });
  }

  #planes(degrees: readonly number[]): boolean {
    const residual = this.#source.dimension - 4 * degrees.reduce((sum, k) => sum + k, 0);
    return residual === 0 || residual === 1;
  }

  #transport(data: unknown, degrees: readonly number[], sign?: Sign, seeded: boolean = false) {
    let planes: readonly number[] | undefined;
    let preset = this.#choices.transport;
    if (this.#planes(degrees)) {
      planes = degrees;
    }
    if (this.#tensor !== undefined && (planes || seeded)) {
      preset ??= sign ?? 1;
    }
    return this.#select('transport', data, signs, preset, undefined, planes);
  }

  #regular(
    data: unknown,
    degrees: readonly number[],
    opposite: boolean,
    end: Sign = 1,
    subgroup?: MixedSpinTest,
    seeded: boolean = false,
  ): PairedSpinTransport {
    let mark: PairedSpinTransport | undefined;
    // A nonempty seed fixes the lift on its negative space. On the
    // empty side the opposite placement reverses the family. Its
    // central sign is already in the covering-position coefficient.
    if (seeded) {
      mark = this.#tensor?.seed(opposite);
    } else if (this.#planes(degrees)) {
      mark = this.#tensor?.regular(end, opposite, subgroup);
    }
    const select = (kind: Kind, preset?: Sign) => this.#select(kind, data, signs, preset);
    return {
      sign: this.#transport(data, degrees, mark?.sign, seeded),
      get positiveFamily() {
        return select('positive-family', mark?.positiveFamily);
      },
      get negativeFamily() {
        return select('negative-family', mark?.negativeFamily);
      },
    };
  }

  #mixed(subgroup?: MixedSpinTest): MixedComparisons<ExchangedSpinStart> {
    return {
      transportTuple: (tuple) =>
        this.#regular(
          { subgroup, mixed: tuple },
          [
            ...this.#cycles(tuple.primaries, tuple.sourceCycles),
            ...tuple.c.flat(),
            ...tuple.x.flat(),
          ],
          tuple.opposite,
          tuple.end,
          subgroup,
          tuple.end === undefined,
        ),
      complete: (flag) => this.#triangular({ subgroup, triangular: flag }, flag),
      completeVacuum: (flag, block) =>
        this.#flag({ subgroup, vacuum: flag }, flag, subgroup, block),
    };
  }

  /** All placements are indexed in the native symbolic four-set frame. */
  image(): NonNullable<HalfSpinRowMarks['image']> {
    const { conjugateSpinor = this.#scaledSpinor, conjugateLift } = this.#choices;
    return {
      ...(conjugateSpinor !== undefined && { conjugateSpinor }),
      ...(conjugateLift !== undefined && { conjugateLift }),
      pullbackSpinor: () => this.#select('pullback-spinor', {}, signs, this.#tensor?.pullback),
      cut: (tuple) => this.#cut(tuple),
      comparisons: this.#mixed(),
      free: {
        transport: (tuple, end) =>
          this.#regular(
            { free: tuple },
            this.#cycles(tuple.primaries, tuple.cycles),
            tuple.opposite,
            end,
          ),
        complete: (flag) => this.#flag({ free: flag }, flag),
      },
      domino: {
        complete: (flag) => {
          if (flag.residual !== undefined) {
            return { spinor: this.#triangular({ domino: flag }, flag) };
          }
          return this.#flag({ domino: flag }, flag);
        },
        transport: (tuple, end) =>
          this.#regular(
            { domino: tuple },
            tuple.twist.cycles.map((c) => c.degree),
            tuple.opposite,
            end,
            undefined,
            this.#source.dimension % 4 === 3,
          ),
      },
      staircaseTransport: (tuple) =>
        this.#transport(
          { staircase: tuple },
          [...this.#cycles(tuple.primaries, tuple.sourceCycles), ...tuple.cycles.flat()],
          1,
          true,
        ),
    };
  }

  /** The pullback action for two unequal pairs is independent of the central kernel. */
  diagonal(): 0 | 1 {
    const intrinsic = this.#diagonal;
    const value = this.#select(
      'diagonal-cocycle',
      {},
      [0, 1] as const,
      this.#choices.diagonalCocycle ?? intrinsic,
    );
    if (intrinsic !== undefined && value !== intrinsic) {
      throw new RangeError('The diagonal cocycle disagrees with the ordered inducing frame');
    }
    return value;
  }

  /** Keep both copies of a repeated length in the testing subgroup. */
  subgroup(
    test: MixedSpinTest,
    residue: number,
  ): MixedSpinTestMarks & {
    readonly comparisons: MixedComparisons<ExchangedSpinStart>;
  } {
    const { column, comparisons } = connected(test.primary, residue, 'subgroup');
    for (const { slot, choices } of comparisons) {
      column[slot] = this.#select('subgroup-column', { test, slot }, choices, column[slot]);
    }
    let native: Sign | undefined;
    if (this.#tensor !== undefined) {
      native = subgroupSpinor(test, residue);
    }
    const spinor = this.#select('subgroup-spinor', test, signs, native);
    const local = this.#mixed(test);
    // The subgroup fixes the representative in the ordered chain
    // model, including its actual completion above an empty seed.
    return {
      column,
      spinor,
      comparisons: local,
      ...(native !== undefined && { completeVacuum: local.completeVacuum }),
    };
  }

  /** Compare the local frames in the nonlifting quotient torus. */
  torus(volumeIndex: 0 | 1): HalfSpinTorusMarks {
    return {
      complete: (flag) => this.#triangular({ triangular: flag }, flag, true),
      completeMaximal: (flag) => this.#flag({ maximal: flag }, flag),
      cut: (tuple) => this.#cut(tuple),
      family: (tuple) =>
        this.#select('maximal-family', tuple, signs, this.#tensor?.family(tuple.opposite)),
      transportTuple: ({ residualVolume, ...tuple }) => {
        if (residualVolume !== undefined) {
          // Reversing the first positive chain takes the two rotation
          // logarithms to one another up to −2e₁. The conjugating
          // rotation has nonsquare spinor and fixes the covering lift.
          const sign = ((-1) ** (residualVolume + volumeIndex)) as Sign;
          return this.#transport({ torus: tuple }, [], sign, true);
        }
        // The trace to F_q of a square line over F_{q²} is a plane
        // of nonsquare determinant. Its negative identity lifts with
        // spinor −1, independently of q modulo four.
        const transferred = ((-1) ** Number(tuple.opposite)) as Sign;
        if (tuple.twist) {
          return this.#transport(
            { torus: tuple },
            tuple.twist.cycles.map((c) => c.degree),
            transferred,
          );
        }
        const degrees = [...(tuple.refinement ?? []), ...tuple.cycles.flat()];
        if (tuple.paired) {
          degrees.push(...this.#cycles(tuple.paired.primaries, tuple.paired.cycles));
        }
        return this.#transport({ torus: tuple }, degrees, transferred);
      },
    };
  }
}
