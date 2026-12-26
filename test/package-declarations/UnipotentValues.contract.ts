import { rootdatum, Rational } from 'tschevie';
import { type RootDatumCoset } from 'tschevie/rootdata';
import {
  greenTable,
  unipotentValues,
  type CentralCharacterValue,
  type ValuePolynomial,
  type SymbolicValueTable,
  unipotentClasses,
  cyclotomicUnipotentValues,
  type CyclotomicSymbolicValueTable,
} from 'tschevie/unipotent';

const ree: import('tschevie/rootdata').ReeFrobenius = rootdatum('2F4');
const reePullback: import('tschevie').ReePullbackMatrix = ree.pullback(2n ** 201n);
const reeInteger: bigint = reePullback[0][3];
const reeCatalog: import('tschevie').ExactUnipotentCharacters = (
  await import('tschevie/unipotent')
).unipotentCharacters(ree);
const reeCharacter: import('tschevie').ExactUnipotentCharacter = reeCatalog.characters[0];
const reeDegree: import('tschevie/unipotent').CyclotomicHalfPolynomial = reeCharacter.degree;
const reeFamily: import('tschevie').ExactUnipotentCharacterFamily = reeCatalog.families[0];
const reeFourier: import('tschevie').CyclotomicNumber = reeFamily.fourier[0][0];
const reeSeries: import('tschevie').ExactUnipotentHarishChandraSeries =
  reeCatalog.harishChandraSeries[0];
const reeCartan: import('tschevie').CyclotomicNumber = reeSeries.relativeCartan[0][0];
const reeIsogeny: import('tschevie').ReeFrobenius = reeCatalog.frobeniusIsogeny;
const reeCatalogConstructor: import('tschevie').ExactUnipotentCharacters = new (
  await import('tschevie')
).ExactUnipotentCharacters(ree);
// @ts-expect-error Exact catalog polynomials retain cyclotomic coefficients and half-integral powers.
const reeRationalDegree: ValuePolynomial = reeDegree;
// @ts-expect-error Fourier coordinates are exact scalars rather than number approximations.
const reeApproximateFourier: number = reeFourier;
// @ts-expect-error Exact relative Cartan rows are immutable.
reeSeries.relativeCartan[0].push(reeFourier);
// @ts-expect-error The rational catalog constructor accepts ordinary data; Ree uses the exact constructor or factory.
new (await import('tschevie')).UnipotentCharacters(ree);
const reeClasses: import('tschevie/unipotent').UnipotentClasses = unipotentClasses(ree);
const reeComponent: import('tschevie').ComponentFrobenius | undefined =
  reeClasses.classes[6].componentFrobenius;
const reeExact: import('tschevie').ExactSymbolicValueTable = greenTable(reeClasses, {
  exact: true,
});
const reeActual: import('tschevie/unipotent').ExactSymbolicValueTable = unipotentValues(ree, {
  exact: true,
});
const reeActualPolynomial: import('tschevie').CyclotomicHalfPolynomial = reeActual.scalar[0][0];
const reeActualNumeric: import('tschevie').ExactNumericValueTable = unipotentValues(ree, 2, {
  exact: true,
});
const reeActualValue: import('tschevie').CyclotomicRadicalValue = reeActualNumeric.scalar[9][17];
// @ts-expect-error Actual Ree values retain their exact cyclotomic scalar type.
const reeActualInteger: bigint = reeActualValue;

const reeWords: readonly (readonly number[])[] | undefined = reeExact.rowWords;
const reeRowSeries: readonly number[] | undefined = reeExact.rowSeries;
// @ts-expect-error Springer block indices are immutable.
reeRowSeries?.push(0);
const reeRelativePullback: readonly (readonly number[])[] | undefined =
  reeClasses.springerSeries[2].relativeFrobeniusPullback;
const reeGreenSigns: readonly (1 | -1)[] | undefined = reeClasses.springerSeries[0].greenSigns;
const reeScalars: readonly import('tschevie').CentralCharacterValue[] | undefined =
  reeClasses.springerSeries[2].frobeniusScalars;
// @ts-expect-error Coset words are immutable at the public table boundary.
reeWords?.push([]);
const retainedRee: import('tschevie/rootdata').ReeFrobenius | undefined =
  reeClasses.frobeniusIsogeny;
