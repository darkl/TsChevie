import { Coxeter, rootdatum, Rational, type Matrix } from 'tschevie';
import { cartanmat } from 'tschevie/coxeter';
import { RootDatum, type RootDatumCoset } from 'tschevie/rootdata';
import {
  greenTable,
  unipotentValues,
  type SpringerSeries,
  type CentralCharacterValue,
  type ValuePolynomial,
  type ValueTableOptions,
  type SymbolicValueTable,
  Cyclotomic3,
  CyclotomicLaurentPolynomial,
  zeta3,
  unipotentClasses,
  cyclotomicGreenTable,
  cyclotomicUnipotentValues,
  type CyclotomicNumericValueTable,
  type CyclotomicSymbolicValueTable,
} from 'tschevie/unipotent';

const unitaryHcTable: import('tschevie').HarishChandraTable = (
  await import('tschevie')
).harishChandraInduction(rootdatum('u', 3));
const unitaryHcFactors: readonly import('tschevie').RationalLeviFactor[] | undefined =
  unitaryHcTable.factors;
const unitaryFactorMarker: true | undefined = unitaryHcFactors?.[1].unitary;
// @ts-expect-error A unitary marker is a precise optional literal.
const wrongUnitaryFactorMarker: false = unitaryFactorMarker;
// @ts-expect-error Factor metadata stays immutable.
unitaryHcFactors?.[0].blocks.push(0);
const lusztigFactory: typeof import('tschevie/unipotent').lusztigInduction = (
  await import('tschevie')
).lusztigInduction;
const lusztigMap: import('tschevie').LusztigTable = lusztigFactory(rootdatum('gl', 3), [], [0]);
const lusztigMatrix: import('tschevie/unipotent').LusztigMatrix = lusztigMap.scalar;
const lusztigCoefficient: bigint = lusztigMatrix[0][0];
const lusztigImage: readonly bigint[] = lusztigMap.apply([1]);
const lusztigCharacter: import('tschevie').LusztigCharacter = lusztigMap.sourceCharacters[0];
const bcLusztigMap = lusztigFactory(rootdatum('sp', 6), [0, 1], [2, 1, 0, 1, 2]);
const classicalLeviRank: number | undefined = bcLusztigMap.classicalRank;
const classicalLeviRoots: readonly number[] | undefined = bcLusztigMap.classicalRoots;
const bcLusztigCharacter: import('tschevie').LusztigCharacter = bcLusztigMap.targetCharacters[0];
if (bcLusztigCharacter.parameter.kind === 'symbol') {
  const lusztigSymbol: import('tschevie').ClassicalSymbol = bcLusztigCharacter.parameter.symbol;
  // @ts-expect-error Symbol parameters do not carry partition parts.
  bcLusztigCharacter.parameter.parts;
}
// @ts-expect-error Classical root indices are frozen.
classicalLeviRoots?.push(0);
const lusztigInput: import('tschevie').LusztigInput = lusztigMap.sourceGroup;
const lusztigDirection: import('tschevie').LusztigDirection = lusztigMap.kind;
const lusztigFactor: import('tschevie/unipotent').RationalLeviFactor = lusztigMap.factors[0];
const lusztigIndex: ValuePolynomial = lusztigMap.degreeIndex;
const lusztigFrobenius: RootDatumCoset = lusztigMap.leviCoset;
// @ts-expect-error Signed coefficients remain exact and immutable.
lusztigMatrix[0].push(1n);
// @ts-expect-error Cycle indices preserve the frozen factor convention.
lusztigFactor.blocks.push(0);
// @ts-expect-error Reflection words use integer indices.
lusztigFactory(rootdatum('gl', 3), [], ['0']);
// @ts-expect-error Virtual-character coefficients require safe integer scalars.
lusztigMap.apply([new Rational(1, 2)]);
const dHcMap = (await import('tschevie')).harishChandraInduction(
  rootdatum('spin', 10),
  [0, 1, 2, 3],
);
const dForkOrientation: 0 | 1 | undefined = dHcMap.forkOrientation;
// @ts-expect-error Fork orientation is a precise optional literal.
const wrongDFork: 2 = dForkOrientation;
// @ts-expect-error Classifier metadata is immutable.
dHcMap.forkOrientation = 1;
const trialityHCMap = (await import('tschevie')).harishChandraInduction(rootdatum('3D4'), [2]);
const trialityHCCharacter: import('tschevie/unipotent').HarishChandraCharacter =
  trialityHCMap.targetCharacters[3];
