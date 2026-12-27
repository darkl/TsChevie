import { q } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Count } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rationalValue, valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { primaryProfiles, primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import type { DecoratedTraceOrbit } from '../../catalogs/TraceOrbits.js';
import { fixedLabels, type FixedLabel } from '../../irreducible/spin-catalog/rows/Spectra.js';
import { orthogonalWittSign } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalCharacterDegree } from '../../irreducible/orthogonal/OrthogonalCharacterDomain.js';
import type { OrthogonalJordanCharacter } from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import { goCharacterParameters } from '../../irreducible/gso/full/GOCharacterParameters.js';
import { projectiveOrthogonalDescent } from '../../irreducible/gso/projective/ProjectiveOrthogonalDescent.js';
import type { GSOCharacter, GOGraphAction } from '../../irreducible/gso/GSOTypes.js';
import type { OrthogonalExtension } from '../../irreducible/full-orthogonal/OuterTypes.js';
import { dualDescription, orthogonalRow } from '../Reciprocal.js';
import { assignments, multiplierSolution, parityLabel } from '../ReciprocalDescent.js';
import { coordinate } from '../Primary.js';
import { polynomial } from '../Exact.js';
import type { Entry } from '../Selection.js';
import type { Frame } from './Frame.js';
import type { OrdinaryOrthogonalDual, OrdinaryOrthogonalCore } from './Types.js';

interface Lift {
  readonly connected?: GSOCharacter;
  readonly extension?: OrthogonalExtension;
  readonly graphAction?: GOGraphAction;
}

export interface Row extends Lift {
  readonly orthogonal: OrthogonalJordanCharacter;
  readonly domain: OrdinaryOrthogonalDual;
  readonly offset: Count;
}

function local(label: FixedLabel): OrdinaryOrthogonalCore {
  const core = label.core;
  if (core === undefined) {
    throw new Error('An occupied symbol requires a vector frame');
  }
  return { ...core, form: core.form ?? 'split', degenerate: label.degenerate };
}

// One local label per graph orbit. If both symbols are degenerate (including
// the empty symbol), there are two proper embeddings. Two nondegenerate
// symbols instead require an ordered constituent of the disconnected series.
function* sources(
  frame: Frame,
  slots: readonly DecoratedTraceOrbit[],
  fixed: number,
  labels: (r: number) => readonly FixedLabel[],
) {
  const { group, full, witt, scalar, adjoint } = frame;
  const factors = slots.map((slot, i) => ({ ...slot, character: 'k' + (i + 1) }));
  const sign = orthogonalWittSign(slots);
  let maximum = 0;
  if (group.characteristic === 0) {
    maximum = fixed;
  }
  for (let b = 0; b <= maximum; b++) {
    for (const positive of labels(fixed - b)) {
      for (const negative of labels(b)) {
        if (sign * positive.witt * negative.witt !== witt) {
          continue;
        }
        const dual = { positive, negative, factors };
        const pair = !positive.degenerate && !negative.degenerate;
        const fork = positive.degenerate && negative.degenerate;
        const orientations: ('even' | 'odd')[] = ['even'];
        if (fork && !full) {
          orientations.push('odd');
        }
        const orders: ('+' | '-')[] = ['+'];
        if (pair && !scalar && adjoint === undefined) {
          orders.push('-');
        }
        for (const orientation of orientations) {
          for (const constituent of orders) {
            const row: OrthogonalJordanCharacter = {
              ...orthogonalRow(dual),
              ...(pair && { constituent }),
              ...(fork && { orientation }),
            };
            yield { dual, row, fork };
          }
        }
      }
    }
  }
}

function* lifts(
  frame: Frame,
  row: OrthogonalJordanCharacter,
  fork: boolean,
): Generator<Lift, void, undefined> {
  const { group, scalar, adjoint, vector, full } = frame;
  if (group.characteristic === 0 && (scalar || adjoint !== undefined)) {
    const choices = goCharacterParameters(vector, row, 'omega');
    const { graphAction } = choices;
    if (full) {
      for (const { connected, extension } of choices.characters) {
        yield { connected, extension, graphAction };
      }
    } else {
      for (const connected of choices.connected) {
        yield { connected, graphAction };
      }
    }
  } else if (!full) {
    yield {};
  } else if (fork) {
    yield { extension: 'induced' };
  } else {
    yield { extension: 1 };
    yield { extension: -1 };
  }
}

