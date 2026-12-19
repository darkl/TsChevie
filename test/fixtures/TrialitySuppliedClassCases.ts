import * as a from '../../src/index.js';
import {
  elementPower,
  elementProduct,
} from '../../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { trialityA2EvenLabels, trialityA2OddLabels } from './TrialityA2SeriesOracle.ts';
import { trialityRegularUnipotentColumns } from './TrialityRegularUnipotentOracle.ts';

const forwardFirstRoot = a.rootdatum('3D4').phi[0];

/** Exact paired-frame choices for the independent A1 and A2 Jordan fixtures. */
export interface TrialityTypeAJordanTestInput {
  readonly rank: 1 | 2;
  readonly nonsplit: boolean;
  readonly label: string;
  readonly characteristic: number;
  readonly changeTorus?: boolean;
}

/** Construct the same marked type-A inputs in the forward/inverse and adjoint/SC test frames. */
export function trialityTypeAJordanClass(
  input: a.RootDatumCoset,
  options: TrialityTypeAJordanTestInput,
): a.TrialityJordanClass {
  const { rank, nonsplit, label, characteristic, changeTorus = false } = options;
  const one = a.symbolicConstant(1);
  const x = a.symbolicElement(
    'x',
    nonsplit ? { fieldDegree: 6, norm: one, normToDegree: 3 } : { fieldDegree: 3 },
  );
  const outer = [x, a.symbolicFrobenius(x, 2), a.symbolicFrobenius(x, nonsplit ? 4 : 1)];
  let center = one;
  if (rank === 1 && input.W.rootLattice.quotient.torsion.length !== 0) {
    // The SC A1 mark has signed norm centrally and squared outer coordinates.
    center = elementProduct(outer);
    for (let i = 0; i < outer.length; i++) outer[i] = elementPower(outer[i], 2);
  }
  // In the A2 stratum the SC mark maps to the squared adjoint parameter.
  const coordinates = [outer[0], outer[1], center, outer[2]];
  if (input.phi[0] !== forwardFirstRoot) {
    [coordinates[1], coordinates[3]] = [coordinates[3], coordinates[1]];
  }
  const W = new a.Coxeter(input.W.cartan);
  const twist = nonsplit ? W.permtoword(a.longestperm(W)) : [];
  return a.trialityJordanClass(input, {
    torus: a.subspets(input, [], changeTorus ? [2, ...twist] : twist),
    coordinates,
    centralizerRoots: rank === 1 ? [2] : [2, 10],
    characteristic,
    label,
  });
}

/** One supplied representative family, carrying its independent published column mark. */
export interface TrialitySuppliedClassCase {
  readonly published: readonly [number, number];
  readonly parameter: a.TrialityOrdinaryClass;
}

/** Fixed symbolic representatives of all published strata in the default adjoint root frame.
 * This is a test inventory; finite-field class enumeration is not used. */
export function trialitySuppliedClassCases(characteristic: number): {
  readonly input: a.RootDatumCoset;
  readonly cases: readonly TrialitySuppliedClassCase[];
} {
  const input = a.rootdatum('3D4');
  const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
  const cases: TrialitySuppliedClassCase[] = labels.map((label, j) => ({
    published: [1, j],
    parameter: { kind: 'unipotent', characteristic, label },
  }));
  if (characteristic !== 2) {
    for (const cl of a.trialityInvolutionClasses(input)) {
      cases.push({ published: cl.publishedClass, parameter: cl });
    }
  }
  const one = a.symbolicConstant(1);
  const W = new a.Coxeter(input.W.cartan);
  for (const nonsplit of [false, true]) {
    const torus = a.subspets(input, [], nonsplit ? W.permtoword(a.longestperm(W)) : []);
    const y = a.symbolicElement('y', nonsplit ? { fieldDegree: 2, norm: one } : { fieldDegree: 1 });
    for (const [j, label] of ['11,11,11', '2,2,2'].entries()) {
      cases.push({
        published: [nonsplit ? 7 : 3, j],
        parameter: a.trialityJordanClass(input, {
          torus,
          coordinates: [one, one, y, one],
          centralizerRoots: [0, 1, 3],
          characteristic,
          label,
        }),
      });
    }
    for (const [j, label] of ['111', '21', '3'].entries()) {
      cases.push({
        published: [nonsplit ? 9 : 4, j],
        parameter: trialityTypeAJordanClass(input, {
          rank: 2,
          nonsplit,
          label,
          characteristic,
        }),
      });
    }
    for (const [j, label] of ['11', '2'].entries()) {
      cases.push({
        published: [nonsplit ? 10 : 5, j],
        parameter: trialityTypeAJordanClass(input, {
          rank: 1,
          nonsplit,
          label,
          characteristic,
        }),
      });
    }
  }
  for (const column of trialityRegularUnipotentColumns) {
    cases.push({
      published: [column.family, 0],
      parameter: {
        kind: 'regular-semisimple',
        torus: a.subspets(input, [], column.word),
        coordinates: [0, 1, 2, 3].map((i) => a.symbolicElement('r' + i, { fieldDegree: 12 })),
      },
    });
  }
  cases.sort(
    (left, right) =>
      left.published[0] - right.published[0] || left.published[1] - right.published[1],
  );
  return { input, cases };
}
