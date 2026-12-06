import assert from 'node:assert/strict';
import { bcExtensionRelativeFrame } from './BCExtensionFrame.ts';
import { isJsonObject, parseJson } from './JsonValues.ts';
import type { JsonObject, JsonValue } from './JsonValues.ts';

function matrix(value: JsonValue): number[][] {
  assert(Array.isArray(value));
  return value.map((row: JsonValue) => {
    assert(Array.isArray(row));
    return row.map((x: JsonValue) => {
      assert(typeof x === 'number' && Number.isSafeInteger(x));
      return x;
    });
  });
}

/** Retain native relative roots while comparing the established public signed-Weyl frame. */
export function normalizeClassicalFieldRecord(text: string): JsonObject {
  const record = parseJson(text);
  assert(
    isJsonObject(record) &&
      typeof record.family === 'string' &&
      typeof record.dimension === 'number',
  );
  assert(Array.isArray(record.fields));
  const typeD =
    record.dimension % 2 === 0 &&
    !['sp', 'psp', 'csp'].some(
      (name) => record.family === name || String(record.family).startsWith(name + '-'),
    );
  const ambientRank = record.dimension / 2;
  const branch = (value: JsonValue): JsonObject => {
    assert(isJsonObject(value) && Array.isArray(value.springerSeries));
    return {
      ...value,
      springerSeries: value.springerSeries.map((entry: JsonValue) => {
        assert(isJsonObject(entry) && typeof entry.relativeRank === 'number');
        const source = matrix(entry.sourceRelativeCartan ?? entry.relativeCartan);

        if (typeD && entry.relativeRank === ambientRank) {
          return {
            ...entry,
            sourceRelativeCartan: source,
            sourceRelativeFrame: Array.from({ length: source.length }, (_, i) => i),
          };
        }

        return { ...entry, ...bcExtensionRelativeFrame(source, typeD) };
      }),
    };
  };
  return { ...record, formal: branch(record.formal), fields: record.fields.map(branch) };
}
