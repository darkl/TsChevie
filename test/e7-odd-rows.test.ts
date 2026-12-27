import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { oddE7Catalog, q, type RationalLaurentPolynomial as Fraction } from '../src/index.js';

// DegreesAndMultiplicitiesE7{ad,sc,simple}_*mod12.txt from Lübeck.
// Independent polynomial digests in increasing odd residue order.
const published = [
  [
    '61c009e203dc7dc9e561669c1ac22331a541c5a7bfb85ca0dc8df9106a86b657',
    'aac176de012fee37279c12ed81cccfdbaf0cdae2eee84173b486cc460c138ae9',
    'e1d7567bd25dfdb620c74e27f33ebaa836a9471c27828e09e23c1d7c7f92b64c',
    '6ba688433936865b38672a04e50ccf4d56919b9e1071b03a9d73c71c23dc79e2',
    'bc5f3b09e68c82dfdcbc1c179db417cb883ddf1d9803cbc3139acb05c4ec6b20',
    '6223651bc58bb1a202a409ea8d08bce33c206d314cf40d4a4e97d543878445c2',
  ],
  [
    '5397b0e036e42a26f23cf8f163557cc931034cc6fbc7d5f9b29da83af2ed86ff',
    '8e6a463cf6f45aa0db74498c7b0ce064bb41f888410497f3706ce78f12d531d0',
    'f70b1e15c368d622f7237274154fff87661f3f8ed4916807709eb6d734155cf0',
    '8e7a27cd196307a97ae91839860624937ba9dd62a6156b0ed02a9886407e1830',
    '475e7fb26ad8ec2811367a961f93477e148fb5f194974ef76f987c3c50496175',
    '89d55e2edd0f5733ba312b9876586c1e21037c6caaff8cb858669eca284c8e64',
  ],
  [
    '99b868b8306dc7341e42a2dc00ec100a085ea63685bfaec8d6397e5161023031',
    '5158582f28a4b72a83e4899b63ae65e75210cd034074bfb246563c1973778a1d',
    'e5ac84a26f8c87c2bbf436a82a1ad5f6d5692edb82cc5772ccbb4c29d701398b',
    '475d563c5640110691860fd7246600269998fb996640eaa9960b156f963abd9b',
    'e0185ca620afc1121e0e4563a12b22570196af67b9023226a4ec617cb786ee84',
    'cee38b7b936a91ab9204441513f6eb01c22ddaeb7c8e8f6eca97bc56dc6c5406',
  ],
];
const width = 11612160;
function key(p: typeof q) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
function scale(p: Fraction, n: number) {
  return p.numerator.mul(n).divExact(p.denominator);
}
const zero = q.mul(0);
it.each([1, 3, 5, 7, 9, 11] as const)(
  'matches all ordinary degrees and multiplicities, residue %i',
  (qMod12) => {
    const a = Number(qMod12 % 3 === 0);
    const leading = q.pow(7).add(q.pow(6)).add(q.pow(5).mul(2));
    const A = leading
      .add(q.pow(4).mul(5))
      .add(q.pow(3).mul(13))
      .add(q.pow(2).mul(24))
      .add(q.mul(47 - a))
      .add(59 - 2 * a);
    const G = leading
      .add(q.pow(4).mul(7))
      .add(q.pow(3).mul(17))
      .add(q.pow(2).mul(35))
      .add(q.mul(71 - a))
      .add(103 - 4 * a);
    const F = q
      .pow(4)
      .add(q.pow(3).mul(2))
      .add(q.pow(2).mul(6))
      .add(q.mul(13))
      .add(24 - a);
    const totals = [A.mul(2), G.mul(2), A.add(F.mul(3)), G.sub(F.mul(3)).mul(q.sub(1)).mul(2)];
    const forms = ['adjoint', 'simply-connected', 'simple', 'regular'] as const;
    for (const [j, form] of forms.entries()) {
      const catalog = oddE7Catalog({ qMod12, form });
      let count = zero,
        mass = zero;
      const values = new Map<string, typeof q>();
      for (const row of catalog.characters) {
        const d = scale(row.degree, 12),
          n = scale(row.multiplicity, width);
        count = count.add(n);
        mass = mass.add(d.pow(2).mul(n));
        const k = key(d);
        values.set(k, (values.get(k) ?? zero).add(n));
      }
      expect(count.mul(2), form).toEqual(totals[j].mul(width));
      expect(mass, form).toEqual(scale(catalog.order, 144 * width));
      if (form === 'regular') {
        continue;
      }
      const pairs = [...values].map(([d, n]) => d + ';' + key(n)).sort();
      expect(createHash('sha256').update(pairs.join('|')).digest('hex'), form).toBe(
        published[j][(qMod12 - 1) / 2],
      );
    }
  },
  180000,
);
