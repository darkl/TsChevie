import { reduction } from './Reduction.js';
import { phasePages, windowOf } from './Paging.js';
export { phasePages, termPage } from './Paging.js';
import { parameterMethods, type ParameterModel } from './Parameters.js';
import { ComparisonNeeded } from './Requests.js';
import { multiplicity } from './Multiplicity.js';
import { fieldDomain, groupKey } from './Field.js';
import { exact, polynomial, readPoint, type NativePoint } from './Exact.js';
import type {
  CyclotomicHalfInput,
  CyclotomicRadicalValue,
} from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import type {
  OrdinaryCharacterSelector,
  OrdinaryRationalMatrix,
  OrdinaryExpression,
  OrdinaryFamily,
  OrdinaryField,
  OrdinaryGroup,
  OrdinaryPage,
  OrdinaryPageRequest,
  OrdinaryPhase,
  OrdinaryPoint,
  OrdinarySelection,
  OrdinaryValue,
} from './Types.js';

export type Entry<T> = Omit<
  OrdinaryFamily,
  'id' | 'side' | 'marks' | 'capacities' | 'comparisons'
> &
  Partial<Pick<OrdinaryFamily, 'marks' | 'capacities' | 'comparisons'>> & {
    readonly native: T;
    readonly model?: ParameterModel;
    readonly actions?: () => Iterable<OrdinaryRationalMatrix, void, void>;
  };

export interface Prepared
  extends Partial<
    Pick<OrdinaryExpression, 'classConditions' | 'characterConditions' | 'determinant' | 'central'>
  > {
  readonly degree: CyclotomicHalfInput;
  readonly normalize?: (phase: OrdinaryPhase) => OrdinaryPhase;
  value(page: OrdinaryPageRequest): OrdinaryValue;
  specialize(point: NativePoint): CyclotomicNumber | CyclotomicRadicalValue;
}

/** Keep matrix-derived comparisons tied to their actual field. */
export function withComparisonField(value: Prepared, q?: bigint): Prepared {
  if (q === undefined) {
    return value;
  }
  return {
    ...value,
    specialize(point: NativePoint) {
      if (point.fieldSize !== q) {
        throw new RangeError('Use the same field as the marked geometry');
      }
      return value.specialize(point);
    },
  };
}

function catalog<T>(
  key: string,
  side: OrdinaryFamily['side'],
  source: () => Iterable<Entry<T>, void, undefined>,
) {
  type RecordAt = {
    index: number;
    native: T;
    model?: ParameterModel;
    family: OrdinaryFamily;
    actions: Entry<T>['actions'];
  };
  const prefix = key + '/' + side + '/';
  const entries: RecordAt[] = [];
  let stream: Iterator<Entry<T>, void, undefined> | undefined;
  let done = false;
  function advance(index: number) {
    stream ??= source()[Symbol.iterator]();
    while (entries.length <= index && !done) {
      const next = stream.next();
      if (next.done === true) {
        done = true;
        break;
      }
      const { native, actions, model, ...data } = next.value;
      const id =
        prefix +
        entries.length +
        '/' +
        encodeURIComponent(JSON.stringify([data.series, data.label]));
      entries.push({
        index: entries.length,
        native,
        ...(model !== undefined && { model }),
        actions,
        family: { marks: [], capacities: [], comparisons: [], ...data, id, side },
      });
    }
  }
  function lookup(id: string) {
    if (typeof id !== 'string' || !id.startsWith(prefix)) {
      throw new RangeError(
        'Expected a ' + side + ' family belonging to this group and field branch',
      );
    }
    const index = Number(id.slice(prefix.length).split('/')[0]);
    if (!Number.isSafeInteger(index) || index < 0) {
      throw new RangeError('Invalid ' + side + ' family index');
    }
    advance(index);
    if (entries[index]?.family.id !== id) {
      throw new RangeError('Unknown ' + side + ' family identifier');
    }
    return entries[index];
  }
  function page(request: OrdinaryPageRequest = {}): OrdinaryPage<OrdinaryFamily> {
    const { offset, end } = windowOf(request);
    advance(end);
    const items = entries.slice(offset, end).map((x) => x.family);
    let nextOffset: number | null = null;
    if (entries.length > end) {
      nextOffset = end;
    }
    return { items: structuredClone(items), nextOffset };
  }
  return { lookup, page };
}

function chart(family: OrdinaryFamily, index: number | undefined) {
  if (!('charts' in family.domain)) {
    if (index !== undefined) {
      throw new RangeError('No chart choice for this ' + family.side + ' family');
    }
    return;
  }
  if (index === undefined && family.domain.charts.length === 1) {
    return;
  }
  if (
    index === undefined ||
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index >= family.domain.charts.length
  ) {
    throw new RangeError('Select a valid ' + family.side + ' chart for ' + family.series);
  }
}

