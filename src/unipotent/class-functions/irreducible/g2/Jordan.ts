import { CyclotomicHalfPolynomial as Poly } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { integerInverse, multiply, type Matrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { symmetricCharacter } from '../../../classical/characters/SymmetricCharacters.js';
import { fourier, weylCharacters } from '../../../exceptional/G2Provider.js';
import { familySymbolicOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import {
  greenTable,
  unipotentClasses,
  unipotentValues,
  type ExactSymbolicValueTable,
  type ExactValueTableOptions,
} from '../../../green/ValueTables.js';
import { cyclicTypeAComponentNames } from '../../../type-a/CyclicTypeAData.js';
import { so4RootTuples } from '../../../type-d/so4/SO4Data.js';
import {
  group,
  weyl,
  type G2ParameterDomain,
  type G2Series,
  type SplitG2Field,
} from './Parameters.js';

/** One rational Jordan class for each allowed orbit, with sizes in the full split group. */
export interface G2ClassFamily {
  readonly series: G2Series;
  /** Native rational unipotent column of the connected centralizer, including its component mark. */
  readonly label: string;
  readonly domain: G2ParameterDomain;
  readonly multiplicity: Fraction;
  /** Number of rational marks on this geometric support for one semisimple orbit. */
  readonly rationalClassCount: number;
  readonly semisimple: boolean;
  readonly classSize: Fraction;
  readonly centralizerOrder: LaurentPolynomial;
}

interface WeylTerm {
  readonly relative: Matrix;
  readonly action: Matrix;
  readonly greenRow: number;
  readonly cycles: readonly number[];
}

export interface WeightedTorus {
  readonly action: Matrix;
  readonly weight: Rational;
}

export interface Position {
  readonly action: Matrix;
  readonly green: Poly;
}

function localTerms(
  domain: G2ParameterDomain,
  ambientRows: ReadonlyMap<string, number>,
  table?: ExactSymbolicValueTable,
): WeylTerm[] {
  const { W, F } = domain.centralizer;
  return enumerateWeylGroup(W).elements.map(({ word }) => {
    const relative = wordMatrix(W, word);
    const action = multiply(relative, F);
    if (table === undefined) {
      return { relative, action, greenRow: 0, cycles: [] };
    }
    let greenRow: number;
    if (domain.series === 'G2') {
      const index = ambientRows.get(String(action));
      if (index === undefined) {
        throw new Error('Missing G2 Weyl class');
      }
      greenRow = index;
    } else {
      greenRow = familySymbolicOrdinaryGreenRow(table.uc, word);
    }
    return { relative, action, greenRow, cycles: table.rowPartitions[greenRow] };
  });
}

// Group the positions once for the entire class family. A right coset A W(C)
// contributes to D precisely when D=A h F_C A^-1 for a unique h in W(C).
function rationalPositions(terms: readonly WeylTerm[]) {
  const seen = new Set<string>();
  const positions = new Map<string, { action: Matrix; row: number }[]>();

  for (const action of weyl) {
    if (seen.has(String(action))) {
      continue;
    }
    const inverse = integerInverse(action);
    for (const term of terms) {
      seen.add(String(multiply(action, term.relative)));
      const key = String(multiply(multiply(action, term.action), inverse));
      const list = positions.get(key) ?? [];
      list.push({ action, row: term.greenRow });
      positions.set(key, list);
    }
  }
  return positions;
}

/** Identify the six principal Green rows by conjugating the pinned torus representatives. */
export function ambientData(
  field: SplitG2Field,
  classes: readonly G2ParameterDomain[],
): {
  readonly green: ExactSymbolicValueTable;
  readonly values: ExactSymbolicValueTable;
  readonly rows: ReadonlyMap<string, number>;
  readonly order: LaurentPolynomial;
} {
  const uc = unipotentClasses(group, field.characteristic);
  let options: ExactValueTableOptions = { exact: true };
  if (field.characteristic !== 3) {
    options = { exact: true, qMod3: field.qMod3 };
  }
  const green = greenTable(uc, options);
  const rows = new Map<string, number>();

  for (const domain of classes) {
    if (domain.centralizer.W.semisimpleRank !== 0) {
      continue;
    }
    const row = green.rowNames.indexOf(domain.series.slice(2));
    if (row < 0) {
      throw new Error('Missing principal G2 torus label');
    }
    for (const a of weyl) {
      rows.set(String(multiply(multiply(a, domain.centralizer.F), integerInverse(a))), row);
    }
  }
  return {
    green,
    values: unipotentValues(uc, options),
    rows,
    order: connectedOrderPolynomial(classes[0].centralizer),
  };
}

type Ambient = ReturnType<typeof ambientData>;

function localGreen(domain: G2ParameterDomain, data: Ambient) {
  if (domain.series === 'G2') {
    return data.green;
  }
  if (domain.centralizer.W.semisimpleRank !== 0) {
    return greenTable(unipotentClasses(domain.centralizer, domain.field.characteristic), {
      exact: true,
    });
  }
  return undefined;
}

export interface MarkedClass {
  readonly family: G2ClassFamily;
  readonly column: number;
  positions(action: Matrix): readonly Position[];
}

/** Induce each local rational class size and retain the ordinary Green row in each rational position. */
export function markedClasses(domain: G2ParameterDomain, data: Ambient): readonly MarkedClass[] {
  const table = localGreen(domain, data);
  const order = connectedOrderPolynomial(domain.centralizer);
  const index = data.order.divExact(order);
  const positions = rationalPositions(localTerms(domain, data.rows, table));
  const result: MarkedClass[] = [];
  const { series, multiplicity } = domain;
  const names = table?.columnNames ?? ['1'];

  for (const [column, name] of names.entries()) {
    const size = table?.cardClass[column] ?? ONE;
    let local: Fraction;
    if (size instanceof Fraction) {
      local = size;
    } else {
      local = new Fraction(size);
    }

    // The generic unitary provider combines the regular SL3 classes. Here
    // 3 divides q+1, so they have three equal sizes and identical ordinary Green rows.
    let marks = [name];
    if (series === 'order3' && name === '3') {
      marks = cyclicTypeAComponentNames(3).classes.map((mark) => '3(' + mark + ')');
    }
    let rationalClassCount = marks.length;
    if (table !== undefined) {
      const [support] = table.classes[column];
      rationalClassCount *= table.classes.filter(([index]) => index === support).length;
    }
    const denominator = local.denominator * BigInt(marks.length);
    const classSize = new Fraction(index.mul(local.numerator), denominator);
    const centralizerOrder = order.mul(denominator).divExact(local.numerator);
    for (const label of marks) {
      const family = Object.freeze({
        series,
        label,
        domain,
        multiplicity,
        rationalClassCount,
        semisimple: column === 0,
        classSize,
        centralizerOrder,
      });
      result.push({
        family,
        column,
        positions(action: Matrix): readonly Position[] {
          return (positions.get(String(action)) ?? []).map(({ action, row }) => ({
            action,
            green: table?.scalar[row][column] ?? Poly.of(ONE),
          }));
        },
      });
    }
  }
  return result;
}

type DualTrace = (term: WeylTerm) => bigint;
interface LocalCharacter {
  readonly label: string;
  readonly trace: DualTrace;
  readonly denominator: bigint;
  readonly unipotentIndex?: number;
}

function dualLabels(domain: G2ParameterDomain, data: Ambient): LocalCharacter[] {
  if (domain.series === 'G2') {
    return data.values.rowNames.map((label, i) => ({
      label,
      unipotentIndex: i,
      denominator: 6n,
      trace: ({ greenRow }) =>
        BigInt(weylCharacters.reduce((sum, phi, k) => sum + fourier[k][i] * phi[greenRow], 0)),
    }));
  }
  if (domain.series === 'involution') {
    // Keep the two factors in the order of the pinned reflections 0 and 3.
    return ['2', '11'].flatMap((a) =>
      ['2', '11'].map((b) => ({
        label: a + ',' + b,
        denominator: 1n,
        trace: ({ greenRow }: WeylTerm) => {
          const [left, right] = so4RootTuples[greenRow];
          let sign = 1n;
          if (a === '11' && left === 1) {
            sign = -sign;
          }
          if (b === '11' && right === 1) {
            sign = -sign;
          }
          return sign;
        },
      })),
    );
  }
  const rank = domain.centralizer.W.semisimpleRank;
  if (rank === 0) {
    return [{ label: '1', trace: () => 1n, denominator: 1n }];
  }
  let partitions = [[2], [1, 1]];
  if (rank === 2) {
    partitions = [[3], [2, 1], [1, 1, 1]];
  }
  return partitions.map((partition) => ({
    label: partition.join(''),
    denominator: 1n,
    trace: ({ cycles }) => symmetricCharacter(partition, cycles),
  }));
}

export interface Expansion {
  readonly label: string;
  readonly uniform: boolean;
  readonly degree: Fraction;
  readonly tori: readonly WeightedTorus[];
  readonly native: readonly Poly[] | undefined;
}

/** Weyl Fourier coefficients in the rational dual centralizer, normalized at the identity. */
export function expansions(domain: G2ParameterDomain, data: Ambient): readonly Expansion[] {
  const terms = localTerms(domain, data.rows, localGreen(domain, data));
  return dualLabels(domain, data).map(({ label, trace, denominator, unipotentIndex }) => {
    const tori: WeightedTorus[] = [];
    let sum = ZERO;
    const divisor = denominator * BigInt(terms.length);
    for (const term of terms) {
      const value = trace(term);
      if (value === 0n) {
        continue;
      }
      const row = data.rows.get(String(term.action));
      if (row === undefined) {
        throw new Error('Missing ambient G2 torus');
      }
      const identity = data.green.scalar[row][0].toRationalPolynomial();
      if (identity instanceof Fraction) {
        throw new Error('Expected an integral G2 Green degree');
      }
      sum = sum.add(identity.mul(value));
      tori.push({ action: term.action, weight: new Rational(value, divisor) });
    }

    // Both extensions of a symmetric-group character to the graph coset
    // differ by a sign. The positive degree selects the irreducible.
    if (sum.coefficient(sum.degree) < 0n) {
      sum = sum.neg();
      for (const [i, term] of tori.entries()) {
        tori[i] = { action: term.action, weight: term.weight.mul(-1) };
      }
    }

    let native: readonly Poly[] | undefined;
    if (unipotentIndex !== undefined) {
      native = data.values.scalar[unipotentIndex];
    }
    const uniform = unipotentIndex === undefined || unipotentIndex < 2;
    return { label, uniform, tori, degree: new Fraction(sum, divisor), native };
  });
}
