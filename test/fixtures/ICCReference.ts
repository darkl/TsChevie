import type { UnipotentClass } from '../../src/index.js';
import type { CanonicalTerm } from './canonical.ts';

/** Root-datum constructor fields used by independent ICC fixture factories. */
export interface NamedDatumSpec {
  readonly family: string;
  readonly parameters: readonly number[];
}

export type ICCClassField = keyof UnipotentClass;
export type ICCClassValue = UnipotentClass[ICCClassField];
export type ICCClassRecord = Partial<UnipotentClass>;
export type ExactPolynomialMatrix = readonly (readonly (readonly CanonicalTerm[])[])[];

/** Common exact ICC transition/pairing contract after selecting one Springer series. */
export interface ICCReference {
  readonly family: string;
  readonly parameters?: readonly number[];
  readonly characteristic: number;
  readonly series: number;
  readonly rootRank: number;
  readonly simpleRoots: readonly (readonly number[])[];
  readonly simpleCoroots: readonly (readonly number[])[];
  readonly F: readonly (readonly number[])[];
  readonly geometricClasses: readonly ICCClassRecord[];
  readonly classPartitions: readonly (readonly number[])[];
  readonly relativeRank: number;
  readonly relativeCartan: readonly (readonly number[])[];
  readonly levi: readonly number[];
  readonly localSystems: readonly (readonly number[])[];
  readonly dimBu: readonly number[];
  readonly blocks: readonly (readonly number[])[];
  readonly rowNames: readonly string[];
  readonly columnNames: readonly string[];
  readonly scalar: ExactPolynomialMatrix;
  readonly L: ExactPolynomialMatrix;
  readonly omega: ExactPolynomialMatrix;
  readonly specializations: readonly {
    readonly fieldSize: number;
    readonly scalar: readonly (readonly string[])[];
    readonly L: readonly (readonly string[])[];
    readonly omega: readonly (readonly string[])[];
  }[];
}

/** Project exactly the geometric fields recorded by a given oracle inventory. */
export function projectClass(
  record: ICCClassRecord,
  fields: readonly ICCClassField[],
): Record<string, ICCClassValue> {
  return Object.fromEntries<ICCClassValue>(
    fields.map((key): [string, ICCClassValue] => [key, record[key]]),
  );
}
