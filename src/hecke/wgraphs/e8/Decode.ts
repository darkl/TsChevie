// MIT Chevie.jl src/tbl/weyle8.jl:2857–2974 and src/tbl/e8wgraph/rep*.jl.
// Copyright (C) 1994- The Chevie Team. Copyright (c) 2025 Jean Michel
// and contributors. See LICENSES/Chevie.jl.txt.
import type { ChevieWGraph } from '../Compact.js';

/**
 * Restore exactly one one-based CHEVIE literal. The source has increasing
 * head indices within each block, and increasing neighbours within each fan.
 * Each list is delta coded independently, keeping the endpoint order even
 * when a directed edge points back to a lower vertex number.
 */
export function decodeE8Graph(encoded: string): ChevieWGraph {
  const bytes = atob(encoded);
  let position = 0;
  // All counts, indices and codes at the pinned revision fit in 14 bits.
  function read(): number {
    const lo = bytes.charCodeAt(position++);
    if (lo < 128) {
      return lo;
    }
    const hi = bytes.charCodeAt(position++);
    if (!(lo >= 128 && hi < 128)) {
      throw new RangeError('Invalid integer in the E8 graph data');
    }
    return lo - 128 + 128 * hi;
  }
  const nodes: (number | number[])[] = [];
  const count = read();
  for (let i = 0; i < count; i++) {
    const code = read();
    if (code > 255) {
      nodes.push(code - 256);
    } else {
      const descents: number[] = [];
      for (let s = 0; s < 8; s++) {
        if ((code & (1 << s)) !== 0) {
          descents.push(s + 1);
        }
      }
      nodes.push(descents);
    }
  }
  type Block = ChevieWGraph[1][number];
  const blocks: Block[] = [];
  const weights = read();
  for (let i = 0; i < weights; i++) {
    const label = read();
    let weight = label >> 2;
    if ((label & 2) !== 0) {
      weight = -weight;
    }
    const fans: number[][] = [];
    const heads = read();
    let x = 0;
    for (let k = 0; k < heads; k++) {
      x += read();
      const fan = [x];
      const targets = read();
      let y = 0;
      for (let m = 0; m < targets; m++) {
        y += read();
        fan.push(y);
      }
      fans.push(fan);
    }
    if ((label & 1) !== 0) {
      blocks.push([[weight, 0], fans]);
    } else {
      blocks.push([weight, fans]);
    }
  }
  if (position !== bytes.length) {
    throw new RangeError('Trailing data in an E8 graph');
  }
  return [nodes, blocks];
}
