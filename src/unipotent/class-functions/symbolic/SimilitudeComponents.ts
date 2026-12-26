import type {
  ClassicalSpringerData,
  ClassicalSpringerSeries,
} from '../../classical/springer/ClassicalSpringer.js';

/**
 * Conjugation by a nonsquare similitude translates the rational point by the
 * image of −I in the elementary component group. Its annihilator consists of
 * exactly the local systems descending to the connected-centre quotient.
 */
export function similitudeComponent(
  data: ClassicalSpringerData,
  geometric: number,
  component: number,
  descends: (series: ClassicalSpringerSeries) => boolean,
): number {
  const characters = data.series
    .filter(descends)
    .flatMap((series) =>
      series.localSystems.filter(([c]) => c === geometric).map(([, chi]) => chi),
    );
  const matrix = data.classes[geometric].componentCharacters;
  const kernel = Array.from({ length: matrix.length }, (_, i) => i).filter((i) =>
    characters.every((chi) => matrix[chi][i] === 1n),
  );
  if (kernel[0] !== 0 || (kernel.length !== 1 && kernel.length !== 2)) {
    throw new Error('A similitude must have component kernel of order one or two');
  }
  if (kernel.length === 2) {
    return Number(BigInt(component) ^ BigInt(kernel[1]));
  }
  return component;
}
