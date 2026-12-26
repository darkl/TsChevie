import { q, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import type { SpinPacketParameter } from '../assembly/SpinPacket.js';
import { orthogonalCharacterDegree } from '../orthogonal/OrthogonalCharacterDomain.js';
import type {
  OrthogonalCharacterFactor,
  OrthogonalJordanCharacter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { fourSetPhase } from '../paired/PairedSpectrum.js';
import type { SpinCentralCharacter } from '../spin-central/SpinCentre.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import {
  centralCondition,
  faithfulCentralConditions,
  vectorCentralConditions,
  type SpinCentralCondition,
} from '../spin-central/SpinConditions.js';
import { signedSpinCentre } from '../spin-central/SpinOrbits.js';
import {
  ordinaryFourSetChart,
  type SignedSpinPacketLabel,
} from '../spin-exchange/ExchangeSpectrum.js';
import type { FaithfulGSpinCharacter } from '../spin-expressions/FaithfulGSpinCharacter.js';
import type { SpinDomain } from './CatalogDomain.js';
import type { SpinSpectrum } from './Spectra.js';

/** An ordinary factor has exponent slope·k[coordinate] + offset.
 * The self-opposite factor has only an offset. */
export interface SpinCharacterWeight {
  readonly coordinate?: number;
  readonly slope: LaurentPolynomial;
  readonly offset: RationalLaurentPolynomial;
}

interface OrdinaryChart {
  readonly weights: readonly SpinCharacterWeight[];
}

/** Labels in the expression APIs. The faithful multiplier coordinate
 * follows the ordinary weights and is fixed to one. */
export type SpinCharacterSource =
  | {
      readonly kind: 'paired';
      readonly label: SignedSpinPacketLabel;
      readonly centre: SpinCentralCharacter;
    }
  | (OrdinaryChart & {
      readonly kind: 'vector';
      readonly rows: readonly OrthogonalJordanCharacter[];
    })
  | (OrdinaryChart & {
      readonly kind: 'faithful';
      readonly rows: readonly (FaithfulGSpinCharacter & { readonly symbol: SymbolRows })[];
    });

function chart(
  spectrum: SpinSpectrum,
): OrdinaryChart & { readonly factors: readonly OrthogonalCharacterFactor[] } {
  const { coordinates, coveringSign, exceptional, oppositeSign } = spectrum;
  const m = Number(coveringSign === -1);
  const { free, weights } = ordinaryFourSetChart(
    coordinates.map((c) => {
      const fieldOrder = q.pow(c.degree);
      const multiplierNorm = fieldOrder.sub(1).divExact(q.sub(1)).mul(m);
      return { ...c, partition: c.first, fieldOrder, multiplierNorm };
    }),
  );
  const powers: SpinCharacterWeight[] = weights.map(({ coordinate, slope, twiceConstant }) => ({
    coordinate,
    slope,
    offset: new RationalLaurentPolynomial(twiceConstant, 2),
  }));
  if (exceptional.length === 0) {
    return { factors: free, weights: powers };
  }
  const x = { degree: 1, sign: oppositeSign, partition: exceptional, character: 'x' };
  const offset = new RationalLaurentPolynomial(q.sub(oppositeSign).add(2 * m), 4);
  return { factors: [x, ...free], weights: [{ slope: ZERO, offset }, ...powers] };
}

function vectorRow(
  spectrum: SpinSpectrum,
  factors: readonly OrthogonalCharacterFactor[],
): OrthogonalJordanCharacter {
  const { first, second, orientation } = spectrum;
  let end: 'even' | 'odd' = 'even';
  if (orientation === -1) {
    end = 'odd';
  }
  const row: OrthogonalJordanCharacter = { factors, orientation: end };
  if (!first.core) {
    return row;
  }
  const fixed = { ...row, residual: first.core };
  if (!second?.core) {
    return fixed;
  }
  return { ...fixed, negative: second.core };
}

function labels<T>(
  base: T & Pick<OrthogonalJordanCharacter, 'constituent'>,
  disconnected: boolean,
): readonly (T & { readonly constituent?: '+' | '-' })[] {
  if (disconnected) {
    return [
      { ...base, constituent: '+' },
      { ...base, constituent: '-' },
    ];
  }
  return [base];
}

function endFrame(
  orientation: SpinSpectrum['orientation'],
): Pick<SignedSpinPacketLabel, 'orientation'> {
  if (orientation === undefined) {
    return {};
  }
  return { orientation };
}

function select(
  { residue }: SpinDomain,
  spectrum: SpinSpectrum,
  factors: readonly OrthogonalCharacterFactor[],
  weights: readonly SpinCharacterWeight[],
): SpinCharacterSource {
  const { first, coveringSign, paired, disconnected, coordinates, exceptional, orientation } =
    spectrum;
  const end = endFrame(orientation);
  if (paired) {
    const blocks = coordinates.map(({ degree, sign, exchanged, first: partition }, i) => ({
      degree,
      sign,
      exchanged,
      partition,
      character: 'k' + i,
    }));
    const label = { symbol: first.rows, coveringSign, ...end, blocks, exceptional };
    return { kind: 'paired', label, centre: signedSpinCentre(label, residue) };
  }
  if (coveringSign === 1) {
    return { kind: 'vector', weights, rows: labels(vectorRow(spectrum, factors), disconnected) };
  }
  const row = { symbol: first.rows, factors, multiplierCharacter: 'm', ...end };
  return { kind: 'faithful', weights, rows: labels(row, disconnected) };
}

// Pull the ordinary scalar test back to the smaller set of four-set
// coordinates. Since ordinary coefficients of k are even, q mod 8
// determines the offsets even on the quarter-integral x chart.
function kernelConditions(
  domain: SpinDomain,
  spectrum: SpinSpectrum,
  source: SpinCharacterSource,
): SpinCentralCondition {
  const { dimension, form, residue } = domain;
  const { coveringSign: sign, coordinates } = spectrum;
  const weights = coordinates.map(() => 0);
  if (source.kind === 'paired') {
    const { volumes } = source.centre;
    if (!volumes) {
      return centralCondition(dimension, sign, residue);
    }
    const offset = [0, 1, 2, 3].find((k) => volumes[0].equals(CyclotomicNumber.rootOfUnity(4, k)));
    if (offset === undefined) {
      throw new Error('A central volume must have order dividing four');
    }
    return centralCondition(dimension, sign, residue, { offset, weights });
  }
  let conditions: readonly SpinCentralCondition[];
  if (source.kind === 'vector') {
    conditions = vectorCentralConditions(dimension, form, source.rows[0], false);
  } else {
    conditions = faithfulCentralConditions(
      dimension,
      form,
      spectrum.first.core?.rank ?? 0,
      spectrum.orientation ?? 1,
      source.rows[0].factors,
      false,
    );
  }
  const { volume } = conditions.find((branch) => branch.residue === residue)!;
  if (!volume) {
    return centralCondition(dimension, sign, residue);
  }
  let offset = volume.offset;
  if (source.kind === 'faithful') {
    offset += volume.weights[source.weights.length];
  }
  for (const [i, power] of source.weights.entries()) {
    const w = volume.weights[i];
    offset += w * Number(power.offset.evaluate(residue).toBigInt() % 4n);
    if (power.coordinate !== undefined) {
      weights[power.coordinate] += w * Number(power.slope.evaluate(residue).toBigInt() % 4n);
    }
  }
  return centralCondition(dimension, sign, residue, { offset, weights });
}

/** Compute each individual degree in the same Levi as the ordinary sum.
 * The two stabilizers (ordinary component and norm twist) divide independently. */
export function spinSelector(domain: SpinDomain, spectrum: SpinSpectrum) {
  const { dimension, form } = domain;
  const { factors, weights } = chart(spectrum);
  const source = select(domain, spectrum, factors, weights);
  const { paired, coveringSign, disconnected } = spectrum;
  const even = dimension % 2 === 0;
  const rank = Math.floor(dimension / 2);
  const row = labels(vectorRow(spectrum, factors), disconnected)[0];
  let fixedDegree: 1 | 2 = 1;
  if (coveringSign === -1) {
    fixedDegree = 2;
  }
  const ordinary = rationalValue(orthogonalCharacterDegree(row, { rank, form, even }, fixedDegree));
  let degree = ordinary;
  let rowCount: 1 | 2 | 4 = 1;
  if (disconnected) {
    rowCount = 2;
  }
  if (paired) {
    degree = new RationalLaurentPolynomial(ordinary.numerator, 2n * ordinary.denominator);
    rowCount = 2;
    if (even && spectrum.first.core !== undefined && (coveringSign === 1 || disconnected)) {
      rowCount = 4;
    }
  }
  return { source, degree, rowCount, centre: kernelConditions(domain, spectrum, source) };
}

interface Member {
  readonly parameter: SpinPacketParameter;
  readonly member: number;
}

/** Map the normalized coordinates directly into the packet evaluator.
 * A vector row is already a single choice of component. */
export function packetMembers(
  domain: SpinDomain,
  source: SpinCharacterSource,
  count: number,
  field: bigint,
  multiplier: Rational,
  ks: readonly bigint[],
): readonly Member[] {
  const { dimension, form } = domain;
  let parameter: SpinPacketParameter;
  if (source.kind === 'paired') {
    const { blocks = [], ...label } = source.label;
    parameter = {
      kind: 'paired',
      ...label,
      multiplier,
      blocks: blocks.map(({ degree, sign, partition, exchanged }, i) => {
        const modulus = field ** BigInt(degree) - BigInt(sign);
        const phase = fourSetPhase(ks[i], modulus, multiplier, sign, exchanged);
        return { degree, sign, partition, phase };
      }),
    };
  } else {
    const character = source.weights.map(({ coordinate, slope, offset }) => {
      let k = offset.evaluate(field).toBigInt();
      if (coordinate !== undefined) {
        k += slope.evaluate(field).toBigInt() * ks[coordinate];
      }
      return k;
    });
    if (source.kind === 'vector') {
      return source.rows.map((row) => ({
        parameter: { kind: 'vector', dimension, form, row, character },
        member: 0,
      }));
    }
    const { symbol, orientation, factors } = source.rows[0];
    parameter = {
      kind: 'faithful',
      symbol,
      multiplier,
      ...endFrame(orientation),
      factors: factors.map(({ degree, sign, partition }, i) => {
        const modulus = field ** BigInt(degree) - BigInt(sign);
        const phase = fourSetPhase(character[i], modulus, multiplier, sign, false);
        return { degree, sign, partition, phase };
      }),
    };
  }
  return Array.from({ length: count }, (_, member) => ({ parameter, member }));
}
