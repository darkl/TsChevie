import type { OrdinaryFamily } from '../../index.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { subspets } from '../../../rootdata/RootDatumSubcoset.js';
import type { Module } from './Module.js';
import type { Group } from './Lift.js';

export function trivial(f: OrdinaryFamily) {
  return f.label.split(',').every((name) => /^(1+|u0|A0:[01])$/.test(name));
}

/** One frame per rational factor, in the same order as the connected
 * Green tables. Transport along the full root inclusion before folding. */
export function factors(m: Module, g: Group, f: OrdinaryFamily) {
  const d = f.domain;
  if (d.kind !== 'exceptional-centre' || d.embedding === undefined) {
    throw new Error('Missing local simple system');
  }
  const { roots, twist } = d.embedding;
  const twisted = g.kind === 'e6' && g.form === 'twisted';
  let ambient: Parameters<typeof subspets>[0] = m.datum;
  if (twisted) {
    ambient = rootdatum('2E6');
  }
  const c = subspets(ambient, roots, twist);
  const seen = new Set<number>();
  const result = [];
  for (const { type, indices } of c.W.components) {
    if (seen.has(indices[0])) {
      continue;
    }
    let nodes = indices.slice();
    const cycle = [];
    do {
      cycle.push(nodes.map((i) => c.simpleRootIndices[i]));
      for (const i of nodes) {
        seen.add(i);
      }
      nodes = nodes.map((i) => c.phi[i]);
    } while (!indices.includes(nodes[0]));
    result.push({ type, cycle, reversed: nodes[0] !== indices[0] });
  }
  return result;
}

/** Extra rational data that cannot be discarded by choosing an
 * arbitrary geometric Jordan block of the right size. */
export function marked(g: Group, f: OrdinaryFamily) {
  for (const t of f.marks) {
    if (
      t.kind === 'e6-column' &&
      (t.translation !== undefined || t.determinant !== undefined || t.involution !== undefined)
    ) {
      return true;
    }
    if (t.kind === 'e7-column') {
      const r = t.reference;
      if (r.split && (g.isogeny === 'simple' || g.isogeny === 'simply-connected')) {
        return true;
      }
      if (r.quadratic !== undefined || r.cubic !== undefined || r.coxeter !== undefined) {
        return true;
      }
    }
    if (t.kind === 'component') {
      return true;
    }
  }
  return false;
}

/** A regular element restricts to a single Jordan block on each
 * natural A-factor, including a graph or cyclic return. Taking a
 * p-power breaks that block into chains of residue classes. */
export function localPower(m: Module, g: Group, f: OrdinaryFamily, p: number) {
  if (trivial(f)) {
    return 0;
  }
  if (marked(g, f)) {
    return undefined;
  }
  const d = f.domain;
  if (d.kind !== 'exceptional-centre' || !/^A[1-7](\+A[1-7])*$/.test(d.centralizerType)) {
    return undefined;
  }
  const parts = factors(m, g, f);
  const names = f.label.split(',');
  if (parts.length !== names.length) {
    throw new Error('Inconsistent local factor count');
  }
  for (let step = 1; step <= m.rank; step *= p) {
    const matches = parts.every(({ cycle }, i) => {
      const n = cycle[0].length + 1;
      return (
        Array.from({ length: Math.min(step, n) }, (_, j) => Math.ceil((n - j) / step)).join('') ===
        names[i]
      );
    });
    if (matches) {
      return step;
    }
  }
  return undefined;
}
