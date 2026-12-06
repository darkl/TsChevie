import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Matrix, ValuePolynomial } from 'tschevie';

/** JSON input is narrowed before the live oracle's mathematical fields are read. */
type Input = null | boolean | number | string | Input[] | { [key: string]: Input };
function valid(value: unknown): value is Input {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return true;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (Array.isArray(value)) {
    return value.every((x: unknown) => valid(x));
  }
  if (typeof value === 'object') {
    const entries: unknown[] = Object.values(value);
    return entries.every((x) => valid(x));
  }
  return false;
}
function parse(text: string): Input {
  const value: unknown = JSON.parse(text);
  assert(valid(value));
  return value;
}
function array(value: Input | undefined): Input[] {
  assert(Array.isArray(value));
  return value;
}
function record(value: Input | undefined): { [key: string]: Input } {
  assert(value !== null && typeof value === 'object' && !Array.isArray(value));
  return value;
}
function text(value: Input | undefined): string {
  assert(typeof value === 'string');
  return value;
}
function number(value: Input | undefined): number {
  assert(typeof value === 'number' && Number.isSafeInteger(value));
  return value;
}
function boolean(value: Input | undefined): boolean {
  assert(typeof value === 'boolean');
  return value;
}
function numbers(value: Input | undefined): number[] {
  return array(value).map(number);
}
function strings(value: Input | undefined): string[] {
  return array(value).map(text);
}
function matrix(value: Input | undefined): number[][] {
  return array(value).map(numbers);
}
function stringMatrix(value: Input | undefined): string[][] {
  return array(value).map(strings);
}
function rows(path: string): Input[] {
  return array(parse(readFileSync(path, 'utf8')));
}

export type DatumSpec =
  | readonly ['coxgroup', string, number, boolean]
  | readonly ['rootdatum', string, ...number[]]
  | readonly ['torus', number | Matrix]
  | readonly ['matrix', Matrix, Matrix]
  | readonly ['product', ...DatumSpec[]]
  | readonly ['intermediate', DatumSpec, number | readonly number[]];
