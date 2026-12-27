import { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../../../../../algebra/FiniteField.js';
import { Rational } from '../../../../../algebra/Rational.js';
import {
  moduloOne,
  enumerationBudget,
} from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { rootOfUnity } from '../../../symbolic/EigenvalueSpecialization.js';
import { rotationSign } from '../../half-spin/HalfSpinCalibration.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../../spin/SpinEvaluation.js';
import { quadraticGaussPower } from '../../type-a/ordered/LinearTraceGauss.js';
import { orbitCounts } from '../DualOrbits.js';
import { checkedTuple, type OrbitTuple } from '../OrbitStarts.js';
import {
  cyclicStarts,
  orientationAt,
  possibleOrientations,
} from '../half-spin/NegativeFrobenius.js';
import type { HalfSpinNonliftingFamily } from '../half-spin/ClassTypes.js';
import type { HalfSpinRowFamily } from '../rows/HalfSpinRowTypes.js';
import { satisfies } from '../rows/Selection.js';
import { dualFrame, visitDualTori } from './DualTori.js';
import type {
  HalfSpinLogarithm,
  HalfSpinTorusExpression,
  HalfSpinTorusTerm,
  HalfSpinTorusMarks,
  HalfSpinTorusBranch,
} from './ExpressionTypes.js';
import { torusPositions, weightPairing } from './Positions.js';
import { signedTerms } from './SignedTerms.js';

const half = new Rational(1, 2);

function resolve(x: HalfSpinLogarithm, tuple: OrbitTuple, primal: boolean): Rational {
  if (x instanceof Rational) {
    return x;
  }
  const { fieldSize: q, phases, multiplier, residues } = tuple;
  switch (x.kind) {
    case 'shift':
      return new Rational(x.degree % 2, 2n * (BigInt(x.sign) * q ** BigInt(x.degree) - 1n));
    case 'residue':
      return new Rational(residues[x.coordinate]);
    case 'orbit': {
      let a = phases[x.coordinate].mul(q ** BigInt(x.power)).sub(multiplier.div(2));
      if (primal && x.power % 2 !== 0) {
        a = a.add(half);
      }
      if (x.negative) {
        a = a.add(half);
      }
      return moduloOne(a);
    }
  }
}

/** Resolve the physical pairing on the supplied cyclic starts. */
export function evaluate(
  terms: readonly HalfSpinTorusTerm[],
  character: OrbitTuple,
  eigenvalues: OrbitTuple,
) {
  const field = character.fieldSize;
  let value = new Polynomial([]);
  let rotation: Sign | undefined;
  let gauss: ReturnType<typeof rootOfUnity> | undefined;
  for (const { coefficient, pairing, calibration, absoluteGauss } of terms) {
    let angle = new Rational(0);
    for (const { dual, point, factor } of pairing) {
      angle = angle.add(
        resolve(dual, character, false)
          .mul(resolve(point, eigenvalues, true))
          .mul(factor.evaluate(field)),
      );
    }
    let scalar = rootOfUnity(moduloOne(angle));
    if (calibration) {
      rotation ??= rotationSign(calibration.rotationTrace.evaluate(field).toBigInt());
      scalar = scalar.mul(rotation);
    }
    if (absoluteGauss) {
      gauss ??= quadraticGaussPower(finiteField(field, 0), 1, 1).coefficients[0];
      scalar = scalar.mul(gauss);
    }
    value = value.add(coefficient.scale(scalar));
  }
  return value;
}

/** Expand the quotient-lattice pairing and signed correction over an entire
 * field branch. No semisimple orbit or finite field is constructed here. */
export function torusExpression(
  family: HalfSpinRowFamily,
  column: HalfSpinNonliftingFamily,
  dualLift: Sign,
  marks: HalfSpinTorusMarks,
): HalfSpinTorusExpression {
  const { residue, quotient, sources, coveringSign, coordinates, capacities } = family;
  const cyclic = cyclicStarts(column);
  const limit = enumerationBudget(marks.maximumTerms ?? 100_000, 'maximumTerms');
  const count = spinTermCounter(limit, 'Half-spin quotient terms exceed maximumTerms');
  const branches: HalfSpinTorusBranch[] = [];
  const match = torusPositions(column, coveringSign);
  const { orientation } = column;
  const orientations = possibleOrientations(orientation);
  const available = orbitCounts(cyclic.coordinates, 1, residue).capacities;
  const multiplierExponent = Number(coveringSign === -1) as 0 | 1;
  let lift = dualLift;
  if (column.marks.lift === -1) {
    lift = (lift * coveringSign) as Sign;
  }

  for (const source of sources) {
    const frame = dualFrame(source, quotient);
    const paired = source.source.kind === 'paired';
    const scale = new Rational(lift, 1 + Number(paired));
    const end = new Map<boolean, HalfSpinTorusTerm[]>();
    for (const name of orientations) {
      const terms: HalfSpinTorusTerm[] = [];
      end.set(name === 'odd', terms);
      branches.push({ source, orientation: name, terms });
    }
    visitDualTori(frame, (image, m) => {
      match(image, (reversed, green, slots) => {
        const terms = end.get(frame.odd !== reversed);
        if (!terms) {
          return;
        }
        count();
        const coefficient = Polynomial.of(green).scale(m.mul(scale));
        terms.push({ coefficient, pairing: weightPairing(image, frame.x, slots) });
      });
    });
    if (paired) {
      const correction = new Rational((-1) ** (family.label.member % 2), 2);
      for (const t of signedTerms(source, column, frame, dualLift, marks, count, limit)) {
        const term = { ...t, coefficient: t.coefficient.scale(correction) };
        for (const terms of end.values()) {
          terms.push(term);
        }
      }
    }
  }
  return {
    residue,
    character: { coordinates, capacities, multiplierExponent },
    eigenvalues: { coordinates: cyclic.coordinates, capacities: available, multiplierExponent: 0 },
    orientation,
    branches,
    polynomialValue(
      fieldSize: number | bigint,
      character: readonly (number | bigint)[] = [],
      eigenvalues: readonly (number | bigint)[] = [],
    ): Polynomial {
      const x = checkedTuple(family, coveringSign, fieldSize, character);
      const y = checkedTuple(cyclic, 1, fieldSize, eigenvalues);
      const name = orientationAt(orientation, y.residues);
      const branch = branches.find(
        (b) => b.orientation === name && satisfies(b.source.eligibility, x.residues),
      );
      if (!branch) {
        throw new RangeError('Missing admissible volume frame');
      }
      return evaluate(branch.terms, x, y);
    },
  };
}
