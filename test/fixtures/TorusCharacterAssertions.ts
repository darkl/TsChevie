import assert from 'node:assert/strict';
import type { CyclicTorusCharacterParameter } from '../../src/index.js';

/** Exact independent cyclic moduli and immutable theta-coordinate indexing. */
export function assertCyclicCharacterParameters(
  parameters: readonly CyclicTorusCharacterParameter[],
  coefficients: readonly (readonly bigint[])[],
): void {
  assert.equal(parameters.length, coefficients.length);
  assert(Object.isFrozen(parameters));
  for (const [coordinate, parameter] of parameters.entries()) {
    assert(Object.isFrozen(parameter));
    assert.equal(parameter.coordinate, coordinate);
    assert.equal(parameter.modulus.valuation, 0);
    assert.deepEqual(parameter.modulus.coefficients, coefficients[coordinate]);
  }
}
