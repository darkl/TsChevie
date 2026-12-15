import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { oddOrthogonalDomain } from '../../symbolic/orthogonal/OddOrthogonalCycles.js';
import { symplecticBlockClass } from '../../symbolic/symplectic/SymplecticBlockClasses.js';
import { prepareSymplecticValueClass } from '../SymplecticValueForms.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type {
  OddOrthogonalPolarClass,
  OddOrthogonalPolarFixedSpace,
} from './PolarOrthogonalTypes.js';

/**
 * Mark a rational SO_(2n+1) class at even q by its Sp_(2n) polar quotient.
 * Nonfixed eigenvalues and partitions are unchanged. The fixed radical adds
 * one size-one Jordan block to the quotient 1-eigenspace. Rational labels
 * keep the native characteristic-two class and component indices.
 * @throws RangeError for another lattice, a nonidentity Frobenius, odd-characteristic
 * labels, a nontrivial multiplier, or malformed quotient data.
 */
export function oddOrthogonalPolarClass(
  input: RootDatum | RootDatumCoset,
  quotient: SymplecticSemisimpleCycleParameter,
): OddOrthogonalPolarClass {
  const { group, coset } = oddOrthogonalDomain(input);
  const quotientGroup = rootdatum('sp', 2 * group.semisimpleRank);
  const { data } = prepareSymplecticValueClass(quotientGroup, quotient, { characteristic: 2 });
  const block = data.parameter.selfDualBlocks?.[0];
  let oneEigenspace: OddOrthogonalPolarFixedSpace = Object.freeze({
    rank: 0,
    quotientPartition: Object.freeze([]),
    partition: Object.freeze([1]),
  });
  if (block !== undefined) {
    const choice = symplecticBlockClass(block.rank, 1, 2, block.unipotentClass);
    const [geometric, component] = choice.provider.rationalClasses[choice.column];
    const partition = choice.provider.geometricClasses[geometric].partition;
    oneEigenspace = Object.freeze({
      rank: block.rank,
      label: choice.label,
      geometricClassIndex: geometric,
      componentRepresentative: component,
      quotientPartition: Object.freeze([...partition]),
      partition: Object.freeze([...partition, 1].sort((a, b) => b - a)),
    });
  }
  let extra: Pick<OddOrthogonalPolarClass, 'coset'> = {};
  if (coset !== undefined) {
    extra = { coset };
  }
  return Object.freeze({
    group,
    ...extra,
    quotientGroup,
    radicalDimension: 1,
    oneEigenspace,
    parameter: Object.freeze({
      kind: 'odd-orthogonal',
      stratum: 'polar-quotient',
      quotient: data.parameter,
    }),
    conditions: Object.freeze([
      { kind: 'characteristic-is', prime: 2 } as const,
      ...data.conditions,
    ]),
  });
}