if (trialityHCCharacter.parameter.kind === 'harishChandra') {
  const label: string = trialityHCCharacter.parameter.cuspidalName;
  const relative: readonly number[] = trialityHCCharacter.parameter.relativeParameter;
  // @ts-expect-error Actual relative parameters are immutable.
  relative.push(1);
  // @ts-expect-error Exceptional labels are not classical symbol parameters.
  trialityHCCharacter.parameter.symbol;
}
const trialityLusztigMap = (await import('tschevie')).lusztigInduction(rootdatum('3D4'), [], [0]);
const trialityLusztigCharacter: import('tschevie/unipotent').LusztigCharacter =
  trialityLusztigMap.targetCharacters[3];
if (trialityLusztigCharacter.parameter.kind === 'harishChandra') {
  const label: string = trialityLusztigCharacter.parameter.cuspidalName;
  const relative: readonly number[] = trialityLusztigCharacter.parameter.relativeParameter;
  // @ts-expect-error Actual relative parameters are immutable.
  relative.push(1);
  // @ts-expect-error Actual HC labels are not classical symbol parameters.
  trialityLusztigCharacter.parameter.symbol;
}
const twistedDHCMap = (await import('tschevie')).harishChandraInduction(
  rootdatum('spin-', 8),
  [0, 1],
);
const twistedDHCCharacter: import('tschevie/unipotent').HarishChandraCharacter =
  twistedDHCMap.targetCharacters[0];
if (twistedDHCCharacter.parameter.kind === 'symbol') {
  const defect: number = twistedDHCCharacter.parameter.symbol.defect;
  // @ts-expect-error Symbol parameters are not partition parameters.
  twistedDHCCharacter.parameter.parts;
}
const hcFactory: typeof import('tschevie/unipotent').harishChandraInduction = (
  await import('tschevie')
).harishChandraInduction;
const hcTableMap: import('tschevie').HarishChandraTable = hcFactory(rootdatum('gl', 3), [0]);
const hcMatrix: import('tschevie').HarishChandraMatrix = hcTableMap.scalar;
const hcMultiplicity: bigint = hcMatrix[0][0];
const hcImage: readonly bigint[] = hcTableMap.apply([0, 1]);
const hcCharacter: import('tschevie').HarishChandraCharacter = hcTableMap.sourceCharacters[0];
const hcInput: import('tschevie').HarishChandraInput = hcTableMap.sourceGroup;
const hcDirection: import('tschevie').HarishChandraDirection = hcTableMap.kind;
const hcIndex: ValuePolynomial = hcTableMap.parabolicIndex;
const bcHcMap: import('tschevie').HarishChandraTable = hcFactory(rootdatum('sp', 6), [0, 1]);
const bcHcRank: number | undefined = bcHcMap.classicalRank;
const bcHcRoots: readonly number[] | undefined = bcHcMap.classicalRoots;
// @ts-expect-error Classical Levi roots are immutable.
bcHcRoots?.push(0);
const bcHcCharacter: import('tschevie/unipotent').HarishChandraCharacter =
  bcHcMap.targetCharacters[0];
if (bcHcCharacter.parameter.kind === 'symbol') {
  const hcSymbol: import('tschevie').ClassicalSymbol = bcHcCharacter.parameter.symbol;
  // @ts-expect-error A symbol parameter has beta sets rather than partition parts.
  bcHcCharacter.parameter.parts;
}

