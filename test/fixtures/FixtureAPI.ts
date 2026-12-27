import type { RootDatum, RootDatumCoset } from '../../src/index.js';

/** The same public API namespace used by source and installed-fixture verifiers. */
export type FixtureAPI = typeof import('../../src/index.js');

/** Resolve a dynamic fixture name requiring an ordinary datum or finite-order twist. */
export function ordinaryDatum(
  api: FixtureAPI,
  name: string,
  ...parameters: number[]
): RootDatum | RootDatumCoset {
  const group = api.rootdatum(name, ...parameters);
  if (group instanceof api.RootDatum || group instanceof api.RootDatumCoset) {
    return group;
  }
  throw new TypeError(`The fixture requires an ordinary root datum, received ${name}`);
}
