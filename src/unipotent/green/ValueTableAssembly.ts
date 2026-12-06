import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicLaurentPolynomial } from '../../algebra/CyclotomicLaurentPolynomial.js';
import { freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import { finiteField, type FiniteField } from '../FiniteField.js';
import type { UnipotentValueProvider, ValueRowParameters } from '../UnipotentFamily.js';
import { familyValueProvider, providers, type ScalarPolynomial } from './ClassProviders.js';
import { UnipotentClasses, unipotentClasses } from './UnipotentClasses.js';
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
  ValueTableLabels,
  ValueTableOptions,
} from './ValueTableTypes.js';

function freezeRows<T>(rows: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return Object.freeze(rows.map((row) => Object.freeze([...row])));
}

type RowParameterFields = {
  -readonly [K in keyof ValueRowParameters]: ValueRowParameters[K];
};

function branchLabels(fieldBranch?: bigint): Pick<ValueTableLabels, 'fieldBranch'> {
  if (fieldBranch === undefined) {
    return {};
  }

  return { fieldBranch };
}

function numericLabels(
  table: ValueTableLabels & { readonly cardClass: readonly ValuePolynomial[] },
  field: FiniteField,
): Omit<NumericValueTable, 'scalar'> {
  familyValueProvider(table.uc, table.fieldBranch).validateField(field, table.qMod3);

  let residueLabels: Pick<ValueTableLabels, 'qMod3'> = {};

  if (table.qMod3 !== undefined) {
    residueLabels = { qMod3: table.qMod3 };
  }

  const rowParameters: RowParameterFields = {};

  if (table.factorRows !== undefined) {
    rowParameters.factorRows = table.factorRows;
  }

  if (table.rowWords !== undefined) {
    rowParameters.rowWords = table.rowWords;
  }

  if (table.rowSeries !== undefined) {
    rowParameters.rowSeries = table.rowSeries;
  }

  if (table.rowSymbols) {
    rowParameters.rowSymbols = table.rowSymbols;
  }

  if (table.rowBipartitions) {
    rowParameters.rowBipartitions = table.rowBipartitions;
  }

  if (table.rowDegeneracies) {
    rowParameters.rowDegeneracies = table.rowDegeneracies;
  }

  return {
    kind: table.kind,
    ...residueLabels,
    uc: table.uc,
    ...branchLabels(table.fieldBranch),
    ...rowParameters,
    rowNames: table.rowNames,
    columnNames: table.columnNames,
    rowPartitions: table.rowPartitions,
    columnPartitions: table.columnPartitions,
    classes: table.classes,
    cardClass: Object.freeze(table.cardClass.map((x) => x.evaluate(field.q).toBigInt())),
    fieldSize: field.q,
    characteristic: field.characteristic,
    frobeniusPower: field.exponent,
  };
}

function specialize(table: SymbolicValueTable, field: FiniteField): NumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((x) => x.evaluate(field.q).toBigInt()))),
  });
}

function specializeCyclotomic(
  table: CyclotomicSymbolicValueTable,
  field: FiniteField,
): CyclotomicNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((x) => x.evaluate(field.q)))),
  });
}

function labels(
  uc: UnipotentClasses,
  f: UnipotentValueProvider<ScalarPolynomial>,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): ValueTableLabels {
  if (requested !== undefined && requested !== 1 && requested !== 2) {
    throw new RangeError('qMod3 must be 1 or 2');
  }

  if (requested !== undefined && f.residue() === undefined) {
    throw new RangeError(
      'Symbolic qMod3 residue branches are only supported for G2 in characteristic 2 or p > 3',
    );
  }

  const residue = requested ?? f.residue();
  const rowParameters = f.rowParameters?.(kind);
  let residueLabels: Pick<ValueTableLabels, 'qMod3'> = {};

  if (residue !== undefined) {
    residueLabels = { qMod3: residue };
  }

  let rowNames: readonly string[];

  if (kind === 'green') {
    rowNames = Object.freeze([...f.greenRowNames]);
  } else {
    rowNames = Object.freeze([...f.unipotentRowNames]);
  }

  const columnNames = Object.freeze([...f.columnNames]);
  let rowPartitions: Matrix;

  if (kind === 'green') {
    rowPartitions = freezeMatrix(f.torusPartitions);
  } else {
    rowPartitions = freezeMatrix(f.characterPartitions);
  }

  return {
    kind,
    ...rowParameters,
    ...residueLabels,
    ...branchLabels(f.fieldBranch),
    uc,
    rowNames,
    columnNames,
    rowPartitions,
    columnPartitions: freezeMatrix(f.classPartitions),
    classes: Object.freeze(
      f.rationalClasses.map((pair) => Object.freeze([...pair] as [number, number])),
    ),
  };
}

function symbolic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
  fieldSize?: number | bigint,
): SymbolicValueTable {
  const provider = familyValueProvider(uc, fieldSize),
    f = provider.rationalValues();
  const metadata = labels(uc, provider, kind, requested);
  const table: SymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(f.table(kind, metadata.qMod3)),
    cardClass: Object.freeze([...provider.classSizes]),

    specialize: (size) => specialize(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

function specializeSquareRoot(
  table: SquareRootSymbolicValueTable,
  field: FiniteField,
): SquareRootNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((p) => p.evaluate(field.q)))),
  });
}

