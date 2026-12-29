import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { type RootDatumSubcoset, subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { embeddedTwistings } from '../../../../rootdata/Twistings.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { unipotentClasses } from '../../../green/ValueTables.js';
import {
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
} from '../../symbolic/SymbolicElements.js';
import { elementProduct, elementPower } from '../../symbolic/SymbolicElementArithmetic.js';
import { trialityNegativeTwist } from '../../irreducible/triality/TrialityInput.js';
import { trialityJordanClass } from '../../irreducible/triality/TrialityJordanClass.js';
import { trialityClassInput } from '../../irreducible/triality/classes/TrialityClassInput.js';
import type { TrialityClassData } from '../../irreducible/triality/classes/TrialityClassTypes.js';
import { trialityClassContributions } from '../../irreducible/triality/classes/TrialityClassContributions.js';
import { trialityInvolutionClasses } from '../../irreducible/triality/involution/TrialityInvolutionClass.js';
import {
  trialityToralNodes,
  trialityTorusDomain,
  type TrialityTorusDomain,
} from '../../irreducible/triality/toral/TrialityTorusDomain.js';
import type { Frame } from './Frame.js';

type Parameter =
  | { kind: 'fixed'; series: 'unipotent' | 'involution' }
  | {
      kind: 'cyclic';
      series: 'A1³' | 'A2' | 'A1';
      form: 'split' | 'nonsplit';
      modulus: LaurentPolynomial;
      excludedStep?: LaurentPolynomial;
    }
  | { kind: 'regular'; series: 'torus'; torus: RootDatumSubcoset; domain: TrialityTorusDomain };

export interface Stratum {
  parameter: Parameter;
  count: ValuePolynomial;
  columns: readonly TrialityClassData[];
}

function* mixed(
  { derived: G, characteristic }: Frame,
  form: 'split' | 'nonsplit',
): Generator<Stratum, void, void> {
  const split = form === 'split';
  const { fixed, outer } = trialityToralNodes(G, 'Missing fixed triality node');
  const arms = [outer, G.phi[outer], G.phi[G.phi[outer]]];
  const armSum = G.W.roots.findIndex((root) =>
    root.every((x, i) => x === 1 - 2 * Number(i === fixed)),
  );
  if (armSum < 0) {
    throw new RangeError('Missing the sum of the four simple roots');
  }
  const one = symbolicConstant(1);
  let sign = 1;
  let twist: readonly number[] = [];
  if (!split) {
    sign = -1;
    twist = trialityNegativeTwist(G);
  }
  const torus = subspets(G, [], twist);
  const line = q.sub(sign),
    plane = q.pow(2).add(q.mul(sign)).add(1),
    cubic = line.mul(plane);
  const selfInverse = 1 + Number(characteristic === 0);

  // In fundamental weights, the arm values in diagram order are y, y^(Q²), y^Q for Q=±q.
  // The fixed node has value c. Its root vanishes exactly when c²=y^(1+Q+Q²).
  for (const series of ['A1³', 'A2', 'A1'] as const) {
    const d = { 'A1³': 1, A1: 3, A2: 3 }[series];
    let x = symbolicElement('x', { fieldDegree: d });
    if (!split) {
      x = symbolicElement('x', { fieldDegree: 2 * d, norm: one, normToDegree: d });
    }
    const step = (v: typeof x) => elementPower(symbolicFrobenius(v), sign);
    let y = x,
      c = elementPower(x, 2);
    let centralizerRoots = arms,
      labels = ['11,11,11', '2,2,2'];
    let modulus = line,
      admissible = line.sub(selfInverse);
    if (series === 'A2') {
      c = one;
      centralizerRoots = [fixed, armSum];
      labels = ['111', '21', '3'];
      modulus = plane;
      admissible = plane.sub(1);
    } else if (series === 'A1') {
      // gcd(1+Q,1+Q+Q²)=1, so this parametrization also retains nonsquares.
      y = elementProduct([x, step(x)]);
      c = elementProduct([y, step(step(x))]);
      centralizerRoots = [fixed];
      labels = ['11', '2'];
      modulus = cubic;
      admissible = cubic.sub(plane).sub(selfInverse - 1);
    }
    const coordinates = [c, c, c, c];
    coordinates[outer] = y;
    coordinates[arms[1]] = step(step(y));
    coordinates[arms[2]] = step(y);
    const columns = labels.map((label) =>
      trialityClassInput(
        G,
        trialityJordanClass(G, { torus, characteristic, label, centralizerRoots, coordinates }),
      ),
    );
    yield {
      parameter: {
        kind: 'cyclic',
        series,
        form,
        modulus,
        ...(series === 'A1' && { excludedStep: line }),
      },
      count: new RationalLaurentPolynomial(admissible, 2),
      columns,
    };
  }
}

// Every nonregular semisimple orbit contributes one point per rational W/W(C) coset
// in this torus. Subtract once per semisimple family, independent of the local unipotent label.
function regular(frame: Frame, T: RootDatumSubcoset, others: readonly Stratum[]): Stratum {
  const G = frame.derived,
    domain = trialityTorusDomain(G, T);
  const remaining = polynomialCombination([
    [domain.modulus, 1],
    ...others.map(
      ({ count, columns }) => [count, -trialityClassContributions(T, columns[0]).length] as const,
    ),
  ]);
  const { numerator, denominator } = rationalValue(remaining);
  const count = new RationalLaurentPolynomial(
    numerator,
    denominator * BigInt(domain.normalizer.length),
  );
  const coordinates = T.F.map((_, i) => symbolicElement('x' + (i + 1), { fieldDegree: 12 }));
  const data = trialityClassInput(G, { kind: 'regular-semisimple', torus: T, coordinates });
  return {
    parameter: { kind: 'regular', series: 'torus', torus: T, domain },
    count,
    columns: [data],
  };
}

export function trialityStrata(frame: Frame): Stratum[] {
  const { derived: G, characteristic } = frame;
  const labels = unipotentClasses(G, characteristic).rationalClassNames;
  const others: Stratum[] = [
    {
      parameter: { kind: 'fixed', series: 'unipotent' },
      count: q.pow(0),
      columns: labels.map((label) =>
        trialityClassInput(G, { kind: 'unipotent', characteristic, label }),
      ),
    },
  ];
  if (characteristic === 0) {
    others.push({
      parameter: { kind: 'fixed', series: 'involution' },
      count: q.pow(0),
      columns: trialityInvolutionClasses(G).map((c) => trialityClassInput(G, c)),
    });
  }
  others.push(...mixed(frame, 'split'), ...mixed(frame, 'nonsplit'));
  return [...others, ...embeddedTwistings(G, []).map((T) => regular(frame, T, others))];
}
