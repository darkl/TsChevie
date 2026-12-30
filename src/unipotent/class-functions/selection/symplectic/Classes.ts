import { classModel } from './ClassPoints.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  RationalLaurentPolynomial as Count,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { symplecticClassTypes } from '../../catalogs/SymplecticClassCatalog.js';
import type {
  SymplecticClassInfo,
  MultiplierSquareClass,
} from '../../catalogs/SymplecticClassTypes.js';
import { projectiveSymplecticClassTypes } from '../../catalogs/projective/ProjectiveSymplecticCatalog.js';
import {
  projectiveSymplecticJordanLift,
  projectiveSymplecticJordanCentralizer,
  symplecticJordanMultiplicity,
  symplecticMultiplierCondition,
} from '../../catalogs/projective/ProjectiveSymplecticJordanData.js';
import { markedSymplecticSpectrum } from '../../catalogs/projective/ProjectiveSymplecticMixedSpectrum.js';
import type { TraceClassCount } from '../../catalogs/projective/ProjectiveTraceCounts.js';
import { evenMultiplierRoot } from '../../irreducible/even-symplectic/EvenMixedPositions.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { ProjectiveSymplecticJordanParameter } from '../../catalogs/projective/ProjectiveSymplecticExpressions.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { shapes } from '../Reciprocal.js';
import { capacity, eigenvalue } from '../Primary.js';
import type { Entry } from '../Selection.js';
import type { OrdinarySymplecticGroup, OrdinarySymplecticClass } from './Types.js';

export interface Column {
  readonly parameter: SymplecticSemisimpleCycleParameter | ProjectiveSymplecticJordanParameter;
  readonly lift: SymplecticClassInfo;
  readonly domain: OrdinarySymplecticClass;
}

function active(group: OrdinarySymplecticGroup, count: TraceClassCount) {
  const branch = count.branches.find(
    (b) => b.modulus === 1 || (group.characteristic === 0 && b.residue === group.qMod4),
  );
  if (branch === undefined) {
    throw new Error('Missing symplectic class count on this residue branch');
  }
  return branch.polynomial;
}

interface Representative {
  readonly lift: SymplecticClassInfo;
  readonly parameter: SymplecticSemisimpleCycleParameter | ProjectiveSymplecticJordanParameter;
  readonly scalarOrder: 1 | 2;
  readonly selfDualFixed?: boolean;
  readonly multiplicity: Count;
  readonly centralizer: ValuePolynomial;
}

function* representatives(
  group: OrdinarySymplecticGroup,
  datum: RootDatum,
): Generator<Representative, void, undefined> {
  const { characteristic } = group;
  if (group.kind === 'pgsp') {
    const catalog = projectiveSymplecticClassTypes(datum, { scope: 'all', characteristic });
    for (const info of catalog.classTypes) {
      const multiplicity = active(group, info.classMultiplicity);
      if (!multiplicity.isZero) {
        yield {
          lift: info.lift,
          parameter: info.parameter,
          scalarOrder: info.profile.scalarOrder,
          ...(characteristic === 0 && { selfDualFixed: info.rationalScalarAction.selfDualFixed }),
          multiplicity,
          centralizer: info.centralizerOrder,
        };
      }
    }
    return;
  }

  const branches: MultiplierSquareClass[] = ['square'];
  if (group.kind === 'gsp' && characteristic === 0) {
    branches.push('nonsquare');
  }
  for (const multiplierSquareClass of branches) {
    const cover = symplecticClassTypes(datum, { characteristic, multiplierSquareClass });
    for (const lift of cover.classTypes) {
      const parameter = lift.parameter;
      if (group.kind === 'gsp') {
        // The covering catalog counts one fixed multiplier. Only a single
        // simultaneous change of the rational Sp labels is allowed.
        const orbit = lift.selfDualUnipotentOrbit?.representatives.length ?? 1;
        if (orbit !== 1 && orbit !== 2) {
          throw new Error('Expected a joint similitude orbit of size one or two');
        }
        const x = lift.classMultiplicity;
        const classes = 1n + BigInt(characteristic === 0);
        yield {
          lift,
          parameter,
          scalarOrder: 1,
          multiplicity: new Count(x.numerator.mul(q.sub(1)), x.denominator * classes),
          centralizer: projectiveSymplecticJordanCentralizer(lift, characteristic, 1, orbit).mul(
            q.sub(1),
          ),
        };
        continue;
      }

      // PSp uses Sp conjugacy first. In odd characteristic the central
      // kernel has order two, independently of the similitude action.
      if (characteristic === 2) {
        yield {
          lift,
          parameter,
          scalarOrder: 1,
          multiplicity: lift.classMultiplicity,
          centralizer: projectiveSymplecticJordanCentralizer(lift, 2, 1, 1),
        };
        continue;
      }
      const { action, canonical } = projectiveSymplecticJordanLift(cover, lift.profile);
      if (!canonical) {
        continue;
      }
      const { selfDualFixed } = action;
      for (const scalarOrder of [1, 2] as const) {
        const multiplicity = active(
          group,
          symplecticJordanMultiplicity(lift, 0, scalarOrder, selfDualFixed),
        );
        if (!multiplicity.isZero) {
          yield {
            lift,
            parameter,
            scalarOrder,
            selfDualFixed,
            multiplicity,
            centralizer: new Count(
              projectiveSymplecticJordanCentralizer(lift, 0, scalarOrder, 1),
              2,
            ),
          };
        }
      }
    }
  }
}

