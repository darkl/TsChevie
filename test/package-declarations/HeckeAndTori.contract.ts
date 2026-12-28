import { Coxeter, rootdatum, Rational } from 'tschevie';

const heckeParameter: import('tschevie/hecke').MultivariateLaurentPolynomial = (
  await import('tschevie/hecke')
).MultivariateLaurentPolynomial.variable('x');
const heckeAlgebra: import('tschevie').HeckeAlgebra = new (
  await import('tschevie/hecke')
).HeckeAlgebra(new Coxeter('A', 1), [[heckeParameter, -1]]);
const heckeElement: import('tschevie/hecke').HeckeElement = heckeAlgebra.T([0, 0]);
const heckeCoefficient: import('tschevie').MultivariateLaurentPolynomial = heckeElement.coefficient(
  [0],
);
const heckeCanonical: import('tschevie').CanonicalMultivariatePolynomial =
  heckeCoefficient.toCanonical(['x']);
const heckeValue: Rational = heckeCoefficient.evaluate({ x: 3n });
const heckeTerm: import('tschevie/hecke').HeckeTerm = heckeElement.terms[0];
// @ts-expect-error Standard-basis words are immutable.
heckeTerm.word.push(0);
// @ts-expect-error Exact coefficients retain their polynomial type.
const heckeApproximation: number = heckeCoefficient;
// @ts-expect-error Quadratic parameter roots occur in pairs.
new (await import('tschevie')).HeckeAlgebra(new Coxeter('A', 1), [[1]]);

const klVariable = (await import('tschevie/hecke')).MultivariateLaurentPolynomial.variable('v');
const klOptions: import('tschevie/hecke').KazhdanLusztigOptions = {
  normalization: 'standard',
  variable: 'v',
};
const klMode: import('tschevie').HeckeNormalization = 'normalized';
const klParent = new (await import('tschevie')).HeckeAlgebra(
  new Coxeter('A', 1),
  klVariable.pow(2),
);
const klBasis: import('tschevie').KazhdanLusztigBasis = new (
  await import('tschevie/hecke')
).KazhdanLusztigBasis(klParent, [1], klOptions);
const klElement: import('tschevie/hecke').HeckeElement = klBasis.basis([0]);
const klBar: import('tschevie').HeckeElement = klBasis.bar(klElement);
const klCoefficient: import('tschevie/hecke').MultivariateLaurentPolynomial =
  klBasis.barCoefficient(new Rational(1, 3));
const klWeight: number = klBasis.weight([0]);
// @ts-expect-error Positive weights are a readonly public input, retained immutably.
klBasis.weights.push(2);
// @ts-expect-error The coefficient order and normalization are explicit named options.
new (await import('tschevie')).KazhdanLusztigBasis(klParent, [1], { normalization: 'automatic' });
// @ts-expect-error C-prime elements retain their exact algebra type.
const klApproximation: number = klElement;

