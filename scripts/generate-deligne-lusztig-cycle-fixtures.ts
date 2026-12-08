import { writeFile } from 'node:fs/promises';

const a = ['1/2', '0', '1/2'];
const b = ['1/2', '1/2', '1/2'];
const cases = [3, 5].flatMap((fieldSize) =>
  ['22', '4'].flatMap((torusType) =>
    [0, 1].flatMap((mixedIndex) =>
      [false, true].map((ratio) => {
        let points = [a, b];
        let torusWord = [0, 2];
        let green = [
          [0, ['1']],
          [4, ['1']],
        ];
        let expected = 4 * (fieldSize ** 2 + 1);
        if (torusType === '4') {
          points = [b];
          torusWord = [0, 1, 2];
          green = [
            [0, ['1']],
            [4, ['-1']],
          ];
          expected = 2 * (1 - fieldSize ** 2);
        }
        if (mixedIndex === 1) {
          green = [[0, ['1']]];
          expected = 2 * points.length;
        }
        let character = [0, 0, 0];
        if (ratio) {
          character = [1, 1, 0];
          if (torusType === '22') {
            expected = 0;
          }
        }
        return {
          name: `PGL4-${fieldSize}-nonsplit-${torusType}-mixed${mixedIndex}-ratio${Number(ratio)}`,
          family: 'pgl',
          dimension: 4,
          fieldSize,
          coordinates: ['0', '1/2', '0'],
          torusWord,
          rationalIndex: 1,
          mixedIndex,
          character,
          cyclotomicOrder: 1,
          returnDegree: 2,
          expected: [String(expected)],
          terms: points.flatMap((point) => {
            let theta = ['1'];
            if (ratio && point === a) {
              theta = ['-1'];
            }
            return [0, 1].map((component) => ({ point, component, green, theta }));
          }),
        };
      }),
    ),
  ),
);
const fixture = {
  schema: 'deligne-lusztig-factor-cycles-v1',
  source: {
    kind: 'independent-quadratic-line-flags-and-connected-cosets',
    license: 'MIT',
    generator: 'scripts/generate-deligne-lusztig-cycle-fixtures.ts',
    reference: 'https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/blms.12899',
    result: 'Deligne--Lusztig character formula (7.1) and elementary GL2(F_q^2) line counts',
  },
  derivation:
    'The nonsplit projective involution has an A1 pair exchanged by Frobenius. The returned rank-one Green value counts F_q^2-lines: q^2+1 at identity and one fixed line at the regular unipotent norm. The connected-coset formula supplies four separate point/component choices for (2,2). The (2,2) torus has two distinct projective matches with two component transports each, giving 4(q^2+1) and 4. The ratio character has values -1,+1 on those two matches and cancels. A (4) torus has one match and two transports, giving 2(1-q^2) and 2. At q=3 these are 40,4,-16,2. No production group, Green or class-function code is imported.',
  conventions:
    'Original PGL4 simple-root character coordinates. Positive character phase exp(2*pi*i*<character,t>); the ratio row is [1,1,0]. Rational semisimple index 1 is nonsplit; mixed indices 0,1 have connected labels 11,11 and 2,2. Every point/component transport remains separate with weight one. Green coefficients are sorted [sqrt(q) exponent, exact rational basis coordinates] with omitted zeros; values and theta use basis (1).',
  cases,
};
await writeFile(
  new URL('../test/fixtures/oracles/value-deligne-lusztig-cycles.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log('Wrote', cases.length, 'independent nonempty factor-cycle mixed-value fixtures');
