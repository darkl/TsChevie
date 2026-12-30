import type { OrdinaryFamily, OrdinaryCharacterSelector } from '../index.js';

/** A Green block uses a transposed character partition or the original Jordan partition. */
export interface OrdinaryBlock {
  readonly degree: number;
  readonly partition: readonly number[];
  readonly residue: number;
}

export function blocks(f: OrdinaryFamily): OrdinaryBlock[] | undefined {
  const d = f.domain;
  if (d.kind !== 'determinant' && (d.kind !== 'primary' || d.action === 'reciprocal')) {
    return undefined;
  }
  return d.slots.map(({ degree, partition }, i) => {
    let parts = partition,
      residue = 0;
    if (f.side === 'character') {
      parts = Array.from({ length: partition[0] }, (_, j) => partition.filter((x) => x > j).length);
    }
    if (d.kind === 'determinant') {
      residue = d.slots[i].residue;
    }
    return { degree, partition: parts, residue };
  });
}

function marks(f: OrdinaryFamily) {
  const result = new Map<string, string>();
  if (f.domain.kind === 'determinant' && f.domain.order > 1) {
    result.set('h', String(f.domain.order));
    result.set('r', f.domain.slots.map((s) => s.residue).join());
  }
  for (const m of f.marks) {
    if (m.kind === 'constituent' && m.order > 1) {
      result.set('i', m.index + '/' + m.order);
    }
    if (m.kind === 'determinant-class') {
      if (m.obstruction !== 0) {
        result.set('o', String(m.obstruction));
      }
      if (m.markCount > 1) {
        result.set('j', m.labelPower + '/' + m.markCount);
      }
    }
  }
  return result;
}

export function greenText(
  f: OrdinaryFamily,
  shape: readonly OrdinaryBlock[],
  free: readonly number[],
  args: readonly string[],
) {
  const body = shape.map(({ degree, partition }, i) => {
    const value = args[free.indexOf(i)];
    let suffix = '';
    if (value !== undefined) {
      suffix = ',' + value;
    }
    return '(' + degree + ',[' + partition.join() + ']' + suffix + ')';
  });
  return [body.join(), ...[...marks(f)].map(([k, v]) => k + '=' + v)].join(' ');
}

function shapeKey(degree: number, partition: readonly number[], residue: number) {
  return [degree, residue, ...partition].join('/');
}

/** Resolve tuples as a multiset, retaining the alias or digit on its own orbit.
 * Equal blocks are matched from left to right in the submitted order. */
export function matchGreen(
  s: OrdinaryCharacterSelector,
  side: OrdinaryFamily['side'],
  body: string,
  options: Map<string, string>,
) {
  const text = body.replace(/\s+/g, '');
  const pattern = /\(([1-9]\d*),\[([1-9]\d*(?:,[1-9]\d*)*)\](?:,([^,()]+))?\)/y;
  const args: (string | undefined)[] = [];
  const keys: string[] = [];
  const residues = options.get('r')?.split(',');
  const h = Number(options.get('h') ?? 1);
  let dimension = 0;
  while (pattern.lastIndex < text.length) {
    const match = pattern.exec(text);
    if (!match) {
      throw new RangeError('Expected (degree,[partition],parameter)');
    }
    const degree = Number(match[1]);
    const partition = match[2]
      .split(',')
      .map(Number)
      .sort((a, b) => b - a);
    const residue = Number(residues?.[keys.length] ?? 0);
    keys.push(shapeKey(degree, partition, residue));
    args.push(match[3]);
    dimension += degree * partition.reduce((a, b) => a + b, 0);
    if (pattern.lastIndex === text.length) {
      break;
    }
    if (text[pattern.lastIndex] !== ',' || ++pattern.lastIndex === text.length) {
      throw new RangeError('Expected another Green tuple');
    }
  }
  if (
    !('dimension' in s.group) ||
    dimension * h !== s.group.dimension ||
    !Number.isSafeInteger(dimension * h) ||
    (residues !== undefined && residues.length !== keys.length)
  ) {
    throw new RangeError('Green shape has the wrong dimension or residue count');
  }
  let offset: number | null = 0;
  let read = s.classes;
  if (side === 'character') {
    read = s.characters;
  }
  while (offset !== null) {
    const page = read({ offset });
    for (const family of page.items) {
      const shape = blocks(family);
      if (shape === undefined || shape.length !== keys.length) {
        continue;
      }
      const expected = marks(family);
      if (
        expected.size !== options.size ||
        [...expected].some(([k, v]) => !options.has(k) || (k !== 'r' && options.get(k) !== v))
      ) {
        continue;
      }
      const available = keys.slice();
      const order = shape.map(({ degree, partition, residue }) => {
        const j = available.indexOf(shapeKey(degree, partition, residue));
        if (j >= 0) {
          available[j] = '';
        }
        return j;
      });
      if (order.includes(-1)) {
        continue;
      }
      const plan = s.parameters(family.id);
      if (!('free' in plan)) {
        throw new RangeError('Expected a Green parameter chart');
      }
      if (order.some((j, i) => args[j] !== undefined && !plan.free.includes(i))) {
        throw new RangeError('Leave the dependent block parameter empty');
      }
      return { family, args: plan.free.map((i) => args[order[i]]) };
    }
    offset = page.nextOffset;
  }
  throw new RangeError('No family with this Green shape and these marks on the selected branch');
}
