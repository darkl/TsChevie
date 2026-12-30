import type { SpinSelectionDomain } from './spin/Types.js';
import type { OrdinaryOrthogonalClass, OrdinaryOrthogonalDual } from './orthogonal/Types.js';
import type { OrdinarySymplecticClass, OrdinarySymplecticDual } from './symplectic/Types.js';
import type { OrdinaryCentralPoint, OrdinaryTypeADomain } from './type-a/Types.js';
import type {
  OrdinaryFamily,
  OrdinaryPage,
  OrdinaryPageRequest,
  OrdinaryPoint,
  OrdinaryPolynomial,
} from './Types.js';
import { integer, readPoint, type NativePoint } from './Exact.js';
import { multiplicity } from './Multiplicity.js';
import type { OrdinaryField } from './Types.js';
import { phasePages } from './Paging.js';

/** A chart of the compressed determinant spectrum. All indices start at zero.
 * A free pivot in degree > 1 is the residual coordinate on the signed norm kernel. */
export interface OrdinaryDeterminantParameters {
  readonly kind: 'determinant';
  readonly domain: OrdinaryTypeADomain;
  readonly method: 'common-twist' | 'determinant';
  readonly pivot: number;
  readonly free: readonly number[];
  readonly weights: readonly number[];
  /** In a determinant chart the pivot has gcd(weight,(q−step)/divisor) possible roots. */
  readonly roots?: { readonly weight: number; readonly divisor: number };
  /** Modulus of the determinant or scalar equation. */
  readonly modulus: OrdinaryPolynomial;
  /** Product of the roots in the compressed spectrum, apart from the weighted norms. */
  readonly sign: 1 | -1;
  readonly target:
    | { readonly exponent: number; readonly obstruction: number }
    | {
        readonly scalar: 'negative-weight';
        readonly centralTrivial: boolean;
        readonly extension: 'derived' | 'select' | 'zero';
      };
  /** Cyclic exponent added per unit determinant twist, or per unit scalar on columns. */
  readonly normStrides: readonly OrdinaryPolynomial[];
  readonly interchangeable: readonly (readonly number[])[];
  readonly inversion: boolean;
  /** Extra single-parameter exclusions x^d != 1. The exact orbit conditions always apply. */
  readonly excludePowers: readonly number[];
  readonly exclusions: readonly ('short-period' | 'intersecting-orbits' | 'larger-stabilizer')[];
  /** In native primary order. Apply signed Frobenius to the whole shifted turn. */
  readonly expansion: readonly {
    readonly slot: number;
    readonly copy: number;
    readonly period: number;
    readonly name: string;
    readonly step: 1 | -1;
    readonly rotation: number;
    readonly shift: string;
    readonly slope: OrdinaryPolynomial;
    readonly stride: OrdinaryPolynomial;
  }[];
}

/** The native chart is retained for families without an independent cyclic parametrization. */
export type OrdinaryParameters =
  | OrdinaryDeterminantParameters
  | {
      readonly kind: 'four-sets';
      readonly domain: SpinSelectionDomain;
      readonly names: readonly string[];
      readonly free: readonly number[];
      readonly inverse: 'mu/x';
      readonly negation: true;
    }
  | {
      readonly kind: 'similitude';
      readonly domain: OrdinarySymplecticClass;
      readonly free: readonly number[];
      readonly names: readonly string[];
      readonly interchangeable: readonly (readonly number[])[];
      /** rho^q = step*rho and mu = rho^power. Root digits range from 0 to (q-1)/divisor, exclusive. */
      readonly multiplier: {
        readonly choice: 'root' | 'normalized' | 'one';
        readonly power: 2;
        readonly step: 1 | -1;
        readonly divisor: number;
      };
      readonly inverse: 'mu/x';
      readonly exclusions: readonly (
        | 'short-period'
        | 'intersecting-orbits'
        | 'fixed-root'
        | 'wrong-stabilizer'
      )[];
    }
  | {
      readonly kind: 'reciprocal-dual';
      /** Regular Spin at two. The last two digits use this central point action. */
      readonly centralFrobenius?: readonly (readonly number[])[];
      readonly domain: OrdinarySymplecticDual | OrdinaryOrthogonalDual;
      readonly free: readonly number[];
      readonly names: readonly string[];
      readonly interchangeable: readonly (readonly number[])[];
      readonly inversion: true;
    }
  | {
      readonly kind: 'orthogonal-orbits';
      /** Regular Spin at two. The last two digits use this central point action. */
      readonly centralFrobenius?: readonly (readonly number[])[];
      readonly domain: OrdinaryOrthogonalClass;
      readonly names: readonly string[];
      readonly free: readonly number[];
      readonly interchangeable: readonly (readonly number[])[];
      readonly inverse: 'mu/x' | '1/x';
      readonly scalar: 'root' | 'normalized' | 'one';
      readonly periodDivisor: 1 | 2;
      readonly frobeniusSign: 1 | -1;
    }
  | { readonly kind: 'torus-orbits'; readonly coordinates: 'residues' | 'lattice' }
  | { readonly kind: 'smith-digits'; readonly domain: OrdinaryFamily['domain'] }
  | {
      readonly kind: 'native';
      readonly domain: OrdinaryFamily['domain'];
      readonly inputs: OrdinaryFamily['inputs'];
    }
  | {
      readonly kind: 'orbits';
      readonly step: 1 | -1;
      readonly reciprocal: boolean;
      /** Optional last scalar slot on the odd orthogonal direct product. */
      readonly scalar?: number;
      readonly free: readonly number[];
      readonly interchangeable: readonly (readonly number[])[];
    };

