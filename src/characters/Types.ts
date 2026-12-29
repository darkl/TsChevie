import type { CyclotomicNumber, CyclotomicNumberInput } from '../algebra/CyclotomicNumber.js';

/** Reserve logical work before a scan, allocation or batch of exact operations. */
export type Charge = (cost: bigint) => void;

/** An exact zero-based position or the exact label on the requested axis. */
export type OrdinaryTableIndex = number | bigint | string;

/** One conjugacy class in the order of the input columns. */
export interface OrdinaryClassColumn {
  readonly index: bigint;
  readonly label: string;
  /** Order of an element of the class. */
  readonly order: bigint;
  readonly centralizer: bigint;
  readonly classSize: bigint;
}

/** One irreducible in the order of the input rows. */
export interface OrdinaryCharacterRow {
  readonly index: bigint;
  readonly label: string;
  readonly degree: bigint;
}

/** Supply a centralizer order or a class size, or both for a cross-check. */
export type OrdinaryClassInput = {
  readonly label: string;
  readonly order: number | bigint;
} & (
  | { readonly centralizer: number | bigint; readonly classSize?: number | bigint }
  | { readonly classSize: number | bigint; readonly centralizer?: number | bigint }
);

/** A proposed irreducible row evaluated on every column in the supplied order. */
export interface OrdinaryCharacterInput {
  readonly label: string;
  /** Optional independent check against the value on the order-one class. */
  readonly degree?: number | bigint;
  readonly values: readonly CyclotomicNumberInput[];
}

/** A complete class map for one integer exponent, in the original column order. */
export interface OrdinaryPowerInput {
  readonly exponent: number | bigint;
  readonly images: readonly OrdinaryTableIndex[];
}

/** Ordinary data of a finite group. Supply all classes and any subset of the irreducibles. */
export interface OrdinaryCharacterTableInput {
  readonly name?: string;
  readonly order: number | bigint;
  readonly columns: readonly OrdinaryClassInput[];
  readonly rows: readonly OrdinaryCharacterInput[];
  readonly powerMaps?: readonly OrdinaryPowerInput[];
}

/** Exact Fourier coordinate against a supplied irreducible. */
export interface OrdinaryCoefficient extends OrdinaryCharacterRow {
  readonly multiplicity: CyclotomicNumber;
}

/** Nonzero signed integral multiplicity in a verified expansion. */
export interface OrdinaryConstituent extends OrdinaryCharacterRow {
  readonly multiplicity: bigint;
}

/** Exact class function on one ordered set of classes. */
export interface OrdinaryClassFunction {
  readonly table: OrdinaryCharacterTable;
  /** Value on the identity, which can lie in any column. */
  readonly degree: CyclotomicNumber;
  readonly values: readonly CyclotomicNumber[];
  /** Look up one value by class label or column index. */
  value(column: OrdinaryTableIndex): CyclotomicNumber;
  /** Add pointwise on the same table. */
  add(other: OrdinaryClassFunction): OrdinaryClassFunction;
  /** Subtract pointwise on the same table. */
  sub(other: OrdinaryClassFunction): OrdinaryClassFunction;
  /** Multiply by an exact scalar. */
  scale(scalar: CyclotomicNumberInput): OrdinaryClassFunction;
  /** Pointwise product, corresponding to tensor product of representations. */
  tensor(other: OrdinaryClassFunction): OrdinaryClassFunction;
  /** Complex conjugation preserving column positions. */
  conjugate(): OrdinaryClassFunction;
  /** Hermitian pairing linear in this function and conjugate linear in the other. */
  scalarProduct(other: OrdinaryClassFunction): CyclotomicNumber;
  /** One Fourier coordinate, possibly nonintegral or nonreal. */
  multiplicity(row: OrdinaryTableIndex): CyclotomicNumber;
  /** Nonzero coordinates of the projection onto the supplied rows in row order. */
  coefficients(): readonly OrdinaryCoefficient[];
  /** Exact virtual-character expansion. Reject nonintegral coordinates or
   * a nonzero residual outside the span of the supplied irreducibles. */
  decompose(): readonly OrdinaryConstituent[];
}