const ordinaryReeCoset: RootDatumCoset | undefined = reeClasses.coset;
// @ts-expect-error A Ree isogeny has an integral pullback and a separate type from an ordinary automorphism coset.
const wrongReeCoset: RootDatumCoset = ree;
// @ts-expect-error Pullback entries retain bigint precision.
const wrongReeNumber: number = reeInteger;
// @ts-expect-error Exact pullback rows are immutable.
reePullback[0].push(1n);
const f4Options: import('tschevie').ExactValueTableOptions = { exact: true };
const f4Actual: import('tschevie/unipotent').ExactSymbolicValueTable = unipotentValues(
  unipotentClasses(rootdatum('F4'), 2),
  f4Options,
);
const f4Polynomial: import('tschevie').CyclotomicHalfPolynomial = f4Actual.scalar[0][0];
const f4Numeric: import('tschevie/unipotent').ExactNumericValueTable = unipotentValues(
  rootdatum('F4'),
  2,
  { exact: true },
);
const f4Scalar: import('tschevie').CyclotomicRadicalValue = f4Numeric.scalar[0][0];
const f4Legacy: import('tschevie').CyclotomicSymbolicValueTable = cyclotomicUnipotentValues(
  unipotentClasses(rootdatum('F4'), 3),
);
const f4Rational: SymbolicValueTable = unipotentValues(rootdatum('F4'));
// @ts-expect-error The explicit exact mode retains its cyclotomic polynomial type.
const wrongF4Scalar: ValuePolynomial = f4Polynomial;
// @ts-expect-error Exact actual-value rows are immutable.
f4Numeric.scalar[0].push(f4Scalar);
// @ts-expect-error Select a supported scalar mode for actual values.
unipotentValues(rootdatum('F4'), { exact: true, squareRoots: true });

// @ts-expect-error Ordinary cosets and Ree Frobenius isogenies have distinct input types.
(await import('tschevie/rootdata')).semisimpleClasses(ree, 2);

const spinOptions: import('tschevie/unipotent').ExactValueTableOptions = {
  exact: true,
  fieldSize: 3,
};
const spinTable: import('tschevie/unipotent').ExactSymbolicValueTable = greenTable(
  rootdatum('spin-', 10),
  spinOptions,
);
const spinPolynomial: import('tschevie').CyclotomicHalfPolynomial = spinTable.scalar[0][0];
const spinValues: SymbolicValueTable = unipotentValues(rootdatum('spin-', 10), { fieldSize: 9 });
const spinFinite: bigint = unipotentValues(rootdatum('spin', 14), 3).scalar[0][0];
const unitaryOptions: import('tschevie/unipotent').ExactValueTableOptions = {
  exact: true,
  fieldSize: 5,
};
const unitaryTable: import('tschevie/unipotent').ExactSymbolicValueTable = greenTable(
  rootdatum('su', 6),
  unitaryOptions,
);
const unitaryEntry: import('tschevie').CyclotomicHalfPolynomial = unitaryTable.scalar[0][0];
const unitaryNumeric: import('tschevie/unipotent').ExactNumericValueTable = greenTable(
  rootdatum('su', 6),
  5,
  { exact: true },
);
const unitaryExactValue: import('tschevie').CyclotomicRadicalValue = unitaryNumeric.scalar[0][0];
const coefficient: import('tschevie').CyclotomicNumber = unitaryExactValue.a;
const cyclotomicQuotient: import('tschevie/unipotent').CyclotomicNumber = coefficient.div(
  new Rational(2, 3),
);
const negativePower: import('tschevie').CyclotomicNumber = cyclotomicQuotient.pow(-2);
// @ts-expect-error Divisors must be exact scalars, not strings.
coefficient.div('2/3');
// @ts-expect-error Integer exponents use the safe-number contract.
coefficient.pow(-2n);
const unitaryBranch: bigint | undefined = unitaryTable.fieldBranch;
const characterInput: import('tschevie').UnipotentCharacterInput = rootdatum('su', 10);
const unitaryCharacters: import('tschevie').UnipotentCharacters = (
  await import('tschevie')
).unipotentCharacters(characterInput);
const characterCoset: RootDatumCoset | undefined = unitaryCharacters.coset;
const almostSeries: readonly import('tschevie').UnipotentHarishChandraSeries[] =
  unitaryCharacters.almostHarishChandraSeries;
const relativeAction: readonly number[] | undefined = almostSeries[0].relativeFrobenius;
// @ts-expect-error Relative Frobenius permutations are immutable.
almostSeries[0].relativeFrobenius?.push(0);
const splitAOptions: import('tschevie').ExactValueTableOptions = { exact: true, fieldSize: 7 };
const splitAGreen: import('tschevie/unipotent').ExactSymbolicValueTable = greenTable(
  rootdatum('sl', 3),
  splitAOptions,
);
const splitAValue: import('tschevie').CyclotomicHalfPolynomial = splitAGreen.scalar[0][0];
const quotientA: SymbolicValueTable = unipotentValues(rootdatum('slmod', 4, 2), { fieldSize: 5 });
const unitaryRational: SymbolicValueTable = unipotentValues(rootdatum('su', 6), { fieldSize: 2 });
// @ts-expect-error The exact scalar mode preserves cyclotomic/radical values.
const wrongExact: bigint = unitaryExactValue;
// @ts-expect-error Select one scalar mode.
greenTable(rootdatum('su', 6), { exact: true, squareRoots: true });
const halfOptions: import('tschevie/unipotent').SquareRootValueTableOptions = { squareRoots: true };
const halfTable: import('tschevie/unipotent').SquareRootSymbolicValueTable = greenTable(
  rootdatum('sp', 4),
  halfOptions,
);
const halfEntry: import('tschevie').SquareRootLaurentPolynomial = halfTable.scalar[0][0];
const halfNumeric: import('tschevie/unipotent').SquareRootNumericValueTable = greenTable(
  rootdatum('sp', 4),
  3,
  halfOptions,
);
const radical: import('tschevie').QuadraticNumber = halfNumeric.scalar[0][0];
const rationalTable: SymbolicValueTable = greenTable(rootdatum('psp', 4));
const integral: bigint = unipotentValues(rootdatum('sp', 4), 3).scalar[0][0];
// @ts-expect-error Explicit radical results cannot be assigned to bigint.
const badIntegral: bigint = radical;
// @ts-expect-error Exact table rows are immutable.
halfNumeric.scalar[0].push(radical);
const iccFactory: typeof import('tschevie').iccTable = (await import('tschevie/unipotent'))
  .iccTable;