/** In free slot order. For a nonprimitive determinant equation root indexes the distinct solutions.
 * Central choices are in the basis of the family, including the extension when requested. */
export interface OrdinaryParameterValues {
  readonly values: readonly (number | string)[];
  readonly root?: number;
  /** Index of the chosen central component, before normalizer reduction. */
  readonly chart?: number;
  readonly central?: OrdinaryCentralPoint;
}

/** Complete canonical half of an ordinary specialization. Merge the two central records when pairing. */
export interface OrdinaryFamilyPoint {
  readonly id: string;
  readonly key: string;
  readonly parameters: OrdinaryParameterValues;
  readonly point: OrdinaryPoint;
  /** Ambient turns, with the correcting scalar or the full scalar weight. */
  readonly expanded?: {
    readonly turns: readonly string[];
    readonly scalar?: string;
    readonly scalarWeight?: string;
  };
}

type Value = Omit<OrdinaryFamilyPoint, 'id' | 'key'>;
export interface ParameterModel {
  describe(): OrdinaryParameters;
  points(q: bigint): Iterable<Value, void, undefined>;
  fromPoint(point: NativePoint, chart?: number): Value;
  fromParameters(q: bigint, input: OrdinaryParameterValues): Value;
}

export function interchangeable(labels: readonly string[]): number[][] {
  const groups = new Map<string, number[]>();
  for (const [i, label] of labels.entries()) {
    const peers = groups.get(label) ?? [];
    peers.push(i);
    groups.set(label, peers);
  }
  return [...groups.values()].filter((g) => g.length > 1);
}

function record(id: string, value: Value): OrdinaryFamilyPoint {
  return { id, ...value, key: id + '#' + encodeURIComponent(JSON.stringify(value.point)) };
}

/** Bind a provider without exposing the native family instances in worker messages. */
export function parameterMethods(
  field: OrdinaryField,
  lookup: (id: string) => { family: OrdinaryFamily; model?: ParameterModel },
) {
  let previous:
    | { id: string; q: bigint; read: (p: OrdinaryPageRequest) => OrdinaryPage<OrdinaryFamilyPoint> }
    | undefined;
  function checked(id: string, size: number | string) {
    const { family, model } = lookup(id);
    if (model === undefined) {
      throw new RangeError('Fixed-field points unavailable for ' + family.domain.kind);
    }
    const count = multiplicity(field, family, size);
    return { family, model, q: integer(size), count };
  }
  function fromPoint(id: string, point: OrdinaryPoint): OrdinaryFamilyPoint {
    const { family, model } = checked(id, point.fieldSize);
    const empty = { ...family, inputs: [] };
    const { central } = point;
    const row = family.side === 'character';
    if (
      (row && (central?.torus !== undefined || central?.digits !== undefined)) ||
      (!row && (central?.weight !== undefined || central?.extension !== undefined))
    ) {
      throw new RangeError('Unexpected central input on this side');
    }
    let parsed: NativePoint;
    if (row) {
      parsed = readPoint(point, family, empty);
    } else {
      parsed = readPoint(point, empty, family);
    }
    let chart = point.classChart;
    if (row) {
      chart = point.characterChart;
    }
    if (
      (row && point.classChart !== undefined) ||
      (!row && point.characterChart !== undefined) ||
      (chart !== undefined && !('charts' in family.domain))
    ) {
      throw new RangeError('Unexpected chart on this side');
    }
    return record(id, model.fromPoint(parsed, chart));
  }
  return {
    family(id: string) {
      return structuredClone(lookup(id).family);
    },
    parameters(id: string): OrdinaryParameters {
      const { family, model } = lookup(id);
      return structuredClone(
        model?.describe() ?? { kind: 'native', domain: family.domain, inputs: family.inputs },
      );
    },
    fromPoint,
    fromParameters(id: string, size: number | string, input: OrdinaryParameterValues) {
      const { family, model, q } = checked(id, size);
      if (input.chart !== undefined && !('charts' in family.domain)) {
        throw new RangeError('Unexpected chart');
      }
      return record(id, model.fromParameters(q, input));
    },
    points(id: string, size: number | string, page: OrdinaryPageRequest = {}) {
      const { model, q, count } = checked(id, size);
      if (previous?.id !== id || previous.q !== q) {
        const stream = {
          *[Symbol.iterator](): Generator<Value, void, undefined> {
            if (count !== '0') {
              yield* model.points(q);
            }
          },
        };
        previous = { id, q, read: phasePages(stream, (x) => record(id, x)) };
      }
      return structuredClone(previous.read(page));
    },
    replay(key: string): OrdinaryFamilyPoint {
      const at = key.lastIndexOf('#');
      try {
        const data: unknown = JSON.parse(decodeURIComponent(key.slice(at + 1)));
        if (at > 0 && typeof data === 'object' && data !== null && 'fieldSize' in data) {
          const result = fromPoint(key.slice(0, at), data as OrdinaryPoint);
          if (result.key === key) {
            return result;
          }
        }
      } catch {
        // A key must be a canonical result of the validator for this selector.
      }
      throw new RangeError('Invalid ordinary point key');
    },
  };
}
