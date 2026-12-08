import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import {
  deligneLusztigMixedInput,
  verifyDeligneLusztigMixedCase,
} from './verify-deligne-lusztig-mixed.ts';

export type DeligneLusztigCycleCase =
  OracleFixtureMap['value-deligne-lusztig-cycles.json']['cases'][number];

/** Full nonempty nonsplit values from quadratic line counts and the independent coset formula. */
export function deligneLusztigCycleFixture(): OracleFixtureMap['value-deligne-lusztig-cycles.json'] {
  return readFixture(
    'value-deligne-lusztig-cycles.json',
    new URL('./oracles/value-deligne-lusztig-cycles.json', import.meta.url),
  );
}

/** Retain each point, component, exact Green coefficient and character phase during evaluation. */
export function verifyDeligneLusztigCycleCase(api: FixtureAPI, c: DeligneLusztigCycleCase): void {
  verifyDeligneLusztigMixedCase(api, c);
  const { mixed, torus } = deligneLusztigMixedInput(api, c);
  const result = api.deligneLusztigMixedValue(mixed, torus, c.mixedIndex, {
    character: c.character,
  });
  assert.equal(result.intersection.points.length * 2, c.terms.length);
  assert(result.intersection.points.every((p) => p.transports.length === 2));
  assert.equal(result.representative.name, ['11,11', '2,2'][c.mixedIndex]);
  assert.equal(result.mixed.connectedCentralizer, mixed.connectedCentralizer);
  for (const term of result.terms) {
    assert.equal(term.transport.centralizerTorus.parent, mixed.connectedCentralizer);
    assert.equal(term.transport.centralizerTorus.W.rank, mixed.connectedCentralizer.W.rank);
  }
}

/** The existing native Green provider is already exact; only its ordinary-row lookup is missing. */
export function verifyExistingCycleGreen(api: FixtureAPI, c: DeligneLusztigCycleCase): void {
  const { mixed } = deligneLusztigMixedInput(api, c);
  const table = api.greenTable(mixed.unipotentClasses, { exact: true, fieldSize: c.fieldSize });
  const row = table.rowNames.indexOf('11');
  const other = table.rowNames.indexOf('2');
  assert(row >= 0 && other >= 0);
  let selected = row;
  if (c.torusWord.length === 3) {
    selected = other;
  }
  assert.deepEqual(table.scalar[selected][c.mixedIndex].toCanonical(1), c.terms[0].green);
}
