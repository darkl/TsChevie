import type { LaurentPolynomial as Poly } from '../../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../../algebra/Matrix.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { spets } from '../../../../../rootdata/RootDatumCoset.js';
import { connectedOrderPolynomial } from '../../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { coordinates } from '../../e6/Parameters.js';
import { action, embed, recordReturn, type EvenE7Domain } from '../Domains.js';
import { ambient } from '../Reflection.js';
import { transporters, type Return } from '../Weyl.js';
import type { OddE7Field } from './Green.js';
import { oddStrata } from './Strata.js';

/** Open rational family in the projected adjoint lattice, on either side of the pairing. */
export interface OddE7Domain extends Omit<EvenE7Domain, 'field'> {
  readonly field: OddE7Field;
  /** Order of the component group in the adjoint centralizer. */
  readonly componentOrder: 1 | 2;
  /** Nonidentity chamber action when the centralizer is disconnected. */
  readonly component: Matrix | undefined;
  /** Additional fixed loci excluded from a connected stratum. */
  readonly excludedStabilizers: readonly Matrix[];
  /** Number of projected orbits with lift defect zero. */
  readonly liftingMultiplicity: Fraction;
  /** Connected order after deleting the central line of the regular embedding. */
  readonly connectedOrder: Poly;
  /** Prime-to-p index of the connected centralizer. */
  readonly semisimpleDegree: Poly;
  /** Test the lift defect on a specialization. Symbolically take entries 2,5,7 of (qF−I)x modulo two. */
  defect(size: number | bigint, k?: readonly (number | bigint)[], chart?: number): 0 | 1;
}
/** Nonzero coordinates of the E₇ weight lattice quotient functional, zero based. */
export const defectNodes = [1, 4, 6] as const;
const parent = spets(ambient);
/** Order of the fixed adjoint group, also the order of its simply connected form. */
export const order: Poly = connectedOrderPolynomial(parent);

function domain(r: Return) {
  const id = (r.base.join('.') || 'T') + ':' + r.word.join('');
  const c = embed(parent, id, r.base, r.word);
  recordReturn(c, r.p);
  const type =
    c.W.components
      .map((f) => f.type + f.indices.length)
      .sort()
      .join('+') || 'T';
  let armOrder: 1 | 2 | 3 = 1;
  const fork = c.W.components.find((f) => f.type === 'D');
  if (fork !== undefined && fork.indices.some((i) => c.phi[i] !== i)) {
    armOrder = 2;
    if (fork.indices.some((i) => c.phi[c.phi[i]] !== i)) {
      armOrder = 3;
    }
  }
  const connectedOrder = connectedOrderPolynomial(c);
  const degree = order.divExact(connectedOrder).shift(c.W.N - 63);
  return { id, type, armOrder, centralizer: c, connectedOrder, semisimpleDegree: degree };
}
function families(field: OddE7Field) {
  const j = (field.qMod12 - 1) / 2;
  const semisimple: OddE7Domain[] = [];
  const series: OddE7Domain[] = [];
  for (const r of oddStrata()) {
    if (r.counts[j].isZero) {
      continue;
    }
    const data = domain(r);
    const g = r.component;
    let component: Matrix | undefined;
    let id = data.id;
    let componentOrder: 1 | 2 = 1;
    if (g !== undefined) {
      component = action(g, false);
      componentOrder = 2;
      id += '@' + g.slice(0, 7).join('.');
    }
    const excludedStabilizers = Object.freeze(r.excluded.map((a) => action(a, false)));
    const coordinatesOf = coordinates(
      { form: 'split', characteristic: 'odd', qMod3: (field.qMod12 % 3) as 0 | 1 | 2 },
      data.centralizer,
      r.smith.adjoint,
      excludedStabilizers,
      field.qMod12,
    );
    const m = new Fraction(r.counts[j].mul(componentOrder), r.denominator);
    const lifted = new Fraction(r.counts[6 + j].mul(componentOrder), 2 * r.denominator);
    const dataPoint = {
      ...data,
      ...coordinatesOf,
      id,
      field,
      component,
      componentOrder,
      excludedStabilizers,
      centralizerOrder: data.connectedOrder.mul(componentOrder),
      normalizerOrder: r.denominator,
      multiplicity: m,
      liftingMultiplicity: lifted,
      defect(
        size: number | bigint,
        k: readonly (number | bigint)[] = [],
        chart: number = 0,
      ): 0 | 1 {
        const x = coordinatesOf.point(size, k, chart);
        let bit = 0n;
        for (const i of defectNodes) {
          const vector = data.centralizer.F[i];
          const entry = x.coordinates.reduce(
            (s, v, j) => s.add(v.mul(vector[j]).mul(size)),
            x.coordinates[i].mul(-1),
          );
          bit += entry.toBigInt();
        }
        return ([0, 1] as const)[Number(bit & 1n)];
      },
      *actions(): Iterable<Matrix, void, void> {
        for (const a of transporters(r.p, r.p, r.base)) {
          if (g === undefined || g.every((v, i) => a[v] === g[a[i]])) {
            yield action(a, false);
          }
        }
      },
    };
    const c: OddE7Domain = Object.freeze({ ...dataPoint, side: 'class' });
    const s: OddE7Domain = Object.freeze({ ...dataPoint, side: 'character' });
    semisimple.push(c);
    series.push(s);
  }
  return { semisimple: Object.freeze(semisimple), series: Object.freeze(series) };
}
const cache = new Map<number, ReturnType<typeof families>>();
/** Resolve both copies of the projected centralizer before the central twist quotient. */
export function domains(residue: OddE7Field['qMod12']): ReturnType<typeof families> {
  if (![1, 3, 5, 7, 9, 11].includes(residue)) {
    throw new RangeError('Choose an odd residue modulo twelve');
  }
  let data = cache.get(residue);
  if (data === undefined) {
    data = families(Object.freeze({ qMod12: residue }));
    cache.set(residue, data);
  }
  return data;
}
