import { orthogonalWittSign } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { signedBlockMatches } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { traceBlock } from '../orthogonal/OrthogonalTraceMatches.js';
import { orderedOrthogonalColumns } from '../orthogonal/OrthogonalPairedExpansion.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import { orthogonalSpinorPhase } from '../orthogonal/OrthogonalSpinorPhase.js';
import type { OrthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import type {
  OrthogonalJordanCharacter,
  OrthogonalCharacterTerm,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalCharacterArguments } from '../orthogonal/OrthogonalCharacterArguments.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { evenCharacterExpansions } from '../even-symplectic/EvenCharacterExpansion.js';
import type { OddFieldData, OuterSymbols } from './OuterTypes.js';

/** Localize Waldspurger's odd-total-defect part on the two odd fixed spaces. */
export function oddOuterTerms(
  domain: OrthogonalCharacterDomain,
  character: OrthogonalJordanCharacter,
  symbols: OuterSymbols,
  data: OddFieldData,
  extension: 1 | -1,
  budget: number,
): readonly OrthogonalCharacterTerm[] {
  const { parameter, plus, minus } = data;
  const { factors } = character;
  const induction = orthogonalInductionSign(domain, factors, character.residual, symbols.negative);
  const free = evenCharacterExpansions(factors, budget);
  const sums = new OrthogonalCharacterTerms();
  const beta = parameter.minusDiscriminant;
  // delta * eta(plus) = eta(ambient) * eta(linear) * beta.
  const positive =
    (1 - 2 * Number(domain.form === 'nonsplit')) * orthogonalWittSign(parameter.cycles) * beta;
  let terms = 0,
    columns = 0;
  for (const core of orderedOrthogonalColumns(
    symbols.first,
    symbols.second,
    character.constituent,
    true,
    budget,
  )) {
    if (++columns * free.length > budget) {
      throw new RangeError('Outer Fourier expansion exceeds maximumTerms');
    }
    const [d, e] = core.defects;
    if (
      d * d > 2 * plus.orbit.rank + 1 ||
      e * e > 2 * minus.orbit.rank + 1 ||
      (d > 1 && plus.identity) ||
      (Math.abs(e) > 1 && minus.identity)
    ) {
      continue;
    }
    const blocks = [...data.linear, traceBlock(plus, 1, d), traceBlock(minus, -1, Math.abs(e))];
    const seed = positive ** ((d - 1) / 2) * beta ** ((Math.abs(e) - 1) / 2 + Number(e < 0));
    for (const extra of free) {
      const cycles = [...core.cycles, ...extra.cycles];
      const target = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
      const weight = core.coefficient.mul(extra.coefficient).mul(extension * induction * seed);
      for (const { point, coefficient } of signedBlockMatches(blocks, target, budget)) {
        if (++terms > budget) {
          throw new RangeError('Outer orthogonal expression exceeds maximumTerms');
        }
        // Negative signed defect exchanges the two masks. Only the
        // longest chain changes when removing a nonsplit torus.
        let transport = 1;
        if (e < 0) {
          for (const [i, t] of point.entries()) {
            if (t.expression.kind === 'constant' && t.expression.value === -1) {
              transport *= cycles[i].sign;
            }
          }
        }
        const phase = orthogonalSpinorPhase(
          parameter,
          character.spinorTwist === true,
          cycles,
          point,
        );
        sums.add(
          orthogonalCharacterArguments(factors, cycles, point, data.elements),
          coefficient,
          weight.mul(transport * phase.sign),
          phase.quadraticMinusOne,
          phase.powers,
        );
      }
    }
  }
  return sums.finish();
}