function symbolicSquareRoot(
  uc: UnipotentClasses,
  requested?: 1 | 2,
  fieldSize?: number | bigint,
): SquareRootSymbolicValueTable {
  const provider = familyValueProvider(uc, fieldSize);
  const metadata = labels(uc, provider, 'green', requested);
  let scalar: readonly (readonly SquareRootLaurentPolynomial[])[];

  if (provider.squareRootTable) {
    scalar = provider.squareRootTable('green', metadata.qMod3);
  } else {
    scalar = provider
      .rationalValues()
      .table('green', metadata.qMod3)
      .map((row) => row.map(SquareRootLaurentPolynomial.of));
  }

  const table: SquareRootSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(scalar),
    cardClass: Object.freeze([...provider.classSizes]),
    specialize: (size: number | bigint): SquareRootNumericValueTable =>
      specializeSquareRoot(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

/** Keep generalized Green half-powers symbolic or specialize them with exact square roots. */
export function squareRootGreenTable(
  input: ValueInput,
  parameter?: number | bigint | SquareRootValueTableOptions,
): SquareRootSymbolicValueTable | SquareRootNumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    return symbolicSquareRoot(classRecord(input), parameter?.qMod3, parameter?.fieldSize);
  }

  const field = inputField(input, parameter);
  const uc = numericClassRecord(input, field);

  return specializeSquareRoot(
    symbolicSquareRoot(uc, familyValueProvider(uc, field.q).residue(field), field.q),
    field,
  );
}

function symbolicCyclotomic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
  fieldSize?: number | bigint,
): CyclotomicSymbolicValueTable {
  const f = familyValueProvider(uc, fieldSize),
    metadata = labels(uc, f, kind, requested);
  let scalar: readonly (readonly CyclotomicLaurentPolynomial[])[];

  if (f.cyclotomicTable !== undefined) {
    scalar = f.cyclotomicTable(kind, metadata.qMod3);
  } else {
    scalar = f.table(kind, metadata.qMod3).map((row) => row.map(CyclotomicLaurentPolynomial.of));
  }

  const table: CyclotomicSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(scalar),
    cardClass: Object.freeze([...f.classSizes]),

    specialize: (size) => specializeCyclotomic(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

/** Reuse a supplied class record or select the datum's characteristic-specific records. */
function classRecord(input: ValueInput, characteristic: number = 0): UnipotentClasses {
  if (input instanceof UnipotentClasses) {
    return input;
  } else {
    return unipotentClasses(input, characteristic);
  }
}

/** Resolve the field before choosing a provider; an explicit class record keeps its branch. */
function inputField(input: ValueInput, size: number | bigint): FiniteField {
  let characteristic = 0;

  if (input instanceof UnipotentClasses) {
    characteristic = input.characteristic;
  }

  return finiteField(size, characteristic);
}

/** Ask a characteristic-specific provider for its numeric branch before requesting values. */
function numericClassRecord(input: ValueInput, field: FiniteField): UnipotentClasses {
  if (input instanceof UnipotentClasses) {
    return input;
  }

  let candidateCharacteristic = 0;

  if (field.characteristic === 2) {
    candidateCharacteristic = 2;
  }

  // This candidate avoids constructing odd-characteristic Spin metadata for a
  // characteristic-two request. Providers retain generic records when their
  // values are characteristic-independent, preserving the existing type-A API.
  const candidate = classRecord(input, candidateCharacteristic);
  const characteristic = providers.get(candidate)!.specializationCharacteristic?.(field) ?? 0;

  return classRecord(input, characteristic);
}

/** Assemble a rational symbolic table or select and specialize its exact finite-field branch. */
export function valueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    return symbolic(classRecord(input), kind, parameter?.qMod3, parameter?.fieldSize);
  }

  const field = inputField(input, parameter);
  const uc = numericClassRecord(input, field);

  return specialize(
    symbolic(uc, kind, familyValueProvider(uc, field.q).residue(field), field.q),
    field,
  );
}

/** Assemble the Q(zeta3) boundary, preserving its symbolic residue and numeric class conventions. */
export function cyclotomicValueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    const uc = classRecord(input);

    return symbolicCyclotomic(uc, kind, parameter?.qMod3, parameter?.fieldSize);
  }

  const field = inputField(input, parameter);
  const uc = classRecord(input, field.characteristic);

  return specializeCyclotomic(
    symbolicCyclotomic(uc, kind, familyValueProvider(uc, field.q).residue(field), field.q),
    field,
  );
}

function specializeExact(
  table: ExactSymbolicValueTable,
  field: FiniteField,
): ExactNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((p) => p.evaluate(field.q)))),
  });
}

function symbolicExact(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  options: ExactValueTableOptions,
): ExactSymbolicValueTable {
  const provider = familyValueProvider(uc, options.fieldSize);
  const metadata = labels(uc, provider, kind, options.qMod3);
  let scalar: readonly (readonly CyclotomicHalfPolynomial[])[];

  if (provider.exactTable) {
    scalar = provider.exactTable(kind, metadata.qMod3);
  } else {
    scalar = provider
      .table(kind, metadata.qMod3)
      .map((row) => row.map(CyclotomicHalfPolynomial.of));
  }

  const table: ExactSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(scalar),
    cardClass: Object.freeze([...provider.classSizes]),
    specialize: (size: number | bigint): ExactNumericValueTable =>
      specializeExact(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

/** Assemble arbitrary cyclotomic half-powers and validate the field branch before exact specialization. */
export function exactValueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter: number | bigint | ExactValueTableOptions,
): ExactSymbolicValueTable | ExactNumericValueTable {
  if (typeof parameter === 'object') {
    return symbolicExact(classRecord(input), kind, parameter);
  }

  const field = inputField(input, parameter);
  const uc = numericClassRecord(input, field);
  const options: ExactValueTableOptions = { exact: true, fieldSize: field.q };
  const residue = familyValueProvider(uc, field.q).residue(field);

  if (residue !== undefined) {
    return specializeExact(symbolicExact(uc, kind, { ...options, qMod3: residue }), field);
  }

  return specializeExact(symbolicExact(uc, kind, options), field);
}
