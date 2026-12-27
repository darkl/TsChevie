import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { equalMatrices, transpose } from '../../../../algebra/Matrix.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { SemisimpleCentralizer } from '../../../../rootdata/semisimple/geometric/SemisimpleCentralizer.js';
import { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { descendComponents } from '../../../../rootdata/semisimple/rational/ComponentDescent.js';
import { spinTorusWeight, type SpinFrame } from './SpinFrame.js';

/** One connected rational torus class of the marked dual centralizer, embedded in the ambient frame. */
export interface SpinTorusData {
  /** Ambient zero-based word for the paired torus wF, in the frame of the dual logarithm. */
  readonly word: readonly number[];
  /** Rational Weyl group order in the connected centralizer, before component fusion. */
  readonly normalizerOrder: bigint;
  /** Scalar products with R_T(1), one per distinct member of the unipotent orbit, chosen label first. */
  readonly multiplicities: readonly bigint[];
}

/** An embedded torus with its exact lattice character and rational Deligne–Lusztig coefficient. */
export interface SpinTorusTerm {
  /** Full paired root-free subcoset retaining the original owner. */
  readonly torus: RootDatumSubcoset;
  /** Integral v(qE−1) in the original character basis. */
  readonly character: readonly bigint[];
  /** Connected normalizer quotient order, including for tori fused by a component. */
  readonly normalizerOrder: bigint;
  /** Signed multiplicity of the chosen label divided by the connected normalizer order. */
  readonly coefficient: Rational;
}

/** Component and rank data computed from a nonexceptional marked pair system. */
export interface SpinCentralizerData {
  readonly componentOrder: number;
  readonly rankSign: 1 | -1;
  readonly tori: readonly SpinTorusData[];
}

/** A single row, the whole multiplicity-free fibre, or its proper uniform projection. */
export interface SpinUniformity {
  /** The norm test and stabilizer determine which of the three functions is returned. */
  readonly kind: 'individual' | 'sum' | 'projection';
  /** Number of constituents in the full fibre, also when only its projection is returned. */
  readonly constituentCount: number;
  /** Order of the rational group of components A of the dual centralizer. */
  readonly componentOrder: number;
  /** Number of distinct unipotent labels in the A-orbit. */
  readonly orbitSize: number;
  /** Squared norm of the connected orbit's uniform projection. Uniformity means equality to orbitSize. */
  readonly orbitNorm: Rational;
  /** Product of split-rank signs of the group and its connected dual centralizer. */
  readonly rankSign: 1 | -1;
  /** Nonzero terms of the torus expression, before any component fusion. */
  readonly terms: readonly SpinTorusTerm[];
}

// The source torus matrix E acts on the dual cocharacters by right
// multiplication. In the dual character lattice use its transpose.
function markedCentralizer(
  frame: SpinFrame,
  tori: readonly RootDatumSubcoset[],
  entries: readonly SpinTorusData[],
): Pick<SpinCentralizerData, 'rankSign' | 'componentOrder'> {
  const dual = frame.group.dual();
  const centralizer = new SemisimpleCentralizer(dual, new SemisimpleElement(dual, frame.logarithm));
  const { based, rankSign } = connectedActions(frame.ambient, centralizer.connected, tori, entries);
  const componentOrder = safeNumber(descendComponents(centralizer, based).fixedOrder);
  return { componentOrder, rankSign };
}

/** Check the embedded connected rational frame and compute the common rank sign. */
export function connectedActions(
  ambient: RootDatumCoset,
  connected: SpinFrame['group'],
  tori: readonly RootDatumSubcoset[],
  entries: readonly SpinTorusData[],
) {
  if (entries.length === 0) {
    throw new RangeError('Supply the connected torus classes of one dual centralizer');
  }
  const based = new RootDatumCoset(connected, transpose(tori[0].F));
  const seen = new Set<string>();
  for (const [i, torus] of tori.entries()) {
    const key = JSON.stringify(torus.F);
    if (seen.has(key)) {
      throw new RangeError('Repeated ambient action in the marked connected torus list');
    }
    seen.add(key);
    const order = entries[i].normalizerOrder;
    if (order <= 0n || connected.orderBigInt % order !== 0n) {
      throw new RangeError('A connected normalizer order must divide the connected Weyl order');
    }
    if (i === 0) {
      continue;
    }
    const other = new RootDatumCoset(connected, transpose(torus.F));
    if (!equalMatrices(based.F, other.F)) {
      throw new RangeError('All torus words must mark the same rational dual class');
    }
  }
  // In finite order, each nonreal eigenvalue contributes with its
  // conjugate. The constant of det(qI-F) is the split-rank sign.
  const sign =
    characteristicPolynomial(ambient.F).coefficient(0) *
    characteristicPolynomial(based.F).coefficient(0);
  let rankSign: 1 | -1 = 1;
  if (sign === -1n) {
    rankSign = -1;
  }
  return { based, rankSign };
}

// Every component acts by an isometry preserving the uniform subspace.
// The projected members have a common squared norm in (0,1], and
// each pairs with the projected sum by ||pr V||² / |O|.
function checkOrbit(
  entries: readonly SpinTorusData[],
  orbitSize: number,
  orbitNorm: Rational,
): void {
  const norms = Array<Rational>(orbitSize).fill(new Rational(0));
  const pairings = [...norms];
  for (const { multiplicities, normalizerOrder } of entries) {
    const total = multiplicities.reduce((s, m) => s + m, 0n);
    for (const [i, m] of multiplicities.entries()) {
      norms[i] = norms[i].add(new Rational(m * m, normalizerOrder));
      pairings[i] = pairings[i].add(new Rational(m * total, normalizerOrder));
    }
  }
  if (
    norms[0].equals(0) ||
    norms[0].sub(1).numerator > 0n ||
    norms.some((n) => !n.equals(norms[0]))
  ) {
    throw new RangeError('Inconsistent projected member norms in the marked orbit');
  }
  if (pairings.some((p) => !p.mul(orbitSize).equals(orbitNorm))) {
    throw new RangeError('Inconsistent projected pairings with the marked orbit');
  }
}

/** Apply the orbit norm test before interpreting any sum as a character. */
export function spinUniformity(
  frame: SpinFrame,
  data: SpinCentralizerData | readonly SpinTorusData[],
): SpinUniformity {
  let entries: readonly SpinTorusData[];
  if ('tori' in data) {
    entries = data.tori;
  } else {
    entries = data;
  }
  if (entries.length === 0) {
    throw new RangeError('Supply the connected torus classes of one dual centralizer');
  }
  const tori = entries.map((t) => subspets(frame.ambient, [], t.word));
  const characters = tori.map((t) => spinTorusWeight(frame, t.F));
  let centralizer: Pick<SpinCentralizerData, 'componentOrder' | 'rankSign'>;
  if ('tori' in data) {
    centralizer = data;
  } else {
    centralizer = markedCentralizer(frame, tori, entries);
  }
  const { coefficients, ...summary } = uniformCoefficients(entries, centralizer, !('tori' in data));
  const terms = coefficients.map(({ index, coefficient }) =>
    Object.freeze({
      torus: tori[index],
      character: characters[index],
      normalizerOrder: entries[index].normalizerOrder,
      coefficient,
    }),
  );
  return { ...summary, terms: Object.freeze(terms) };
}

/** Check mass and projection norm independently of the torus coordinates. */
export function uniformCoefficients(
  entries: readonly SpinTorusData[],
  centralizer: Pick<SpinCentralizerData, 'componentOrder' | 'rankSign'>,
  checkMembers: boolean,
) {
  const { componentOrder, rankSign } = centralizer;
  const orbitSize = entries[0].multiplicities.length;
  if (orbitSize === 0 || componentOrder % orbitSize !== 0) {
    throw new RangeError('The unipotent orbit size must divide the rational component order');
  }
  let mass = new Rational(0);
  let orbitNorm = new Rational(0);
  const coefficients: { index: number; coefficient: Rational }[] = [];
  for (const [i, { normalizerOrder, multiplicities }] of entries.entries()) {
    if (normalizerOrder <= 0n || multiplicities.length !== orbitSize) {
      throw new RangeError(
        'Use positive normalizer orders and the same orbit in every torus class',
      );
    }
    mass = mass.add(new Rational(1, normalizerOrder));
    const trace = multiplicities.reduce((s, m) => s + m, 0n);
    orbitNorm = orbitNorm.add(new Rational(trace * trace, normalizerOrder));
    if (multiplicities[0] !== 0n) {
      const coefficient = new Rational(BigInt(rankSign) * multiplicities[0], normalizerOrder);
      coefficients.push({ index: i, coefficient });
    }
  }
  if (!mass.equals(1) || orbitNorm.sub(orbitSize).numerator > 0n) {
    throw new RangeError('Inconsistent connected torus mass or orbit norm');
  }
  if (checkMembers) {
    checkOrbit(entries, orbitSize, orbitNorm);
  }
  const constituentCount = componentOrder / orbitSize;
  let kind: SpinUniformity['kind'] = 'projection';
  if (orbitNorm.equals(orbitSize)) {
    kind = 'individual';
    if (constituentCount > 1) {
      kind = 'sum';
    }
  }
  return {
    kind,
    componentOrder,
    constituentCount,
    orbitSize,
    orbitNorm,
    rankSign,
    coefficients,
  };
}
