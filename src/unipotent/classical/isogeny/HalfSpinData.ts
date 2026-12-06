// Half-spin correspondence: MIT Chevie.jl tbl/weyld.jl and Ucl.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Faithful local systems: Lusztig, Character sheaves on disconnected groups, II, §14.
import { spinClassData } from './SpinClassMetadata.js';
import { halfSpinTwistedConventions, spinDConventions } from '../../type-d/TypeDConventions.js';
import { halfSpinTwistedICCSeries, spinDICCSeries } from '../../type-d/TypeDICC.js';
import { fractions, inverse, transpose } from '../../../algebra/Matrix.js';
import { Rational } from '../../../algebra/Rational.js';
import { cartanmat } from '../../../coxeter/CartanFamilies.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { cliffordComponents } from './CliffordComponents.js';
import type { ClassicalSpringerData } from '../springer/ClassicalSpringer.js';
import { bipartitions } from '../characters/ClassicalSymbols.js';
import { spinSpringerSeries } from '../springer/SpinSpringer.js';
import type { SpinPhase } from './SpinComponents.js';
import type { SpinValueFamily } from './SpinValues.js';
import { typeDFamilyData } from '../../type-d/TypeDData.js';
import { typeDSpringerData } from '../../type-d/TypeDSpringer.js';

type HalfSpinForm = 'halfspin0' | 'halfspin1';

/**
 * Determine the surviving faithful Spin character from the actual integral X.
 * With omega the second spin coweight and z the vector coweight, the killed
 * kernel is either <omega> or <z*omega>. Test integrality of every X pairing;
 * the retained character has z=-1 and therefore omega=+1 or -1 respectively.
 * This criterion is unchanged by an integral ambient basis change.
 */
export function halfSpinPhase(group: RootDatum): '1' | '-1' {
  const indices = group.components[0].indices;
  const rank = indices.length;
  const inverseCartan = inverse(fractions(cartanmat('D', rank)));
  const image = transpose(group.simplecoroots).map((row) => indices.map((i) => row[i]));
  const omega = inverseCartan.map((row) => row[1]);
  const zOmega = inverseCartan.map((row) => row[1].add(row[rank - 1]));
  const annihilates = (generator: readonly Rational[]): boolean =>
    image.every(
      (row) =>
        row.reduce((sum, x, i) => sum.add(generator[i].mul(x)), new Rational(0)).denominator === 1n,
    );
  const killsOmega = annihilates(omega);

  if (killsOmega === annihilates(zOmega)) {
    throw new RangeError('Half-spin values require a semisimple half-spin character lattice');
  }

  if (killsOmega) {
    return '1';
  }

  return '-1';
}

/**
 * Test the D4 involution fixing the selected half-spin kernel. Its other two
 * outer nodes are exchanged. The usual swap of spin nodes exchanges the kernels
 * and is already rejected as nonintegral by RootDatumCoset in odd characteristic.
 */
export function preservesHalfSpinKernel(
  group: RootDatum,
  form: HalfSpinForm,
  coset: RootDatumCoset,
): boolean {
  const indices = group.components[0].indices;

  if (indices.length !== 4) {
    return false;
  }

  let action = [0, 3, 2, 1];

  if (form === 'halfspin1') {
    action = [3, 1, 2, 0];
  }

  return indices.every((root, i) => coset.phi[root] === indices[action[i]]);
}

/**
 * Weighted Dynkin diagram of an SO Jordan partition, in CHEVIE's D root order.
 * The sl2 eigenvalues of a block of size a are 1-a,3-a,...,a-1. Choose the
 * dominant half-spectrum; the second very-even orbit reverses its first sign.
 * Paired root relabeling then transports these diagrams without a class table.
 */
export function typeDWeightedDynkin(
  partition: readonly number[],
  negative: boolean = false,
): readonly number[] {
  const spectrum = partition.flatMap((part) =>
    Array.from({ length: part }, (_, i) => 1 - part + 2 * i),
  );
  spectrum.sort((a, b) => a - b);
  const x = spectrum.slice(spectrum.length / 2);
  if (negative) {
    x[0] = -x[0];
  }

  return Object.freeze([x[0] + x[1], ...x.slice(1).map((value, i) => value - x[i])]);
}

interface TransportedSpringer {
  readonly springer: ClassicalSpringerData;
  readonly geometricClasses: ClassicalSpringerData['classes'];
}

const transported = new Map<string, TransportedSpringer>();

