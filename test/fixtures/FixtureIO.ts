import {readFileSync} from 'node:fs';
import {isJsonValue} from './JsonValues.ts';
import {matchesJsonSchema} from './JsonSchema.ts';
import {oracleFixtureSchemas} from './OracleFixtureSchemas.ts';
import type {OracleFixtureMap} from './OracleFixtureTypes.ts';

/** Read a committed oracle after checking its complete exact-data schema. */
export function readFixture<K extends keyof OracleFixtureMap>(key:K,url:URL):OracleFixtureMap[K] {
  const input:unknown=JSON.parse(readFileSync(url,'utf8'));
  if(!isFixture(key,input)) { throw new TypeError('Invalid oracle fixture: '+key); }
  return input;
}

/** Narrow an untyped oracle response before exposing its named mathematical fields. */
export function isFixture<K extends keyof OracleFixtureMap>(key:K,input:unknown):input is OracleFixtureMap[K] {
  return isJsonValue(input)&&matchesJsonSchema(oracleFixtureSchemas[key],input);
}

/** Require a fixture entry selected by an explicit case predicate. */
export function requiredFixture<T>(value: T | undefined): T {
  if (value === undefined) {
    throw new Error('Required oracle case is missing');
  }
  return value;
}

/** Validate a complete assembled export before invoking any parity verifier. */
export function checkedFixture<K extends keyof OracleFixtureMap>(key: K, input: unknown): OracleFixtureMap[K] {
  if (!isFixture(key, input)) {
    throw new TypeError('Invalid assembled oracle fixture: ' + key);
  }
  return input;
}

type HeaderMetadata<K extends keyof OracleFixtureMap> = Pick<OracleFixtureMap[K], Extract<keyof OracleFixtureMap[K], 'sourceOverlay' | 'sourceFiles'>>;
export type OracleHeader<K extends keyof OracleFixtureMap> = HeaderMetadata<K> & {
  revision: string;
  schema: OracleFixtureMap[K]['schema'];
  patchedSourceSha256?: string;
};

/** Decode the pinned Julia stream header, checking its schema and exact overlay metadata. */
export function parseOracleHeader<K extends keyof OracleFixtureMap>(key: K, text: string): OracleHeader<K> {
  const input: unknown = JSON.parse(text);
  if (!isOracleHeader(key, input)) {
    throw new TypeError('Invalid Julia oracle header: ' + key);
  }
  return input;
}

function isOracleHeader<K extends keyof OracleFixtureMap>(key: K, input: unknown): input is OracleHeader<K> {
  if (!isJsonValue(input) || input === null || typeof input !== 'object' || Array.isArray(input)) {
    return false;
  }
  const schema = oracleFixtureSchemas[key];
  if (schema.kind !== 'record' || typeof input.revision !== 'string' || !matchesJsonSchema(schema.fields.schema.schema, input.schema)) {
    return false;
  }
  for (const name of ['sourceOverlay', 'sourceFiles'] as const) {
    const field = schema.fields[name];
    if (field !== undefined && !field.optional && !matchesJsonSchema(field.schema, input[name])) {
      return false;
    }
  }
  return input.patchedSourceSha256 === undefined || typeof input.patchedSourceSha256 === 'string';
}

type ArrayElement<T> = T extends readonly (infer E)[] ? E : never;

/** Decode one exact stream record against its committed section schema. */
export function parseOracleItem<K extends keyof OracleFixtureMap, P extends keyof OracleFixtureMap[K] & string>(key: K, section: P, text: string): ArrayElement<OracleFixtureMap[K][P]> {
  const input: unknown = JSON.parse(text);
  if (!isOracleItem(key, section, input)) {
    throw new TypeError('Invalid Julia oracle record: ' + key + ':' + section);
  }
  return input;
}

function isOracleItem<K extends keyof OracleFixtureMap, P extends keyof OracleFixtureMap[K] & string>(key: K, section: P, input: unknown): input is ArrayElement<OracleFixtureMap[K][P]> {
  if (!isJsonValue(input)) {
    return false;
  }
  const root = oracleFixtureSchemas[key];
  if (root.kind !== 'record') {
    return false;
  }
  const schema = root.fields[section]?.schema;
  return schema?.kind === 'array' && matchesJsonSchema(schema.element, input);
}
