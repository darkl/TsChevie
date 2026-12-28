import type { MixedSpinTest } from '../../irreducible/mixed/MixedSpinTypes.js';
import type { PairedSpinTransport } from '../../irreducible/paired/PairedSpinTypes.js';
import type { Sign } from '../../irreducible/signed/SignedSpinTypes.js';
import { evenChainAction } from '../../irreducible/spin-catalog/half-spin/DiagonalClasses.js';
import type { SpinClassFamily } from '../../irreducible/spin-catalog/classes/SpinClassCatalog.js';
import type { SpinColumn } from './Catalog.js';
import type { OrdinarySpinChoices } from './Types.js';

/** Recover the vector frame before the diagonal orbit was taken. */
export function imageColumn(column: SpinColumn): SpinClassFamily | undefined {
  if (!('volume' in column)) {
    return column;
  }
  if (column.volume === 0) {
    return column.image;
  }
}

/** Transport regular planes in the common symplectic tensor model.
 * All signed permutations and rational decompositions act on the
 * multiplicity space. The two regular levels stay in their given order. */
export function tensorFrame(
  column: SpinColumn,
  coveringSign: Sign,
  convention: OrdinarySpinChoices['leviFrame'],
) {
  if (convention === 'external') {
    return;
  }
  if (convention !== undefined && convention !== 'tensor') {
    throw new RangeError('Use the tensor or external Levi frame');
  }
  const image = imageColumn(column);
  const odd = image?.projection.orientation === 'odd';
  const pullback = image && ((image.marks.spinor * evenChainAction(0, odd)) as Sign);
  return {
    // The cut of the whole Jordan operator and the cuts in its
    // primary factors all identify with J₂ tensor the identity.
    cut: 1 as const,
    pullback,
    // The ordered seed is kept pointwise on twisting the added
    // planes. On a translated assignment take its volume translate,
    // already evaluated by the central character in the word.
    seed(opposite: boolean): PairedSpinTransport {
      let family: Sign = 1;
      if (opposite) {
        family = -1;
      }
      return { sign: 1, positiveFamily: family, negativeFamily: family };
    },
    regular(end: Sign, opposite: boolean, test?: MixedSpinTest): PairedSpinTransport {
      const primary = test?.primary ?? image?.projection.primary;
      if (!primary) {
        throw new Error('A lifting transport requires the vector primaries');
      }
      const positive = primary.some((b) => 'eigenvalue' in b && b.eigenvalue === 1);
      const negative = primary.some((b) => 'eigenvalue' in b && b.eigenvalue === -1);
      const first = (end * (-1) ** Number(opposite)) as Sign;
      let minus = first;
      if (positive) {
        minus = ((-1) ** Number(opposite)) as Sign;
      }
      // The first occupied fixed space absorbs the change of end.
      // Reversing one negative weight changes the lift by z. A pure
      // volume translate is already compared by the sector scalar.
      let sign: Sign = 1;
      if (!positive && negative && primary.length > 1 && odd !== (end === -1)) {
        sign = coveringSign;
      }
      return { sign, positiveFamily: first, negativeFamily: minus };
    },
    // The two fixed spaces over the quadratic field are exchanged.
    // One local reflection reverses both halves over the base.
    family(opposite: boolean): Sign {
      if (opposite) {
        return -1;
      }
      return 1;
    },
  };
}
