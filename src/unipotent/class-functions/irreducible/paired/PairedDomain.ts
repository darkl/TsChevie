import { Rational } from '../../../../algebra/Rational.js';
import { finiteField, type FiniteField } from '../../../FiniteField.js';
import {
  enumerationBudget,
  moduloOne,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinProduct } from '../signed/SignedSpinTypes.js';
import { spinFibre, type FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinFrame } from '../spin/SpinFrame.js';
import type { GeneralLinearJordanCharacter } from '../type-a/LinearCharacterTypes.js';
import { compressedLinearResidues, compressLinearCharacter } from '../type-a/LinearTraceDomain.js';
import type { CompressedLinearRow } from '../type-a/OrderedTracePolynomial.js';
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
export interface PairedDomain {
  readonly field: FiniteField;
  readonly dimension: number;
  readonly end: Sign;
  readonly coveringSign: Sign;
  readonly scalarExponent: bigint;
  readonly rankSign: Sign;
  readonly blocks: readonly PairedReturn[];
  readonly maximumTerms: number;
  readonly logarithm: readonly Rational[];
  readonly partitions: readonly (readonly number[])[];
}

function freeOrbit(x: Rational, multiplier: Rational, seen: Set<string>): void {
  const opposite = moduloOne(multiplier.sub(x));
  const quartet = [x, moduloOne(x.add(half)), opposite, moduloOne(opposite.add(half))];
  if (new Set(quartet.map(String)).size !== 4) {
    throw new RangeError('The free paired spectrum excludes x² = ±μ');
  }
  for (const value of quartet) {
    if (seen.has(String(value))) {
      throw new RangeError('Each disjoint four-set orbit must have its exact degree');
    }
    seen.add(String(value));
  }
}

function returnRow(
  field: FiniteField,
  multiplier: Rational,
  input: PairedSpinBlock,
  exchanged: boolean,
): PairedReturn {
  const { degree, sign } = input;
  const Q = field.q ** BigInt(degree);
  const scale = checkedSign(input.additiveCharacterSquareClass ?? 1, 'Additive scale');
  const partition = Object.freeze([...input.partition]);
  const size = primaryBlockSize(input);
  const phase = moduloOne(input.phase);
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
  let character: GeneralLinearJordanCharacter;
  let residues: readonly bigint[];
  if (exchanged) {
    character = { factors: [{ degree: 2, partition, character: 'b' }] };
    residues = [beta.mul(Q * Q - 1n).toBigInt()];
  } else {
    character = { factors: ['a', 'b'].map((name) => ({ degree: 1, partition, character: name })) };
    residues = [beta, moduloOne(beta.add(half))].map((t) => t.mul(step - 1n).toBigInt());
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
export function pairedDomain(q: number | bigint, label: PairedSpinParameter): PairedDomain {
  const field = finiteField(q, 0);
  const { dimension } = label;
  if (
    field.characteristic === 2 ||
    !Number.isSafeInteger(dimension) ||
    dimension < 4 ||
    (dimension % 4 !== 0 && dimension % 4 !== 1)
  ) {
    throw new RangeError('Free pairs require an odd field and dimension 4m or 4m+1');
  }
  let end: Sign = 1;
  if (dimension % 4 === 0) {
    if (label.form !== 'split') {
      throw new RangeError('Free pairs give the split even form');
    }
    end = checkedSign(label.end, 'Selected end node');
  } else if (label.form !== undefined || label.end !== undefined) {
    throw new RangeError('Only even dimension has a Witt form and end node');
  }
  const multiplier = moduloOne(label.multiplier);
  const exponent = multiplier.mul(field.q - 1n);
  if (exponent.denominator !== 1n) {
    throw new RangeError('The multiplier must be rational over the ground field');
  }
  const scalarExponent = exponent.numerator;
  let coveringSign: Sign = 1;
  if (scalarExponent % 2n !== 0n) {
    coveringSign = -1;
  }
  const maximumTerms = enumerationBudget(label.maximumTerms ?? 100_000, 'maximumTerms');
  const seen = new Set<string>();
  const logarithm: Rational[] = [];
  const partitions: (readonly number[])[] = [];
  const blocks: PairedReturn[] = [];
  let parity = 0;
  for (const block of label.blocks) {
    const { degree, partition } = block;
    checkedSign(block.sign, 'Return sign');
    const d = primaryBlockSize(block);
    if (
      !Number.isSafeInteger(degree) ||
      degree < 1 ||
      partition.length === 0 ||
      partition.some(
        (k, i) => !Number.isSafeInteger(k) || k < 1 || (i > 0 && k > partition[i - 1]),
      ) ||
      4 * degree * d > dimension
    ) {
      throw new RangeError(
        'Use a positive orbit degree and a descending partition fitting the space',
      );
    }
    const x = moduloOne(block.phase);
    let current = x;
    for (let j = 0; j < degree; j++) {
      freeOrbit(current, multiplier, seen);
      const y = moduloOne(current.sub(multiplier.div(2)));
      for (const value of [y, moduloOne(y.add(half))]) {
        for (let k = 0; k < d; k++) {
          logarithm.push(value);
        }
      }
      current = moduloOne(current.mul(field.q));
    }
    let returned = x;
    if (block.sign === -1) {
      returned = moduloOne(multiplier.sub(x));
      parity += d;
    }
    const exchanged = current.equals(moduloOne(returned.add(half)));
    if (!exchanged && !current.equals(returned)) {
      throw new RangeError('The supplied four-set return has the wrong sign or degree');
    }
    const row = returnRow(field, multiplier, block, exchanged);
    blocks.push(row);
    partitions.push(row.character.factors[0].partition);
    if (!exchanged) {
      partitions.push(row.character.factors[1].partition);
    }
  }
  if (logarithm.length !== Math.floor(dimension / 2)) {
    throw new RangeError('The paired orbits must fill the vector spectrum');
  }
  if (end === -1) {
    logarithm[0] = logarithm[0].neg();
  }
  let rankSign: Sign = 1;
  if (parity % 2 !== 0) {
    rankSign = -1;
  }
  return {
    field,
    dimension,
    end,
    coveringSign,
    scalarExponent,
    blocks,
    logarithm,
    partitions,
    rankSign,
    maximumTerms,
  };
}

/** The connected torus expansion of the sum, retaining the true central character. */
export function pairedOrdinary(domain: PairedDomain): FaithfulSpinCharacter {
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