const polynomial: import('tschevie').LaurentPolynomial = (
  await import('tschevie/hecke')
).kazhdanLusztigPolynomial(heckeAlgebra.group, [], [0]);
const cBasis: import('tschevie/hecke').HeckeElement = klBasis.basis([0], 'c');
const convention: import('tschevie').KazhdanLusztigConvention = 'c';
const coordinates: readonly import('tschevie').KazhdanLusztigTerm[] = klBasis.coordinates(
  cBasis,
  convention,
);
const expanded: typeof cBasis = klBasis.expand(coordinates, convention);
const inverse: typeof cBasis = klElement.inverse();
// @ts-expect-error C and C-prime are the supported KL conventions.
klBasis.basis([0], 'dual');
// @ts-expect-error Polynomial coefficients are immutable exact integers.
polynomial.coefficients[0] = 1;
// @ts-expect-error Coordinates remain immutable.
coordinates.push({ word: [], coefficient: heckeParameter });
// @ts-expect-error Inversion is an operation on this element without an argument.
klElement.inverse(1);
const dualConvention: import('tschevie').KazhdanLusztigConvention = 'dprime';
const nativeDual: import('tschevie/hecke').HeckeElement = klBasis.basis([0], dualConvention);
const traceDual: typeof nativeDual = klBasis.dualBasis([0], 'cprime');
const pairing: typeof heckeParameter = klParent.tracePairing(klElement, traceDual);
const standardTrace: typeof heckeParameter = klParent.trace(nativeDual);
// @ts-expect-error The canonical trace requires an element of the algebra.
klParent.trace([0]);
// @ts-expect-error Both slots of the trace form take algebra elements.
klParent.tracePairing(klElement, 1);
// @ts-expect-error Dual bases retain explicit named conventions.
klBasis.dualBasis([0], 'dual');
const cellOptions: import('tschevie').KazhdanLusztigCellsOptions = { maximumElements: 8 };
const cellData: import('tschevie/hecke').KazhdanLusztigCells = new (
  await import('tschevie')
).KazhdanLusztigCells(klBasis, cellOptions);
const cellSide: import('tschevie').KazhdanLusztigCellSide = 'two-sided';
const actionSide: import('tschevie/hecke').KazhdanLusztigActionSide = 'right';
const cellPart: import('tschevie').KazhdanLusztigCell = cellData.cell(cellSide, []);
const cellPartition: import('tschevie/hecke').KazhdanLusztigCellPartition = cellData.leftCells;
const cellOrder: import('tschevie').KazhdanLusztigPreorder = cellData.cellPreorder(cellSide);
const elementOrder: import('tschevie/hecke').KazhdanLusztigPreorder = cellData.preorder('left');
const cellComparison: boolean = cellData.precedes('left', [0], []);
const cellTerms: readonly import('tschevie').KazhdanLusztigCellTerm[] = cellData.action(
  actionSide,
  0,
  [],
);
const cellCoefficient: import('tschevie').MultivariateLaurentPolynomial = cellTerms[0].coefficient;
// @ts-expect-error Cells retain immutable reduced words.
cellPart[0].push(0);
// @ts-expect-error Preorder matrices are immutable.
cellOrder[0][0] = false;
// @ts-expect-error A simple action has one multiplication side.
cellData.action('two-sided', 0, []);
// @ts-expect-error C-prime coefficients retain their exact Laurent type.
const approximateCellCoefficient: number = cellTerms[0].coefficient;

const cellConvention: import('tschevie/hecke').KazhdanLusztigCellConvention = 'sign-dual';
const quotient: import('tschevie').KazhdanLusztigCellRepresentation =
  cellData.leftCellRepresentation([], cellConvention);
const matrix: import('tschevie/hecke').HeckeRepresentationMatrix = quotient.generator(0);
const wordMatrix: import('tschevie').HeckeRepresentationMatrix = quotient.matrix([0, 0]);
const elementTrace: typeof heckeParameter = quotient.trace(klElement);
const cellCharacter: import('tschevie/hecke').KazhdanLusztigCellCharacter = quotient.character();
const constituents: readonly number[] = cellCharacter.constituents;
const cellTrace: typeof heckeParameter = cellCharacter.values[0];
// @ts-expect-error Only the two indicated generator conventions are available.
cellData.leftCellRepresentation([0], 'descent');
// @ts-expect-error Matrix entries are immutable.
matrix[0][0] = heckeParameter;
// @ts-expect-error Signed generator matrices retain exact coefficients.
const approximateEntry: number = quotient.generators[0][0][0];
// @ts-expect-error Ordered multiplicities are immutable.
cellCharacter.multiplicities[0] = 0;
// @ts-expect-error Character expansion takes a table, not a generator word.
quotient.character([0]);

