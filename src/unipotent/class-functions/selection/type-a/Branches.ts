import { finiteField } from '../../../../algebra/FiniteField.js';
import { intermediateTypeACatalog } from '../../irreducible/type-a/intermediate/IntermediateCatalog.js';
import { common } from '../../irreducible/type-a/intermediate/OrbitProfiles.js';
import type {
  IntermediateTypeABranch,
  IntermediateTypeAForm,
} from '../../irreducible/type-a/intermediate/CatalogTypes.js';
import {
  intermediateTypeAPresentation,
  type IntermediateTypeAPresentationOptions,
} from '../../irreducible/type-a/intermediate/CentralPresentation.js';
import type { OrdinarySelectorOptions } from '../Types.js';
import { integer } from '../Exact.js';
import type { OrdinaryTypeAGroup, OrdinaryTypeAField, OrdinaryTypeARequest } from './Types.js';

/** Named series, central presentation or based root datum to resolve before choosing a field. */
export type OrdinaryTypeAInput =
  | OrdinaryTypeARequest
  | Parameters<typeof intermediateTypeAPresentation>[0];

// Odd field indices force characteristic two. A defect in the central
// attachment can also force a prime. Visit its finite power orbit modulo
// 2n without selecting a field or imposing a bound on the exponent.
export function* powerOrbit(
  modulus: number,
  p: number,
): Generator<{ power: number; exponent: 0 | 1 | 2 | 3 }, void, undefined> {
  const seen = new Set<string>();
  const period = BigInt(modulus);
  const prime = BigInt(p);
  let power = Number(prime % period);
  let exponent: 0 | 1 | 2 | 3 = 1;
  while (!seen.has(power + ',' + exponent)) {
    yield { power, exponent };
    seen.add(power + ',' + exponent);
    power = Number((BigInt(power) * prime) % period);
    exponent = ((exponent + 1) % 4) as 0 | 1 | 2 | 3;
  }
}

function attainable(modulus: number, step: number, index: number, p: number) {
  for (const { power } of powerOrbit(modulus, p)) {
    if (common(modulus, power - step) === index) {
      return true;
    }
  }
  return false;
}

function condition(d: IntermediateTypeABranch): OrdinaryTypeAField | undefined {
  const { dimension, step, fieldIndex: index, requiredPrimePart } = d;
  const modulus = 2 * dimension;
  let characteristic: 'odd' | number = 'odd';
  if (index % 2 === 1) {
    characteristic = 2;
  }
  if (requiredPrimePart > 1) {
    const p = finiteField(requiredPrimePart, 0).characteristic;
    if ((p === 2) !== (index % 2 === 1)) {
      return undefined;
    }
    characteristic = p;
  }
  if (characteristic !== 'odd' && !attainable(modulus, step, index, characteristic)) {
    return undefined;
  }
  return Object.freeze({
    kind: 'determinant',
    characteristic,
    modulus,
    step,
    index,
    requiredPrimePart,
  });
}

function catalog(input: OrdinaryTypeAInput, options?: IntermediateTypeAPresentationOptions) {
  if (!('kind' in input)) {
    return {
      kind: 'type-a' as const,
      catalog: intermediateTypeAPresentation(input, options).catalog,
    };
  }
  const { kind, dimension } = input;
  const budget = {
    ...(options?.maximumTerms !== undefined && { maximumTerms: options.maximumTerms }),
  };
  if (kind === 'type-a') {
    const { form, kernelOrder, frobenius, kernelCoordinates } = input;
    return {
      kind,
      catalog: intermediateTypeACatalog(dimension, form, {
        kernelOrder,
        ...budget,
        ...(kernelCoordinates !== undefined && {
          kernelCoordinates: kernelCoordinates.map(integer),
        }),
        ...(frobenius !== undefined && { frobenius }),
      }),
    };
  }
  let form: IntermediateTypeAForm = 'linear';
  if (kind === 'su' || kind === 'psu' || kind === 'pgu') {
    form = 'unitary';
  }
  let kernelOrder = 1;
  if (kind === 'pgl' || kind === 'pgu') {
    kernelOrder = dimension;
  }
  return { kind, catalog: intermediateTypeACatalog(dimension, form, { kernelOrder, ...budget }) };
}

function group(
  kind: OrdinaryTypeAGroup['kind'],
  branch: IntermediateTypeABranch,
): OrdinaryTypeAGroup {
  const { dimension, form, kernelOrder, kernelCoordinates, frobenius, fieldIndex } = branch;
  if (kind === 'type-a') {
    return Object.freeze({
      kind,
      dimension,
      form,
      kernelOrder,
      fieldIndex,
      kernelCoordinates: Object.freeze(kernelCoordinates.map(String)),
      frobenius,
    });
  }
  return Object.freeze({ kind, dimension, fieldIndex });
}

export function typeABranches(
  input: OrdinaryTypeAInput,
  options?: IntermediateTypeAPresentationOptions,
) {
  const { kind, catalog: data } = catalog(input, options);
  return data.fieldIndices.flatMap((index) => {
    const branch = data.branch(index);
    const field = condition(branch);
    if (field === undefined) {
      return [];
    }
    return [{ group: group(kind, branch), field }];
  });
}

export function resolveTypeA(input: OrdinaryTypeAGroup, limits?: OrdinarySelectorOptions) {
  const { kind, catalog: data } = catalog(input, limits);
  const branch = data.branch(input.fieldIndex);
  const field = condition(branch);
  if (field === undefined) {
    throw new RangeError('No prime power satisfies this determinant branch and central action');
  }
  return { group: group(kind, branch), field, branch };
}
