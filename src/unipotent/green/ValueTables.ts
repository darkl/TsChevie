import {
  cyclotomicValueTable,
  exactValueTable,
  squareRootGreenTable,
  valueTable,
} from './ValueTableAssembly.js';
import type {
  CyclotomicNumericValueTable,
  CyclotomicSymbolicValueTable,
  ExactNumericValueTable,
  ExactSymbolicValueTable,
  ExactValueTableOptions,
  NumericValueTable,
  SquareRootNumericValueTable,
  SquareRootSymbolicValueTable,
  SquareRootValueTableOptions,
  SymbolicValueTable,
  ValueInput,
  ValueTableOptions,
} from './ValueTableTypes.js';
export { UnipotentClasses, unipotentClasses, unipotentclasses } from './UnipotentClasses.js';
export type * from './ValueTableTypes.js';

export type {
  CentralCharacterValue,
  ComponentFrobenius,
  SpringerSeries,
  UnipotentClass,
  TypeAClassParameter,
  RootedTypeAClassParameters,
} from '../UnipotentFamily.js';

/**
 * Compute generalized Green functions as exact Laurent polynomials in the field-size variable.
 * A general torus, including GL1/U1, has the singleton table [[1]], with row Id and column 1.
 * The default overload has rational coefficients and integral q powers; squareRoots:true
 * retains half-powers and exact:true also retains cyclotomic coefficients.
 * A root datum selects the isogeny; a coset also selects Frobenius. A Coxeter input
 * uses its adjoint datum. An explicit UnipotentClasses record fixes the characteristic.
 * Use unipotentClasses(G, 2)
 * for symbolic characteristic-two classical tables; generic records use good characteristic.
 * Rows concatenate relative Weyl conjugacy classes over the generalized Springer series.
 * Certified independent factor cycles reuse return-provider rows over q^d,
 * with exact exponent substitution and original geometric class/ICC metadata.
 * Direct products tensor factor rows within each Cartesian series tuple; rational
 * columns group by geometric class and then component tuple. factorRows preserves
 * the exact factor row indices, and rowSeries identifies each product Green block.
 * Odd twisted D2 uses preferred root-orbit rows and keeps its nonprincipal Green sign row.
 * Split SO4 uses native A1 x A1 axes and retains its regular C2 sign row in odd characteristic.
 * Odd-characteristic split SO in type D retains its component-group columns and
 * nonprincipal series; its unipotent values inflate along the adjoint class fusion.
 * Good-characteristic split F4 has 25 ordinary rows and the F4(a3) S4 sign
 * row, which is q^6 times that component character. Its ICC factors are shared.
 * Characteristic2/3 F4 Green tables use exact:true to retain C4/C3 component phases.
 * Ree F4 returns nineteen rows from all seven stable blocks with exact:true,
 * retaining Phi8 half-powers at field size Q=2^(2m+1). The first eleven are ordinary;
 * rowSeries identifies blocks and rowWords distinguishes repeated relative class names.
 * Columns are rational unipotent classes; rowNames, columnNames and classes identify both axes.
 * options.fieldSize selects a type A/Spin central-character branch without substituting q.
 * B/C/D central-torus extensions use the connected-central quotient for table values
 * and class sizes; uc retains the original root datum and full Frobenius coset.
 * Split coupled central-torus data with saturated root characters also reuse
 * their adjoint quotient, retaining its factorRows and rational column labels.
 * B/C accepts identity cosets and finite-order central actions fixing its simple roots.
 * Odd-characteristic half-spin values inflate from PSO, retaining the quotient
 * rational-class splitting and any kernel-preserving D4 diagram action.
 * G2 options.qMod3 selects residue 1 (default) or 2 in characteristic 2 or p>3.
 * @throws RangeError for half-integral Sp/SL2 entries (request squareRoots:true),
 * nonrational type A/Spin Green entries (request exact:true), unsupported input,
 * or characteristic-3 G2 (use cyclotomicGreenTable).
 * @example greenTable(rootdatum("gl", 2)).scalar[0][0].toString(); // "q + 1"
 * @example greenTable(rootdatum("so", 8)).columnNames.length; // 18
 * @example greenTable(rootdatum("F4")).scalar.length; // 26
 */
