import type { OrdinaryCharacterSelector as Selector, OrdinaryFamily } from '../index.js';
import { blocks } from './Green.js';
import { atom, type OrdinaryLabelNode } from './Nodes.js';
import { classical } from './Classical.js';
import { spin } from './Spin.js';
import { template } from './Bindings.js';
import { local } from './Local.js';

/** Return a worker-safe syntax tree. Use the resolved parameters for
 * aliases, relations and digit assignments on its orbit slots. */
export function ordinaryLabelNodes(s: Selector, id: string): readonly OrdinaryLabelNode[] {
  const f = s.family(id),
    shape = blocks(f);
  if (shape !== undefined) {
    return shape.map((b, slot) => ({ kind: 'green', slot, ...b }));
  }
  return classical(s.group, f) ?? spin(f) ?? local(s.group, f);
}

function dictionary(s: Selector, side: OrdinaryFamily['side']) {
  let read = s.classes;
  if (side === 'character') {
    read = s.characters;
  }
  const ids = new Map<string, string>(),
    names = new Map<string, string>();
  let offset: number | null = 0;
  function advance() {
    if (offset === null) {
      return;
    }
    const page = read({ offset, limit: 16 });
    for (const f of page.items) {
      const name = ordinaryLabelNodes(s, f.id).map(atom).join(' ');
      const key = template(name).name;
      if (!ids.has(key)) {
        ids.set(key, f.id);
        names.set(f.id, name);
      } else {
        // Some provider frames have no public mathematical discriminator yet.
        names.set(f.id, f.series + '/' + f.label + ' #' + s.familyIndex(f.id));
      }
    }
    offset = page.nextOffset;
  }
  return {
    name(id: string) {
      while (!names.has(id) && offset !== null) {
        advance();
      }
      return names.get(id)!;
    },
    resolve(name: string) {
      while (!ids.has(name) && offset !== null) {
        advance();
      }
      const id = ids.get(name);
      if (id === undefined) {
        throw new RangeError('No such mathematical label on this branch');
      }
      return s.family(id);
    },
  };
}
const cache = new WeakMap<
  Selector,
  Partial<Record<OrdinaryFamily['side'], ReturnType<typeof dictionary>>>
>();
/** Index only the prefix requested so far. Catalog positions never form a
 * part of a unique intrinsic spelling. */
export function syntax(s: Selector, side: OrdinaryFamily['side']) {
  const entries = cache.get(s) ?? {};
  cache.set(s, entries);
  entries[side] ??= dictionary(s, side);
  return entries[side];
}
