import { oddE7, e7Centre } from './OddE7.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { affineColumn, appendCyclicPhase, torusEvaluation } from '../../symbolic/TorusPhase.js';
import {
  adjointE6JordanCatalog,
  type E6Character,
  type E6JordanClass,
} from '../../irreducible/e6/Jordan.js';
import {
  cubicE6Catalog,
  type CubicE6Character,
  type CubicE6Class,
} from '../../irreducible/e6/cubic/Catalog.js';
import type { E6ClassFamily } from '../../irreducible/e6/Catalog.js';
import type { AdjointE6Field, E6ParameterDomain } from '../../irreducible/e6/Parameters.js';
import {
  evenE7Catalog,
  type EvenE7Character,
  type EvenE7Class,
} from '../../irreducible/e7/Catalog.js';
import type { EvenE7Options, EvenE7Term } from '../../irreducible/e7/Values.js';
import type { EvenE7Domain } from '../../irreducible/e7/Domains.js';
import { polynomial } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { chart, fixedCentre, rationalMatrix, affineValue, torusCatalog, torus } from '../Tori.js';
import type {
  OrdinaryE6Mark,
  OrdinaryE6Group,
  OrdinaryE7Group,
  OrdinaryExceptionalCentre,
} from './Types.js';
import type { OrdinaryCharacterSelector, OrdinaryInput, OrdinaryMark } from '../Types.js';

type E6Entry = E6Character | E6JordanClass | CubicE6Character | CubicE6Class;

/** The cubic cover and its dual can both use an adjoint class domain.
 * Keep the input side independent of that domain's original side. */
function e6Centre(
  d: E6ParameterDomain & Partial<Pick<E6ClassFamily, 'isolatedCosets'>>,
  prefix: 'j' | 'k',
) {
  let side: 'class' | 'character' = 'class';
  if (prefix === 'k') {
    side = 'character';
  }
  const data = fixedCentre({ ...d, side }, d.actions.length, () => d.actions);
  const cosets = d.isolatedCosets ?? [];
  const domain: OrdinaryExceptionalCentre = {
    ...data.domain,
    kind: 'exceptional-centre',
    componentOrder: d.componentOrder,
    armOrder: d.armOrder,
    ...(d.component !== undefined && { component: rationalMatrix(d.component) }),
    excludedStabilizers: d.excludedStabilizers.map(rationalMatrix),
    charts: d.charts.map((c, i) => {
      const isolatedCoset = cosets[i];
      if (isolatedCoset !== undefined) {
        return { ...chart(c), isolatedCoset };
      }
      return chart(c);
    }),
  };
  return { ...data, domain };
}

function e6Mark(entry: E6Entry): OrdinaryE6Mark {
  if ('indices' in entry) {
    return {
      kind: 'e6-row',
      indices: entry.indices,
      ...('centralExponent' in entry && { centralExponent: entry.centralExponent }),
      ...('constituent' in entry &&
        entry.constituent !== undefined && { constituent: entry.constituent }),
    };
  }
  let c: E6JordanClass;
  if ('projected' in entry) {
    c = entry.projected;
  } else {
    c = entry;
  }
  return {
    kind: 'e6-column',
    columns: c.columns,
    orbitSize: c.orbitSize,
    ...(c.involution !== undefined && { involution: c.involution }),
    ...(c.determinant !== undefined && { determinant: c.determinant }),
    ...(c.regular !== undefined && { regular: c.regular }),
    ...('lift' in entry && { lift: entry.lift }),
    ...('translation' in entry &&
      entry.translation !== undefined && { translation: entry.translation }),
  };
}

/** A regular embedding appends one digit to the projected centre.
 * Its period and the number of orbits come from the same native fibre. */
