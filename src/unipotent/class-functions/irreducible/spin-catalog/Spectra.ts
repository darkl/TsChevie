import { classicalRelativeCharacter } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import {
  comparePartitions,
  symbolFromBipartition,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { integerPartitions } from '../../../classical/characters/SymmetricCharacters.js';
import { orthogonalCoreGroup } from '../orthogonal/OrthogonalCharacterDomain.js';
import { markedSymbol } from '../orthogonal/OrthogonalPairedExpansion.js';
import type { OrthogonalCharacterCore } from '../orthogonal/OrthogonalCharacterTypes.js';
import { quadraticSigns, spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';
import { coordinateLists, type SpinDualCoordinate } from './DualOrbits.js';

export type SpinForm = 'split' | 'nonsplit';

export interface SpinDomain {
  readonly dimension: number;
  readonly form: SpinForm;
  readonly residue: SpinFieldResidue;
}

interface FixedLabel {
  readonly rows: SymbolRows;
  readonly core?: OrthogonalCharacterCore;
  readonly degenerate: boolean;
  readonly witt: Sign;
}

const forms = ['split', 'nonsplit'] as const;

function fixedLabels(rank: number, even: boolean): readonly FixedLabel[] {
  if (rank === 0) {
    if (even) {
      return [{ ...markedSymbol(), witt: 1 }];
    }
    return [{ rows: [[0], []], degenerate: false, witt: 1 }];
  }
  const labels: FixedLabel[] = [];
  for (const form of forms) {
    if (!even && form === 'nonsplit') {
      continue;
    }
    const witt = (1 - 2 * Number(form === 'nonsplit')) as Sign;
    const group = orthogonalCoreGroup(even, { rank, form, characterIndex: 0 });
    const seen = new Set<string>();
    for (const [characterIndex, character] of unipotentCharacters(group).characters.entries()) {
      const core = { rank, form, characterIndex };
      if (!even) {
        const { pair, defect } = classicalRelativeCharacter(character.parameter);
        labels.push({ core, witt, degenerate: false, rows: symbolFromBipartition(pair, defect) });
        continue;
      }
      const marked = markedSymbol(core);
      // The two native fork labels give one O-orbit. The relative frame
      // is restored on the whole decorated spectrum below.
      const key = JSON.stringify(marked.rows);
      if (!seen.has(key)) {
        seen.add(key);
        labels.push({ core, witt, ...marked });
      }
    }
  }
  return labels;
}

interface FixedChoice {
  readonly first: FixedLabel;
  readonly second?: FixedLabel;
  readonly order: number;
}

function* fixedChoices(
  cover: Sign,
  rank: number,
  labels: (rank: number) => readonly FixedLabel[],
): Generator<FixedChoice, void, undefined> {
  if (cover === -1) {
    if (rank % 2 === 0) {
      for (const first of labels(rank / 2)) {
        yield { first, order: 0 };
      }
    }
    return;
  }
  // Negation interchanges the two fixed spaces together with all free
  // pairs. Use the larger rank on the positive side, then the native index.
  for (let r = rank; 2 * r >= rank; r--) {
    for (const [i, first] of labels(r).entries()) {
      for (const [j, second] of labels(rank - r).entries()) {
        let order = 2 * r - rank;
        if (order === 0) {
          order = i - j;
        }
        if (order >= 0) {
          yield { first, second, order };
        }
      }
    }
  }
}

export interface SpinSpectrum extends FixedChoice {
  readonly coveringSign: Sign;
  readonly coordinates: readonly SpinDualCoordinate[];
  readonly exceptional: readonly number[];
  readonly oppositeSign: Sign;
  readonly paired: boolean;
  /** There are two ordinary constituents of the disconnected centralizer. */
  readonly disconnected: boolean;
  /** Proper dual frame when this is an independent label. */
  readonly orientation?: Sign;
}

function* frames(
  even: boolean,
  spectrum: Omit<SpinSpectrum, 'paired' | 'disconnected'>,
): Generator<SpinSpectrum, void, undefined> {
  const { first, second, exceptional, coveringSign, order } = spectrum;
  const opposite = (-1) ** spinPartitionSize(exceptional);
  const degenerate = first.degenerate && second?.degenerate === true;
  const disconnected = even && !first.degenerate && second?.degenerate !== true;
  // For a symmetric decoration, a failed properness test exchanges the
  // two frames under the residual twist, leaving a single representative.
  let paired = order === 0;
  if (even && coveringSign === -1) {
    paired = paired && first.witt === opposite;
  } else if (degenerate) {
    paired = paired && opposite === 1;
  }
  const result = { ...spectrum, paired, disconnected };
  if (!even || (coveringSign === 1 && !degenerate)) {
    yield result;
    return;
  }
  if (paired && coveringSign === 1 && first.core !== undefined) {
    // Both relative fork frames occur inside the ordered graph packet.
    yield result;
    return;
  }
  yield { ...result, orientation: 1 };
  if (order !== 0 || paired) {
    yield { ...result, orientation: -1 };
  }
}

/** One representative modulo all norm twists. A nonsquare multiplier
 * exchanges the two fixed spaces, giving one symbol over the quadratic field. */
export function* spinSpectra(
  domain: SpinDomain,
  signs: readonly Sign[],
): Generator<SpinSpectrum, void, undefined> {
  const { dimension, residue, form } = domain;
  const rank = Math.floor(dimension / 2);
  const even = dimension % 2 === 0;
  const target = 1 - 2 * Number(form === 'nonsplit');
  const { minus } = quadraticSigns(BigInt(residue));
  const cache = new Map<number, readonly FixedLabel[]>();
  function labels(r: number): readonly FixedLabel[] {
    let choices = cache.get(r);
    if (choices === undefined) {
      choices = fixedLabels(r, even);
      cache.set(r, choices);
    }
    return choices;
  }
  for (const coveringSign of signs) {
    const oppositeSign = (minus * coveringSign) as Sign;
    for (let fixed = 0; fixed <= rank; fixed++) {
      for (const choice of fixedChoices(coveringSign, fixed, labels)) {
        const witt = choice.first.witt * (choice.second?.witt ?? 1);
        for (let a = rank - fixed; a >= 0; a--) {
          for (const coordinates of coordinateLists(rank - fixed - a)) {
            let order = choice.order;
            let sign = witt * oppositeSign ** a;
            for (const c of coordinates) {
              if (order === 0) {
                order = comparePartitions(c.first, c.second);
              }
              sign *= c.sign ** (spinPartitionSize(c.first) + spinPartitionSize(c.second));
            }
            if (order < 0 || (even && sign !== target)) {
              continue;
            }
            for (const exceptional of integerPartitions(a)) {
              yield* frames(even, {
                ...choice,
                order,
                coveringSign,
                coordinates,
                exceptional,
                oppositeSign,
              });
            }
          }
        }
      }
    }
  }
}
