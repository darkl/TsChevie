import { ambientModel } from './AmbientPoints.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { oddE7Catalog, type OddE7Character } from '../../irreducible/e7/odd/Catalog.js';
import { defectNodes, type OddE7Domain } from '../../irreducible/e7/odd/Domains.js';
import type { OddE7ClassFamily } from '../../irreducible/e7/odd/Fusion.js';
import { polynomial } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { fieldDomain } from '../Field.js';
import { selector, type Entry } from '../Selection.js';
import type { OrdinaryCharacterSelector } from '../Types.js';
import type { EvenE7Domain } from '../../irreducible/e7/Domains.js';
import { chart, fixedCentre, rationalMatrix } from '../Tori.js';
import { markedReturn, oddE7Value } from './E7Comparisons.js';
import type {
  OrdinaryOddE7Group,
  OrdinaryE7Mark,
  OrdinaryE7Scalar,
  OrdinaryExceptionalCentre,
} from './Types.js';

export function e7Centre(d: EvenE7Domain | OddE7Domain) {
  const data = fixedCentre(d, d.normalizerOrder, () => d.actions());
  const domain: OrdinaryExceptionalCentre = {
    ...data.domain,
    kind: 'exceptional-centre',
    armOrder: d.armOrder,
    componentOrder: 1,
    excludedStabilizers: [],
    charts: d.charts.map(chart),
  };
  if ('componentOrder' in d) {
    return {
      ...data,
      domain: {
        ...domain,
        componentOrder: d.componentOrder,
        ...(d.component !== undefined && { component: rationalMatrix(d.component) }),
        excludedStabilizers: d.excludedStabilizers.map(rationalMatrix),
      },
    };
  }
  return { ...data, domain };
}

type Family = OddE7ClassFamily | OddE7Character;
const modulus = q.sub(1).mul(2);

function mark(entry: Family): OrdinaryE7Mark {
  if ('indices' in entry) {
    const { indices, transported, constituent } = entry;
    return {
      kind: 'e7-row',
      indices,
      transported,
      ...(constituent !== undefined && { constituent }),
    };
  }
  const reference = markedReturn(entry.column());
  const base = { kind: 'e7-column' as const, reference, lift: entry.lift };
  if (entry.origin === undefined || entry.translation === undefined) {
    return base;
  }
  return {
    ...base,
    translation: { origin: markedReturn(entry.origin), bit: entry.translation },
  };
}

// Pair the full weight lifts. Cutting down the scalar exponent before multiplying
// by the projected phase would lose the sign of a nontrivial central translate.
function constraint(entry: Family, defectRow: OrdinaryE7Scalar['defectRow']): OrdinaryE7Scalar {
  const { form } = entry;
  if ('indices' in entry) {
    return {
      name: 'b',
      defectRow,
      liftOnly: form === 'simple' || form === 'adjoint',
      trivialSimilitude: form === 'adjoint',
      ...((form === 'simple' || form === 'simply-connected') && { identify: 'twists' as const }),
    };
  }
  const derived = form === 'simple' || form === 'simply-connected';
  const base = { name: 'm' as const, defectRow, liftOnly: derived, trivialSimilitude: derived };
  if (form === 'regular' || form === 'simply-connected') {
    return { ...base, scalarPeriod: entry.scalarPeriod };
  }
  return { ...base, identify: 'scalar' };
}

function projected(d: OddE7Domain) {
  const F = d.centralizer.F;
  const defectRow = F.map((_, j) => {
    const bit = defectNodes.reduce((t, i) => t.add(q.mul(F[i][j]).sub(Number(i === j))), q.mul(0));
    return polynomial(bit);
  });
  return { ...e7Centre(d), defectRow };
}

export function oddE7(group: OrdinaryOddE7Group): OrdinaryCharacterSelector {
  const field = fieldDomain(group);
  const cache = new WeakMap<OddE7Domain, ReturnType<typeof projected>>();
  function describe(entry: Family) {
    const d = entry.domain;
    let data = cache.get(d);
    if (data === undefined) {
      data = projected(d);
      cache.set(d, data);
    }
    const { defectRow, ...base } = data;
    const quadratic = constraint(entry, defectRow);
    const domain: OrdinaryExceptionalCentre = { ...base.domain, quadratic };
    const inputs = [coordinate({ name: quadratic.name, modulus }), ...base.inputs];
    function prefix(q: bigint, k: readonly bigint[], chart: number) {
      const first = BigInt(d.defect(q, k, chart));
      const n = q - 1n;
      let step = 2n,
        end = BigInt(quadratic.scalarPeriod ?? 2 / d.componentOrder) * n;
      if (quadratic.trivialSimilitude) {
        step = n;
      }
      if (quadratic.identify !== undefined) {
        end = 2n;
      }
      if (quadratic.liftOnly && first !== 0n) {
        end = 0n;
      }
      return { first, step, end };
    }
    return {
      ...base,
      model: ambientModel({ ...d, chamber: () => d.actions(), prefix }),
      inputs,
      domain,
      marks: [mark(entry)],
      multiplicity: polynomial(entry.multiplicity),
    };
  }
  // Accessing classes builds native connected-class fusion. Defer it even when
  // a worker has already asked for its first page of characters.
  const catalog = () => oddE7Catalog({ form: group.isogeny, qMod12: group.qMod12 });
  function* rows(): Generator<Entry<OddE7Character>, void, void> {
    for (const native of catalog().characters) {
      yield { ...describe(native), native, label: native.label, degree: polynomial(native.degree) };
    }
  }
  function* classes(): Generator<Entry<OddE7ClassFamily>, void, void> {
    for (const native of catalog().classes) {
      yield {
        ...describe(native),
        native,
        label: native.column().label,
        centralizerOrder: polynomial(native.centralizerOrder),
      };
    }
  }
  return selector(group, rows, classes, oddE7Value, field);
}
