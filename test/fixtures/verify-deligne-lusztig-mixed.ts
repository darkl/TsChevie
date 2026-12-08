import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';

export type DeligneLusztigMixedCase =
  OracleFixtureMap['value-deligne-lusztig-mixed.json']['cases'][number];

/** Independent connected-coset formula with separate component terms and exact phases. */
export function deligneLusztigMixedFixture(): OracleFixtureMap['value-deligne-lusztig-mixed.json'] {
  return readFixture(
    'value-deligne-lusztig-mixed.json',
    new URL('./oracles/value-deligne-lusztig-mixed.json', import.meta.url),
  );
}

/** Build original lattice/Frobenius, rational semisimple label and mixed component orbit. */
export function deligneLusztigMixedInput(api: FixtureAPI, c: DeligneLusztigMixedCase) {
  const input = api.rootdatum(c.family, c.dimension);
  assert(input instanceof api.RootDatum || input instanceof api.RootDatumCoset);
  let W = input;
  if (input instanceof api.RootDatumCoset) {
    W = input.W;
  }
  assert(W instanceof api.RootDatum);
  const s = api.ss(
    W,
    c.coordinates.map((x) => {
      const [n, d = '1'] = x.split('/');
      return new api.Rational(BigInt(n), BigInt(d));
    }),
  );
  const splitting = api.rationalSemisimpleClasses(input, s, c.fieldSize);
  const mixed = api.mixedClasses(splitting, c.rationalIndex);
  const torus = api.subspets(input, [], c.torusWord);
  return { input, W, splitting, mixed, torus };
}

/** Compare every individual symbolic Green term, exact character phase and final value. */
export function verifyDeligneLusztigMixedCase(api: FixtureAPI, c: DeligneLusztigMixedCase): void {
  const { mixed, torus } = deligneLusztigMixedInput(api, c);
  let representative = mixed.classes[c.mixedIndex].representative;
  if (c.representativeIndex !== undefined) {
    representative = mixed.connectedClasses[c.representativeIndex];
  }
  const result = api.deligneLusztigMixedValue(mixed, torus, c.mixedIndex, {
    character: c.character,
    representative,
  });
  assert.equal(result.representative, representative);
  assert.equal(result.mixed, mixed);
  assert.equal(result.mixedClass, mixed.classes[c.mixedIndex]);
  assert.equal(result.torus, torus);
  assert.deepEqual(result.value.toCanonical(c.cyclotomicOrder), c.expected);
  assert.equal(result.terms.length, c.terms.length);
  for (const [i, expected] of c.terms.entries()) {
    const term = result.terms[i];
    assert.deepEqual(term.point.point.toJSON(), expected.point);
    assert.equal(term.transport.componentIndex, expected.component);
    assert.equal(term.weight.toString(), '1');
    assert.deepEqual(term.green.toCanonical(1), expected.green);
    assert.deepEqual(term.theta.toCanonical(c.cyclotomicOrder), expected.theta);
    assert.equal(term.greenValue.toBigInt(), term.green.evaluate(c.fieldSize).toBigInt());
    assert.deepEqual(
      term.contribution.toCanonical(c.cyclotomicOrder),
      term.theta.mul(term.greenValue).toCanonical(c.cyclotomicOrder),
    );
  }
  assert.deepEqual(
    result.terms
      .reduce((sum, t) => sum.add(t.contribution), api.CyclotomicNumber.of(0))
      .toCanonical(c.cyclotomicOrder),
    c.expected,
  );
  assert(
    Object.isFrozen(result) && Object.isFrozen(result.terms) && Object.isFrozen(result.character),
  );
}
