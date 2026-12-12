import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { bigInverse, toBig, type BigMatrix, type Matrix } from '../../../../algebra/Matrix.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import {
  ss,
  type SemisimpleElement,
} from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import type { GeneralLinearClassType } from '../../DeligneLusztigTypes.js';
import {
  generalLinearCentralizerOrder,
  generalLinearOrder,
  linearProfileData,
  linearProfileName,
  type linearOrbitCounter,
} from '../../GeneralLinearClasses.js';
import { primaryBlockSize } from '../PrimaryProfiles.js';
import { projectiveClassMultiplicity, type ScalarProfileCount } from './ScalarOrbitCounts.js';
import {
  projectiveParameter,
  projectiveSpectrum,
  projectiveRationalKey,
} from './ScalarStabilizer.js';
import type {
  ProjectiveLinearClassProfile,
  ProjectiveLinearClassInfo,
  ProjectiveLinearJordanInfo,
  ProjectiveLinearFamily,
  ProjectiveLinearCount,
  ProjectiveLinearParameter,
  ProjectiveLinearSpecialization,
  ProjectiveLinearJordanRepresentative,
  ProjectiveScalarStabilizer,
} from './ProjectiveLinearTypes.js';

/** Original-lattice operations and per-catalog symbolic caches, shared by both scopes. */
export interface ProjectiveRecordContext {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly dimension: number;
  readonly chain: readonly number[];
  readonly fixed: ScalarProfileCount;
  readonly orbits: ReturnType<typeof linearOrbitCounter>;
  point(phases: readonly Rational[]): SemisimpleElement;
}

/**
 * Convert natural eigenvalue ratios into a certified projective X basis.
 * The inverse frame stays lazy and is shared by every mark of one catalog.
 */
export function projectivePointFactory(
  group: RootDatum,
  weights: Matrix,
): (phases: readonly Rational[]) => SemisimpleElement {
  let inverse: BigMatrix | undefined;
  return (phases: readonly Rational[]): SemisimpleElement => {
    if (group.rank === 0) {
      return ss(group);
    }
    inverse ??= bigInverse(toBig(weights.slice(0, -1)));
    return ss(
      group,
      phases.slice(0, -1).map((p) => p.sub(phases[phases.length - 1])),
    ).pullback(inverse);
  };
}

/** Adjacent swaps realizing the inverse of a certified natural-position permutation. */
export function projectivePermutationWord(
  chain: readonly number[],
  permutation: readonly number[],
): readonly number[] {
  const current = Array.from({ length: permutation.length }, (_, i) => i);
  const word: number[] = [];
  for (let i = 0; i < permutation.length; i++) {
    let position = current.indexOf(permutation[i], i);
    while (position > i) {
      [current[position - 1], current[position]] = [current[position], current[position - 1]];
      word.push(chain[position - 1]);
      position--;
    }
  }
  return Object.freeze(word);
}

/** Roots and ambient wF word for a connected primary-block centralizer. */
export interface ProjectiveBlockTransport {
  readonly roots: readonly number[];
  readonly word: readonly number[];
}

/**
 * Frobenius cycles the d eigenvalue blocks while retaining the m vector
 * positions inside each block. Positive simple roots inside a block
 * give the connected centralizer in the same full projective lattice.
 */
export function projectiveBlockTransport(
  primary: GeneralLinearClassType,
  chain: readonly number[],
  sign: 1 | -1 = 1,
): ProjectiveBlockTransport {
  const permutation: number[] = [];
  const roots: number[] = [];
  let offset = 0;
  for (const p of primary) {
    const size = primaryBlockSize(p);
    for (let j = 0; j < p.degree; j++) {
      for (let k = 0; k < size; k++) {
        permutation.push(offset + ((j + 1) % p.degree) * size + k);
        if (k + 1 < size) {
          roots.push(chain[offset + j * size + k]);
        }
      }
    }
    offset += p.degree * size;
  }
  let word = projectivePermutationWord(chain, permutation);
  if (sign === -1) {
    // Remove the ambient negative reversal before applying the unitary
    // primary cycles. Keep all m vector positions of each eigenspace together.
    const reverse = Array.from({ length: offset }, (_, i) => offset - 1 - i);
    word = Object.freeze([...word, ...projectivePermutationWord(chain, reverse)]);
  }
  return { roots, word };
}

