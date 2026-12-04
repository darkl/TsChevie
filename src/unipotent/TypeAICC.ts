// Stored ICC conventions follow MIT Chevie.jl src/Ucl.jl and tbl/weyla.jl / tbl/weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix } from '../algebra/Matrix.js';
import type { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import { gcd, safeNumber } from '../algebra/Rational.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { cyclicPhaseName, cyclicTypeACenter, cyclicTypeASeries } from './CyclicTypeAData.js';
import type { ICCSeriesData, ICCTableOptions } from './ICCTypes.js';
import { finiteField, type FiniteField } from './FiniteField.js';
import { typeAEnnola } from './TypeADegrees.js';
import { partitionName } from './PartitionNames.js';
import { freezeTypeAMatrix, typeAFactorization } from './TypeAFactorization.js';
import type { UnipotentClasses } from './UnipotentValues.js';
import type { CentralCharacterValue } from './UnipotentFamily.js';

type TypeAICCMatrixData = Omit<
  ICCSeriesData,
  | 'classPartitions'
  | 'rowNames'
  | 'localSystems'
  | 'levi'
  | 'seriesCount'
  | 'centralCharacter'
  | 'fieldBranch'
  | 'validateField'
>;
const cache = new Map<string, TypeAICCMatrixData>();

interface TypeAICCConventions {
  readonly frobeniusScalar: 1 | -1;
  readonly transform: (value: LaurentPolynomial, signExponent: number) => LaurentPolynomial;
}

const splitConventions: TypeAICCConventions = Object.freeze({
  frobeniusScalar: 1,
  transform: (value: LaurentPolynomial, _signExponent: number): LaurentPolynomial => value,
});
const unitaryConventions: TypeAICCConventions = Object.freeze({
  frobeniusScalar: -1,
  transform: typeAEnnola,
});

function typeAICCConventions(uc: UnipotentClasses): TypeAICCConventions {
  const simpleRoots = uc.group.components[0]?.indices ?? [];
  const phi = uc.coset?.phi;

  if (phi === undefined || simpleRoots.every((root) => phi[root] === root)) {
    return splitConventions;
  }

  if (simpleRoots.every((root, i) => phi[root] === simpleRoots[simpleRoots.length - 1 - i])) {
    return unitaryConventions;
  }

  throw new RangeError('Type-A ICC tables require a split or unitary root Frobenius');
}

function typeAICCData(n: number, d: number, conventions: TypeAICCConventions) {
  const key = `${n}:${d}:${conventions.frobeniusScalar}`;
  const cached = cache.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const m = n / d;
  const { weyl, dimBu: b, X, Y, pairing } = typeAFactorization(m);
  const N = (n * (n - 1)) / 2;
  const relativeN = (m * (m - 1)) / 2;
  const shift = N + m - n - relativeN;

  // The actual support dimensions are d*b. If D=diag(q^((d-1)*b)),
  // P_d=D*P_m*D^-1 and L_d=q^shift*D^-1*L_m*D^-1.
  // X_m=diag(q^b)*P_m^T supplies P_m without a second factorization.
  // For unitary A, first replace the reduced normalized matrices by
  // P'_m=P_m(-q), L'_m=L_m(-q), omega'_m=omega_m(-q).
  // Raw X and pairing require the b-signs to undo their q^b factors.
  // These b-signs are the preferred Weyl extensions. Applying Ennola after
  // the support shifts would change signs, e.g. the positive q^3 in SU6.
  const transform = conventions.transform;
  const scalar = freezeTypeAMatrix(
    X.map((_, y) => X.map((row, x) => transform(row[y], b[x]).shift((d - 1) * b[y] - d * b[x]))),
  );
  const L = freezeTypeAMatrix(
    Y.map((row, y) =>
      row.map((value, z) => transform(value, 0).shift(shift - (d - 1) * (b[y] + b[z]))),
    ),
  );
  const omega = freezeTypeAMatrix(
    pairing.map((row, i) =>
      row.map((value, j) => transform(value, b[i] + b[j]).shift(shift - d * (b[i] + b[j]))),
    ),
  );
  const dimBu = Object.freeze(b.map((value) => d * value));
  const dimensions = [...new Set(dimBu)].sort((a, b) => b - a);
  const blocks = Object.freeze(
    dimensions.map((b) => Object.freeze(dimBu.flatMap((value, i) => (value === b ? [i] : [])))),
  );
  let columnNames = weyl.partitions.map(partitionName);

  if (m === 1) {
    columnNames = ['Id'];
  }

  let result: TypeAICCMatrixData = Object.freeze({
    scalar,
    L,
    omega,
    dimBu,
    blocks,
    columnNames: Object.freeze(columnNames),
    relativeRank: m - 1,
    relativeCartan: freezeMatrix(cartanmat('A', m - 1)),
  });

  if (conventions.frobeniusScalar === -1 && m > 2) {
    result = Object.freeze({
      ...result,
      relativeFrobenius: Object.freeze(Array.from({ length: m - 1 }, (_, i) => m - 2 - i)),
    });
  }

  cache.set(key, result);

  return result;
}

/**
 * Split/unitary A ICC series for the actual prime-to-p geometric center.
 * Primitive characters of order d have supports d*mu and relative group S_(n/d).
 * Frobenius selects stable characters; local systems stay on geometric components
 * through the generator-preserving cyclic quotient. Preferred-extension signs
 * and support shifts reuse the split relative Green factorization.
 */
export function typeAICCProvider(
  uc: UnipotentClasses,
  index: number,
  options: ICCTableOptions,
): ICCSeriesData {
  const conventions = typeAICCConventions(uc);
  const epsilon = BigInt(conventions.frobeniusScalar);
  const n = uc.group.semisimpleRank + 1;
  const center = cyclicTypeACenter(uc.group, uc.characteristic);
  let Q = 1n;

  if (options.fieldSize !== undefined) {
    Q = finiteField(options.fieldSize, uc.characteristic).q;
  }

  const explicitField = options.fieldSize !== undefined;
  const effectiveCenter = gcd(center, Q - epsilon);
  const series = cyclicTypeASeries(n, safeNumber(effectiveCenter));
  const selected = series[index];

  if (selected === undefined) {
    throw new RangeError(`Type A has ICC series 0 through ${series.length - 1}`);
  }

  const { order: d, exponent: k } = selected;
  const data = typeAICCData(n, d, conventions);
  const classPartitions = Object.freeze(uc.classes.map((c) => c.partition));
  const classesByPartition = new Map(classPartitions.map((parts, i) => [parts.join(','), i]));
  const localSystems: Array<readonly [number, number]> = [];
  const rowNames: string[] = [];

  for (let i = 0; i < selected.partitions.length; i++) {
    let geometricClass = 0;

    if (n > 1) {
      const partition = selected.partitions[i].map((part) => d * part);
      const support = classesByPartition.get(partition.join(','));

      if (support === undefined) {
        throw new Error('Type-A ICC support is absent from the geometric classes');
      }

      geometricClass = support;
    }

    const support = uc.classes[geometricClass];

    if (support.dimBu !== data.dimBu[i]) {
      throw new Error('Type-A ICC support has a different Springer dimension');
    }

    const componentOrder = support.componentGroupOrder;
    const phase = (componentOrder / d) * k;
    let componentCharacter = phase;
    let characterName = cyclicPhaseName(componentOrder, phase);

    // CHEVIE represents the order-two component as W(A1): sign precedes
    // trivial. Larger cyclic components use phase exponents starting at zero.
    if (componentOrder === 2) {
      componentCharacter = 1 - phase;
      characterName = '11';
    }

    let name = support.name;

    if (phase !== 0) {
      name += `^(${characterName})`;
    }

    localSystems.push(Object.freeze([geometricClass, componentCharacter] as const));
    rowNames.push(name);
  }

  const simpleRoots = uc.group.components[0]?.indices ?? [];
  const levi = Object.freeze(simpleRoots.filter((_, i) => (i + 1) % d !== 0).sort((a, b) => a - b));
  const centralCharacter: CentralCharacterValue[] = [];

  if (n > 1) {
    centralCharacter.push(Object.freeze({ order: d, exponent: k }));
  }

  const validateField = (field: FiniteField): void => {
    if ((field.q - epsilon) % BigInt(d) !== 0n) {
      throw new RangeError('The ICC central character must be Frobenius-stable at this field');
    }

    if (explicitField && gcd(center, field.q - epsilon) !== effectiveCenter) {
      throw new RangeError('Field size changes the selected ICC Springer-series branch');
    }
  };
  let result: ICCSeriesData = Object.freeze({
    ...data,
    validateField,
    classPartitions,
    localSystems: Object.freeze(localSystems),
    rowNames: Object.freeze(rowNames),
    levi,
    centralCharacter: Object.freeze(centralCharacter),
    seriesCount: series.length,
  });

  if (options.fieldSize !== undefined) {
    result = Object.freeze({ ...result, fieldBranch: Q });
  }

  return result;
}
