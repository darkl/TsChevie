import { Coxeter, Rational, weylCharacterTable } from 'tschevie';
import type {
  WeylCharacterTable,
  WeylClassFunction,
  WeylParameter,
  WeylClassFunctionOptions,
} from 'tschevie/weyl';

const W = new Coxeter('A', 2);
const table: WeylCharacterTable = await weylCharacterTable(W);
const index: bigint = table.classIndex({ family: 'A', partition: [3] });
const parameter: WeylParameter = table.column(index).parameter;
const functionValue: WeylClassFunction = table
  .character([1n])
  .tensor(table.constant(new Rational(1, 2)));
const scalar: Rational = functionValue.scalarProduct(table.character(1));
const matrixValue: bigint = table.value(1, index);
const options: WeylClassFunctionOptions = { maxClasses: 20n, maxConstituents: 30 };
const coefficients: Generator<import('tschevie/hecke').WeylCoefficient, void, undefined> =
  functionValue.coefficients(options);
const constituents: Generator<import('tschevie').WeylConstituent, void, undefined> = table
  .character(1)
  .decompose(options);
// @ts-expect-error Power exponents are exact integers, never strings.
table.power(0, '2');
// @ts-expect-error A scalar product takes an explicit class function.
functionValue.scalarProduct([1, 2, 3]);
// @ts-expect-error Class values are exact rationals.
const approximate: number = functionValue.value(0);
// @ts-expect-error Ordinary table values are exact integers.
const approximateTableValue: number = matrixValue;
// @ts-expect-error Irreducible rows and class axes remain immutable.
table.row(0).degree = 3n;
// @ts-expect-error Dense class-function input is rational-valued.
table.classFunction([1, '2', 3]);
void parameter;
void scalar;
void coefficients;
void constituents;
