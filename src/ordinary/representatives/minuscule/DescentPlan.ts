import { reflectionWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { Module } from './Module.js';

type Action = readonly number[];
type Step =
  | { kind: 'change'; node: number }
  | { kind: 'switch'; orbit: number[]; before: Action }
  | { kind: 'exchange'; pair: number[]; before: Action }
  | { kind: 'cubic' | 'quintic'; pair: number[]; dual: boolean; before: Action };

/** On weight columns F acts first by the graph, then the Weyl
 * operator in the specified order, rightmost reflection first. */
export function plan(m: Module, twist: Action, twisted: boolean, simple: Action = []) {
  const W = m.datum,
    { N, generators, roots } = W;
  const all = roots.map((_, i) => i);
  const keys = new Map(roots.map((r, i) => [r.join(), i]));
  const graph = all.map((i) => {
    if (!twisted) {
      return i;
    }
    return keys.get(m.graph.map((j) => roots[i][j]).join())!;
  });
  function act(i: number, word: Action) {
    return word.reduceRight((j, k) => generators[k][j], i);
  }
  // The raw return can reverse the chamber in the centralizer.
  // Right multiplication by its Weyl group fixes the chosen lift.
  let target = graph.map((i) => act(i, twist));
  for (let steps = 0; ; steps++) {
    const i = simple.find((r) => target[r] >= N);
    if (i === undefined) {
      break;
    }
    if (steps >= N) {
      throw new Error('No stable positive chamber');
    }
    target = reflect(i).map((r) => target[r]);
  }
  if (simple.some((r) => !simple.includes(target[r]))) {
    throw new Error('Return left the local diagram');
  }
  let degree = 1,
    p = target;
  while (p.some((j, i) => i !== j)) {
    p = p.map((i) => target[i]);
    degree++;
  }
  function negative(i: number) {
    return (i + N) % (N * 2);
  }
  function reflect(i: number) {
    const word = reflectionWord(W, i);
    return all.map((j) => act(j, word));
  }
  const seen = new Set<string>();
  function factor(t: Action): Step[] | undefined {
    const key = t.slice(0, m.rank).join();
    if (seen.has(key)) {
      return undefined;
    }
    seen.add(key);
    const i = t.slice(0, m.rank).findIndex((r) => r >= N);
    if (i < 0) {
      if (t.some((x, j) => x !== graph[j])) {
        throw new Error('Wrong outer automorphism');
      }
      return [];
    }
    // A simple descent of an involution either flips the simple
    // root or strictly shortens by conjugation, also in Wγ.
    if (t.every((j, k) => t[j] === k)) {
      const s = generators[i];
      if (t[i] === negative(i)) {
        const before = t.map((j) => s[j]);
        const a = factor(before);
        if (a !== undefined) {
          return [...a, { kind: 'switch', orbit: [i], before }];
        }
      } else {
        const a = factor(s.map((j) => s[t[j]]));
        if (a !== undefined) {
          return [...a, { kind: 'change', node: i }];
        }
      }
      return undefined;
    }
    // Change the return sign on a cycle of orthogonal root SL₂'s.
    for (let r = 0; r < N; r++) {
      const orbit = [r],
        s = reflect(r);
      let j = t[r];
      while (j !== r && s[j] === j) {
        orbit.push(j);
        j = t[j];
      }
      if (j !== negative(r) || orbit.length === 1) {
        continue;
      }
      const before = t.map((j) => s[j]);
      const a = factor(before);
      if (a !== undefined) {
        return [...a, { kind: 'switch', orbit, before }];
      }
    }
    // On a rotating A₂ first remove its 3-cycle. The remaining
    // action is scalar on the two simple roots, possibly -1.
    for (let r = 0; r < N; r++) {
      const k = t[t[t[r]]],
        dual = k === negative(r);
      if (!dual && k !== r) {
        continue;
      }
      let j = t[r];
      if (dual) {
        j = negative(j);
      }
      if (!roots[r].every((c, i) => c + roots[j][i] + roots[t[t[r]]][i] === 0)) {
        continue;
      }
      const u = reflect(r),
        v = reflect(j),
        before = t.map((i) => v[u[i]]);
      const a = factor(before);
      if (a !== undefined) {
        return [...a, { kind: 'cubic', pair: [r, j], dual, before }];
      }
    }
    // The graph-twisted triality return exchanges two perpendicular
    // A₂ planes, with a 3-cycle on each after the second step.
    for (let r = 0; r < N; r++) {
      const s = t[t[r]],
        k = t[t[s]];
      if (t[t[k]] !== r || !roots[r].every((x, j) => x + roots[s][j] + roots[k][j] === 0)) {
        continue;
      }
      const a = reflect(r),
        b = reflect(s);
      if ([t[r], t[s], t[k]].some((i) => a[i] !== i || b[i] !== i)) {
        continue;
      }
      const before = t.map((i) => b[a[i]]);
      const h = factor(before);
      if (h !== undefined) {
        return [...h, { kind: 'exchange', pair: [r, s], before }];
      }
    }
    // An A4 Coxeter element, possibly times opposition. Four
    // successive roots form a simple chain and the fifth is the
    // negative highest root. Remove the cycle by its reflections.
    if (degree % 5 === 0) {
      for (let r = 0; r < N; r++) {
        let f = r;
        for (let k = 0; k < 5; k++) {
          f = t[f];
        }
        if (f !== r && f !== negative(r)) {
          continue;
        }
        const dual = f !== r;
        const chain = [r];
        for (let k = 1; k < 5; k++) {
          let i = t[chain[k - 1]];
          if (dual) {
            i = negative(i);
          }
          chain.push(i);
        }
        if (!roots[r].every((_, j) => chain.reduce((s, i) => s + roots[i][j], 0) === 0)) {
          continue;
        }
        const reflections = chain.slice(0, 4).map(reflect);
        if (reflections[0][chain[2]] !== chain[2] || reflections[0][chain[1]] === chain[1]) {
          continue;
        }
        const before = t.map((i) => reflections.reduce((a, s) => s[a], i));
        if (!chain.every((i) => before[i] === [i, negative(i)][Number(dual)])) {
          continue;
        }
        const a = factor(before);
        if (a !== undefined) {
          return [...a, { kind: 'quintic', pair: chain.slice(0, 4), dual, before }];
        }
      }
    }
    return undefined;
  }
  const steps = factor(target);
  if (steps !== undefined) {
    return { target, degree, steps };
  }
  return undefined;
}
