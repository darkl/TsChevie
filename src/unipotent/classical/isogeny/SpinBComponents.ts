// The Clifford cover criterion follows Lusztig, Character sheaves on disconnected
// groups, II, Section 14.1. SO conventions follow MIT Chevie.jl weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { cliffordComponents } from './CliffordComponents.js';
import type { ClassicalSpringerData } from '../springer/ClassicalSpringer.js';
import type { SpinComponent } from './SpinComponents.js';

/**
 * Component characters for odd-dimensional Spin above the SO determinant quotient.
 * Distinct odd Jordan blocks retain the covering involution z. With k odd blocks,
 * the component has 2^k elements, 2^(k-1) linear characters and one faithful
 * character of degree 2^((k-1)/2). The latter vanishes off {1,z}.
 * Noncentral classes are {x,zx}. Every Frobenius sign action fixing z is inner,
 * so the normalized ordinary character basis supplies all odd-field class columns.
 * This character table applies to both extraspecial signs, including Q8 and D8.
 */
export function spinBComponents(so: ClassicalSpringerData): readonly SpinComponent[] {
  const covered = so.classes.map((c) => {
    const odd = c.partition.filter((part) => part % 2 !== 0);
    return new Set(odd).size === odd.length;
  });

  return cliffordComponents(so, covered, '-1', 'so');
}
