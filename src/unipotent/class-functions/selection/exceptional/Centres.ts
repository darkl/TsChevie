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
import { evenE7Catalog } from '../../irreducible/e7/Catalog.js';
import type { EvenE7Domain } from '../../irreducible/e7/Domains.js';
import { polynomial } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { chart, fixedCentre, rationalMatrix, affineValue, torusCatalog } from '../Tori.js';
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

function e7Centre(d: EvenE7Domain) {
  const data = fixedCentre(d, d.normalizerOrder, () => d.actions());
  const domain: OrdinaryExceptionalCentre = {
    ...data.domain,
    kind: 'exceptional-centre',
    armOrder: d.armOrder,
    componentOrder: 1,
    excludedStabilizers: [],
    charts: d.charts.map(chart),
  };
  return { ...data, domain };
}

/** The affine torus sum uses the independently chosen class and character charts. */
export function exceptionalCentres(
  group: OrdinaryE6Group | OrdinaryE7Group,
): OrdinaryCharacterSelector {
  if (group.kind === 'e7') {
    const cache = new WeakMap<EvenE7Domain, ReturnType<typeof e7Centre>>();
    return torusCatalog(
      group,
      () => evenE7Catalog(group),
      (entry) => {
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
        return { ...data, marks };
      },
      affineValue,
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
