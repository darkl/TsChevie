import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { isJsonObject, parseJson } from '../test/fixtures/JsonValues.ts';

export interface PackageEntryPoint {
  readonly types: string;
  readonly import?: string;
}

export interface PackageManifest {
  readonly files: readonly string[];
  readonly exports: Readonly<Record<string, PackageEntryPoint>>;
}

/** Read the package fields used by declaration and installed-document checks. */
export function readPackageManifest(root: string): PackageManifest {
  const input = parseJson(readFileSync(resolve(root, 'package.json'), 'utf8'));
  assert(isJsonObject(input) && isJsonObject(input.exports));
  const entries = Object.entries(input.exports).map(
    ([name, entry]): [string, PackageEntryPoint] => {
      assert(isJsonObject(entry) && typeof entry.types === 'string');
      if (entry.import !== undefined) {
        assert(typeof entry.import === 'string');
        return [name, { types: entry.types, import: entry.import }];
      }
      return [name, { types: entry.types }];
    },
  );
  let files: string[] = [];
  if (input.files !== undefined) {
    assert(Array.isArray(input.files));
    files = input.files.map((file) => {
      assert(typeof file === 'string');
      return file;
    });
  }
  return { files, exports: Object.fromEntries(entries) };
}
