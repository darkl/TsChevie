import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const q = a.q;
const forms = [
  ['split', 1],
  ['nonsplit', -1],
] as const;
// The fourth-defect character on the SO16 seed selects the first
// and third odd sizes. It is 011 in the native rational frame. Only
// the height pair (2,1) or its exchange survives character averaging.
it('detects the signed defect four on the two rational negative spaces in SO17', () => {
  const G = a.rootdatum('so', 17);
  const C = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  const high = {
    rank: 6,
    characterIndex: a
      .unipotentCharacters(a.rootdatum('so', 13))
      .characters.findIndex((c) => c.name === 'B6'),
  };
  const cusp = {
    rank: 2,
    characterIndex: a
      .unipotentCharacters(a.rootdatum('so', 5))
      .characters.findIndex((c) => c.name === 'B2'),
  };
  for (const [form, epsilon] of forms) {
    for (const exchange of [false, true]) {
      let weighted = q.mul(0);
      for (const i of ['11', '2'])
        for (const j of ['11', '2'])
          for (const k of ['11', '2']) {
            const p = C.classInfo({
              primary: [],
              plusOne: { rank: 0 },
              minusOne: { rank: 8, form, unipotentLabel: `7531(${i},${j},${k})` },
            }).parameter;
            const f = a.orthogonalCharacterExpression(
              G,
              {
                factors: [],
                residual: exchange ? cusp : high,
                negative: exchange ? high : cusp,
              },
              p,
            );
            for (const term of f.terms) {
              const v = term.coefficient;
              expect(term.quadraticMinusOne).toBeUndefined();
              const sign = j === k ? 1 : -1;
              weighted = weighted.add(
                'denominator' in v
                  ? v.numerator.mul(8 * sign).divExact(v.denominator)
                  : v.mul(8 * sign),
              );
            }
          }
      expect(weighted.equals(q.pow(10).mul(8 * (exchange ? 1 : epsilon)))).toBe(true);
    }
  }
}, 150000);
