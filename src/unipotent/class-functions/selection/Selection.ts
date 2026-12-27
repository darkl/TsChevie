import { fieldDomain } from './Field.js';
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
  OrdinaryGroup,
  OrdinaryPage,
  OrdinaryPageRequest,
  OrdinaryPoint,
  OrdinarySelection,
  OrdinaryValue,
} from './Types.js';

export type Entry<T> = Omit<OrdinaryFamily, 'id' | 'side' | 'marks' | 'capacities'> &
  Partial<Pick<OrdinaryFamily, 'marks' | 'capacities'>> & {
    readonly native: T;
    readonly actions?: () => Iterable<OrdinaryRationalMatrix, void, void>;
  };

export interface Prepared
  extends Partial<Pick<OrdinaryExpression, 'classConditions' | 'characterConditions'>> {
  readonly degree: CyclotomicHalfInput;
  value(page: OrdinaryPageRequest): OrdinaryValue;
  specialize(point: NativePoint): CyclotomicNumber | CyclotomicRadicalValue;
}

function windowOf({ offset = 0, limit = 32 }: OrdinaryPageRequest) {
  if (
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    !Number.isSafeInteger(offset + limit)
  ) {
    throw new RangeError('Use a nonnegative offset and a positive limit in the safe integer range');
  }
  return { offset, end: offset + limit };
}

// Do not retain large Weyl sums when the consumer requests only a window.
export function termPage<T, U>(
  stream: Iterable<T, void, void> | readonly T[],
  page: OrdinaryPageRequest,
  encode: (item: T) => U,
): OrdinaryPage<U> {
  const { offset, end } = windowOf(page);
  const items: U[] = [];
  let i = 0;
  for (const term of stream) {
    if (i === end) {
      return { items, nextOffset: end };
    }
    if (i >= offset) {
      items.push(encode(term));
    }
    i++;
  }
  return { items, nextOffset: null };
}

function catalog<T>(
  key: string,
  side: OrdinaryFamily['side'],
  source: () => Iterable<Entry<T>, void, undefined>,
) {
  type RecordAt = { native: T; family: OrdinaryFamily; actions: Entry<T>['actions'] };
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
      const { native, actions, ...data } = next.value;
      const id =
        prefix +
        entries.length +
        '/' +
        encodeURIComponent(JSON.stringify([data.series, data.label]));
      entries.push({ native, actions, family: { marks: [], capacities: [], ...data, id, side } });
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
  if (family.domain.kind !== 'affine') {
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
): OrdinaryCharacterSelector {
  const field = fieldDomain(group);
  const key = 'ordinary/v1/' + encodeURIComponent(JSON.stringify(group, Object.keys(group).sort()));
  const characters = catalog(key, 'character', rows),
    classes = catalog(key, 'class', columns);
  function pair(input: OrdinarySelection) {
    const { characterId, classId, characterChart, classChart } = input;
    const r = characters.lookup(characterId),
      c = classes.lookup(classId);
    chart(r.family, characterChart);
    chart(c.family, classChart);
    const selection = {
      characterId,
      classId,
      ...(characterChart !== undefined && { characterChart }),
      ...(classChart !== undefined && { classChart }),
    };
    const prepared = prepare(r.native, c.native, selection);
    return { character: r.family, column: c.family, selection, prepared };
  }
  return {
    group,
    field,
    classes: classes.page,
    characters: characters.page,
    normalizer(id: string, page: OrdinaryPageRequest = {}) {
      let entry;
      if (id.startsWith(key + '/character/')) {
        entry = characters.lookup(id);
      } else {
        entry = classes.lookup(id);
      }
      if (entry.actions === undefined) {
        throw new RangeError('Only affine families stream normalizer matrices');
      }
      return termPage(entry.actions(), page, (m) => m);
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
        classConditions: prepared.classConditions ?? [],
        characterConditions: prepared.characterConditions ?? [],
        value: prepared.value(terms),
      });
    },
    specialize(input: OrdinarySelection, point: OrdinaryPoint) {
      const { character, column, prepared } = pair(input);
      return exact(prepared.specialize(readPoint(point, character, column)));
    },
  };
}