/** Finite table with separate character and class axes in the supplied order. */
export interface OrdinaryCharacterTable {
  readonly name: string | undefined;
  readonly order: bigint;
  readonly rowCount: bigint;
  readonly classCount: bigint;
  /** Zero-based position of the unique order-one class. */
  readonly identity: bigint;
  /** The checked rows span the supplied class functions. This tests basis
   * completeness conditional on the supplied data. */
  readonly isComplete: boolean;
  /** Explicitly supplied exponents before reduction modulo element orders. */
  readonly powerExponents: readonly bigint[];
  /** Select one character by label or index. */
  row(index: OrdinaryTableIndex): OrdinaryCharacterRow;
  /** Select one conjugacy class by label or index. */
  column(index: OrdinaryTableIndex): OrdinaryClassColumn;
  /** Iterate character metadata in the original order. */
  rows(): Generator<OrdinaryCharacterRow, void, undefined>;
  /** Iterate class metadata in the original order. */
  columns(): Generator<OrdinaryClassColumn, void, undefined>;
  /** Entry on a character row and class column, in that order. */
  value(row: OrdinaryTableIndex, column: OrdinaryTableIndex): CyclotomicNumber;
  /** Select an input irreducible as a class function. */
  character(row: OrdinaryTableIndex): OrdinaryClassFunction;
  /** Construct a constant function. */
  constant(value: CyclotomicNumberInput): OrdinaryClassFunction;
  /** Snapshot a dense vector of exact values in column order. */
  classFunction(values: readonly CyclotomicNumberInput[]): OrdinaryClassFunction;
  /** Supplied or uniquely determined coprime power, including elementary
   * powers zero and one. Unknown or ambiguous images give undefined. */
  knownPower(column: OrdinaryTableIndex, exponent: number | bigint): bigint | undefined;
  /** Determine one power or throw RangeError when more data are required. */
  power(column: OrdinaryTableIndex, exponent: number | bigint): bigint;
  /** Return the entire power map, rejecting any undetermined entry. */
  powerMap(exponent: number | bigint): readonly bigint[];
}

/** Checked class images for a supplied subgroup inclusion. Compatibility
 * checks are necessary conditions and cannot prove existence of an embedding. */
export interface OrdinaryClassFusion {
  readonly source: OrdinaryCharacterTable;
  readonly target: OrdinaryCharacterTable;
  readonly subgroupIndex: bigint;
  readonly images: readonly bigint[];
  /** Target column corresponding to a source column. */
  image(sourceClass: OrdinaryTableIndex): bigint;
  /** Source columns above a target class, in native order. */
  preimages(targetClass: OrdinaryTableIndex): readonly bigint[];
  /** Pull back a target function to the subgroup. */
  restrict(value: OrdinaryClassFunction): OrdinaryClassFunction;
  /** Apply the centralizer-weighted adjoint to a source function. */
  induce(value: OrdinaryClassFunction): OrdinaryClassFunction;
  /** Multiplicity of the target row in induction of the source row. */
  inductionCoefficient(sourceRow: OrdinaryTableIndex, targetRow: OrdinaryTableIndex): bigint;
}

/** One fixed target, an allowed list of targets, or a free source column. */
export type OrdinaryMapChoice = OrdinaryTableIndex | readonly OrdinaryTableIndex[] | undefined;

/** One image constraint on a subgroup fusion. */
export type OrdinaryFusionChoice = OrdinaryMapChoice;

/** Independent nonnegative limits for a finite table search. */
export interface OrdinaryMapLimits {
  /** Maximum states visited, including the initial domains. Defaults to 10,000. */
  readonly maxNodes?: number | bigint;
  /** Maximum number of retained compatible maps. Defaults to 128. */
  readonly maxResults?: number | bigint;
  /** Logical work units for initialization, filtering and exact final checks. Defaults to 1,000,000. */
  readonly maxWork?: number | bigint;
}

/** Progress of a bounded table search, independent of character-row completeness. */
export interface OrdinaryMapSearchReport {
  /** True exactly when the entire constrained search finished. */
  readonly complete: boolean;
  /** Bound which interrupted the search, or undefined on completion. */
  readonly limit: 'maxNodes' | 'maxResults' | 'maxWork' | undefined;
  /** Visited search states, including rejected states. */
  readonly nodes: bigint;
  /** Charged logical work units. */
  readonly work: bigint;
}

/** Finite bounds and optional image constraints for the supplied table axes. */
export interface OrdinaryFusionSearchOptions extends OrdinaryMapLimits {
  /** One entry per source class. A list gives alternatives, an empty list forbids all. */
  readonly partial?: readonly OrdinaryFusionChoice[];
}

/** Table-compatible candidates in deterministic search order. Even a complete
 * list gives necessary conditions only and carries no embedding certificate. */