function e6Families() {
  const columns = new WeakMap<E6ParameterDomain, ReturnType<typeof e6Centre>>();
  const rows = new WeakMap<E6ParameterDomain, ReturnType<typeof e6Centre>>();
  return (entry: E6Entry, prefix: 'j' | 'k') => {
    let cache = columns;
    if (prefix === 'k') {
      cache = rows;
    }
    const d = entry.domain;
    let data = cache.get(d);
    if (data === undefined) {
      data = e6Centre(d, prefix);
      cache.set(d, data);
    }
    const marks = [e6Mark(entry)];
    if (!('congruences' in entry)) {
      return { ...data, marks };
    }
    const inputs: OrdinaryInput[] = [...data.inputs];
    if (entry.centralLength !== undefined) {
      inputs.push(coordinate({ name: prefix + 'Centre', modulus: entry.centralLength }));
    }
    const { residue, congruences, defaultChart } = entry;
    return {
      ...data,
      marks,
      inputs,
      multiplicity: polynomial(entry.multiplicity),
      domain: { ...data.domain, cubic: { residue, congruences, defaultChart } },
    };
  };
}

const period = q.sub(1);

// At two the central μ₂ has both trivial fixed points and trivial
// first cohomology. The regular quotient has the direct product
// coordinates of the simply connected group and the split torus.
function regularValue(row: EvenE7Character, column: EvenE7Class, selection: EvenE7Options) {
  const base = row.expression(column, selection);
  function* extend(): Generator<EvenE7Term, void, void> {
    for (const { coefficient, theta } of base.terms) {
      yield { coefficient, theta: appendCyclicPhase(theta, period) };
    }
  }
  const terms = { [Symbol.iterator]: extend };
  const evaluation = torusEvaluation(
    terms,
    (size, k, j) => {
      const n = BigInt(size) - 1n;
      for (const v of [k, j]) {
        const last = v.at(-1);
        if (last === undefined || last < 0 || last >= n) {
          throw new RangeError('Use a canonical central digit modulo q−1');
        }
      }
      row.domain.point(size, k.slice(0, -1), base.characterChart);
      column.domain.point(size, j.slice(0, -1), base.classChart);
    },
    affineColumn,
  );
  return torus(row.degree, { ...evaluation, terms }, 'affine');
}

/** The affine torus sum uses the independently chosen class and character charts. */
export function exceptionalCentres(
  group: OrdinaryE6Group | OrdinaryE7Group,
): OrdinaryCharacterSelector {
  if (group.kind === 'e7') {
    if (group.characteristic === 0) {
      return oddE7(group);
    }
    const cache = new WeakMap<EvenE7Domain, ReturnType<typeof e7Centre>>();
    const regular = group.isogeny === 'regular';
    const source = () => {
      let isogeny: 'adjoint' | 'simply-connected' = 'simply-connected';
      if (group.isogeny === 'adjoint') {
        isogeny = 'adjoint';
      }
      const data = evenE7Catalog({ qMod3: group.qMod3, isogeny });
      if (!regular) {
        return data;
      }
      const classes = data.classes.map((c) => ({
        ...c,
        centralizerOrder: c.centralizerOrder.mul(period),
      }));
      return { characters: data.characters, classes };
    };
    return torusCatalog(
      group,
      source,
      (entry, prefix) => {
        const d = entry.domain;
        let data = cache.get(d);
        if (data === undefined) {
          data = e7Centre(d);
          cache.set(d, data);
        }
        const marks: OrdinaryMark[] = [];
        if ('cubic' in entry && entry.cubic !== undefined) {
          marks.push({ kind: 'component', order: 3, exponent: entry.cubic });
        }
        if (regular) {
          const name = `${prefix}Centre` as const;
          return {
            ...data,
            marks,
            multiplicity: polynomial(CyclotomicHalfPolynomial.of(d.multiplicity).mul(period)),
            inputs: [...data.inputs, coordinate({ name, modulus: period })],
            domain: { ...data.domain, splitScalar: name },
          };
        }
        return { ...data, marks };
      },
      (row, column, selection) => {
        if (regular) {
          return regularValue(row, column, selection);
        }
        return affineValue(row, column, selection);
      },
    );
  }
  const { form, qMod3, isogeny } = group;
  let characteristic: AdjointE6Field['characteristic'] = 'even';
  if (group.characteristic === 0) {
    characteristic = 'odd';
  }
  const field = { form, qMod3, characteristic };
  const describe = e6Families();
  if (isogeny === 'adjoint') {
    return torusCatalog(group, () => adjointE6JordanCatalog(field), describe, affineValue);
  }
  return torusCatalog(group, () => cubicE6Catalog(field, isogeny), describe, affineValue);
}