function specification(value: Input | undefined): DatumSpec {
  const parts = array(value),
    operation = text(parts[0]);
  if (operation === 'coxgroup') {
    assert.equal(parts.length, 4);
    return ['coxgroup', text(parts[1]), number(parts[2]), boolean(parts[3])];
  }
  if (operation === 'rootdatum') {
    return ['rootdatum', text(parts[1]), ...parts.slice(2).map(number)];
  }
  if (operation === 'torus') {
    const rank = parts[1];
    if (typeof rank === 'number') {
      return ['torus', number(rank)];
    }
    return ['torus', matrix(rank)];
  }
  if (operation === 'matrix') {
    return ['matrix', matrix(parts[1]), matrix(parts[2])];
  }
  if (operation === 'product') {
    return ['product', ...parts.slice(1).map(specification)];
  }
  assert.equal(operation, 'intermediate');
  const index = parts[2];
  if (typeof index === 'number') {
    return ['intermediate', specification(parts[1]), number(index)];
  }
  return ['intermediate', specification(parts[1]), numbers(index)];
}
interface Quotient {
  readonly freeRank: number;
  readonly torsion: readonly string[];
}
export interface DerivedOracle {
  readonly rank: number;
  readonly semisimpleRank: number;
  readonly simpleroots: Matrix;
  readonly simplecoroots: Matrix;
  readonly cartan: Matrix;
  readonly weights: readonly (readonly string[])[];
  readonly coweights: readonly (readonly string[])[];
  readonly rootQuotient: Quotient;
  readonly corootQuotient: Quotient;
}
export interface RootOracle extends DerivedOracle {
  readonly spec: DatumSpec;
  readonly label: string;
  readonly roots: Matrix;
  readonly coroots: Matrix;
  readonly rootdec: Matrix;
  readonly reflectionMatrices: readonly Matrix[];
  readonly generators: Matrix;
  readonly degrees: readonly number[];
  readonly centralCharacters: Matrix;
  readonly centralCocharacters: Matrix;
  readonly derived: DerivedOracle;
  readonly F?: Matrix;
  readonly phi?: readonly number[];
  readonly frobenius?: readonly number[];
  readonly centralXAction?: Matrix;
  readonly centralYAction?: Matrix;
}
function quotient(value: Input | undefined): Quotient {
  const row = record(value);
  return { freeRank: number(row.freeRank), torsion: strings(row.torsion) };
}
function basic(value: Input | undefined): DerivedOracle {
  const row = record(value);
  return {
    rank: number(row.rank),
    semisimpleRank: number(row.semisimpleRank),
    simpleroots: matrix(row.simpleroots),
    simplecoroots: matrix(row.simplecoroots),
    cartan: matrix(row.cartan),
    weights: stringMatrix(row.weights),
    coweights: stringMatrix(row.coweights),
    rootQuotient: quotient(row.rootQuotient),
    corootQuotient: quotient(row.corootQuotient),
  };
}
/** Decode complete paired root data and the optional full Frobenius action. */
export function readRootOracle(path: string): RootOracle[] {
  return rows(path).map((value) => {
    const row = record(value);
    const result: RootOracle = {
      ...basic(value),
      spec: specification(row.spec),
      label: text(row.label),
      roots: matrix(row.roots),
      coroots: matrix(row.coroots),
      rootdec: matrix(row.rootdec),
      reflectionMatrices: array(row.reflectionMatrices).map(matrix),
      generators: matrix(row.generators),
      degrees: numbers(row.degrees),
      centralCharacters: matrix(row.centralCharacters),
      centralCocharacters: matrix(row.centralCocharacters),
      derived: basic(row.derived),
    };
    if (row.F !== undefined) {
      return {
        ...result,
        F: matrix(row.F),
        phi: numbers(row.phi),
        frobenius: numbers(row.frobenius),
        centralXAction: matrix(row.centralXAction),
        centralYAction: matrix(row.centralYAction),
      };
    }
    return result;
  });
}
export interface RawPolynomial<C> {
  readonly valuation: number;
  readonly coefficients: readonly C[];
}
export interface CubicCoordinate {
  readonly a: string;
  readonly b: string;
}
export type RawValue<C> = C | RawPolynomial<C>;
interface Values<C> {
  readonly fieldSize: string;
  readonly green: readonly (readonly RawValue<C>[])[];
  readonly unipotent: readonly (readonly RawValue<C>[])[];
  readonly classSizes: readonly RawValue<C>[];
}
export interface TypeAOracle extends Values<string> {
  readonly family: 'gl' | 'pgl';
  readonly dimension: number;
  readonly classPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly dimBu: readonly number[];
}
export interface BCOracle extends Values<string> {
  readonly family: 'pso' | 'psp' | 'csp';
  readonly dimension: number;
  readonly classPartitions: Matrix;
  readonly dimBu: readonly number[];
  readonly rationalClasses: Matrix;
  readonly classNames: readonly string[];
  readonly componentGroupOrders: readonly number[];
  readonly unipotentSymbols: readonly Matrix[];
}
interface G2Metadata {
  readonly characteristic: number;
  readonly classes: Matrix;
  readonly columnNames: readonly string[];
  readonly geometricClasses: readonly {
    readonly name: string;
    readonly dimension: number;
    readonly dimBu: number;
    readonly componentGroupOrder: number;
  }[];
  readonly springerSeries: readonly {
    readonly relativeRank: number;
    readonly localSystems: Matrix;
  }[];
}
export interface G2Oracle extends Values<string>, G2Metadata {
  readonly qMod3: 1 | 2;
  readonly weylClassNames: readonly string[];
  readonly fourierRows?: Matrix;
  readonly normalization?: string;
}
export interface G2CubicOracle extends Values<CubicCoordinate>, G2Metadata {
  readonly basis: readonly string[];
  readonly relation: string;
}
function coordinate(value: Input | undefined): CubicCoordinate {
  const row = record(value);
  return { a: text(row.a), b: text(row.b) };
}
function rawPolynomial<C>(
  value: Input | undefined,
  scalar: (value: Input | undefined) => C,
): RawPolynomial<C> {
  const row = record(value);
  return { valuation: number(row.valuation), coefficients: array(row.coefficients).map(scalar) };
}
function values<C>(
  row: { [key: string]: Input },
  scalar: (value: Input | undefined) => C,
): Values<C> {
  const symbolic = row.fieldSize === 'symbolic';
  const cell = (value: Input | undefined): RawValue<C> => {
    if (symbolic) {
      return rawPolynomial(value, scalar);
    }
    return scalar(value);
  };
  const table = (value: Input | undefined): RawValue<C>[][] =>
    array(value).map((row) => array(row).map(cell));
  return {
    fieldSize: text(row.fieldSize),
    green: table(row.green),
    unipotent: table(row.unipotent),
    classSizes: array(row.classSizes).map(cell),
  };
}
function g2Metadata(row: { [key: string]: Input }): G2Metadata {
  return {
    characteristic: number(row.characteristic),
    classes: matrix(row.classes),
    columnNames: strings(row.columnNames),
    geometricClasses: array(row.geometricClasses).map((value) => {
      const c = record(value);
      return {
        name: text(c.name),
        dimension: number(c.dimension),
        dimBu: number(c.dimBu),
        componentGroupOrder: number(c.componentGroupOrder),
      };
    }),
    springerSeries: array(row.springerSeries).map((value) => {
      const s = record(value);
      return { relativeRank: number(s.relativeRank), localSystems: matrix(s.localSystems) };
    }),
  };
}
/** Decode dense rational type-A output from the explicit live parity job. */
export function readTypeAOracle(path: string): TypeAOracle[] {
  return rows(path).map((value) => {
    const row = record(value);
    return {
      ...values(row, text),
      family: aFamily(row.family),
      dimension: number(row.dimension),
      classPartitions: matrix(row.classPartitions),
      torusPartitions: matrix(row.torusPartitions),
      characterPartitions: matrix(row.characterPartitions),
      dimBu: numbers(row.dimBu),
    };
  });
}
/** Decode split B/C rows without discarding their symbol and rational-class labels. */
export function readBCOracle(path: string): BCOracle[] {
  return rows(path).map((value) => {
    const row = record(value);
    return {
      ...values(row, text),
      family: bcFamily(row.family),
      dimension: number(row.dimension),
      classPartitions: matrix(row.classPartitions),
      dimBu: numbers(row.dimBu),
      rationalClasses: matrix(row.rationalClasses),
      classNames: strings(row.classNames),
      componentGroupOrders: numbers(row.componentGroupOrders),
      unipotentSymbols: array(row.unipotentSymbols).map(matrix),
    };
  });
}
/** Decode rational G2 rows, retaining the q modulo 3 branch. */
export function readG2Oracle(path: string): G2Oracle[] {
  return rows(path).map((value) => {
    const row = record(value);
    const residue = number(row.qMod3);
    assert(residue === 1 || residue === 2);
    const result: G2Oracle = {
      ...values(row, text),
      ...g2Metadata(row),
      qMod3: residue,
      weylClassNames: strings(row.weylClassNames),
    };
    if (row.fourierRows !== undefined) {
      return {
        ...result,
        fourierRows: matrix(row.fourierRows),
        normalization: text(row.normalization),
      };
    }
    return result;
  });
}
/** Decode characteristic-three rows in the exact basis (1,zeta3). */
export function readG2CubicOracle(path: string): G2CubicOracle[] {
  return rows(path).map((value) => {
    const row = record(value);
    return {
      ...values(row, coordinate),
      ...g2Metadata(row),
      basis: strings(row.basis),
      relation: text(row.relation),
    };
  });
}
/** Require a symbolic cell before independent Horner evaluation of its coefficients. */
export function requirePolynomial<C extends string | CubicCoordinate>(
  value: RawValue<C>,
): RawPolynomial<C> {
  assert(typeof value === 'object' && 'coefficients' in value);
  return value;
}
/** Normalize a public rational symbolic or numeric cell for literal live-output comparison. */
export function printRational(
  value: ValuePolynomial | bigint,
  symbolic: boolean,
): ReturnType<ValuePolynomial['toJSON']> | string {
  if (symbolic) {
    assert(typeof value !== 'bigint');
    return value.toJSON();
  }
  return String(value);
}
interface ScalarArithmetic {
  readonly kind: 'scalar';
  readonly x: CubicCoordinate;
  readonly y: CubicCoordinate;
  readonly sum: CubicCoordinate;
  readonly difference: CubicCoordinate;
  readonly product: CubicCoordinate;
  readonly conjugate: CubicCoordinate;
  readonly norm: CubicCoordinate;
  readonly power: CubicCoordinate;
  readonly quotient?: CubicCoordinate;
  readonly inversePower?: CubicCoordinate;
}
interface PolynomialArithmetic {
  readonly kind: 'polynomial';
  readonly x: RawPolynomial<CubicCoordinate>;
  readonly y: RawPolynomial<CubicCoordinate>;
  readonly sum: RawPolynomial<CubicCoordinate>;
  readonly difference: RawPolynomial<CubicCoordinate>;
  readonly product: RawPolynomial<CubicCoordinate>;
  readonly conjugate: RawPolynomial<CubicCoordinate>;
  readonly quotient: RawPolynomial<CubicCoordinate>;
  readonly power: RawPolynomial<CubicCoordinate>;
  readonly point: string;
  readonly evaluation: CubicCoordinate;
}
/** Decode exact cyclotomic arithmetic operations from the separate live oracle job. */
export function readCubicArithmetic(path: string): (ScalarArithmetic | PolynomialArithmetic)[] {
  return rows(path).map((value) => {
    const row = record(value);
    if (row.kind === 'scalar') {
      const result: ScalarArithmetic = {
        kind: 'scalar',
        x: coordinate(row.x),
        y: coordinate(row.y),
        sum: coordinate(row.sum),
        difference: coordinate(row.difference),
        product: coordinate(row.product),
        conjugate: coordinate(row.conjugate),
        norm: coordinate(row.norm),
        power: coordinate(row.power),
      };
      return {
        ...result,
        ...(row.quotient === undefined ? {} : { quotient: coordinate(row.quotient) }),
        ...(row.inversePower === undefined ? {} : { inversePower: coordinate(row.inversePower) }),
      };
    }
    assert.equal(row.kind, 'polynomial');
    const p = (v: Input | undefined): RawPolynomial<CubicCoordinate> =>
      rawPolynomial(v, coordinate);
    return {
      kind: 'polynomial',
      x: p(row.x),
      y: p(row.y),
      sum: p(row.sum),
      difference: p(row.difference),
      product: p(row.product),
      conjugate: p(row.conjugate),
      quotient: p(row.quotient),
      power: p(row.power),
      point: text(row.point),
      evaluation: coordinate(row.evaluation),
    };
  });
}

function aFamily(value: Input | undefined): 'gl' | 'pgl' {
  assert(value === 'gl' || value === 'pgl');
  return value;
}
function bcFamily(value: Input | undefined): 'pso' | 'psp' | 'csp' {
  assert(value === 'pso' || value === 'psp' || value === 'csp');
  return value;
}