function describe(domain: OrdinaryOrthogonalDual, label: string) {
  const parts = [label];
  if (domain.slots.some((s) => s.quadratic !== undefined)) {
    parts.push(parityLabel(domain.slots));
  }
  if (domain.orientation !== undefined) {
    parts.push('frame ' + domain.orientation);
  }
  if (domain.constituent !== undefined) {
    parts.push('constituent ' + domain.constituent);
  }
  if (domain.connectedExtension !== undefined) {
    parts.push('GSO ' + domain.connectedExtension);
  }
  if (domain.extension !== undefined) {
    parts.push('outer ' + domain.extension);
  }
  return parts.join(' ');
}

/** Enumerate determinants, fixed SO symbols and the graph orbits on their lifts. */
export function* rows(frame: Frame): Generator<Entry<Row>, void, undefined> {
  const { group, scalar, adjoint, image, rank } = frame;
  const odd = group.characteristic === 0;
  const descent = odd && (image || adjoint !== undefined);
  const cache = new Map<number, readonly FixedLabel[]>();
  function labels(r: number) {
    let found = cache.get(r);
    if (found === undefined) {
      found = fixedLabels(r, true);
      cache.set(r, found);
    }
    return found;
  }
  for (let fixed = 0; fixed <= rank; fixed++) {
    for (const primary of primaryProfiles(rank - fixed)) {
      const slots = primary.map((s) => {
        if (odd && (scalar || adjoint !== undefined) && s.sign === -1) {
          return { ...s, multiplierPower: primaryBlockSize(s) };
        }
        return s;
      });
      for (const supply of assignments(group, descent, slots)) {
        const inputs = supply.slots.map((s, i) =>
          coordinate({ name: 'k' + (i + 1), modulus: q.pow(s.degree).sub(s.sign) }),
        );
        let multiplicity = supply.multiplicity;
        if (scalar) {
          const modulus = new Count(q.sub(1), 1 + Number(odd));
          let name = 'scalar';
          if (odd) {
            name = 'omega';
          }
          inputs.push(coordinate({ name, modulus }));
          multiplicity = rationalValue(valueProduct([multiplicity, modulus]));
        }
        for (const { dual, row, fork } of sources(frame, primary, fixed, labels)) {
          const { positive, negative } = dual;
          const { label, marks } = dualDescription(dual, slots);
          const rule = projectiveOrthogonalDescent(row, rank, group.form, false);
          const { weights } = rule;
          const offset = rationalValue(rule.offset ?? q.mul(0));
          if (descent && group.characteristic === 0) {
            const parity = supply.slots.reduce(
              (sum, s, i) => sum + weights[i] * Number(s.quadratic === -1),
              0,
            );
            if ((offset.evaluate(group.qMod4).toBigInt() + BigInt(parity)) % 2n !== 0n) {
              continue;
            }
          }
          const degree = orthogonalCharacterDegree(row, { rank, form: group.form, even: true });
          for (const lift of lifts(frame, row, fork)) {
            const { extension, connected, graphAction } = lift;
            const domain: OrdinaryOrthogonalDual = {
              kind: 'orthogonal-dual',
              slots: supply.slots,
              spinorTwist: row.spinorTwist === true,
              ...(positive.core !== undefined && { positive: local(positive) }),
              ...(negative.core !== undefined && { negative: local(negative) }),
              ...(row.orientation !== undefined && { orientation: row.orientation }),
              ...(row.constituent !== undefined && { constituent: row.constituent }),
              ...(connected !== undefined && { connectedExtension: connected.extension }),
              ...(graphAction !== undefined && { graphAction }),
              ...(extension !== undefined && { extension }),
              ...(descent && { offset: polynomial(offset), weights }),
              ...(odd &&
                adjoint !== undefined && { multiplier: multiplierSolution(0, weights, offset) }),
            };
            const index =
              (1 + Number(connected?.extension === 'induced')) *
              (1 + Number(extension === 'induced'));
            yield {
              series: group.group,
              label: describe(domain, label),
              inputs,
              marks,
              domain,
              capacities: supply.capacities,
              degree: polynomial(valueProduct([degree, q.pow(0).mul(index)])),
              multiplicity: polynomial(multiplicity),
              native: { ...lift, orthogonal: row, domain, offset },
            };
          }
        }
      }
    }
  }
}
