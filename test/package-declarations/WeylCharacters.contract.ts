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

const fusion: import('tschevie/hecke').WeylClassFusion = await (
  await import('tschevie/weyl')
).weylSubgroupFusion(table, [0]);
const image: bigint = fusion.image(1);
const coefficient: bigint = fusion.inductionCoefficient(0, 1);
const restricted: WeylClassFunction = fusion.restrict(table.character(1));
const induced: WeylClassFunction = fusion.induce(fusion.source.constant(1), {
  maxSourceClasses: 100n,
});
const wordClass: bigint = table.classOf([0, 1]);
// @ts-expect-error Embedded roots are immutable.
fusion.simpleRootImages.push(0);
// @ts-expect-error Root indices are numeric, not written generator words.
(await import('tschevie/weyl')).weylClassFusion(table, table, [[0]]);
// @ts-expect-error Restriction takes an ordinary class function.
fusion.restrict([1, 2, 3]);
// @ts-expect-error Class recognition accepts numeric generator indices.
table.classOf(['0']);
void image;
void coefficient;
void restricted;
void induced;
void wordClass;
