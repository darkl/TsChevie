// Stored ICC conventions follow MIT Chevie.jl src/Ucl.jl and tbl/weyla.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix } from '../algebra/Matrix.js';
import { safeNumber } from '../algebra/Rational.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { cyclicPhaseName, cyclicTypeACenter, cyclicTypeASeries } from './CyclicTypeAData.js';
import type { ICCSeriesData } from './ICCTypes.js';
import { partitionName } from './PartitionNames.js';
import { freezeTypeAMatrix, typeAFactorization } from './TypeAFactorization.js';
import type { UnipotentClasses } from './UnipotentValues.js';
import type { CentralCharacterValue } from './UnipotentFamily.js';

type TypeAICCMatrixData = Omit<
  ICCSeriesData,
  'classPartitions' | 'rowNames' | 'localSystems' | 'levi' | 'seriesCount' | 'centralCharacter'
>;
const cache = new Map<string, TypeAICCMatrixData>();

function typeAICCData(n: number, d: number) {
  const key = `${n}:${d}`;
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
  const scalar = freezeTypeAMatrix(
    X.map((_, y) => X.map((row, x) => row[y].shift((d - 1) * b[y] - d * b[x]))),
  );
  const L = freezeTypeAMatrix(
    Y.map((row, y) => row.map((value, z) => value.shift(shift - (d - 1) * (b[y] + b[z])))),
  );
  const omega = freezeTypeAMatrix(
    pairing.map((row, i) => row.map((value, j) => value.shift(shift - d * (b[i] + b[j])))),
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

  const result = Object.freeze({
    scalar,
    L,
    omega,
    dimBu,
    blocks,
    columnNames: Object.freeze(columnNames),
    relativeRank: m - 1,
    relativeCartan: freezeMatrix(cartanmat('A', m - 1)),
  });
  cache.set(key, result);

  return result;
}

/**
 * Split-A ICC series for the actual prime-to-p center. Primitive characters of
 * order d have support partitions d*mu and relative Weyl group S_(n/d).
 * Isogeny and characteristic select the series and component-character indices;
 * phase-independent matrices reuse the cached relative Green factorization.
 */
export function typeAICCProvider(uc: UnipotentClasses, index: number): ICCSeriesData {
  if (uc.coset?.phi.some((image, i) => image !== i)) {
    throw new RangeError('Type-A ICC tables require Frobenius to fix the roots');
  }

  const n = uc.group.semisimpleRank + 1;
  const series = cyclicTypeASeries(n, safeNumber(cyclicTypeACenter(uc.group, uc.characteristic)));
  const selected = series[index];

  if (selected === undefined) {
    throw new RangeError(`Split type A has ICC series 0 through ${series.length - 1}`);
  }

  const { order: d, exponent: k } = selected;
  const data = typeAICCData(n, d);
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

  return Object.freeze({
    ...data,
    classPartitions,
    localSystems: Object.freeze(localSystems),
    rowNames: Object.freeze(rowNames),
    levi,
    centralCharacter: Object.freeze(centralCharacter),
    seriesCount: series.length,
  });
}