const graphModule = await import('tschevie/hecke');
const selectedModel: import('tschevie').HeckeModel = await graphModule.heckeRepresentation(
  heckeAlgebra,
  0n,
);
const selectedIndex: bigint = selectedModel.index;
const modelColumn: import('tschevie/hecke').HeckeRepresentationColumn = selectedModel.column(
  [0],
  0,
);
if (selectedModel.kind === 'specht') {
  const entry: number = selectedModel.tableau(0)[0][0];
  // @ts-expect-error Tableau rows are immutable.
  selectedModel.tableau(0)[0].push(2);
} else if (selectedModel.kind === 'bipartition') {
  const bitableau: import('tschevie/hecke').StandardBitableau = selectedModel.bitableau(0);
  // @ts-expect-error Both diagrams have immutable rows.
  bitableau[1][0][0] = 1;
  // @ts-expect-error A bipartition model needs two component shapes.
  graphModule.bipartitionRepresentation(heckeAlgebra, [[2]]);
} else if (selectedModel.kind === 'evenSigned') {
  const signed: import('tschevie/hecke/representation').EvenSignedRepresentation = selectedModel;
  const split: 0 | 1 | undefined = signed.parameter.degeneracy;
  // @ts-expect-error Split rows have exactly two possible indices.
  graphModule.evenSignedRepresentation(heckeAlgebra, [[2], [2]], 2);
  // @ts-expect-error The generic parameter is immutable.
  signed.parameter.bipartition[0].push(1);
} else if (selectedModel.kind === 'explicit') {
  const formula: import('tschevie/hecke').ExplicitHeckeRepresentation = selectedModel;
  const degree: number = formula.parameter.degree;
  // @ts-expect-error Direct exceptional formulas have native exceptional parameters.
  const shape: readonly number[] = formula.parameter.partition;
} else if (selectedModel.kind === 'wgraph') {
  const stored: import('tschevie').StoredWGraph = selectedModel.graph;
} else {
  const factor: import('tschevie/hecke').HeckeModelFactor = selectedModel.factors[0];
  const connected: import('tschevie').ConnectedHeckeModel = factor.model;
  // @ts-expect-error A decomposition preserves each local generator embedding.
  factor.generators[0] = 1;
}
// @ts-expect-error Native rows take integer indices, not display strings.
graphModule.heckeRepresentation(heckeAlgebra, '11');
// @ts-expect-error Direct Specht selection takes a partition.
graphModule.spechtRepresentation(heckeAlgebra, 1);

const loadGraph: Promise<import('tschevie').StoredWGraph> = graphModule.loadIrreducibleWGraph(
  new Coxeter('E', 7),
  59,
);
// @ts-expect-error The on-demand graph needs to be awaited.
graphModule.dualWGraph(loadGraph);
const cellGraph: import('tschevie').LeftCellWGraph = graphModule.leftCellWGraph(cellData, []);
const compact: import('tschevie/hecke').ChevieWGraph = graphModule.toChevieWGraph(cellGraph);
const graph: import('tschevie').WGraph = graphModule.wGraphFromChevie(
  klParent.group,
  compact,
  'cell',
);
const graphAction: import('tschevie/hecke').WGraphRepresentation = graphModule.wGraphRepresentation(
  klParent,
  graph,
);
const certificate: readonly number[] | undefined = graphAction.character().matrixColumns;
// @ts-expect-error A character certificate has immutable column indices.
certificate?.push(2);
const sparseRepresentation: import('tschevie').IndexedHeckeRepresentation = graphAction;
const sparseColumn: import('tschevie/hecke').HeckeRepresentationColumn =
  sparseRepresentation.column(klElement, 0);
// @ts-expect-error Sparse target entries are immutable.
sparseColumn[0].row = 1;
// @ts-expect-error A sparse image requires a source column.
graphAction.column([0]);
// @ts-expect-error The ordered basis is immutable.
graphAction.graph.descents[0].push(1);
// @ts-expect-error A C-prime quotient and a graph are distinct inputs.
graphModule.wGraphRepresentation(klParent, quotient);
// @ts-expect-error A Laurent coefficient cannot be a constant graph weight.
graphModule.wGraph(klParent.group, [[0], []], [{ x: 0, y: 1, xy: klVariable }]);
// @ts-expect-error The cell basis convention is separate from the graph edge sign.
graphModule.wGraphRepresentation(klParent, graph, { convention: 'cprime' });

const heckeCharacters: import('tschevie/hecke').HeckeCharacterTable = (
  await import('tschevie')
).heckeCharacterTable(klParent);
const characterParameters: readonly import('tschevie').HeckeCharacterParameter[] =
  heckeCharacters.rowParameters;
const characterParameter = characterParameters[0];
if (characterParameter.family !== 'A') {
  throw new Error('Expected A parameter');
}
const characterPartition: import('tschevie/hecke').HeckePartitionParameter = characterParameter;
const characterValues: import('tschevie').HeckeCharacterValues = heckeCharacters.values;
const heckeTrace: import('tschevie').MultivariateLaurentPolynomial = heckeCharacters.value(0, 0);
const heckeOrder: bigint = heckeCharacters.order;
// @ts-expect-error Partition labels are immutable.
characterPartition.partition.push(1);
// @ts-expect-error Exact trace matrices are immutable.
characterValues[0][0] = heckeTrace;
// @ts-expect-error Hecke traces are exact polynomials.
const approximateHeckeTrace: number = heckeTrace;

