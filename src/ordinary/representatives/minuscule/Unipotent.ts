// Geometric root products, in one-based positive root order, from
// Chevie.jl tbl/weyle6.jl and tbl/weyle7.jl. © 1994–2001 The Chevie
// Team, © 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { OrdinaryFamily } from '../../index.js';
import { e6Class, e7Class } from '../../ExceptionalClasses.js';
import type { Field } from '../Field.js';
import type { Module } from './Module.js';
import type { Group } from './Lift.js';
import { action, type Factor } from './Roots.js';
import { graded } from './Graded.js';
import { packet } from './Packet.js';
import { lang } from './Lang.js';
import { factors, marked, trivial } from './Local.js';
import { Rational } from '../../../algebra/Rational.js';

// Use a graph-stable ordering on the symmetric subdiagrams. For
// twisted D4 and D5 use the rational conjugates of Malle's u16 and
// u23 in Hetz, arXiv:2309.09915, §§8.7–9.
const symmetric = new Map<string, number[]>([
  ['A1', [2]],
  ['2A1', [1, 6]],
  ['3A1', [1, 6, 2]],
  ['2A2', [1, 6, 3, 5]],
  ['2A2+A1', [2, 1, 6, 3, 5]],
  ['A3', [3, 5, 4]],
  ['A5', [1, 6, 3, 5, 4]],
  ['D4', [4, 3, 5, 2]],
  ['D4:+', [4, 3, 5, 2]],
  ['D4:-', [4, 3, 5, 2]],
  ['E6', [6, 1, 2, 5, 3, 4]],
  ['E6:+', [6, 1, 2, 5, 3, 4]],
  ['E6:-', [6, 1, 2, 5, 3, 4]],
]);
const split6 = new Map<string, number[]>([
  ['A2+A1', [1, 3, 2]],
  ['A2+2A1', [1, 3, 2, 5]],
  ['A3+A1', [1, 3, 4, 6]],
  ['A4', [1, 3, 4, 5]],
  ['D5', [1, 2, 3, 4, 5]],
]);
function six(name: string, twisted: boolean, two: boolean) {
  if (two) {
    if (name === 'D5:+' || name === 'D5:-') {
      return [2, 4, 3, 5, 4, 3, 5, 1, 6];
    }
  }
  if (twisted) {
    return symmetric.get(name);
  }
  return symmetric.get(name) ?? split6.get(name);
}
const common7 = new Map<string, number[]>([
  ['A1', [1]],
  ['2A1', [1, 2]],
  ["3A1'", [3, 5, 7]],
  ["3A1''", [2, 5, 7]],
  ['4A1', [2, 3, 5, 7]],
  ['A2+2A1', [1, 3, 2, 5]],
  ['A2+3A1', [1, 3, 2, 5, 7]],
  ['2A2', [1, 3, 5, 6]],
  ['2A2+A1', [1, 3, 2, 5, 6]],
  ['A3', [1, 3, 4]],
  ["(A3+A1)'", [3, 5, 6, 7]],
  ["(A3+A1)''", [2, 5, 6, 7]],
  ['A3+2A1', [1, 2, 5, 6, 7]],
  ['A3+A2+A1', [1, 3, 2, 5, 6, 7]],
  ['A4+A2', [1, 3, 4, 2, 6, 7]],
  ["A5'", [3, 4, 5, 6, 7]],
  ["A5''", [2, 4, 5, 6, 7]],
  ['D5(a1)+A1', [1, 9, 10, 2, 5, 7]],
  ['D6(a2)', [2, 3, 9, 11, 12, 13]],
]);
const odd7 = new Map<string, number[]>([
  ['A5+A1', [1, 2, 4, 5, 6, 7]],
  ['A6', [1, 3, 4, 5, 6, 7]],
  ['D4', [2, 3, 4, 5]],
  ['D4+A1', [2, 3, 4, 5, 7]],
  ['D5', [1, 2, 3, 4, 5]],
  ['D5+A1', [1, 2, 3, 4, 5, 7]],
  ['D6(a1)', [2, 3, 9, 11, 6, 7]],
  ['D6', [2, 3, 4, 5, 6, 7]],
  ['E6', [1, 2, 3, 4, 5, 6]],
  ['E7(a2)', [1, 2, 3, 9, 11, 12, 13]],
  ['E7(a1)', [1, 3, 9, 10, 5, 6, 7]],
  ['E7', [1, 2, 3, 4, 5, 6, 7]],
]);
function seven(g: Group, f: OrdinaryFamily) {
  if (marked(g, f)) {
    return undefined;
  }
  const [name, component] = f.label.split(':');
  if (g.kind !== 'e7') {
    return undefined;
  }
  if (g.characteristic === 2) {
    if (name === 'E7' && /^y1@[0-3]$/.test(component)) {
      return { roots: [1, 2, 3, 4, 5, 6, 7], j: Number(component.slice(-1)) };
    }
    if (component !== '1') {
      return undefined;
    }
    // GreenE7char2 uses the subsystem name on the E7(a4) support.
    if (name === 'D6(a1)+A1') {
      return { roots: [1, 4, 7, 10, 22, 23, 24], j: 0 };
    }
    if (name === '(A3+A2)2') {
      return { roots: [3, 4, 2, 6, 7, 28], j: 0 };
    }
    if (name === 'A3+A2') {
      return { roots: [3, 4, 2, 6, 7], j: 0 };
    }
    if (name === "(A5+A1)''") {
      return { roots: [1, 2, 4, 5, 6, 7], j: 0 };
    }
  } else if (e7Class(name, Number(component), g.qMod12 % 3 === 0) !== name) {
    return undefined;
  }
  let roots = common7.get(name);
  if (g.characteristic !== 2) {
    roots ??= odd7.get(name);
  }
  if (roots !== undefined) {
    return { roots, j: 0 };
  }
  return undefined;
}

