import { Rational } from '../../../../algebra/Rational.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import {
  evenCharacterArguments,
  evenCharacterExpansions,
} from '../even-symplectic/EvenCharacterExpansion.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import { orthogonalCharacterPhase } from '../odd-symplectic/OrthogonalSeries.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import type { OrthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import {
  orthogonalCoreExpansion,
  type OrthogonalExpansion,
} from '../orthogonal/OrthogonalCoreExpansion.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterCore,
  OrthogonalCharacterTerm,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { nonsquareMatches, type ReturnClass } from './GSOClass.js';
import type { GSOCharacter } from './GSOTypes.js';

function expansion(
  domain: OrthogonalCharacterDomain,
  core: OrthogonalCharacterCore | undefined,
  budget: number,
): readonly OrthogonalExpansion[] {
  if (!core) return [{ coefficient: new Rational(1), cycles: [] }];
  if (core.rank === 1)
    return [
      {
        coefficient: new Rational(1),
        cycles: [
          { length: 1, relativeLength: 1, sign: core.form === 'nonsplit' ? -1 : 1, factor: -1 },
        ],
      },
    ];
  return orthogonalCoreExpansion(domain, { factors: [], residual: core }, budget);
}

// Evaluate the common central spin lift once on a torus containing the element.
// At the exchanged pair use the marked ±2 cycles of its rational return form.
function spinor(data: ReturnClass, domain: OrthogonalCharacterDomain) {
  const { cycles, exchanged, scalarRoot, orientation, multiplier } = data.parameter;
  const marked: EvenTorusCycle[] = [];
  const point: SymbolicElement[] = [];
  function append(length: number, sign: 1 | -1, x: SymbolicElement) {
    marked.push({ length, sign, relativeLength: length, factor: -1 });
    point.push(x);
  }
  for (const c of cycles)
    for (let i = 0; i < c.multiplicity; i++) append(c.length, c.sign, c.element);
  if (exchanged)
    for (let i = 0; i < exchanged.rank; i++)
      append(2, i === 0 && exchanged.form === 'nonsplit' ? -1 : 1, scalarRoot);
  return orthogonalCharacterPhase(
    { rank: domain.rank, sign: domain.form === 'split' ? 1 : -1, characterIndex: 0 },
    { cycles: marked, coefficient: new Rational(1), reverseOrthogonalFrame: orientation === 'odd' },
    point,
    multiplier,
  );
}

/** Jordan decomposition in the connected dual centralizer. The two fixed symbols
 * expand separately. Only the negative one carries the prescribed spin lift. */
export function nonsquareTerms(
  domain: OrthogonalCharacterDomain,
  character: GSOCharacter,
  negative: OrthogonalCharacterCore | undefined,
  data: ReturnClass,
  budget: number,
): readonly OrthogonalCharacterTerm[] {
  if (character.extension === 'induced') return Object.freeze([]);
  const row = character.orthogonal,
    mu = data.parameter.multiplier;
  const a = expansion(domain, row.residual, budget),
    b = expansion(domain, negative, budget);
  const free = evenCharacterExpansions(row.factors, budget);
  if (a.length * b.length * free.length > budget)
    throw new RangeError('GSO expansion exceeds maximumTerms');
  const spin = row.spinorTwist ? spinor(data, domain) : [];
  const sign =
    orthogonalInductionSign(domain, row.factors, row.residual, negative) * character.extension;
  const result = new OrthogonalCharacterTerms();
  let count = 0;
  for (const first of a)
    for (const second of b)
      for (const f of free) {
        const reverse =
          (first.reverseOrthogonalFrame === true) !== (second.reverseOrthogonalFrame === true);
        const cycles = [
          ...first.cycles.map((c) => ({ ...c, factor: -2 })),
          ...second.cycles,
          ...f.cycles,
        ];
        const height = (first.height ?? 0) + (second.height ?? 0);
        const weight = first.coefficient.mul(second.coefficient).mul(f.coefficient).mul(sign);
        for (const { point, coefficient } of nonsquareMatches(
          data,
          cycles,
          height,
          reverse !== (row.orientation === 'odd'),
          budget,
        )) {
          if (++count > budget) throw new RangeError('GSO values exceed maximumTerms');
          if (coefficient.isZero) continue;
          if (height !== 0)
            throw new RangeError('Exchanged cuspidal trace needs a normalized Frobenius sign');
          const powers = [...spin];
          if (negative)
            powers.push(
              ...orthogonalCharacterPhase(
                { ...negative, sign: negative.form === 'nonsplit' ? -1 : 1 },
                { ...second, cycles },
                point,
                mu,
              ),
            );
          const argument = evenCharacterArguments(row.factors, cycles, point, mu, true);
          result.add(argument, coefficient, weight, false, powers);
        }
      }
  return result.finish();
}
