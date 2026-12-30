import type { OrdinaryFamily } from '../index.js';

/** The Levi types below have a unique regular orbit. A p-th
 * power cuts each regular chain into subsequences of stride p.
 * Use the smaller partition only when its exact label is unmarked. */
export function f4LeviExponent(f: OrdinaryFamily, p: number) {
  const d = f.domain;
  if (d.kind !== 'smith' || /^1+(,1+)*$/.test(f.label)) {
    return 0;
  }
  const t = d.centralizerType;
  let lengths: number[] = [];
  if (['A1', '~A1', 'A2', '~A2', 'A1+~A1', 'A2+~A1', 'A1+~A2'].includes(t)) {
    lengths = t.split('+').map((v) => Number(v.at(-1)) + 1);
  }
  if (p !== 2) {
    if (t === 'B2') {
      lengths = [4];
    }
    if (t === 'B3') {
      lengths = [7];
    }
    if (t === 'C3') {
      lengths = [6];
    }
  }
  if (lengths.join() === f.label) {
    return 1;
  }
  const lower = lengths.map((n) =>
    Array.from({ length: Math.min(n, p) }, (_, j) => Math.ceil((n - j) / p)).join(''),
  );
  if (lower.join() === f.label) {
    return p;
  }
  return 0;
}

/** Principal classes of proper Levi subgroups whose ambient
 * unipotent centralizer is connected. At two the exceptional
 * isogeny carries the long root to the small short orbit. */
function principal(label: string, p: number) {
  if (label === 'A1') {
    return [0];
  }
  if (p === 2) {
    if (label === '(~A1)2') {
      return [2];
    }
    return undefined;
  }
  switch (label) {
    case 'A1+~A1':
      return [0, 3];
    case '~A2':
      return [2, 3];
    case 'A2+~A1':
      return [0, 1, 3];
    case '~A2+A1':
      return [0, 2, 3];
    case 'B3':
      return [0, 1, 2];
    case 'C3':
      return [1, 2, 3];
    case 'F4':
      if (p > 3) {
        return [0, 1, 2, 3];
      }
  }
  return undefined;
}

/** A partition k,1,...,1 on an A factor is regular on k-1
 * consecutive simple roots. The long and short chains in the
 * standard diagram are respectively 0,1 and 2,3. Only take a
 * single factor of each length and omit nonsimple roots. */
function typeA(types: string[], parts: string[], roots: readonly number[]) {
  if (types.length !== parts.length) {
    return undefined;
  }
  const word: number[] = [],
    seen = new Set<boolean>();
  for (const [i, type] of types.entries()) {
    if (!/^~?A[123]$/.test(type) || !/^[1-4]1*$/.test(parts[i])) {
      return undefined;
    }
    const short = type.startsWith('~');
    if (seen.has(short)) {
      return undefined;
    }
    seen.add(short);
    const size = Number(parts[i][0]);
    if (size + parts[i].length - 1 !== Number(type.at(-1)) + 1) {
      return undefined;
    }
    const support = roots.filter((j) => j < 4 && j >= 2 === short).slice(0, size - 1);
    if (support.length !== size - 1) {
      return undefined;
    }
    word.push(...support);
  }
  return word;
}

/** Split local classes on a standard Levi. The B and C products
 * below use the Jordan partitions on the local vector module.
 * Packets with several rational labels need a separate mark. */
export function f4LeviWord(f: OrdinaryFamily, p: number) {
  const { domain: d, label } = f;
  if (d.kind !== 'smith' || d.embedding === undefined || d.embedding.twist.length !== 0) {
    return undefined;
  }
  const t = d.centralizerType;
  if (t === 'F4') {
    return principal(label, p);
  }
  const word = typeA(t.split('+'), label.split(','), d.embedding.roots);
  if (word !== undefined) {
    return word;
  }
  if (p === 2) {
    return undefined;
  }
  if (t === 'B2' && label === '211') {
    return [1];
  }
  if (t === 'B3') {
    if (label === '22111') {
      return [0];
    }
    if (label === '322') {
      return [0, 2];
    }
  }
  if (t === 'C3') {
    switch (label) {
      case '21111':
        return [1];
      case '33':
        return [2, 3];
      case '222':
        return [1, 3];
      case '411':
        return [1, 2];
    }
  }
  return undefined;
}