// @ts-expect-error Exact multiplicity matrices are immutable.
hcMatrix[0][0] = 0n;
// @ts-expect-error Scalar multiplication is exact over integer virtual characters.
hcTableMap.apply([new Rational(1, 2), 0]);
// @ts-expect-error Standard Levi indices are numeric root indices.
hcFactory(rootdatum('gl', 3), ['0']);
const characterData = new (await import('tschevie')).UnipotentCharacters(rootdatum('gl', 3));
const character: import('tschevie/unipotent').UnipotentCharacter = characterData.characters[0];
const characterDegree: ValuePolynomial = character.degree;
const eigenvalue: import('tschevie/unipotent').RootOfUnity = character.frobeniusEigenvalue;
const parameter: import('tschevie/unipotent').UnipotentCharacterParameter = character.parameter;
if (parameter.kind === 'partition') {
  const partition: import('tschevie/unipotent').PartitionCharacterParameter = parameter;
  const parts: readonly number[] = partition.parts;
  // @ts-expect-error Character parameters are immutable.
  partition.parts.push(1);
} else if (parameter.kind === 'symbol') {
  const symbolParameter: import('tschevie/unipotent').SymbolCharacterParameter = parameter;
  const normalizedSymbol: import('tschevie').ClassicalSymbol = symbolParameter.symbol;
  const constituent: 0 | 1 | undefined = normalizedSymbol.degeneracy;
  // @ts-expect-error Constituent indices are immutable.
  normalizedSymbol.degeneracy = 1;
  // @ts-expect-error Symbol parameters have rows rather than partition parts.
  symbolParameter.parts;
} else if (parameter.kind === 'harishChandra') {
  const induction: import('tschevie').HarishChandraCharacterParameter = parameter;
  const exportedInduction: import('tschevie/unipotent').HarishChandraCharacterParameter = induction;
  const relativeParameter: readonly number[] = exportedInduction.relativeParameter;
  const cuspidalName: string = induction.cuspidalName;
  // @ts-expect-error Relative Weyl-character parameters are immutable.
  induction.relativeParameter.push(1);
  // @ts-expect-error Harish-Chandra parameters carry a relative label rather than symbol rows.
  induction.symbol;
  // @ts-expect-error Harish-Chandra parameters carry a relative label rather than partition parts.
  induction.parts;
} else if (parameter.kind === 'harishChandraBipartition') {
  const bipartitionInduction: import('tschevie').HarishChandraBipartitionCharacterParameter =
    parameter;
  const exportedBipartition: import('tschevie/unipotent').HarishChandraBipartitionCharacterParameter =
    bipartitionInduction;
  const relativeBipartition: import('tschevie').Bipartition = exportedBipartition.relativeParameter;
  const positivePartition: readonly number[] = relativeBipartition[0];
  // @ts-expect-error Both relative partition rows are immutable.
  relativeBipartition[0].push(1);
  // @ts-expect-error The relative bipartition is an immutable ordered pair.
  relativeBipartition[1] = [2];
  // @ts-expect-error A relative bipartition preserves its two rows rather than a flat numeric label.
  const flatRelative: readonly number[] = exportedBipartition.relativeParameter;
} else {
  const productParameter: import('tschevie').ProductCharacterParameter = parameter;
  const factors: readonly import('tschevie').UnipotentCharacterParameter[] =
    productParameter.factors;
  // @ts-expect-error Product parameter factors are immutable.
  factors.push(parameter);
  // @ts-expect-error A product parameter retains separate factor parameters.
  productParameter.parts;
}
const productInput: import('tschevie/rootdata').RootDatumProduct = (
  await import('tschevie')
).directProduct(rootdatum('sl', 2), rootdatum('sl', 2));
const productCatalog: import('tschevie').ProductUnipotentCharacters = (
  await import('tschevie')
).unipotentCharacters(productInput);
const exactProductDegree: import('tschevie').CyclotomicHalfPolynomial =
  productCatalog.characters[0].degree;
const productParameter: import('tschevie').ProductCharacterParameter =
  productCatalog.characters[0].parameter;