const standardSchurs: import('tschevie/hecke').HeckeSchurElements = (
  await import('tschevie')
).schurElements(klParent);
const rowSchur: import('tschevie').MultivariateLaurentPolynomial = heckeCharacters.schurElement(0);
const alignedSchurs: readonly import('tschevie').MultivariateLaurentPolynomial[] =
  heckeCharacters.schurElements;
// @ts-expect-error Schur vectors are immutable.
standardSchurs.push(rowSchur);
// @ts-expect-error Schur elements retain exact Laurent coefficients.
const approximateSchur: number = rowSchur;
// @ts-expect-error A Schur row uses a zero-based numeric character index.
heckeCharacters.schurElement('111');

const signedHeckeCharacters = (await import('tschevie/hecke')).heckeCharacterTable(
  new (await import('tschevie')).HeckeAlgebra(new (await import('tschevie')).Coxeter('B', 2)),
);
const signedHeckeParameter = signedHeckeCharacters.rowParameters[1];
if (signedHeckeParameter.family !== 'B') {
  throw new Error('Expected B parameter');
}
const heckeBipartition: import('tschevie').HeckeBipartitionParameter = signedHeckeParameter;
const twoHeckePartitions: readonly [readonly number[], readonly number[]] =
  heckeBipartition.bipartition;
// @ts-expect-error Bipartition rows retain immutable numeric parts.
heckeBipartition.bipartition[0].push(2);
// @ts-expect-error The family tag distinguishes partition and bipartition parameters.
const wrongHeckeFamily: import('tschevie/hecke').HeckePartitionParameter = heckeBipartition;

const signedSchurVector: import('tschevie/hecke').HeckeSchurElements =
  signedHeckeCharacters.schurElements;
const signedSchurElement: import('tschevie').MultivariateLaurentPolynomial =
  signedHeckeCharacters.schurElement(1);
// @ts-expect-error The B/C Schur vector retains the same immutable exact type.
signedSchurVector[0] = signedSchurElement;

const g2HeckeOptions: import('tschevie/hecke').HeckeCharacterTableOptions = {
  rootProduct: (await import('tschevie')).MultivariateLaurentPolynomial.variable('q'),
};
const g2HeckeTable = (await import('tschevie')).heckeCharacterTable(
  new (await import('tschevie/hecke')).HeckeAlgebra(new (await import('tschevie')).Coxeter('G', 2)),
  g2HeckeOptions,
);
const g2HeckeRow = g2HeckeTable.rowParameters[0];
if (g2HeckeRow.family !== 'G2' || g2HeckeRow.kind !== 'character') {
  throw new Error('Expected G2 character parameter');
}
const g2HeckeCharacter: import('tschevie/hecke').HeckeG2CharacterParameter = g2HeckeRow;
const g2HeckeDegree: 1 | 2 = g2HeckeCharacter.degree;
const g2HeckePrime: 1 | 2 | undefined = g2HeckeCharacter.index;
const g2HeckeColumn = g2HeckeTable.columnParameters[0];
if (g2HeckeColumn.family !== 'G2' || g2HeckeColumn.kind !== 'class') {
  throw new Error('Expected G2 class parameter');
}
const g2HeckeClass: import('tschevie').HeckeG2ClassParameter = g2HeckeColumn;
const g2HeckeClassOrder: 1 | 2 | 3 | 6 = g2HeckeClass.order;
// @ts-expect-error Exceptional characters retain their immutable degree/b-invariant labels.
g2HeckeCharacter.bInvariant = 3;
// @ts-expect-error Exceptional rows use exceptional labels rather than partitions.
g2HeckeCharacter.partition;
const invalidG2Options: import('tschevie').HeckeCharacterTableOptions = {
  // @ts-expect-error A chosen root product has an exact polynomial or rational type.
  rootProduct: 'sqrt(u*v)',
};

