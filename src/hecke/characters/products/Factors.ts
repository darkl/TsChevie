// Tensor products in the order of MIT Chevie.jl Chars.jl and HeckeAlgebras.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { Coxeter, type Word } from '../../../coxeter/Coxeter.js';
import { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type {
  HeckeCharacterTableOptions,
  HeckeFactorOptions,
  HeckeCharacterRow,
  HeckeFactorParameter,
  HeckeProductParameter,
} from '../HeckeCharacterTypes.js';

/** One connected parent, with its local-to-ambient generator map. */
export interface HeckeFactor {
  readonly algebra: HeckeAlgebra;
  readonly generators: Word;
  readonly options: HeckeFactorOptions;
}

/** Apply common defaults, then a positional override for each connected diagram. */
function rootChoices(
  options: HeckeCharacterTableOptions,
  count: number,
): readonly HeckeFactorOptions[] {
  const { factors, ...defaults } = options;
  if (factors === undefined) {
    return Array.from({ length: count }, () => defaults);
  }
  if (!Array.isArray(factors) || factors.length !== count) {
    throw new RangeError('Supply one factor option per component in cartantype order');
  }
  return Array.from(factors, (choice: HeckeFactorOptions) => {
    if (choice === null || typeof choice !== 'object' || Array.isArray(choice)) {
      throw new RangeError('Every factor option must be a root-choice record');
    }
    return { ...defaults, ...choice };
  });
}

/**
 * Restrict the original generator pairs to each identified diagram. Transport
 * through both frames so diagram automorphisms cannot silently exchange split
 * labels, even when the ambient simple generators are interleaved.
 */
export function heckeFactors(
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions,
): readonly HeckeFactor[] {
  const components = algebra.group.cartantype;
  const choices = rootChoices(options, components.length);
  if (components.length <= 1) {
    return [{ algebra, generators: algebra.group.rank, options: choices[0] ?? {} }];
  }
  return components.map(([type, frame], i) => {
    const local = new Coxeter(type, frame.length);
    const generators = Array<number>(frame.length);
    for (const [j, s] of local.cartantype[0][1].entries()) {
      generators[s] = frame[j];
    }
    const H = new HeckeAlgebra(
      local,
      generators.map((s) => algebra.parameters[s]),
    );
    return { algebra: H, options: choices[i], generators: Object.freeze(generators) };
  });
}

/** The same ordered tuple names both the character and its tensor model. */
export function productRow(
  indices: readonly number[],
  factors: readonly { readonly label: string; readonly parameter: HeckeFactorParameter }[],
): HeckeCharacterRow & { readonly parameter: HeckeProductParameter } {
  return Object.freeze({
    label: factors.map((f) => f.label).join(','),
    parameter: Object.freeze({
      family: 'product' as const,
      kind: 'character' as const,
      indices,
      factors: Object.freeze(factors.map((f) => f.parameter)),
    }),
  });
}