const iccClass: typeof import('tschevie').ICCTable = (await import('tschevie/unipotent')).ICCTable;
const iccRecord: import('tschevie').ICCTable = new iccClass(rootdatum('gl', 4));
const iccCached: import('tschevie/unipotent').ICCTable = iccFactory(
  unipotentClasses(rootdatum('pgl', 4), 3),
  0,
);
const iccIndexing: import('tschevie').ICCIndexing = iccCached;
const iccMatrix: import('tschevie/unipotent').ICCPolynomialMatrix = iccRecord.scalar;
const iccPolynomial: ValuePolynomial = iccMatrix[0][1];
const iccNumeric: import('tschevie/unipotent').NumericICCTable = iccRecord.specialize(9n);
const iccNumericMatrix: import('tschevie').ICCNumericMatrix = iccNumeric.omega;
const iccInteger: bigint = iccNumericMatrix[0][0];
const iccLocal: readonly [geometricClass: number, componentCharacter: number] =
  iccIndexing.localSystems[0];
const iccCoset: RootDatumCoset | undefined = iccIndexing.coset;
const iccSeriesCount: number = iccIndexing.seriesCount;
const iccCentral: readonly import('tschevie').CentralCharacterValue[] =
  iccIndexing.centralCharacter;
const iccNumericCentral: readonly import('tschevie/unipotent').CentralCharacterValue[] =
  iccNumeric.centralCharacter;
const iccOptions: import('tschevie/unipotent').ICCTableOptions = { fieldSize: 3n };
const reeICCOptions: import('tschevie/unipotent').ExactICCTableOptions = {
  exact: true,
  fieldSize: 8,
};
const reeICC: import('tschevie').ExactSymbolicICCTable = iccFactory(reeClasses, 2, reeICCOptions);
const reeICCMatrix: import('tschevie/unipotent').ExactICCPolynomialMatrix = reeICC.scalar;
const reeICCPolynomial: import('tschevie').CyclotomicHalfPolynomial = reeICCMatrix[2][0];
const reeICCNumeric: import('tschevie/unipotent').ExactNumericICCTable = reeICC.specialize(8);
const reeICCNumericMatrix: import('tschevie').ExactICCNumericMatrix = reeICCNumeric.omega;
const reeICCScalar: import('tschevie').CyclotomicRadicalValue = reeICCNumericMatrix[0][0];
// @ts-expect-error The exact ICC mode retains cyclotomic half-powers.
const wrongRationalICC: ValuePolynomial = reeICCPolynomial;
// @ts-expect-error Exact numeric ICC scalars require a checked integer conversion.
const wrongIntegerICC: bigint = reeICCScalar;
// @ts-expect-error Exact ICC matrix rows are immutable.
reeICCNumeric.scalar[0].push(reeICCScalar);

const unitaryICC: import('tschevie').ICCTable = new iccClass(rootdatum('su', 6), 1, iccOptions);
const unitaryCached = iccFactory(rootdatum('su', 6), 1, iccOptions);
const iccBranch: bigint | undefined = unitaryICC.fieldBranch;
const iccRelativePhi: readonly number[] | undefined = unitaryCached.relativeFrobenius;
const iccNumericPhi: readonly number[] | undefined = unitaryICC.specialize(9).relativeFrobenius;
// @ts-expect-error Constructor field sizes are exact integers.
iccFactory(rootdatum('su', 3), 0, { fieldSize: '2' });
// @ts-expect-error The relative Frobenius permutation is immutable.
iccRelativePhi?.push(0);
// @ts-expect-error Field branches retain the bigint representation.
const iccWrongBranch: number = iccBranch;
// @ts-expect-error Central-character values are immutable.
iccCentral[0].exponent = 1;
// @ts-expect-error The selected central-character list is immutable.
iccNumeric.centralCharacter.push({ order: 1, exponent: 0 });
// @ts-expect-error Polynomial and numeric ICC scalars remain distinct.
const iccBad: bigint = iccPolynomial;
// @ts-expect-error ICC matrix rows are immutable.
iccNumeric.L[0].push(1n);
// @ts-expect-error Local-system pairs are immutable.
iccIndexing.localSystems[0][0] = 1;
// @ts-expect-error ICC series indices are numbers.
iccFactory(rootdatum('gl', 4), 'principal');