export interface OrdinaryFusionSearchResult extends OrdinaryMapSearchReport {
  readonly fusions: readonly OrdinaryClassFusion[];
}

/** Bounds and optional image constraints in the original class order. */
export interface OrdinaryPowerSearchOptions extends OrdinaryMapLimits {
  /** One fixed image, list of alternatives or undefined per class. */
  readonly partial?: readonly OrdinaryMapChoice[];
}

/** Images witnessed by the search, in native target order. Only a completed
 * search with at least one candidate may report a forced image. */
export interface OrdinaryPowerEntry {
  readonly status: 'forced' | 'ambiguous' | 'inconsistent' | 'incomplete';
  readonly images: readonly bigint[];
  readonly forced: bigint | undefined;
}

/** All retained candidates for one prime exponent. Uniqueness is conditional
 * on the supplied data and the existence of an underlying group. */
export interface OrdinaryPowerSearchResult extends OrdinaryMapSearchReport {
  readonly exponent: bigint;
  readonly status: 'unique' | 'ambiguous' | 'inconsistent' | 'incomplete';
  /** Whole correlated maps in input class order, with zero-based column indices. */
  readonly maps: readonly (readonly bigint[])[];
  /** Summarize one column over the verified maps without modifying the table. */
  entry(column: OrdinaryTableIndex): OrdinaryPowerEntry;
}

/** Finite output and work limits for restriction to a cyclic subgroup. */
export interface OrdinaryCyclicOptions {
  /** Maximum order of the generator. Defaults to 65,536. */
  readonly maxOrder?: number | bigint;
  /** Logical work bound for construction and separately for materializing
   * the full trace vector. Defaults to 4,000,000. */
  readonly maxWork?: number | bigint;
}

/** Bounds for one Schur functor evaluation on a supplied ordinary table. */
export interface OrdinarySchurOptions extends OrdinaryCyclicOptions {
  /** One shared bound for validation, trace resolution and polynomial
   * operations across all requested columns. Defaults to 4,000,000. */
  readonly maxWork?: number | bigint;
  /** Maximum partition size, including symmetric and exterior exponents.
   * Defaults to 256. */
  readonly maxWeight?: number | bigint;
  /** Positive bound on terms in one intermediate polynomial in missing
   * power traces. Defaults to 4,096. */
  readonly maxTerms?: number | bigint;
}

/** Result on one original class column after cancelling formal unknowns. */
export interface OrdinarySchurEntry {
  readonly column: OrdinaryClassColumn;
  /** Exact value, or undefined when undetermined power traces remain. */
  readonly value: CyclotomicNumber | undefined;
  /** Distinct exponents still present, reduced modulo the element order
   * and sorted increasingly. An empty list means the value is determined. */
  readonly unresolvedPowers: readonly bigint[];
}

/** Restriction to the cyclic subgroup generated by a class representative g.
 * Exponents reduce modulo its order n, including zero and negative inputs.
 * All conclusions are conditional on the supplied character and power data. */
export interface OrdinaryCyclicRestriction {
  /** Metadata of the requested row, or undefined for a class-function input. */
  readonly row: OrdinaryCharacterRow | undefined;
  /** The original ordered column containing the chosen generator. */
  readonly generator: OrdinaryClassColumn;
  /** Order n of the generator, independent of the character kernel. */
  readonly order: bigint;
  /** True when all restricted values are determined, even if class labels tie. */
  readonly complete: boolean;
  /** Divisors d of n for which the trace at g^d is still undetermined. */
  readonly unresolvedDivisors: readonly bigint[];
  /** Original column index of g^k when resolved by the available power data. */
  knownClass(k: number | bigint): bigint | undefined;
  /** Trace at g^k, or undefined if the supplied data leave this value open. */
  knownValue(k: number | bigint): CyclotomicNumber | undefined;
  /** Trace at g^k. Throws RangeError if this value is undetermined. */
  value(k: number | bigint): CyclotomicNumber;
  /** Traces in Chevie.jl order g^1 through g^n, identity last.
   * Throws RangeError if incomplete or the dense vector exceeds maxWork. */
  values(): readonly CyclotomicNumber[];
  /** Multiplicity of exp(2 pi i j/n). Throws RangeError if incomplete. */
  multiplicity(j: number | bigint): bigint;
  /** Exact multiplicities in exponent order 0 through n-1, trivial root first.
   * Throws RangeError if any restricted value is undetermined. */
  multiplicities(): readonly bigint[];
}
