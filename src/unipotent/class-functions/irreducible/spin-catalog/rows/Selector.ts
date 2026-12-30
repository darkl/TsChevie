import { ZERO, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { SymbolRows } from '../../../../classical/characters/ClassicalSymbols.js';
import { rationalValue } from '../../../../green/factorization/GreenPolynomials.js';
import type { SpinPacketParameter } from '../../assembly/SpinPacket.js';
import {
  orthogonalCharacterDegree,
  orthogonalLeviFactors,
} from '../../orthogonal/OrthogonalCharacterDomain.js';
import type {
  OrthogonalCharacterFactor,
  OrthogonalJordanCharacter,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { fourSetPhase } from '../../paired/PairedSpectrum.js';
import { rationalVolumes, type SpinCentralCharacter } from '../../spin-central/SpinCentre.js';
import {
  centralCondition,
  faithfulVolume,
  packetCondition,
  vectorVolume,
  type SpinCentralCondition,
  type VolumeFormula,
} from '../../spin-central/SpinConditions.js';
import { orderedReturnCocycle } from '../../spin-central/ReturnAction.js';
import { packetCentre } from '../../spin-central/SpinOrbits.js';
import {
  exchangeSpectrum,
  fourSetPowers,
  ordinaryFourSetChart,
  type SignedSpinPacketLabel,
} from '../../spin-exchange/ExchangeSpectrum.js';
import type { FaithfulGSpinCharacter } from '../../spin-expressions/FaithfulGSpinCharacter.js';
import { oppositeExponent } from '../../spin-packets/PacketOrdinary.js';
import type { SpinDomain } from '../CatalogDomain.js';
import type { OrbitTuple } from '../OrbitStarts.js';
import type { SpinSpectrum } from './Spectra.js';

/** An ordinary factor has exponent slope·k[coordinate] + offset.
 * The self-opposite factor has only an offset. */
export interface SpinCharacterWeight {
  /** Zero-based four-set index. The self-opposite slot is constant. */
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
      /** Unscaled h for the native ordered chains, before any external comparison. */
      readonly orderedCocycle?: 0 | 1;
      readonly centre: SpinCentralCharacter;
    }
  | (OrdinaryChart & {
      readonly kind: 'vector';
      readonly rows: readonly OrthogonalJordanCharacter[];
      /** Connected core symbols on the positive and negative fixed spaces. */
      readonly symbols?: { readonly positive?: SymbolRows; readonly negative?: SymbolRows };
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
    coordinates.map((c) => ({ ...c, partition: c.first, ...fourSetPowers(c.degree, m) })),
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
  const offset = oppositeExponent(coveringSign, oppositeSign);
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
): {
  readonly factors: readonly OrthogonalCharacterFactor[];
  readonly source: SpinCharacterSource;
} {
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
    const { order, volume, factors } = exchangeSpectrum(label, residue);
    const centre = packetCentre(order, volume);
    if ('diagonal' in order && !order.equal) {
      const orderedCocycle = orderedReturnCocycle(order);
      return { factors, source: { kind: 'paired', label, centre, orderedCocycle } };
    }
    return { factors, source: { kind: 'paired', label, centre } };
  }

  const { factors, weights } = chart(spectrum);
  if (coveringSign === 1) {
    const rows = labels(vectorRow(spectrum, factors), disconnected);
    const symbols = {
      ...(first.core !== undefined && { positive: first.rows }),
      ...(spectrum.second?.core !== undefined && { negative: spectrum.second.rows }),
    };
    return { factors, source: { kind: 'vector', weights, rows, symbols } };
  }

  const row = { symbol: first.rows, factors, multiplierCharacter: 'm', ...end };
  return { factors, source: { kind: 'faithful', weights, rows: labels(row, disconnected) } };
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
  if (source.kind === 'paired') {
    return packetCondition(dimension, residue, source.centre, coordinates.length);
  }
  if (!rationalVolumes(dimension, form, residue)) {
    return centralCondition(dimension, sign, residue);
  }

  return centralCondition(dimension, sign, residue, ordinaryVolume(domain, spectrum, source));
}

/** Physical exponent on the first volume, in quarters. The full central
 * torus uses this even when Frobenius exchanges the two Spin volumes. */
export function ordinaryVolume(
  { dimension, form, residue }: SpinDomain,
  spectrum: SpinSpectrum,
  source: SpinCharacterSource,
) {
  if (source.kind === 'paired') {
    throw new Error('Expected an ordinary spectrum');
  }
  const { coordinates } = spectrum;
  let formula: VolumeFormula;
  if (source.kind === 'vector') {
    formula = vectorVolume(dimension, form, source.rows[0], false);
  } else {
    formula = faithfulVolume(
      spectrum.first.core?.rank ?? 0,
      spectrum.orientation ?? 1,
      source.rows[0].factors,
      false,
    );
  }

  const volume = formula(residue);
  const weights = coordinates.map(() => 0);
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
  return { offset, weights };
}

type Degree = (row: OrthogonalJordanCharacter, fixedDegree: 1 | 2) => RationalLaurentPolynomial;

/**
 * Reuse the Jordan degree within one enumeration. The fixed labels,
 * their field of definition, the component divisor and the multiset of
 * decorated Levi factors determine it. Keep the ordered factors, scalar
 * characters and the choice of fork on the actual row.
 */
function spinLeviDegrees(domain: SpinDomain): Degree {
  const { dimension, form } = domain;
  const shape = { rank: Math.floor(dimension / 2), form, even: dimension % 2 === 0 };
  const degrees = new Map<string, RationalLaurentPolynomial>();

  return (row, fixedDegree) => {
    const factors = orthogonalLeviFactors(row)
      .map((f) => [f.degree, f.sign, ...f.partition].join(','))
      .sort();
    const key = JSON.stringify([
      fixedDegree,
      row.residual,
      row.negative,
      row.constituent !== undefined,
      factors,
    ]);
    let value = degrees.get(key);
    if (value === undefined) {
      value = rationalValue(orthogonalCharacterDegree(row, shape, fixedDegree));
      degrees.set(key, value);
    }
    return value;
  };
}

interface SelectedRow {
  readonly source: SpinCharacterSource;
  readonly degree: RationalLaurentPolynomial;
  readonly rowCount: 1 | 2 | 4;
  readonly centre: SpinCentralCondition;
}

/** Compute each individual degree in the same Levi as the ordinary sum.
 * The two stabilizers (ordinary component and norm twist) divide independently. */
export function spinSelector(domain: SpinDomain): (spectrum: SpinSpectrum) => SelectedRow {
  const degreeOf = spinLeviDegrees(domain);
  return (spectrum) => {
    const { source, factors } = select(domain, spectrum);
    const { paired, coveringSign, disconnected } = spectrum;
    const even = domain.dimension % 2 === 0;
    let row: OrthogonalJordanCharacter;
    if (source.kind === 'vector') {
      row = source.rows[0];
    } else {
      row = labels(vectorRow(spectrum, factors), disconnected)[0];
    }

    let fixedDegree: 1 | 2 = 1;
    if (coveringSign === -1) {
      fixedDegree = 2;
    }
    const ordinary = degreeOf(row, fixedDegree);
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
  };
}

interface Member {
  readonly parameter: SpinPacketParameter;
  readonly member: number;
}

/** Expand affine four-set weights into ordinary cyclic exponents. */
export function ordinaryExponents(
  weights: readonly SpinCharacterWeight[],
  field: bigint,
  ks: readonly bigint[],
): bigint[] {
  return weights.map(({ coordinate, slope, offset }) => {
    let k = offset.evaluate(field).toBigInt();
    if (coordinate !== undefined) {
      k += slope.evaluate(field).toBigInt() * ks[coordinate];
    }
    return k;
  });
}

/** Map the normalized coordinates directly into the packet evaluator.
 * A vector row is already a single choice of component. */
export function packetMembers(
  domain: SpinDomain,
  source: SpinCharacterSource,
  count: number,
  { fieldSize: field, multiplier, residues: ks, phases }: OrbitTuple,
): readonly Member[] {
  const { dimension, form } = domain;
  let parameter: SpinPacketParameter;
  if (source.kind === 'paired') {
    const { blocks = [], ...label } = source.label;
    parameter = {
      kind: 'paired',
      ...label,
      multiplier,
      blocks: blocks.map(({ degree, sign, partition }, i) => ({
        degree,
        sign,
        partition,
        phase: phases[i],
      })),
    };
  } else {
    const character = ordinaryExponents(source.weights, field, ks);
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
