import assert from 'node:assert/strict';
import type { UnipotentCharacterParameter } from '../../src/index.js';
import type { CanonicalCharacterParameter } from './FixtureTypes.ts';

/** Serialize partition, symbol and product parameters in the oracle's exact convention. */
export function canonicalParameter(
  parameter: UnipotentCharacterParameter,
): CanonicalCharacterParameter {
  if (parameter.kind === 'symbol') {
    const result: { kind: 'symbol'; symbol: readonly (readonly number[])[]; degeneracy?: 0 | 1 } = {
      kind: 'symbol',
      symbol: parameter.symbol.toJSON(),
    };

    if (parameter.symbol.degeneracy !== undefined) {
      result.degeneracy = parameter.symbol.degeneracy;
    }

    return result;
  }

  if (parameter.kind === 'product') {
    return { kind: 'product', factors: parameter.factors.map(canonicalParameter) };
  }

  return parameter;
}

/** Require a type-A character and return its Jordan partition. */
export function partitionParts(parameter: UnipotentCharacterParameter): readonly number[] {
  assert(parameter.kind === 'partition');
  return parameter.parts;
}

/** Require an ordered product character and retain its factor parameters. */
export function productFactors(
  parameter: UnipotentCharacterParameter,
): readonly UnipotentCharacterParameter[] {
  assert(parameter.kind === 'product');
  return parameter.factors;
}
