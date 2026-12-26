import { Rational } from 'tschevie';
import {
  cuspidalSpinCharacter,
  quadraticSpinInduction,
  quadraticSpinSeries,
  quadraticSpinCharacter,
  quadraticSpinSum,
} from 'tschevie/unipotent';
import type { CyclotomicHalfPolynomial } from 'tschevie/unipotent';

const quadraticLabel: import('tschevie').QuadraticSpinParameter = {
  dimension: 9,
  multiplier: new Rational(1, 2),
  symbol: [[0, 2], [1]],
  blocks: [],
};
const quadratic: import('tschevie/unipotent').QuadraticSpinCharacter = quadraticSpinCharacter(
  3n,
  quadraticLabel,
);
const quadraticDifference: import('tschevie').SpinWeylDifference = quadratic;
const quadraticPoint: import('tschevie').DominoSpinClass = {
  primary: [{ eigenvalue: 1, partition: [2, 2, 2, 2, 1], signs: [1] }],
  spinor: 1,
  lift: 1,
  complete: () => ({ spinor: 1 }),
};
const quadraticTrace: import('tschevie/unipotent').DominoSpinTrace =
  quadraticDifference.trace(quadraticPoint);
const quadraticPair: readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial] =
  quadratic.values(quadraticPoint, '22221');
void quadraticPair;
void quadraticTrace;
void quadratic.bipartition;
// @ts-expect-error Both rows of the beta set are required.
quadraticSpinCharacter(3, { ...quadraticLabel, symbol: [[1]] });
quadraticSpinCharacter(3, {
  ...quadraticLabel,
  // @ts-expect-error Symplectic return and self-opposite slot cannot be combined here.
  exceptional: { phase: new Rational(0), partition: [2] },
});
const cuspidalLabel: import('tschevie/unipotent').CuspidalSpinParameter = {
  height: 2,
  multiplier: new Rational(1, 8),
  referenceLift: -1,
};
const cuspidalPair: import('tschevie').CuspidalSpinCharacter = cuspidalSpinCharacter(
  9n,
  cuspidalLabel,
);
const volume: import('tschevie').QuadraticSpinReference = cuspidalPair.reference;
const cuspidalPoint: import('tschevie').CuspidalSpinPoint = { ...volume, spinor: -1 };
const cuspidalTrace: import('tschevie').CuspidalSpinTrace = cuspidalPair.trace(cuspidalPoint);
const support: readonly import('tschevie/unipotent').CuspidalSpinTerm[] = cuspidalTrace.terms;
void support;
void cuspidalPair.values(volume);
// @ts-expect-error A vector lift alone does not specify a transporter.
cuspidalPair.trace({ primary: volume.primary, lift: 1 });
// @ts-expect-error The cuspidal return has no further slots.
cuspidalSpinCharacter(9, { ...cuspidalLabel, blocks: [] });

const spinCycles: readonly import('tschevie/unipotent').QuadraticSpinCycle[] = [
  { length: 1, sign: -1 },
];
const images: readonly import('tschevie').QuadraticSpinMultiplicity[] = quadraticSpinInduction(
  cuspidalPair.symbol.rows,
  spinCycles,
);
const seriesParameter: import('tschevie').QuadraticSpinSeriesParameter = {
  symbol: images[0].symbol.rows,
  multiplier: new Rational(1, 8),
};
const higherSeries: import('tschevie/unipotent').QuadraticSpinSeries = quadraticSpinSeries(
  9,
  seriesParameter,
);
const cycleWeights: readonly import('tschevie').QuadraticSpinWeight[] = higherSeries.weights;
const higherPoint: import('tschevie').QuadraticSpinSeriesPoint = higherSeries.reference;
const higherTrace: import('tschevie').QuadraticSpinSeriesTrace = higherSeries.trace(higherPoint);
const higherTerms: readonly import('tschevie').QuadraticSpinSeriesTerm[] = higherTrace.terms;
void cycleWeights;
void higherTerms;
const markedCycles: import('tschevie/unipotent').QuadraticSpinSeriesPoint = {
  ...higherPoint,
  complete(flag: import('tschevie').QuadraticSpinFlag): 1 | -1 {
    const columns: readonly import('tschevie').SignedSpinColumn[] = flag.columns;
    void columns;
    return flag.residual.signs[0];
  },
  transportTuple(tuple: import('tschevie/unipotent').QuadraticSpinTuple): 1 | -1 {
    const scalars: readonly import('tschevie').PairedSpinPrimary[] = tuple.primaries;
    void scalars;
    return 1;
  },
};
void higherSeries.trace(markedCycles);
// @ts-expect-error Each transported mark is a sign.
higherSeries.trace({ ...higherPoint, transportTuple: () => 0 });
// @ts-expect-error A signed cycle has a linear or dual return.
quadraticSpinInduction(cuspidalPair.symbol.rows, [{ length: 1, sign: 0 }]);
// @ts-expect-error A normalized local ratio is an exact polynomial.
higherSeries.trace({ ...higherPoint, localRatio: () => 0.5 });
const ordinaryQuadraticLabel: import('tschevie/unipotent').QuadraticSpinSumParameter = {
  ...quadraticLabel,
  symbol: [[0, 1, 2], []],
};
const ordinaryQuadraticRow: import('tschevie').QuadraticSpinSum = quadraticSpinSum(
  3,
  ordinaryQuadraticLabel,
);
const sourceExpansion: readonly import('tschevie').QuadraticSpinSource[] =
  ordinaryQuadraticRow.sources;
const ordinaryPoint: import('tschevie').QuadraticSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [9], signs: [1] }],
  lift: 1,
};
const ordinaryColumn: import('tschevie/unipotent').QuadraticSpinColumn = '9';
void ordinaryQuadraticRow.value(ordinaryPoint, ordinaryColumn);
void sourceExpansion;
// @ts-expect-error The ordinary sum requires the covering lift.
ordinaryQuadraticRow.value({ primary: ordinaryPoint.primary }, ordinaryColumn);
// @ts-expect-error An ordinary sum alone provides no ordered difference.
ordinaryQuadraticRow.trace(ordinaryPoint);
