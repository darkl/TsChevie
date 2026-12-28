import { isJsonValue } from './JsonValues.ts';
import { matchesJsonSchema } from './JsonSchema.ts';
import {
  heckeReferenceSchema,
  referenceList,
  referencePolynomial,
  referenceNumber,
  readHeckeReference,
  type HeckeReferencePolynomial,
  type HeckeSourceReference,
} from './HeckeSourceReference.ts';

/** Original (c,j) tuples. A negative j encodes powers of v, and null denotes a sign twist. */
export interface E8HeckeReference extends HeckeSourceReference {
  readonly schema: 'chevie-hecke-e8-source-v1';
  readonly family: 'E8';
  readonly rawWords: readonly (readonly number[])[];
  readonly nativeRows: readonly (readonly HeckeReferencePolynomial[] | null)[];
}

const schema = heckeReferenceSchema('E8', 'chevie-hecke-e8-source-v1', {
  rawWords: referenceList(referenceList(referenceNumber)),
  nativeRows: referenceList({
    kind: 'union',
    alternatives: [{ kind: 'null' }, referenceList(referencePolynomial)],
  }),
});

function isE8HeckeReference(input: unknown): input is E8HeckeReference {
  return isJsonValue(input) && matchesJsonSchema(schema, input);
}

/** Validate the raw tuple rows and all aligned source metadata before use. */
export function e8HeckeReference(): E8HeckeReference {
  const input = readHeckeReference(new URL('./hecke-e8-source.json', import.meta.url));
  if (!isE8HeckeReference(input)) {
    throw new TypeError('Invalid E8 Hecke source fixture');
  }
  return input;
}