const productFactors: readonly import('tschevie/rootdata').RootDatumFactor[] = productInput.factors;
// @ts-expect-error Explicit exact catalog degrees require a checked rational projection.
const rationalProductDegree: ValuePolynomial = exactProductDegree;
// @ts-expect-error Explicit factor lists are immutable.
productFactors.push(rootdatum('sl', 2));

const bcCharacter: import('tschevie').UnipotentCharacter<
  import('tschevie').SymbolCharacterParameter
> = {
  ...character,
  parameter: {
    kind: 'symbol',
    symbol: new (await import('tschevie')).ClassicalSymbol([[0, 1], [1]]),
  },
};
const family: import('tschevie/unipotent').UnipotentCharacterFamily = characterData.families[0];
const hc: import('tschevie/unipotent').UnipotentHarishChandraSeries =
  characterData.harishChandraSeries[0];
const fourier: Rational = family.fourier[0][0];
// @ts-expect-error Fourier blocks are immutable.
family.fourier[0][0] = new Rational(0);
const series: readonly SpringerSeries[] = unipotentClasses(rootdatum('sp', 4), 2).springerSeries;
const center: readonly CentralCharacterValue[] = series[0].centralCharacter;
const covers: readonly (readonly number[])[] = unipotentClasses(
  rootdatum('sp', 4),
  2,
).closureCovers;
// @ts-expect-error Springer metadata is immutable.
series[0].levi.push(0);
const twistedClasses = unipotentClasses(rootdatum('so-', 10), 3);
const retainedCoset: RootDatumCoset | undefined = twistedClasses.coset;
const rationalPairs: readonly (readonly [number, number])[] = twistedClasses.rationalClasses;
const rationalNames: readonly string[] = twistedClasses.rationalClassNames;
const componentAbelian: boolean | undefined = unipotentClasses(rootdatum('spin', 14), 3).classes[0]
  .componentGroupIsAbelian;
const componentFactors: readonly number[] | undefined =
  twistedClasses.classes[0].componentGroupInvariantFactors;
const relativeF: readonly number[] | undefined = twistedClasses.springerSeries[0].relativeFrobenius;
// @ts-expect-error Rational class pairs are immutable.
rationalPairs[0][0] = 1;
const classical = unipotentValues(rootdatum('psp', 6));
const symbol: import('tschevie/unipotent').ClassicalSymbol | undefined = classical.rowSymbols?.[0];
const pair: import('tschevie/unipotent').Bipartition | undefined = greenTable(
  rootdatum('psp', 6),
  3,
).rowBipartitions?.[0];
const D = greenTable(rootdatum('pso', 8), 3);
const degenerateIndex: 0 | 1 | null | undefined = D.rowDegeneracies?.[0];
const degenerateSymbol: 0 | 1 | undefined = unipotentValues(rootdatum('pso', 8)).rowSymbols?.[0]
  .degeneracy;
