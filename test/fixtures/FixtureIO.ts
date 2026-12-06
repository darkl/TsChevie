import { readFileSync } from 'node:fs';
import { matchesJsonSchema } from './JsonSchema.ts';
import type { JsonObject } from './JsonValues.ts';
import { isJsonObject, isJsonValue, parseJson } from './JsonValues.ts';
import { oracleFixtureSchemas } from './OracleFixtureSchemas.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';

/** Read a committed oracle after checking its complete exact-data schema. */
export function readFixture<K extends keyof OracleFixtureMap>(
  key: K,
  url: string | URL,
): OracleFixtureMap[K] {
  const input: unknown = JSON.parse(readFileSync(url, 'utf8'));
  if (!isFixture(key, input)) {
    throw new TypeError('Invalid oracle fixture: ' + key);
  }
  return input;
}

/** Narrow an untyped oracle response before exposing its named mathematical fields. */
export function isFixture<K extends keyof OracleFixtureMap>(
  key: K,
  input: unknown,
): input is OracleFixtureMap[K] {
  return isJsonValue(input) && matchesJsonSchema(oracleFixtureSchemas[key], input);
}

/** Require a fixture entry selected by an explicit case predicate. */
export function requiredFixture<T>(value: T | null | undefined): T {
  if (value === undefined || value === null) {
    throw new Error('Required oracle case is missing');
  }
  return value;
}

/** Validate a complete assembled export before invoking any parity verifier. */
export function checkedFixture<K extends keyof OracleFixtureMap>(
  key: K,
  input: unknown,
): OracleFixtureMap[K] {
  if (!isFixture(key, input)) {
    throw new TypeError('Invalid assembled oracle fixture: ' + key);
  }
  return input;
}

type HeaderMetadata<K extends keyof OracleFixtureMap> = Pick<
  OracleFixtureMap[K],
  Extract<keyof OracleFixtureMap[K], 'sourceOverlay' | 'sourceFiles' | 'weyl'>
>;
export type OracleHeader<K extends keyof OracleFixtureMap> = HeaderMetadata<K> & {
  revision: string;
  schema: OracleFixtureMap[K]['schema'];
  patchSha256?: string;
  patchedSourceSha256?: string;
};

/** Decode the pinned Julia stream header, checking its schema and exact overlay metadata. */
export function parseOracleHeader<K extends keyof OracleFixtureMap>(
  key: K,
  text: string,
): OracleHeader<K> {
  const input: unknown = JSON.parse(text);
  if (!isOracleHeader(key, input)) {
    throw new TypeError('Invalid Julia oracle header: ' + key);
  }
  return input;
}

function isOracleHeader<K extends keyof OracleFixtureMap>(
  key: K,
  input: unknown,
): input is OracleHeader<K> {
  if (!isJsonValue(input) || input === null || typeof input !== 'object' || Array.isArray(input)) {
    return false;
  }
  const schema = oracleFixtureSchemas[key];
  if (
    schema.kind !== 'record' ||
    typeof input.revision !== 'string' ||
    !matchesJsonSchema(schema.fields.schema.schema, input.schema)
  ) {
    return false;
  }
  for (const name of ['sourceOverlay', 'sourceFiles', 'weyl'] as const) {
    const field = schema.fields[name];
    if (field !== undefined && !field.optional && !matchesJsonSchema(field.schema, input[name])) {
      return false;
    }
  }
  return (
    (input.patchSha256 === undefined || typeof input.patchSha256 === 'string') &&
    (input.patchedSourceSha256 === undefined || typeof input.patchedSourceSha256 === 'string')
  );
}

type ArrayElement<T> = T extends readonly (infer E)[] ? E : never;

export interface OracleImportOptions {
  readonly defaults?: JsonObject;
  readonly omitNull?: readonly string[];
}
/** Decode one exact stream record against its committed section schema. */
export function parseOracleItem<
  K extends keyof OracleFixtureMap,
  P extends keyof OracleFixtureMap[K] & string,
>(
  key: K,
  section: P,
  text: string,
  options: OracleImportOptions = {},
): ArrayElement<OracleFixtureMap[K][P]> {
  let input = parseJson(text);
  if (options.defaults !== undefined || options.omitNull !== undefined) {
    if (!isJsonObject(input)) {
      throw new TypeError('Expected a JSON oracle record');
    }
    input = { ...options.defaults, ...input };
    for (const field of options.omitNull ?? []) {
      if (input[field] === null) {
        delete input[field];
      }
    }
  }
  if (!isOracleItem(key, section, input)) {
    throw new TypeError('Invalid Julia oracle record: ' + key + ':' + section);
  }
  return input;
}

function isOracleItem<
  K extends keyof OracleFixtureMap,
  P extends keyof OracleFixtureMap[K] & string,
>(key: K, section: P, input: unknown): input is ArrayElement<OracleFixtureMap[K][P]> {
  if (!isJsonValue(input)) {
    return false;
  }
  const root = oracleFixtureSchemas[key];
  if (root.kind !== 'record') {
    return false;
  }
  const schema = root.fields[section]?.schema;
  if (schema?.kind === 'array') {
    return matchesJsonSchema(schema.element, input);
  }
  if (schema?.kind === 'tuple') {
    return schema.elements.some((element) => matchesJsonSchema(element, input));
  }
  return false;
}

/** A saved Julia output stream, or its already separated protocol lines. */
export type OracleStream = string | readonly string[];

function streamLines(stream: OracleStream): readonly string[] {
  if (typeof stream === 'string') {
    return stream.split(/\r?\n/);
  }
  return stream;
}

/** Decode a named sequence of exact records while preserving its source order. */
export function oracleRecords<
  K extends keyof OracleFixtureMap,
  P extends keyof OracleFixtureMap[K] & string,
>(
  key: K,
  section: P,
  stream: OracleStream,
  prefix: string,
  options: OracleImportOptions = {},
): ArrayElement<OracleFixtureMap[K][P]>[] {
  return streamLines(stream)
    .filter((line) => line.startsWith(prefix))
    .map((line) => parseOracleItem(key, section, line.slice(prefix.length), options));
}

/** Decode stream headers separately from class, character and matrix records. */
export function oracleHeaders<K extends keyof OracleFixtureMap>(
  key: K,
  stream: OracleStream,
  prefix: string,
): OracleHeader<K>[] {
  return streamLines(stream)
    .filter((line) => line.startsWith(prefix))
    .map((line) => parseOracleHeader(key, line.slice(prefix.length)));
}
