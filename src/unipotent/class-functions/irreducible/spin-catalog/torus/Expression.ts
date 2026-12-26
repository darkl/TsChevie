import { orbitCounts } from '../DualOrbits.js';
import { signedTerms } from './SignedTerms.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../../../../../algebra/FiniteField.js';
import { Rational } from '../../../../../algebra/Rational.js';
import {
  moduloOne,
  enumerationBudget,
} from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { rootOfUnity } from '../../../symbolic/EigenvalueSpecialization.js';

import type { Sign } from '../../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../../spin/SpinEvaluation.js';
import { quadraticGaussPower } from '../../type-a/ordered/LinearTraceGauss.js';
import { checkedTuple, type OrbitTuple } from '../OrbitStarts.js';
import { cyclicStarts } from '../half-spin/NegativeFrobenius.js';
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

function evaluate(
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
      if (rotation === undefined) {
        const trace = calibration.rotationTrace.evaluate(field).toBigInt();
        if (trace % 2n !== 0n) {
          throw new Error('The balanced rotation trace must be even');
        }
        rotation = -1;
        if (trace % 4n !== 0n) {
          rotation = 1;
        }
      }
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
  const available = orbitCounts(cyclic.coordinates, 1, residue).capacities;
  const multiplierExponent = Number(coveringSign === -1) as 0 | 1;
  for (const source of sources) {
    const frame = dualFrame(source, quotient);
    const paired = source.source.kind === 'paired';
    const scale = new Rational(dualLift, 1 + Number(paired));
    const end = new Map<boolean, HalfSpinTorusTerm[]>();
    for (const odd of [false, true]) {
      if (orientation.weights.every((w) => w % 2 === 0) && odd !== (orientation.offset % 2 !== 0)) {
        continue;
      }
      const terms: HalfSpinTorusTerm[] = [];
      end.set(odd, terms);
      let endName: 'even' | 'odd' = 'even';
      if (odd) {
        endName = 'odd';
      }
      branches.push({ source, orientation: endName, terms });
    }
    visitDualTori(frame, (image, m) => {
      match(image, (reversed, green, slots) => {
        const terms = end.get(frame.odd !== reversed);
        if (!terms) {
          return;
        }
        count();
        let coefficient = Polynomial.of(green).scale(m.mul(scale));
        if (column.marks.lift === -1) {
          coefficient = coefficient.scale(coveringSign);
        }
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
      const parity = orientation.weights.reduce(
        (a, w, i) => a + Number(y.residues[i] % 2n) * w,
        orientation.offset,
      );
      const branch = branches.find(
        (b) =>
          (b.orientation === 'odd') === (parity % 2 !== 0) &&
          satisfies(b.source.eligibility, x.residues),
      );
      if (!branch) {
        throw new RangeError('Missing admissible volume frame');
      }
      return evaluate(branch.terms, x, y);
    },
  };
}