const periodic = new (await import('tschevie')).ClassicalSymbol([[1], [1]], 1);
// @ts-expect-error The split constituent index is either 0 or 1.
new (await import('tschevie')).ClassicalSymbol([[1], [1]], 2);
const W: Coxeter = new Coxeter('A', 3);
const standardGSpin: RootDatum = rootdatum('gspin', 8);
const twistedGSpin: RootDatumCoset = rootdatum('gspin-', 8);
const gspinValues: SymbolicValueTable = unipotentValues(twistedGSpin);
const G: RootDatum = rootdatum('gl', 3);
const WF: RootDatumCoset = rootdatum('3D4');
const R: Matrix = G.simpleroots;
const rank: number = G.rank;
const roots: readonly number[] = WF.phi;
const q: Rational = G.weights[0][0];
const numericValue: bigint = greenTable(rootdatum('gl', 2), 2).scalar[0][0];
const symbolicValue: ValuePolynomial = unipotentValues(rootdatum('gl', 2)).scalar[0][0];
const exceptionalValue: ValuePolynomial = unipotentValues(rootdatum('G2')).scalar[2][0];
const exactValue: bigint = exceptionalValue.evaluate(7).toBigInt();
const className: string = greenTable(rootdatum('G2')).columnNames[3];
const branch: ValueTableOptions = { qMod3: 2 };
const negative: SymbolicValueTable = greenTable(rootdatum('G2'), branch);
const residue: 1 | 2 | undefined = negative.qMod3;
const negativeValue: bigint = negative.specialize(5).scalar[6][3];
const cyclotomic: Cyclotomic3 = zeta3.div(2).add(new Rational(1, 3));
const lifted: CyclotomicLaurentPolynomial = CyclotomicLaurentPolynomial.of(symbolicValue);
const exact: Cyclotomic3 = lifted.evaluate(3).mul(cyclotomic);
const json: { a: string; b: string } = exact.toJSON();
const p2classes = unipotentClasses(rootdatum('G2'), 2);
const p2generic: SymbolicValueTable = greenTable(p2classes, { qMod3: 2 });
const p2polynomial: ValuePolynomial = unipotentValues(p2classes).scalar[4][6];
const p2value: bigint = unipotentValues(rootdatum('G2'), 2).scalar[4][6];
const p2specialized: bigint = p2generic.specialize(8).scalar[7][6];
const p3classes = unipotentClasses(rootdatum('G2'), 3);
const p3generic: CyclotomicSymbolicValueTable = cyclotomicGreenTable(p3classes);
const p3table: CyclotomicNumericValueTable = cyclotomicUnipotentValues(rootdatum('G2'), 3);
const p3value: Cyclotomic3 = p3table.scalar[8][6];
const p3polynomial: CyclotomicLaurentPolynomial = p3generic.scalar[7][6];
const p3size: bigint = p3table.cardClass[6];
const p3specialized: CyclotomicNumericValueTable = p3generic.specialize(9);
// @ts-expect-error Cyclotomic table values require an explicit checked conversion.
const bigintOnly: bigint = p3value;
// @ts-expect-error Cyclotomic symbolic coefficients are not rational polynomials.
const polynomialOnly: ValuePolynomial = p3polynomial;
// @ts-expect-error Cyclotomic values require an explicit checked rational conversion.
const rationalOnly: Rational = cyclotomic;
// @ts-expect-error G2 symbolic branches must be 1 or 2 modulo 3.
greenTable(rootdatum('G2'), { qMod3: 0 });
cartanmat('B', 3);
// @ts-expect-error The public lattice arrays are immutable.
G.simpleroots[0][0] = 1;
// @ts-expect-error Split data do not masquerade as Frobenius cosets.
const coset: RootDatumCoset = G;

const fullGLCharacter: import('tschevie').DeligneLusztigCharacter = (
  await import('tschevie/unipotent')
).deligneLusztigCharacter(rootdatum('gl', 2), [0]);
const primaryType: import('tschevie').GeneralLinearClassType = [{ degree: 2, partition: [1] }];
const fullGLValue: import('tschevie').LaurentPolynomial = fullGLCharacter.value(primaryType);
const fullGLInfo: import('tschevie/unipotent').GeneralLinearClassInfo =
  fullGLCharacter.classInfo(primaryType);
const fullGLMultiplicity: import('tschevie').RationalLaurentPolynomial =
  fullGLInfo.classMultiplicity;
const fullGLNumeric: import('tschevie').NumericDeligneLusztigCharacter =
  fullGLCharacter.specialize(3);
const fullGLNumericValue: bigint = fullGLNumeric.value(primaryType);
const fullGLNumericInfo: import('tschevie/unipotent').NumericGeneralLinearClassInfo =
  fullGLNumeric.classTypes[0];
// @ts-expect-error Primary types retain immutable Jordan partitions.
fullGLInfo.parameter[0].partition.push(2);
// @ts-expect-error Exact numeric values retain bigint precision.
const fullGLApproximation: number = fullGLNumericValue;
// @ts-expect-error Ordinary Frobenius cosets and paired root data are the supported input boundary.
(await import('tschevie')).deligneLusztigCharacter(rootdatum('2F4'));
