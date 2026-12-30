import { ambientModel } from './AmbientPoints.js';
import { oddE7, e7Centre } from './OddE7.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { affineColumn, appendCyclicPhase, torusEvaluation } from '../../symbolic/TorusPhase.js';
import {
  evenE7Catalog,
  type EvenE7Character,
  type EvenE7Class,
} from '../../irreducible/e7/Catalog.js';
import type { EvenE7Options, EvenE7Term } from '../../irreducible/e7/Values.js';
import type { EvenE7Domain } from '../../irreducible/e7/Domains.js';
import { polynomial } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { affineValue, torusCatalog, torus } from '../Tori.js';
import type { OrdinaryE7Group } from './Types.js';
import type { OrdinaryCharacterSelector, OrdinaryMark } from '../Types.js';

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

/** Select the regular central coordinates in characteristic two or the odd comparison. */
export function e7(group: OrdinaryE7Group): OrdinaryCharacterSelector {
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
      const model = ambientModel({
        ...d,
        chamber: () => d.actions(),
        ...(regular && { period: (q: bigint) => q - 1n }),
      });
      const marks: OrdinaryMark[] = [];
      if ('cubic' in entry && entry.cubic !== undefined) {
        marks.push({ kind: 'component', order: 3, exponent: entry.cubic });
      }
      if (regular) {
        const name = `${prefix}Centre` as const;
        return {
          ...data,
          model,
          marks,
          multiplicity: polynomial(CyclotomicHalfPolynomial.of(d.multiplicity).mul(period)),
          inputs: [...data.inputs, coordinate({ name, modulus: period })],
          domain: { ...data.domain, splitScalar: name },
        };
      }
      return { ...data, model, marks };
    },
    (row, column, selection) => {
      if (regular) {
        return regularValue(row, column, selection);
      }
      return affineValue(row, column, selection);
    },
  );
}