/** Preserve the regular point constructor and its exact public family type. */
export function projectiveFamily(
  context: ProjectiveRecordContext,
  profile: ProjectiveLinearClassProfile,
  scope: 'regular',
): ProjectiveLinearClassInfo;
/** Retain semisimple and full-Jordan stabilizers separately on a mixed family. */
export function projectiveFamily(
  context: ProjectiveRecordContext,
  profile: ProjectiveLinearClassProfile,
  scope: 'all',
): ProjectiveLinearJordanInfo;
export function projectiveFamily(
  context: ProjectiveRecordContext,
  profile: ProjectiveLinearClassProfile,
  scope: 'regular' | 'all',
): ProjectiveLinearFamily<boolean> {
  const { primary, scalarOrder } = profile;
  const data = linearProfileData(primary, context.orbits);
  const conditions = Object.freeze([
    ...data.conditions,
    Object.freeze({ kind: 'rational-scalar-order' as const, order: scalarOrder }),
  ]);
  let count: ProjectiveLinearCount | undefined;
  let parameter: ProjectiveLinearParameter | undefined;
  let ambient: LaurentPolynomial | undefined;
  let centralizer: LaurentPolynomial | undefined;
  let size: RationalLaurentPolynomial | undefined;
  let transport: ReturnType<typeof projectiveBlockTransport> | undefined;
  const mark = (): ProjectiveLinearParameter => (parameter ??= projectiveParameter(profile));
  const spectrum = (options: ProjectiveLinearSpecialization) => projectiveSpectrum(mark(), options);
  const point = (options: ProjectiveLinearSpecialization): SemisimpleElement =>
    context.point(spectrum(options).phases);
  let pointMethods:
    | { readonly representative: typeof point }
    | {
        readonly semisimplePart: typeof point;
        semisimpleScalarStabilizer(
          options: ProjectiveLinearSpecialization,
        ): ProjectiveScalarStabilizer;
      };
  if (scope === 'regular') {
    pointMethods = { representative: point };
  } else {
    pointMethods = {
      semisimplePart: point,
      semisimpleScalarStabilizer(
        options: ProjectiveLinearSpecialization,
      ): ProjectiveScalarStabilizer {
        return spectrum(options).semisimpleStabilizer;
      },
    };
  }
  const ambientOrder = (): LaurentPolynomial =>
    (ambient ??= generalLinearCentralizerOrder(primary));
  const info = Object.freeze({
    ...pointMethods,
    name: linearProfileName(primary) + ' / C' + scalarOrder,
    profile,
    conditions,
    isSemisimple: primary.every((p) => p.partition.every((part) => part === 1)),
    get parameter(): ProjectiveLinearParameter {
      return mark();
    },
    get classMultiplicity(): ProjectiveLinearCount {
      return (count ??= projectiveClassMultiplicity(primary, scalarOrder, context.fixed));
    },
    get centralizerOrder(): LaurentPolynomial {
      return (centralizer ??= ambientOrder().divExact(q.sub(1)).mul(scalarOrder));
    },
    get classSize(): RationalLaurentPolynomial {
      return (size ??= new RationalLaurentPolynomial(
        generalLinearOrder(context.dimension).divExact(ambientOrder()),
        scalarOrder,
      ));
    },
    classExists(fieldSize: number | bigint): boolean {
      return info.classMultiplicity.evaluate(fieldSize).toBigInt() > 0n;
    },
    scalarStabilizer(options: ProjectiveLinearSpecialization): ProjectiveScalarStabilizer {
      return spectrum(options).stabilizer;
    },
    rationalRepresentative(
      options: ProjectiveLinearSpecialization,
    ): ProjectiveLinearJordanRepresentative {
      const { fieldSize, phases, eigenvaluePhases, partitions, stabilizer, semisimpleStabilizer } =
        spectrum(options);
      const { roots, word } = (transport ??= projectiveBlockTransport(primary, context.chain));
      const semisimple = primary.map((p) => ({
        degree: p.degree,
        partition: Array<number>(primaryBlockSize(p)).fill(1),
      }));
      return Object.freeze({
        group: context.group,
        fieldSize,
        element: context.point(phases),
        frobeniusWord: word,
        connectedCentralizer: subspets(context.coset, roots, word),
        scalarStabilizer: stabilizer,
        semisimpleScalarStabilizer: semisimpleStabilizer,
        eigenvaluePhases,
        unipotentPartitions: partitions,
        semisimpleCentralizerOrder:
          generalLinearCentralizerOrder(semisimple)
            .divExact(q.sub(1))
            .evaluate(fieldSize)
            .toBigInt() * BigInt(semisimpleStabilizer.rationalOrder),
        rationalKey: projectiveRationalKey(eigenvaluePhases, fieldSize, partitions),
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    },
  });
  return info;
}
