import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { linearProfileData, linearProfileName } from '../../GeneralLinearClasses.js';
import { markUnitaryPrimary, unitaryCentralizerOrder } from '../UnitaryClassCatalog.js';
import { primaryBlockSize } from '../PrimaryProfiles.js';
import { unitaryPhases } from '../../symbolic/signed-cycles/TypeACycles.js';
import { orbitConditions } from '../../symbolic/PrimarySpectrum.js';
import { projectiveClassMultiplicity } from './ScalarOrbitCounts.js';
import {
  projectiveBlockTransport,
  type ProjectiveRecordContext,
} from './ProjectiveClassRecords.js';
import { projectiveSpectrum, projectiveRationalKey } from './ScalarStabilizer.js';
import type { ProjectiveScalarStabilizer } from './ProjectiveLinearTypes.js';
import type {
  ProjectiveUnitaryClassProfile,
  ProjectiveUnitaryFamily,
  ProjectiveUnitaryClassInfo,
  ProjectiveUnitaryJordanInfo,
  ProjectiveUnitaryCount,
  ProjectiveUnitaryParameter,
  ProjectiveUnitaryJordanRepresentative,
  ProjectiveUnitarySpecialization,
} from './ProjectiveUnitaryTypes.js';

/** Signed primary caches and lattice operations retained by one unitary catalog. */
export interface ProjectiveUnitaryContext extends ProjectiveRecordContext {
  /** Cached order of the full PGU fixed-point group. */
  groupOrder(): LaurentPolynomial;
}

/** Preserve the regular geometric-point constructor and its exact public family type. */
export function projectiveUnitaryFamily(
  context: ProjectiveUnitaryContext,
  profile: ProjectiveUnitaryClassProfile,
  scope: 'regular',
): ProjectiveUnitaryClassInfo;
/** Attach the semisimple point and its full Jordan decorations to a mixed PGU family. */
export function projectiveUnitaryFamily(
  context: ProjectiveUnitaryContext,
  profile: ProjectiveUnitaryClassProfile,
  scope: 'all',
): ProjectiveUnitaryJordanInfo;
export function projectiveUnitaryFamily(
  context: ProjectiveUnitaryContext,
  profile: ProjectiveUnitaryClassProfile,
  scope: 'regular' | 'all',
): ProjectiveUnitaryFamily<boolean> {
  const { primary, scalarOrder } = profile;
  const data = linearProfileData(primary, context.orbits);
  const conditions = Object.freeze([
    ...data.conditions,
    Object.freeze({ kind: 'rational-scalar-order' as const, order: scalarOrder }),
  ]);
  let parameter: ProjectiveUnitaryParameter | undefined;
  let count: ProjectiveUnitaryCount | undefined;
  let ambient: LaurentPolynomial | undefined;
  let order: LaurentPolynomial | undefined;
  let size: RationalLaurentPolynomial | undefined;
  let transport: ReturnType<typeof projectiveBlockTransport> | undefined;
  const mark = (): ProjectiveUnitaryParameter => {
    if (parameter === undefined) {
      const marked = markUnitaryPrimary({ primary });
      parameter = Object.freeze({
        kind: 'projective-unitary',
        primary: marked.primary,
        scalarOrder,
        conditions: orbitConditions(marked.primary.map((p) => unitaryPhases(p.element, p.degree))),
      });
    }
    return parameter;
  };
  const spectrum = (options: ProjectiveUnitarySpecialization) =>
    projectiveSpectrum(mark(), options, -1);
  const point = (options: ProjectiveUnitarySpecialization): SemisimpleElement =>
    context.point(spectrum(options).phases);
  let pointMethods:
    | { readonly representative: typeof point }
    | {
        readonly semisimplePart: typeof point;
        semisimpleScalarStabilizer(
          options: ProjectiveUnitarySpecialization,
        ): ProjectiveScalarStabilizer;
      };
  if (scope === 'regular') {
    pointMethods = { representative: point };
  } else {
    pointMethods = {
      semisimplePart: point,
      semisimpleScalarStabilizer(
        options: ProjectiveUnitarySpecialization,
      ): ProjectiveScalarStabilizer {
        return spectrum(options).semisimpleStabilizer;
      },
    };
  }
  const ambientOrder = (): LaurentPolynomial => (ambient ??= unitaryCentralizerOrder({ primary }));
  const info = Object.freeze({
    ...pointMethods,
    name: linearProfileName(primary) + ' / C' + scalarOrder,
    profile,
    conditions,
    isSemisimple: primary.every((p) => p.partition.every((part) => part === 1)),
    get parameter(): ProjectiveUnitaryParameter {
      return mark();
    },
    get classMultiplicity(): ProjectiveUnitaryCount {
      return (count ??= projectiveClassMultiplicity(primary, scalarOrder, context.fixed, -1));
    },
    get centralizerOrder(): LaurentPolynomial {
      return (order ??= ambientOrder().divExact(q.add(1)).mul(scalarOrder));
    },
    get classSize(): RationalLaurentPolynomial {
      return (size ??= new RationalLaurentPolynomial(
        context.groupOrder().mul(q.add(1)).divExact(ambientOrder()),
        scalarOrder,
      ));
    },
    classExists(fieldSize: number | bigint): boolean {
      return info.classMultiplicity.evaluate(fieldSize).toBigInt() > 0n;
    },
    scalarStabilizer(options: ProjectiveUnitarySpecialization): ProjectiveScalarStabilizer {
      return spectrum(options).stabilizer;
    },
    rationalRepresentative(
      options: ProjectiveUnitarySpecialization,
    ): ProjectiveUnitaryJordanRepresentative {
      const { fieldSize, phases, eigenvaluePhases, partitions, stabilizer, semisimpleStabilizer } =
        spectrum(options);
      const { roots, word } = (transport ??= projectiveBlockTransport(primary, context.chain, -1));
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
          unitaryCentralizerOrder({ primary: semisimple })
            .divExact(q.add(1))
            .evaluate(fieldSize)
            .toBigInt() * BigInt(semisimpleStabilizer.rationalOrder),
        rationalKey: projectiveRationalKey(eigenvaluePhases, fieldSize, partitions, -1),
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    },
  });
  return info;
}
