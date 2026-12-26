import { Rational } from '../../../../algebra/Rational.js';
import type { FiniteField } from '../../../FiniteField.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import {
  oppositeSlot,
  pairedDimension,
  pairedSpectrum,
  type PairedSlot,
  type PairedSpectrum,
} from './PairedSpectrum.js';
import { checkedSign, spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinProduct } from '../signed/SignedSpinTypes.js';
import { spinFibre, type FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinFrame } from '../spin/SpinFrame.js';
import type { GeneralLinearJordanCharacter } from '../type-a/LinearCharacterTypes.js';
import {
  compressedLinearResidues,
  compressLinearCharacter,
} from '../type-a/ordered/LinearTraceDomain.js';
import type { CompressedLinearRow } from '../type-a/ordered/OrderedTracePolynomial.js';
import type { PairedSpinBlock, PairedSpinParameter } from './PairedSpinTypes.js';

const half = new Rational(1, 2);

/** One linear or unitary row after the scalar extension has been removed. */
export interface PairedReturn {
  readonly field: FiniteField;
  readonly degree: number;
  readonly sign: Sign;
  readonly scale: Sign;
  readonly size: number;
  readonly scalarWeight: bigint;
  readonly character: GeneralLinearJordanCharacter;
  readonly residues: readonly bigint[];
  readonly compressed: CompressedLinearRow;
}

/** Normalized input, keeping the actual ordered lift for the ordinary sum. */
export interface PairedDomain extends PairedSpectrum {
  readonly rankSign: Sign;
  readonly blocks: readonly PairedReturn[];
}

/** Part of a separating Levi needed for signed assignments, independent of the ordinary torus expansion. */
export type PairedSourceDomain = Pick<
  PairedDomain,
  'blocks' | 'rankSign' | 'field' | 'dimension' | 'maximumTerms' | 'coveringSign' | 'scalarExponent'
>;

/** Quotient the two signed Frobenius slots by the order-two determinant twist. */
export function pairedCharacters(partition: readonly number[], exchanged: boolean) {
  let character: GeneralLinearJordanCharacter;
  if (exchanged) {
    character = { factors: [{ degree: 2, partition, character: 'b' }] };
  } else {
    character = { factors: ['a', 'b'].map((name) => ({ degree: 1, partition, character: name })) };
  }
  character = Object.freeze({
    factors: Object.freeze(character.factors.map((f) => Object.freeze(f))),
  });
  const { character: smaller, coordinates } = compressLinearCharacter(
    character,
    {
      order: 2,
      determinantPermutation: [1, 0],
      index: 0,
      originPower: 0,
    },
    2,
  );
  return { character, smaller, coordinates };
}

function returnRow(
  field: FiniteField,
  multiplier: Rational,
  input: PairedSpinBlock,
  orbit: PairedSpectrum['returns'][number],
): PairedReturn {
  const { degree, sign, partition, size, phase, exchanged } = orbit;
  const Q = field.q ** BigInt(degree);
  const scale = checkedSign(input.additiveCharacterSquareClass ?? 1, 'Additive scale');
  let origin = new Rational(0);
  if (sign === -1) {
    origin = multiplier.div(Q + 1n);
  }
  const a = moduloOne(input.extension ?? origin);
  // In the abelianization a negative return sends (c,t) to
  // (c det(t), t^−1). Apply qF−1 to the scalar-extension logarithm.
  let weight = a.mul(Q - 1n);
  if (sign === -1) {
    weight = multiplier.mul(Q).sub(a.mul(Q + 1n));
  }
  if (weight.denominator !== 1n) {
    throw new RangeError('The scalar extension must be rational on the marked return torus');
  }
  // The signed torus weight is ((εQ)^f−1)(x−a). This includes
  // the inverse Frobenius convention in the GU label.
  const beta = moduloOne(phase.sub(a));
  const step = BigInt(sign) * Q;
  const { character, smaller, coordinates } = pairedCharacters(partition, exchanged);
  let residues: readonly bigint[];
  if (exchanged) {
    residues = [beta.mul(Q * Q - 1n).toBigInt()];
  } else {
    residues = [beta, moduloOne(beta.add(half))].map((t) => t.mul(step - 1n).toBigInt());
  }
  const compressed = compressedLinearResidues(character, coordinates, [1], Q, residues, sign);
  return {
    degree,
    sign,
    scale,
    size,
    scalarWeight: weight.numerator,
    character,
    residues,
    compressed: { character: smaller, residues: compressed },
    field: { q: Q, characteristic: field.characteristic, exponent: field.exponent * degree },
  };
}