const g2SchurVector: import('tschevie/hecke').HeckeSchurElements = (
  await import('tschevie')
).schurElements(g2HeckeTable.algebra, g2HeckeOptions);
const g2SelectedSchur: import('tschevie').MultivariateLaurentPolynomial =
  g2HeckeTable.schurElement(4);
// @ts-expect-error Exact G2 Schur vectors are immutable.
g2SchurVector[4] = g2SelectedSchur;

const f4HeckeTable = (await import('tschevie/hecke')).heckeCharacterTable(
  new (await import('tschevie')).HeckeAlgebra(new (await import('tschevie')).Coxeter('F', 4)),
);
const f4HeckeRow = f4HeckeTable.rowParameters[0];
if (f4HeckeRow.family !== 'F4' || f4HeckeRow.kind !== 'character') {
  throw new Error('Expected F4 character parameter');
}
const f4HeckeCharacter: import('tschevie/hecke').HeckeF4CharacterParameter = f4HeckeRow;
const f4HeckeDegree: 1 | 2 | 4 | 6 | 8 | 9 | 12 | 16 = f4HeckeCharacter.degree;
const f4HeckeColumn = f4HeckeTable.columnParameters[0];
if (f4HeckeColumn.family !== 'F4' || f4HeckeColumn.kind !== 'class') {
  throw new Error('Expected F4 class parameter');
}
const f4HeckeClass: import('tschevie').HeckeF4ClassParameter = f4HeckeColumn;
const f4HeckeOrder: 1 | 2 | 3 | 4 | 6 | 8 | 12 = f4HeckeClass.order;
// @ts-expect-error Native F4 character labels are immutable.
f4HeckeCharacter.bInvariant = 0;
const invalidF4Character: import('tschevie').HeckeF4CharacterParameter = {
  family: 'F4',
  kind: 'character',
  // @ts-expect-error F4 has no native degree-three character label.
  degree: 3,
  bInvariant: 0,
};

const semisimpleOptions: import('tschevie/rootdata').SemisimpleClassesOptions = {
  maximumPoints: 1000,
};
const semisimpleCatalog: import('tschevie/rootdata').SemisimpleClasses = (
  await import('tschevie')
).semisimpleClasses(rootdatum('pgl', 2), 3, semisimpleOptions);
const semisimpleClass: import('tschevie').SemisimpleClass = semisimpleCatalog.classes[0];
const semisimpleTorus: import('tschevie/rootdata').RationalSemisimpleTorus =
  semisimpleCatalog.tori[0];
const semisimpleOrder: bigint = semisimpleClass.rationalClass.centralizerOrder;
const semisimpleCyclicFactors: readonly bigint[] = semisimpleTorus.invariants;
// @ts-expect-error The complete rational class list is immutable.
semisimpleCatalog.classes.push(semisimpleClass);
// @ts-expect-error Torus Smith factors are exact immutable bigints.
semisimpleTorus.invariants.push(2n);
const e6HeckeTable = (await import('tschevie/hecke')).heckeCharacterTable(
  new (await import('tschevie')).HeckeAlgebra(new Coxeter('E', 6)),
);
const e6HeckeRow = e6HeckeTable.rowParameters[0];
if (e6HeckeRow.family !== 'E6' || e6HeckeRow.kind !== 'character') {
  throw new Error('Expected native E6 character label');
}
const e6Character: import('tschevie/hecke').HeckeE6CharacterParameter = e6HeckeRow;
const e6Degree: 1 | 6 | 10 | 15 | 20 | 24 | 30 | 60 | 64 | 80 | 81 | 90 = e6Character.degree;
const e6Column = e6HeckeTable.columnParameters[0];
if (e6Column.family !== 'E6' || e6Column.kind !== 'class') {
  throw new Error('Expected native E6 class label');
}
const e6Class: import('tschevie').HeckeE6ClassParameter = e6Column;
const e6Order: 1 | 2 | 3 | 4 | 5 | 6 | 8 | 9 | 10 | 12 = e6Class.order;
// @ts-expect-error Native E6 character labels are immutable.
e6Character.bInvariant = 0;
const e7Options: import('tschevie/hecke').HeckeCharacterTableOptions = {
  rootParameter: heckeParameter,
};
const e7HeckeTable = (await import('tschevie/hecke')).heckeCharacterTable(
  new (await import('tschevie')).HeckeAlgebra(new Coxeter('E', 7), heckeParameter.pow(2)),
  e7Options,
);
const e7HeckeRow = e7HeckeTable.rowParameters[58];
if (e7HeckeRow.family !== 'E7' || e7HeckeRow.kind !== 'character') {
  throw new Error('Expected native E7 character label');
}
const e7Character: import('tschevie/hecke').HeckeE7CharacterParameter = e7HeckeRow;
const e7Degree:
  | 1
  | 7
  | 15
  | 21
  | 27
  | 35
  | 56
  | 70
  | 84
  | 105
  | 120
  | 168
  | 189
  | 210
  | 216
  | 280
  | 315
  | 336
  | 378
  | 405
  | 420
  | 512 = e7Character.degree;