/** Bind the two typed native catalogs without exposing group instances or executable callbacks in messages. */
export function selector<R, C>(
  group: OrdinaryGroup,
  rows: () => Iterable<Entry<R>, void, undefined>,
  columns: () => Iterable<Entry<C>, void, undefined>,
  prepare: (row: R, column: C, selection: OrdinarySelection) => Prepared,
  field: OrdinaryField = fieldDomain(group),
  modelFor?: (family: OrdinaryFamily) => ParameterModel | undefined,
): OrdinaryCharacterSelector {
  const key = groupKey(group);
  const characters = catalog(key, 'character', rows),
    classes = catalog(key, 'class', columns);
  let actions:
    | { id: string; read: (page: OrdinaryPageRequest) => OrdinaryPage<OrdinaryRationalMatrix> }
    | undefined;
  let previous: { key: string; prepared: Prepared } | undefined;
  function pair(input: OrdinarySelection) {
    const { characterId, classId, characterChart, classChart } = input;
    const r = characters.lookup(characterId),
      c = classes.lookup(classId);
    chart(r.family, characterChart);
    chart(c.family, classChart);
    const { columns, determinant, spin, e7 } = input;
    if (e7 !== undefined && (group.kind !== 'e7' || group.characteristic !== 0)) {
      throw new RangeError('E₇ comparison marks require odd E₇');
    }
    if (spin !== undefined && r.family.domain.kind !== 'four-sets') {
      throw new RangeError('Spin comparisons require a marked Spin spectrum');
    }
    if (determinant !== undefined && c.family.domain.kind !== 'determinant') {
      throw new RangeError('Determinant comparisons require a type A determinant family');
    }
    let fixed: OrdinarySelection['columns'];
    if (c.family.domain.kind === 'four-sets') {
      fixed = c.family.domain.connected;
    }
    for (const { slot, choices } of c.family.comparisons) {
      const label = columns?.[slot] ?? fixed?.[slot];
      if (label === undefined || !choices.includes(label)) {
        throw new RangeError(
          'Select a connected SO column for ' + slot + ' from ' + choices.join(', '),
        );
      }
    }
    if (
      columns !== undefined &&
      Object.keys(columns).some((key) => {
        if (
          (key === 'plusOne' || key === 'minusOne') &&
          fixed?.[key] !== undefined &&
          columns[key] === fixed[key]
        ) {
          return false;
        }
        return !c.family.comparisons.some((c) => c.slot === key);
      })
    ) {
      throw new RangeError('Unexpected connected SO comparison for this class');
    }
    const selection = {
      ...(spin !== undefined && { spin: structuredClone(spin) }),
      ...(e7 !== undefined && { e7: structuredClone(e7) }),
      ...(determinant !== undefined && { determinant: { ...determinant } }),
      ...(columns !== undefined && { columns: { ...columns } }),
      characterId,
      classId,
      ...(characterChart !== undefined && { characterChart }),
      ...(classChart !== undefined && { classChart }),
    };
    const selected = JSON.stringify(selection);
    if (previous?.key !== selected) {
      previous = { key: selected, prepared: prepare(r.native, c.native, selection) };
    }
    const { prepared } = previous;
    return { character: r.family, column: c.family, selection, prepared };
  }
  function familyEntry(id: string) {
    if (id.startsWith(key + '/character/')) {
      return characters.lookup(id);
    }
    return classes.lookup(id);
  }
  return {
    group,
    field,
    familyIndex(id: string) {
      return familyEntry(id).index;
    },
    ...parameterMethods(field, (id) => {
      const entry = familyEntry(id);
      const model = entry.model ?? modelFor?.(entry.family);
      return { family: entry.family, ...(model !== undefined && { model }) };
    }),
    classes: classes.page,
    characters: characters.page,
    multiplicity(id: string, fieldSize: number | string) {
      return multiplicity(field, familyEntry(id).family, fieldSize);
    },
    normalizer(id: string, page: OrdinaryPageRequest = {}) {
      const entry = familyEntry(id);
      if (entry.actions === undefined) {
        throw new RangeError('Only fixed-centre families stream normalizer matrices');
      }
      if (actions?.id !== id) {
        const source = entry.actions;
        actions = {
          id,
          read: phasePages({ [Symbol.iterator]: () => source()[Symbol.iterator]() }, (m) => m),
        };
      }
      return actions.read(page);
    },
    nextComparison(input: OrdinarySelection) {
      try {
        pair(input);
        return null;
      } catch (error) {
        if (error instanceof ComparisonNeeded) {
          return error.request;
        }
        throw error;
      }
    },
    expression(input: OrdinarySelection, terms: OrdinaryPageRequest = {}) {
      const { character, column, selection, prepared } = pair(input);
      return structuredClone({
        group,
        field,
        selection,
        character,
        column,
        degree: polynomial(prepared.degree),
        ...(prepared.central !== undefined && { central: prepared.central }),
        ...(prepared.determinant !== undefined && { determinant: prepared.determinant }),
        classConditions: prepared.classConditions ?? [],
        characterConditions: prepared.characterConditions ?? [],
        value: prepared.value(terms),
      });
    },
    simplify(input: OrdinarySelection, maximumTerms: number = 100000) {
      const { prepared } = pair(input);
      const value = prepared.value({ offset: 0, limit: maximumTerms });
      return structuredClone(reduction(value, prepared.normalize));
    },
    specialize(input: OrdinarySelection, point: OrdinaryPoint) {
      const { character, column, prepared } = pair(input);
      if (
        (point.characterChart !== undefined &&
          (character.domain.kind !== 'smith' ||
            point.characterChart !== (input.characterChart ?? 0))) ||
        (point.classChart !== undefined &&
          (column.domain.kind !== 'smith' || point.classChart !== (input.classChart ?? 0)))
      ) {
        throw new RangeError('Point and selection charts must agree');
      }
      return exact(prepared.specialize(readPoint(point, character, column)));
    },
  };
}
