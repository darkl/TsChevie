import type { OrdinaryPageRequest, OrdinaryPage } from './Types.js';
export function windowOf({ offset = 0, limit = 32 }: OrdinaryPageRequest) {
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

/** Keep just one term of lookahead in a large Weyl sum. Seeking backwards replays the sum. */
export function phasePages<T, U>(
  stream: Iterable<T, void, void> | readonly T[],
  encode: (term: T) => U,
) {
  function* replay(): Generator<T, void, void> {
    for (const item of stream) {
      yield item;
    }
  }
  let cursor = replay(),
    position = 0;
  let next: IteratorResult<T, void> | undefined;
  return (page: OrdinaryPageRequest): OrdinaryPage<U> => {
    const { offset, end } = windowOf(page);
    if (offset < position) {
      cursor = replay();
      position = 0;
      next = undefined;
    }
    const items: U[] = [];
    next ??= cursor.next();
    while (next.done !== true && position < end) {
      if (position >= offset) {
        items.push(encode(next.value));
      }
      position++;
      next = cursor.next();
    }
    if (next.done === true) {
      return { items, nextOffset: null };
    }
    return { items, nextOffset: end };
  };
}

export function termPage<T, U>(
  terms: readonly T[],
  page: OrdinaryPageRequest,
  encode: (item: T) => U,
): OrdinaryPage<U> {
  const { offset, end } = windowOf(page);
  const items = terms.slice(offset, end).map(encode);
  if (terms.length <= end) {
    return { items, nextOffset: null };
  }
  return { items, nextOffset: end };
}
