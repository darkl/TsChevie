/** JSON values accepted at fixture and explicit oracle-import boundaries. */
export type JsonValue = null | boolean | number | string | JsonValue[] | JsonObject;

/** A JSON object whose recursively checked fields remain serializable. */
export interface JsonObject {
  [key: string]: JsonValue;
}

/** Narrow arbitrary parsed input to finite JSON data before reading fields. */
export function isJsonValue(value: unknown): value is JsonValue {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return true;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value);
  }

  if (Array.isArray(value)) {
    return value.every((entry: unknown) => isJsonValue(entry));
  }

  if (typeof value === 'object') {
    const entries: unknown[] = Object.values(value);
    return entries.every((entry) => isJsonValue(entry));
  }

  return false;
}

/** Parse external text and reject nonfinite or non-JSON values before exposing it. */
export function parseJson(text: string): JsonValue {
  const value: unknown = JSON.parse(text);

  if (!isJsonValue(value)) {
    throw new TypeError('Expected finite JSON data');
  }

  return value;
}

/** Distinguish named JSON fields from arrays and primitive values. */
export function isJsonObject(value: JsonValue): value is JsonObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
