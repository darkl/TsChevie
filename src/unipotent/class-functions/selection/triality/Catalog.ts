import { trialityModel } from './Points.js';
import { transpose } from '../../../../algebra/Matrix.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { greenTable } from '../../../green/ValueTables.js';
import { valueQuotient, valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { trialityUnipotentClassMark } from '../../irreducible/triality/classes/TrialityUnipotentClassMarks.js';
import type { TrialityClassData } from '../../irreducible/triality/classes/TrialityClassTypes.js';
import { centralTorusExpression } from '../../symbolic/CentralExpression.js';
import { selector, type Entry } from '../Selection.js';
import { matrix, chart, rationalMatrix } from '../Tori.js';
import { polynomial } from '../Exact.js';
import type { OrdinaryCharacterSelector, OrdinaryInput } from '../Types.js';
import { fieldDomain } from '../Field.js';
import { trialityFrame, type Frame } from './Frame.js';
import { seriesRows } from './Series.js';
import { trialityStrata, type Stratum } from './Strata.js';
import type {
  OrdinaryTrialityGroup,
  OrdinaryTrialityMark,
  OrdinaryTrialityOrbit,
} from './Types.js';
import { prepare, type Column, type Character } from './Values.js';

// Both menus expose column digits. A weight is acted on from the right in the native lattice.
function onColumns<T>(m: readonly (readonly T[])[], dual: boolean) {
  if (dual) {
    return transpose(m);
  }
  return m;
}

function orbit(
  { derived: G }: Frame,
  p: Stratum['parameter'],
  dual: boolean,
): OrdinaryTrialityOrbit {
  if (p.kind === 'fixed') {
    return { kind: 'fixed' };
  }
  if (p.kind === 'cyclic') {
    return {
      kind: 'cyclic',
      modulus: polynomial(p.modulus),
      inverse: true,
      excludeSelfInverse: true,
      ...(p.excludedStep !== undefined && { excludedStep: polynomial(p.excludedStep) }),
    };
  }
  const { domain, torus } = p;
  const action = onColumns(torus.F, dual);
  const relations = onColumns(domain.characterRelations, dual);
  let tests = G.W.roots;
  if (dual) {
    tests = G.W.coroots;
  }
  return {
    kind: 'regular',
    twist: torus.twistWord,
    frobenius: rationalMatrix(action),
    chart: chart(centralTorusExpression(action).theta),
    relations: matrix(relations),
    exclusions: rationalMatrix(tests.slice(0, G.W.N)),
    normalizerOrder: domain.normalizer.length,
    trivialStabilizer: true,
  };
}

function common(frame: Frame, stratum: Stratum, prefix: 'j' | 'k') {
  const dual = prefix === 'k';
  const { parameter: p, count } = stratum;
  const inputs: OrdinaryInput[] = [];

  let series: string = p.series;
  if (p.kind === 'cyclic') {
    inputs.push({ kind: 'residue', name: prefix + '1', modulus: polynomial(p.modulus) });
    series += ' ' + p.form;
  }
  if (p.kind === 'regular') {
    series += ' ' + trialityUnipotentClassMark(stratum.columns[0])[0];
    for (const i of p.torus.F.keys()) {
      inputs.push({ kind: 'lattice', name: prefix + (i + 1) });
    }
  }
  function* actions() {
    if (p.kind === 'regular') {
      for (const m of p.domain.normalizer) {
        yield rationalMatrix(onColumns(m, dual));
      }
    }
  }
  return {
    series,
    model: trialityModel(frame, p, dual),
    multiplicity: polynomial(valueProduct([frame.order, count])),
    inputs,
    domain: {
      kind: 'triality' as const,
      central: frame.description,
      orbit: orbit(frame, p, dual),
      conditions: [],
    },
    ...(p.kind === 'regular' && { actions }),
  };
}

function classOrder(frame: Frame, data: TrialityClassData) {
  const c = data.parameter;
  if (c.kind === 'involution-jordan') {
    return c.centralizerOrder.mul(frame.order);
  }
  const order = connectedOrderPolynomial(data.centralizer).mul(frame.order);
  if (!data.unipotentClasses) {
    return order;
  }
  const table = greenTable(data.unipotentClasses);
  const { geometricIndex, componentIndex } = data.unipotentClass;
  const index = table.classes.findIndex(([i, j]) => i === geometricIndex && j === componentIndex);
  if (index < 0) {
    throw new RangeError('Missing rational triality Green column');
  }
  return valueQuotient([order], table.cardClass[index]);
}

function classMark(frame: Frame, data: TrialityClassData): OrdinaryTrialityMark {
  const [family, index] = trialityUnipotentClassMark(data);
  const mark = { kind: 'triality' as const, family, index };
  const c = data.parameter;
  if (c.kind === 'involution-jordan' || c.kind === 'unipotent') {
    let branch: 2 | 'odd' = 'odd';
    if (frame.characteristic === 2) {
      branch = 2;
    }
    for (const plane of ['split', 'nonsplit'] as const) {
      const { column, squareCentralizer } = frame.transport.exceptionalFamily(branch, plane);
      if (c.kind === column.kind && c.label === column.label) {
        return { ...mark, square: { plane, centralizerOrder: polynomial(squareCentralizer) } };
      }
    }
  }
  return mark;
}

export function triality(input: OrdinaryTrialityGroup): OrdinaryCharacterSelector {
  const group = structuredClone(input);
  const field = fieldDomain(group);
  const frame = trialityFrame(group);
  const list = trialityStrata(frame);
  const identity = list[0].columns[0].parameter;

  function* characters(): Generator<Entry<Character>, void, void> {
    for (const stratum of list) {
      const base = common(frame, stratum, 'k');
      for (const row of seriesRows(frame, stratum.parameter)) {
        const sample = row.make(identity);
        let [family, index]: readonly [number, number] = trialityUnipotentClassMark(
          stratum.columns[0],
        );
        if ('publishedCharacter' in sample) {
          [family, index] = sample.publishedCharacter;
        }
        let degree: Character['degree'];
        if ('degree' in sample) {
          degree = sample.degree;
        } else {
          degree = sample.value;
        }
        yield {
          ...base,
          label: row.label,
          degree: polynomial(degree),
          marks: [{ kind: 'triality', family, index }],
          native: { row, degree },
        };
      }
    }
  }
  function* classes(): Generator<Entry<Column>, void, void> {
    for (const stratum of list) {
      const base = common(frame, stratum, 'j');
      for (const data of stratum.columns) {
        yield {
          ...base,
          label: data.unipotentClass.label,
          marks: [classMark(frame, data)],
          domain: {
            ...base.domain,
            conditions: data.conditions,
            pinning: {
              phi: frame.derived.phi.slice(0, 4),
              coordinates: data.coordinates.map((x) => x.expression),
            },
          },
          centralizerOrder: polynomial(classOrder(frame, data)),
          native: { parameter: stratum.parameter, data },
        };
      }
    }
  }
  return selector(group, characters, classes, (r, c) => prepare(frame, r, c), field);
}