// Relabel canonical 2D4 as the same ambient half-spin Frobenius. Source and
// target have identical X,Y and F; weighted diagrams recover the original
// geometric partition labels, including which very-even orbits are stable.
function transportedD4(form: HalfSpinForm, adjoint: boolean): TransportedSpringer {
  const key = `${form}:${adjoint}`;
  const prior = transported.get(key);

  if (prior !== undefined) {
    return prior;
  }

  let permutation = [3, 1, 2, 0];

  if (form === 'halfspin1') {
    permutation = [0, 3, 2, 1];
  }

  const original = typeDSpringerData(4, 0, false).classes;
  const diagrams = original.map((c) => typeDWeightedDynkin(c.partition, c.name.endsWith('-')));
  const source = typeDSpringerData(4, 0, adjoint, true);
  const toOriginal = source.classes.map((c) => {
    const diagram = typeDWeightedDynkin(c.partition, c.name.endsWith('-'));
    const target = permutation.map((_, i) => diagram[permutation.indexOf(i)]);
    const index = diagrams.findIndex((d) => d.every((value, i) => value === target[i]));

    if (index < 0) {
      throw new Error('Missing half-spin weighted-Dynkin transport');
    }

    return index;
  });
  const targetToSource = source.classes
    .map((_, i) => i)
    .sort((a, b) => toOriginal[a] - toOriginal[b]);
  const sourceToTarget = Array<number>(targetToSource.length);
  for (const [target, index] of targetToSource.entries()) {
    sourceToTarget[index] = target;
  }
  const geometricClasses = Object.freeze(targetToSource.map((i) => original[toOriginal[i]]));
  const springer: ClassicalSpringerData = Object.freeze({
    classes: Object.freeze(
      targetToSource.map((index, i) =>
        Object.freeze({
          ...source.classes[index],
          partition: geometricClasses[i].partition,
          name: geometricClasses[i].name,
        }),
      ),
    ),
    series: Object.freeze(
      source.series.map((ss) =>
        Object.freeze({
          ...ss,
          localSystems: Object.freeze(
            ss.localSystems.map(([c, chi]) => Object.freeze([sourceToTarget[c], chi] as const)),
          ),
        }),
      ),
    ),
  });
  const result = Object.freeze({ springer, geometricClasses });
  transported.set(key, result);
  return result;
}

/**
 * Half-spin quotient inputs for the common Spin assembly and shared Green kernel.
 * Adjoint local systems inflate from PSO; a covered Clifford component contributes
 * the unique faithful character selected by X. Split ranks are arbitrary even D
 * ranks. Kernel-preserving D4 twists transport canonical SO Springer data by an
 * exact root isomorphism, retaining original geometric class labels. ICC keeps
 * its canonical relative D4/B2 frame while Levi indices and central characters
 * refer to the caller's roots and integral lattice.
 */
export function halfSpinValueFamily(
  group: RootDatum,
  form: HalfSpinForm,
  coset?: RootDatumCoset,
): SpinValueFamily {
  const rank = group.semisimpleRank;
  const phase = halfSpinPhase(group);
  let springer = typeDSpringerData(rank, 0, true);
  let geometricClasses = typeDSpringerData(rank, 0, false).classes;
  let permutation: readonly number[] = [];
  if (coset !== undefined) {
    if (!preservesHalfSpinKernel(group, form, coset)) {
      throw new RangeError('Half-spin values require a kernel-preserving diagram action');
    }
    const data = transportedD4(form, true);
    springer = data.springer;
    geometricClasses = data.geometricClasses;
    permutation = [3, 1, 2, 0];
    if (form === 'halfspin1') {
      permutation = [0, 3, 2, 1];
    }
  }
  const covered = geometricClasses.map((c) => {
    const odd = c.partition.filter((part) => part % 2 !== 0);

    if (odd.length === 0) {
      let veryEvenPhase: SpinPhase = '1';

      if ((rank / 2 + 1) % 2 !== 0) {
        veryEvenPhase = '-1';
      }

      if (c.name.endsWith('-')) {
        if (veryEvenPhase === '1') {
          veryEvenPhase = '-1';
        } else {
          veryEvenPhase = '1';
        }
      }
      return phase === veryEvenPhase;
    }

    return new Set(odd).size === odd.length;
  });

  const family: SpinValueFamily = {
    key: form,
    springer,
    geometricClasses,
    base: () => typeDFamilyData(rank, 0, springer, coset !== undefined),
    components: () => cliffordComponents(springer, covered, phase, 'pso'),
    extraSeries: (components, faithful) => {
      if (coset === undefined) {
        return spinSpringerSeries(springer, rank, components, faithful, [phase]);
      }
      // D4 triality changes the relative B2 generator convention. Transport the
      // canonical SO defect-two correspondence rather than guessing a runner swap.
      return transportedD4(form, false)
        .springer.series.filter((ss) => ss.defect !== 0)
        .map((ss) => ({
          phase,
          defect: ss.defect,
          relativeRank: ss.relativeRank,
          levi: Object.freeze(permutation.slice(0, 2).sort((a, b) => a - b)),
          parameters: bipartitions(ss.relativeRank),
          localSystems: Object.freeze(
            ss.localSystems.map(([c]) => Object.freeze([c, components[c].baseOrder] as const)),
          ),
        }));
    },
    classData: (field) => {
      let conventions = spinDConventions(false);

      if (coset !== undefined) {
        conventions = halfSpinTwistedConventions;
      }

      return spinClassData(group, family, conventions, field);
    },
    faithfulFixed: (q) => {
      if (q % 2n === 0n) {
        throw new RangeError('Spin component descent requires odd characteristic');
      }

      return true;
    },
  };

  if (coset === undefined) {
    return { ...family, iccSeries: (index, field) => spinDICCSeries(group, family, index, field) };
  }

  return {
    ...family,
    iccSeries: (index, field) => halfSpinTwistedICCSeries(group, family, index, field),
  };
}