function ambient(g: Group, f: OrdinaryFamily) {
  if (g.kind === 'e7') {
    return seven(g, f);
  }
  const name = e6Class(g, Number(f.label.slice(1)));
  if (name === undefined) {
    return undefined;
  }
  const mark = f.marks.find((t) => t.kind === 'e6-column');
  if (mark?.regular !== undefined) {
    return { roots: symmetric.get('E6')!, j: mark.regular };
  }
  const k = mark?.translation;
  // On these supports a graph-invariant product of simple
  // generators is conjugate to its graph inverse by source-to-sink
  // moves and a rational torus sign. This fixes the Δ origin.
  if (k !== undefined && !symmetric.has(name)) {
    return undefined;
  }
  const roots = six(name, g.form === 'twisted', g.characteristic === 2);
  if (roots !== undefined) {
    return { roots, j: Number(name.endsWith(':-')) };
  }
  return undefined;
}

/** Unmarked commuting type A chains in a split diagonal centralizer. */
function chains(m: Module, g: Group, f: OrdinaryFamily) {
  const d = f.domain;
  if (
    (g.kind === 'e6' && g.form === 'twisted') ||
    marked(g, f) ||
    d.kind !== 'exceptional-centre' ||
    !/^A[1-7](\+A[1-7])*$/.test(d.centralizerType)
  ) {
    return undefined;
  }
  const names = f.label.split(',');
  const roots: number[] = [];
  for (const [i, { cycle, reversed }] of factors(m, g, f).entries()) {
    if (cycle.length !== 1 || reversed || !/^\d+$/.test(names[i])) {
      return undefined;
    }
    let k = 0;
    for (const size of names[i].split('').map(Number)) {
      for (const r of cycle[0].slice(k, k + size - 1)) {
        roots.push(r + 1);
      }
      k += size;
    }
    if (k !== cycle[0].length + 1) {
      throw new Error('Incorrect partition on a split A-factor');
    }
  }
  return { roots, j: 0 };
}

export function localWord(m: Module, g: Group, f: OrdinaryFamily, b: Field, q: number) {
  const d = f.domain;
  if (trivial(f) || d.kind !== 'exceptional-centre') {
    return undefined;
  }
  const result = packet(m, g, f, q);
  if (result !== undefined) {
    return { ...result, translation: 0, descent: undefined };
  }
  let product, gradedWord;
  if (g.kind === 'e6' && d.centralizerType === 'E6') {
    gradedWord = graded(m, b, q, g, e6Class(g, Number(f.label.slice(1))) ?? '');
  }
  if (gradedWord !== undefined) {
    product = { roots: [], j: 0 };
  } else if (d.centralizerType.toLowerCase() === g.kind) {
    product = ambient(g, f);
  } else {
    product = chains(m, g, f);
  }
  if (product === undefined) {
    return undefined;
  }
  const word: Factor[] = gradedWord ?? product.roots.map((r) => ({ root: r - 1, parameter: 1 }));
  const origin = action(m, b).word(word);
  let matrix = origin,
    descent;
  if (product.j > 0) {
    const moved = lang(m, b, q, origin, product.j);
    matrix = moved.matrix;
    descent = moved.descent;
  }
  const k = f.marks.find((t) => t.kind === 'e6-column')?.translation ?? 0;
  if (k !== 0 && g.kind === 'e6') {
    const N = q - 1 + 2 * Number(g.form === 'twisted');
    const v = m.charge;
    // The weight differences pair integrally with v/3. Apply
    // conjugation by the rational regular-embedding torus of ν=1/N.
    const powers = m.weights.map((w) => w.reduce((s, a, i) => s + a * v[i], 0));
    matrix = matrix.map((row, i) =>
      row.map((x, j) => b.mul(x, b.at(new Rational((powers[i] - powers[j]) * k, 3n * BigInt(N))))),
    );
  }
  return { matrix, word, translation: k, descent, rotation: undefined };
}