/** Mark the multiplier root only when an occupied self-dual block uses it. */
export function* columns(
  group: OrdinarySymplecticGroup,
  datum: RootDatum,
): Generator<Entry<Column>, void, undefined> {
  for (const item of representatives(group, datum)) {
    const { lift, scalarOrder, selfDualFixed } = item;
    let { parameter } = item;
    const { primary: slots, selfDual } = lift.profile;
    const branch = symplecticMultiplierCondition(lift);
    const inputs = [];
    const parts: string[] = [];
    if (group.kind !== 'psp') {
      parts.push(branch.squareClass);
      inputs.push(eigenvalue(branch.multiplier));
      if (selfDual.length > 0 && group.characteristic === 0) {
        inputs.push(eigenvalue(branch.squareRoot));
      }
      if (selfDual.length > 0 && group.characteristic === 2) {
        const element = evenMultiplierRoot(branch.multiplier);
        const marked = {
          ...lift.parameter,
          selfDualBlocks:
            lift.parameter.selfDualBlocks?.map((block) => ({ ...block, element })) ?? [],
        };
        if (parameter.kind === 'projective-symplectic') {
          parameter = { ...parameter, lift: marked };
        } else {
          parameter = marked;
        }
      }
    }
    for (const cycle of lift.parameter.cycles) {
      inputs.push(eigenvalue(cycle.element));
    }
    if (selfDualFixed !== undefined) {
      parts.push('scalar order ' + scalarOrder);
    }
    const domain: OrdinarySymplecticClass = {
      kind: 'symplectic-class',
      slots,
      selfDual: lift.selfDualClasses,
      scalarOrder,
      ...(selfDualFixed !== undefined && { selfDualFixed }),
      multiplierSquareClass: branch.squareClass,
      representatives: lift.selfDualUnipotentOrbit?.representatives ?? [
        selfDual.map((b) => b.unipotentLabel),
      ],
      tracePairs: lift.traceOrbits.map((t) => t.terms),
    };
    yield {
      model: classModel(group, domain, inputs),
      native: { domain, lift, parameter },
      domain,
      series: group.kind,
      inputs,
      label: [...parts, ...selfDual.map((b) => b.root + ' ' + b.unipotentLabel), shapes(slots)]
        .join(' ')
        .trim(),
      multiplicity: polynomial(item.multiplicity),
      centralizerOrder: polynomial(item.centralizer),
      capacities: lift.conditions.filter((c) => c.kind === 'orbit-capacity').map(capacity),
    };
  }
}

/** PGSp verifies both conditions natively. For an Sp or GSp lift impose the
 * extra domain of its selected stratum even when the character vanishes. */
export function validateColumn(
  group: OrdinarySymplecticGroup,
  { lift, domain }: Column,
  point: NativePoint,
): void {
  if (group.characteristic === 2 || group.kind === 'pgsp') {
    return;
  }
  const { fieldSize, eigenvalues } = point;
  if (group.kind === 'gsp') {
    const square = moduloOne(eigenvalues.mu.mul((fieldSize - 1n) / 2n)).equals(0);
    if (square !== (domain.multiplierSquareClass === 'square')) {
      throw new RangeError('Expected the selected multiplier square class');
    }
    return;
  }
  if (domain.selfDualFixed !== undefined) {
    markedSymplecticSpectrum(
      lift.parameter,
      lift.selfDualClasses,
      domain.selfDualFixed,
      domain.scalarOrder,
      new Rational(0),
      fieldSize,
      new Map(Object.entries(eigenvalues)),
    );
  }
}
