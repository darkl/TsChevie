import { isJsonValue } from './JsonValues.ts';
import { matchesJsonSchema } from './JsonSchema.ts';
import {
  referenceRecord,
  referenceList,
  referenceString,
  referenceNumber,
  referencePolynomial,
  readHeckeReference,
  type HeckeReferencePolynomial,
} from './HeckeSourceReference.ts';

interface CosetSource {
  readonly schema: 'chevie-hecke-coset-2e6-v1';
  readonly source: {
    readonly revision: string;
    readonly url: string;
    readonly license: string;
    readonly notice: string;
    readonly method: string;
    readonly sourceFiles: readonly { readonly path: string; readonly sha256: string }[];
  };
  readonly classWords: readonly (readonly number[])[];
  readonly rowParameters: readonly (readonly number[])[];
  readonly columnLabels: readonly string[];
  readonly aValues: readonly number[];
  readonly normalized: readonly (readonly HeckeReferencePolynomial[])[];
}
const list = referenceList,
  number = referenceNumber,
  string = referenceString;
const schema = referenceRecord({
  schema: { kind: 'literal', value: 'chevie-hecke-coset-2e6-v1' },
  source: referenceRecord({
    revision: string,
    url: string,
    license: string,
    notice: string,
    method: string,
    sourceFiles: list(referenceRecord({ path: string, sha256: string })),
  }),
  classWords: list(list(number)),
  rowParameters: list(list(number)),
  columnLabels: list(string),
  aValues: list(number),
  normalized: list(list(referencePolynomial)),
});
function valid(input: unknown): input is CosetSource {
  return isJsonValue(input) && matchesJsonSchema(schema, input);
}
/** Validate the complete literal preferred-table fixture before comparison. */
export function heckeCosetE6Source(): CosetSource {
  const data = readHeckeReference(new URL('./hecke-coset-e6-source.json', import.meta.url));
  if (!valid(data)) {
    throw new TypeError('Invalid preferred 2E6 source fixture');
  }
  return data;
}