/** Check the entire decorated spectrum before evaluating any class support condition. */
export function pairedDomain(
  q: number | bigint,
  label: PairedSpinParameter,
  exceptional?: PairedSlot,
): PairedDomain {
  const spectrum = pairedSpectrum(q, label, exceptional);
  const { field, multiplier } = spectrum;
  let parity = 0;
  const blocks = spectrum.returns.map((orbit, index) => {
    if (orbit.sign === -1) {
      parity += orbit.size;
    }
    return returnRow(field, multiplier, label.blocks[index], orbit);
  });
  let rankSign: Sign = 1;
  if (parity % 2 !== 0) {
    rankSign = -1;
  }
  return { ...spectrum, blocks, rankSign };
}

/** Assemble the matched orbits around c,−c and an optional x pair. */
export function fixedDomain(
  q: number | bigint,
  rank: number,
  odd: boolean,
  multiplier: Rational,
  blocks: readonly PairedSpinBlock[],
  exceptional: Pick<PairedSpinBlock, 'phase' | 'partition'> | undefined,
  maximumTerms: number = 100000,
): PairedDomain {
  const slot = exceptional ?? oppositeSlot(multiplier, []);
  const a = spinPartitionSize(slot.partition);
  const dimension = pairedDimension(blocks, a, rank, odd);
  return pairedDomain(
    q,
    { dimension, multiplier, blocks, maximumTerms },
    { ...slot, fixedRank: rank },
  );
}

/** The character at the lift of −I with determinant root (−1)^j on each selected 2j-space. */
export function freeVolume(domain: PairedDomain): Sign {
  return freeVolumeAt(domain.field.q, domain.multiplier, domain.returns);
}

/** Pair the selected free spaces with their common scalar before any flag completion. */
export function freeVolumeAt(
  q: bigint,
  multiplier: Rational,
  blocks: readonly PairedSpinBlock[],
): Sign {
  let exponent = 0n;
  for (const { phase, degree, sign, partition } of blocks) {
    const size = spinPartitionSize(partition);
    const angle = phase.mul(2).sub(multiplier).add(half);
    const step = BigInt(sign) * q ** BigInt(degree);
    exponent += angle.mul(step - 1n).toBigInt() * BigInt(size);
  }
  if (exponent % 2n !== 0n) {
    return -1;
  }
  return 1;
}

/** The connected torus expansion of the sum, retaining the true central character. */
export function pairedOrdinary(domain: PairedSpectrum): FaithfulSpinCharacter {
  const group = rootdatum('spin', domain.dimension);
  const frame = spinFrame(group, domain.field.q, domain.logarithm, domain.coveringSign);
  const ordinary = spinFibre(frame, { logarithm: domain.logarithm, partitions: domain.partitions });
  if (ordinary.kind !== 'sum' || ordinary.constituentCount !== 2) {
    throw new Error('The paired centralizer must give a uniform sum of two rows');
  }
  return ordinary;
}

/** Identify the ground-field split case with the product of Theorem 16.2. */
export function pairedParabolic(domain: PairedDomain): SignedSpinProduct {
  const [block] = domain.blocks;
  if (domain.blocks.length !== 1 || block.degree !== 1 || block.sign !== 1) {
    throw new RangeError('Choose a single split ground-field return for parabolic induction');
  }
  const residualDimension = domain.dimension % 4;
  const product: SignedSpinProduct = {
    group: 'GSpin',
    scalarExponent: domain.scalarExponent,
    linear: block.character,
    character: block.residues.map(
      (a, i) =>
        a +
        block.scalarWeight *
          ((domain.field.q ** BigInt(block.character.factors[i].degree) - 1n) /
            (domain.field.q - 1n)),
    ),
    additiveCharacterSquareClass: block.scale,
    irreducibility: 'certified',
    residualDimension,
    maximumTerms: domain.maximumTerms,
  };
  if (residualDimension === 0) {
    return { ...product, form: 'split', maximalFamily: domain.end };
  }
  return product;
}
