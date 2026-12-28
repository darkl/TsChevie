import { isJsonValue } from './JsonValues.ts';
import { matchesJsonSchema } from './JsonSchema.ts';
import {
  heckeReferenceSchema,
  referenceList,
  referenceRecord,
  referenceString,
  referenceNumber,
  readHeckeReference,
  type HeckeSourceReference,
} from './HeckeSourceReference.ts';

/** Native coefficient vector in q multiplied by v^rootValuation, with v^2=q. */
export interface E7ReferencePolynomial {
  readonly coefficients: readonly string[];
  readonly rootValuation: number;
}

/** The 30 explicit source rows and 30 sign-dual row positions in native order. */
export interface E7HeckeReference extends HeckeSourceReference {
  readonly schema: 'chevie-hecke-e7-source-v1';
  readonly family: 'E7';
  readonly rawWords: readonly (readonly number[])[];
  readonly nativeRows: readonly (readonly E7ReferencePolynomial[] | null)[];
}

const descriptor = referenceRecord({
  coefficients: referenceList(referenceString),
  rootValuation: referenceNumber,
});
const schema = heckeReferenceSchema('E7', 'chevie-hecke-e7-source-v1', {
  rawWords: referenceList(referenceList(referenceNumber)),
  nativeRows: referenceList({
    kind: 'union',
    alternatives: [{ kind: 'null' }, referenceList(descriptor)],
  }),
});
function isE7HeckeReference(input: unknown): input is E7HeckeReference {
  return isJsonValue(input) && matchesJsonSchema(schema, input);
}

/** Validate both the native tuple rows and their complete common metadata. */
export function e7HeckeReference(): E7HeckeReference {
  const input = readHeckeReference(new URL('./hecke-e7-source.json', import.meta.url));
  if (!isE7HeckeReference(input)) {
    throw new TypeError('Invalid E7 Hecke source fixture');
  }
  return input;
}