const e7Column = e7HeckeTable.columnParameters[54];
if (e7Column.family !== 'E7' || e7Column.kind !== 'class') {
  throw new Error('Expected native E7 class label');
}
const e7Class: import('tschevie').HeckeE7ClassParameter = e7Column;
const e7Order: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 14 | 15 | 18 | 30 = e7Class.order;
// @ts-expect-error E7 native labels are immutable.
e7Character.bInvariant = 0;
const e8Options: import('tschevie').HeckeCharacterTableOptions = { rootParameter: heckeParameter };
const e8HeckeTable = (await import('tschevie/hecke')).heckeCharacterTable(
  new (await import('tschevie')).HeckeAlgebra(new Coxeter('E', 8), heckeParameter.pow(2)),
  e8Options,
);
const e8Row = e8HeckeTable.rowParameters[61];
if (e8Row.family !== 'E8' || e8Row.kind !== 'character') {
  throw new Error('Expected E8 character metadata');
}
const e8Character: import('tschevie/hecke').HeckeE8CharacterParameter = e8Row;
const e8Degree: import('tschevie').HeckeE8CharacterParameter['degree'] = e8Character.degree;
const e8Column = e8HeckeTable.columnParameters[64];
if (e8Column.family !== 'E8' || e8Column.kind !== 'class') {
  throw new Error('Expected E8 class metadata');
}
const e8Class: import('tschevie').HeckeE8ClassParameter = e8Column;
const e8Order: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 14 | 15 | 18 | 20 | 24 | 30 =
  e8Class.order;
const e8Trace: import('tschevie/hecke').MultivariateLaurentPolynomial = e8HeckeTable.value(61, 64);
// @ts-expect-error Native labels are immutable.
e8Character.bInvariant = 1;
// @ts-expect-error E8 Weyl degrees are restricted to the source list.
const absentE8Degree: typeof e8Degree = 512;
// @ts-expect-error E8 class names are immutable.
e8Class.name = 'A_0';

const componentChoice: import('tschevie/hecke').HeckeFactorOptions = {
  rootParameter: heckeParameter,
};
const directOptions: import('tschevie').HeckeCharacterTableOptions = {
  factors: [{}, componentChoice],
};
const direct = new (await import('tschevie')).HeckeCharacterTable(
  new (await import('tschevie/hecke')).HeckeAlgebra(new Coxeter('D', 2)),
  directOptions,
);
const productSize: bigint = direct.size;
const productShape: readonly number[] = direct.factorSizes;
const position: import('tschevie').HeckeTableIndex = [1, 0] as const;
const tensorRow: import('tschevie/hecke').HeckeCharacterRow = direct.row(position);
const tensorClass: import('tschevie').HeckeClassColumn = direct.column(0n);
const tensorTrace: typeof heckeParameter = direct.value(position, 1n);
const tensorSchur: typeof heckeParameter = direct.schurElement([1, 1]);
if (tensorRow.parameter.family !== 'product') {
  throw new Error('Expected a product row');
}
const productLabel: import('tschevie').HeckeProductParameter = tensorRow.parameter;
const componentLabel: import('tschevie/hecke').HeckeFactorParameter = productLabel.factors[0];
// @ts-expect-error Product positions are immutable.
productLabel.indices[0] = 1;
// @ts-expect-error The factor list is immutable.
productLabel.factors[1] = componentLabel;
// @ts-expect-error Only flat indices may be bigints.
direct.value([1n, 0], position);
// @ts-expect-error Component choices are a single level in cartantype order.
const nested: import('tschevie').HeckeFactorOptions = { factors: [] };
