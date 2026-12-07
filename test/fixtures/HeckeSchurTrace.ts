import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

type ExactPolynomial = InstanceType<FixtureAPI['MultivariateLaurentPolynomial']>;

/** Clear a common exact denominator; no numeric evaluation or Laurent fraction approximation. */
export function verifySchurTraceIdentity(
  api: FixtureAPI,
  schurs: readonly ExactPolynomial[],
  characters: readonly (readonly ExactPolynomial[])[],
  words: readonly (readonly number[])[],
): void {
  assert(schurs.every((s) => !s.isZero));
  assert.equal(characters.length, schurs.length);
  assert(characters.every((row) => row.length === words.length));
  const cofactors = schurs.map((_, omitted) => {
    let result = api.MultivariateLaurentPolynomial.of(1);
    for (const [i, s] of schurs.entries()) {
      if (i !== omitted) {
        result = result.mul(s);
      }
    }
    return result;
  });
  const denominator = cofactors[0].mul(schurs[0]);
  for (const [j, word] of words.entries()) {
    const sum = schurs.reduce(
      (value, _, i) => value.add(characters[i][j].mul(cofactors[i])),
      api.MultivariateLaurentPolynomial.of(0),
    );
    let target = api.MultivariateLaurentPolynomial.of(0);
    if (word.length === 0) {
      target = denominator;
    }
    assert(sum.equals(target), 'Exact standard trace identity for word ' + word.join(','));
  }
}