export function greenTable(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;

/**
 * Compute a supported rational Green table at the prime power fieldSize=p^f, returning bigint entries.
 * A group input selects its characteristic from fieldSize; a UnipotentClasses input retains
 * its recorded characteristic. Row and rational-class column conventions match the symbolic table.
 * Field sizes are prime powers of safe-integer characteristic. Use bigint for large sizes.
 * @throws RangeError for an invalid field size, incompatible characteristic, unsupported form,
 * or characteristic-3 G2 (use cyclotomicGreenTable).
 */
export function greenTable(input: ValueInput, fieldSize: number | bigint): NumericValueTable;

/**
 * Compute generalized Green functions in exact half-integral powers of q.
 * Includes split Sp in odd characteristic, including Sp2=SL2, and lifts rational tables.
 * Nonprincipal Springer rows retain q^(Levi rank/2); columns are rational unipotent classes.
 * @throws RangeError for unsupported forms or characteristics, including characteristic-3 G2.
 * @example greenTable(rootdatum("sp", 4), {squareRoots:true}).scalar[5][5].toJSON(); // {coefficients:["1"], valuation:1, exponentDenominator:2}
 * @example greenTable(rootdatum("sl", 2), {squareRoots:true}).rowNames; // ["11", "2", "cuspidal"]
 */
export function greenTable(
  input: ValueInput,
  options: SquareRootValueTableOptions,
): SquareRootSymbolicValueTable;

/**
 * Evaluate generalized Green functions at q=p^f as exact a+b*sqrt(d), using the positive square root.
 * Pass squareRoots:true to retain genuine radicals; even Frobenius powers reduce to rational values.
 * Class sizes remain bigint. Field validation and labels follow the symbolic half-power table.
 * @throws RangeError for an invalid field, incompatible characteristic, or unsupported form.
 */
export function greenTable(
  input: ValueInput,
  fieldSize: number | bigint,
  options: SquareRootValueTableOptions,
): SquareRootNumericValueTable;

/**
 * Compute generalized Green functions with arbitrary cyclotomic coefficients and half-integral q powers.
 * For split/unitary type A isogenies and odd-characteristic split/order-two Spin D, fieldSize selects
 * the central-character branch while leaving q formal. Spin coefficients use Q(i);
 * regular columns reflect the full integral center and its q times diagram action.
 * Split type A selects the prime-to-characteristic center fixed by q; unitary A uses -q.
 * A primitive character of order d uses a relative A_(n/d-1) block and its exact cuspidal shift.
 * Split odd-dimensional Spin has a fixed C2 center over every odd field; its faithful
 * Green rows retain real half-powers and its unipotent values descend from SO.
 * Odd-characteristic half-spin in even D rank uses the actual central quotient, with real half-powers
 * and unipotent values inflated from PSO. D4 also accepts the involution preserving
 * its half-spin kernel; the spin-node interchange must preserve the integral lattice.
 * Split F4 uses the defining-characteristic record: C3 regular phases in p=3
 * and C4 phases with the additional relative B2 series in p=2.
 * Ree F4 returns nineteen generalized rows on nineteen rational classes; fieldSize
 * and specialize take Q=2^(2m+1), while coefficients use v=sqrt(Q) in Phi_8.
 * rowSeries identifies the seven blocks; principal rowWords use caller-root indices
 * and nonprincipal words use their relative generators, distinguishing repeated names.
 * Each scalar's toCanonical(order) returns sparse integer exponents in v=sqrt(q),
 * with rational coordinates in the chosen Phi_order power basis. The order must
 * be a multiple of every represented coefficient order.
 * @throws RangeError for unsupported forms, invalid fields or incompatible characteristic.
 * @example greenTable(unipotentClasses(rootdatum("F4"),2),{exact:true}).scalar.length; // 35
 * @example greenTable(unipotentClasses(rootdatum("F4"),3),{exact:true}).columnNames.length; // 28
 * @example greenTable(rootdatum("sl", 3), {exact:true, fieldSize:7}).columnNames.length; // 5
 * @example greenTable(rootdatum("su", 6), {exact:true, fieldSize:5}).columnNames.length; // 20
 * @example greenTable(rootdatum("spin-", 10), {exact:true, fieldSize:3}).columnNames.length; // 34
 * @example greenTable(rootdatum("spin", 9), {exact:true}).columnNames.length; // 26
 * @example greenTable(rootdatum("halfspin", 8), {exact:true}).columnNames.length; // 18
 * @example greenTable(rootdatum("2F4"), {exact:true}).specialize(8).scalar[0][0].toBigInt(); // 78671025225n
 */
export function greenTable(
  input: ValueInput,
  options: ExactValueTableOptions,
): ExactSymbolicValueTable;

/**
 * Evaluate generalized Green functions at the prime power fieldSize=p^f as exact
 * cyclotomic a+b*sqrt(d), with the positive real square root and bigint class sizes.
 * A group input selects its characteristic from the field; a supplied class record
 * retains its characteristic. Row, rational-class and branch labels are preserved.
 * @throws RangeError for an invalid field, incompatible characteristic or unsupported form.
 */
export function greenTable(
  input: ValueInput,
  fieldSize: number | bigint,
  options: ExactValueTableOptions,
): ExactNumericValueTable;

export function greenTable(
  input: ValueInput,
  parameter?:
    | number
    | bigint
    | ValueTableOptions
    | SquareRootValueTableOptions
    | ExactValueTableOptions,
  options?: SquareRootValueTableOptions | ExactValueTableOptions,
):
  | SymbolicValueTable
  | NumericValueTable
  | SquareRootSymbolicValueTable
  | SquareRootNumericValueTable
  | ExactSymbolicValueTable
  | ExactNumericValueTable {
  if (typeof parameter === 'object' && parameter.exact === true) {
    return exactValueTable(input, 'green', parameter);
  }

  if (options?.exact === true && (typeof parameter === 'number' || typeof parameter === 'bigint')) {
    return exactValueTable(input, 'green', parameter);
  }

  if (typeof parameter === 'object' && parameter.squareRoots === true) {
    return squareRootGreenTable(input, parameter);
  }

  if (
    options?.squareRoots === true &&
    (typeof parameter === 'number' || typeof parameter === 'bigint')
  ) {
    return squareRootGreenTable(input, parameter);
  }

  return valueTable(input, 'green', parameter);
}

/**
 * Compute unipotent-character values as exact rational Laurent polynomials in q.
 * A general torus, including GL1/U1, has the singleton table [[1]], with row Id and column 1.
 * Rows are unipotent characters; columns and class sizes use the same rational classes as greenTable.
 * A root datum retains its isogeny, a coset retains Frobenius, and UnipotentClasses fixes
 * the characteristic. A Coxeter input uses its adjoint datum. Select rows by rowNames
 * or the supplied partition/symbol parameters. Supported characteristic-two classical and
 * triality tables retain their nonprincipal Springer contributions. Unipotent values have
 * integral q exponents even when the corresponding Green table requires half-powers.
 * For split/unitary type A and odd Spin D inputs, options.fieldSize selects a central-character branch
 * while q stays formal; specialization preserves that branch.
 * Split SO in odd characteristic retains all of its component-group columns;
 * its unipotent values inflate from PSO along the labeled adjoint class fusion.
 * Odd-characteristic half-spin values inflate from PSO, retaining the quotient
 * rational-class splitting and any kernel-preserving D4 diagram action.
 * Type-D central-torus extensions inherit the connected-central quotient's table,
 * retaining the caller's root datum and ambient Frobenius in uc.
 * Split coupled central-torus data with saturated root characters share the
 * adjoint quotient’s values and class sizes, with its existing factor labels.
 * Split type A unipotent rows repeat the principal values on each rational constituent;
 * nonprincipal cyclic Springer blocks have hc=0 and contribute zero to these restrictions.
 * Split F4 in good characteristic has 37 character rows and 26 rational columns.
 * Its nonuniform S4 sign on F4(a3) survives the transpose Fourier transform;
 * select those named rows by rowNames or use standalone character parameters.
 * G2 options.qMod3 selects residue 1 (default) or 2 in characteristic 2 or p>3.
 * Characteristic-two order-two D uses a separate ordered comparison sign for each cuspidal source.
 * @throws RangeError for unsupported input or characteristic-3 G2 (use cyclotomicUnipotentValues).
 * @example unipotentValues(rootdatum("F4")).scalar.length; // 37
 * @example unipotentValues(rootdatum("pso-", 8), 2).scalar.length; // 10
 * @example unipotentValues(rootdatum("so", 8)).columnNames.length; // 18
 * @example unipotentValues(rootdatum("pso-", 12), 2).scalar.length; // 36
 * @example unipotentValues(rootdatum("pso-", 14), 2).scalar.length; // 65
 * @example unipotentValues(rootdatum("pso-", 16), 2).scalar.length; // 110
 */
export function unipotentValues(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;

/**
 * Evaluate supported unipotent-character values at the prime power fieldSize=p^f, as bigint entries.
 * A group input selects its characteristic from fieldSize; an explicit class record keeps its
 * selected characteristic. Labels follow the symbolic table, including nonuniform characters.
 * Field sizes are prime powers of safe-integer characteristic. Use bigint for large sizes.
 * @throws RangeError for an invalid field size, incompatible characteristic, unsupported form,
 * or characteristic-3 G2 (use cyclotomicUnipotentValues).
 */
export function unipotentValues(input: ValueInput, fieldSize: number | bigint): NumericValueTable;

/**
 * Compute actual unipotent-character values with arbitrary exact cyclotomic coefficients.
 * Rows retain character names and columns retain the rational-class/component labels.
 * F4 uses Q(i) in characteristic 2 and Q(zeta3) in characteristic 3; specify the
 * defining prime on unipotentClasses for a symbolic bad-characteristic record.
 * Ree F4 supplies all 21 actual-character rows on nineteen rational classes,
 * using the standalone catalog and cached generalized Springer factors. It retains
 * sqrt(Q), sqrt(2) and order-four component phases exactly; pass field size Q=2^(2m+1).
 * Each scalar is a CyclotomicHalfPolynomial; toCanonical(order) uses integer
 * exponents of v=sqrt(q); Ree actual values can have odd v exponents.
 * The default overload retains its rational scalar contract.
 * @throws RangeError for unsupported forms, incompatible fields or field-selected branches.
 * @example unipotentValues(rootdatum("2F4"),{exact:true}).scalar.length; // 21
 * @example unipotentValues(unipotentClasses(rootdatum("F4"),2),{exact:true}).columnNames.length; // 35
 * @example unipotentValues(unipotentClasses(rootdatum("F4"),3),{exact:true}).scalar.length; // 37
 */
export function unipotentValues(
  input: ValueInput,
  options: ExactValueTableOptions,
): ExactSymbolicValueTable;

/**
 * Evaluate actual unipotent-character values at fieldSize=p^f with exact cyclotomic scalars.
 * Each entry is a CyclotomicRadicalValue; F4 values have b=0 and radicand 1,
 * with the exact cyclotomic coefficient in a. A group input selects its defining
 * characteristic automatically; an explicit class record keeps its characteristic.
 * Labels, class sizes and field branches follow the corresponding symbolic table.
 * @throws RangeError for an invalid field, incompatible branch or unsupported form.
 */
export function unipotentValues(
  input: ValueInput,
  fieldSize: number | bigint,
  options: ExactValueTableOptions,
): ExactNumericValueTable;

export function unipotentValues(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions | ExactValueTableOptions,
  options?: ExactValueTableOptions,
): SymbolicValueTable | NumericValueTable | ExactSymbolicValueTable | ExactNumericValueTable {
  if (typeof parameter === 'object' && parameter.exact === true) {
    return exactValueTable(input, 'unipotent', parameter);
  }

  if (options?.exact === true && (typeof parameter === 'number' || typeof parameter === 'bigint')) {
    return exactValueTable(input, 'unipotent', parameter);
  }

  return valueTable(input, 'unipotent', parameter);
}

/**
 * Compute the symbolic Green table with exact Q(zeta3) Laurent coefficients.
 * Use unipotentClasses(group, 3) for characteristic-3 G2; rational families are lifted exactly.
 * Rows and rational-class columns follow greenTable. The basis is (1,zeta3), zeta3^2=-1-zeta3.
 * @throws RangeError for unsupported groups, characteristics, or residue options.
 */
export function cyclotomicGreenTable(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;

/**
 * Evaluate the Green table at a prime power, retaining exact Cyclotomic3 entries.
 * A group input selects the field characteristic automatically, including characteristic-3 G2.
 * Class sizes remain bigint; row and column orders match the corresponding symbolic table.
 * @throws RangeError for an invalid field size or incompatible group or characteristic.
 */
export function cyclotomicGreenTable(
  input: ValueInput,
  fieldSize: number | bigint,
): CyclotomicNumericValueTable;

export function cyclotomicGreenTable(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  return cyclotomicValueTable(input, 'green', parameter);
}

/**
 * Compute unipotent-character values with exact Q(zeta3) Laurent coefficients.
 * Use unipotentClasses(group, 3) for characteristic-three G2 or F4; rational families are lifted exactly.
 * Characteristic-two F4 requires unipotentValues with exact:true for Q(i).
 * Rows are unipotent characters; columns and coefficient basis match cyclotomicGreenTable.
 * @throws RangeError for unsupported groups, characteristics, or residue options.
 */
export function cyclotomicUnipotentValues(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;

/**
 * Evaluate unipotent-character values at a prime power, as exact Cyclotomic3 entries.
 * A group input selects the field characteristic automatically; class sizes remain bigint.
 * @throws RangeError for an invalid field size or incompatible group or characteristic.
 * @example cyclotomicUnipotentValues(rootdatum("G2"), 3).scalar[8][6].toJSON(); // {a:"-2", b:"-3"}
 */
export function cyclotomicUnipotentValues(
  input: ValueInput,
  fieldSize: number | bigint,
): CyclotomicNumericValueTable;

export function cyclotomicUnipotentValues(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  return cyclotomicValueTable(input, 'unipotent', parameter);
}

/**
 * CHEVIE-style alias for greenTable, with the same symbolic and prime-power overloads.
 */
export const greentable = greenTable;
/**
 * CHEVIE-style alias for unipotentValues, with the same symbolic and prime-power overloads.
 */
export const unipotentvalues = unipotentValues;
