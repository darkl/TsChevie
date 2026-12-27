// GAP CTblLib 1.3.11, data/ctotwis1.tbl, full and derived Ree groups.
// The GAP parser verifies the source SHA-256 and expands GALOIS and
// TENSOR. Hash exact power-basis coefficients in ATLAS row and column order.
import { createHash } from 'node:crypto';
import type { CyclotomicNumber as C } from '../../src/index.js';

/** One digest per row. At order 13 use Φ₁₃, elsewhere use a common field
 * containing all intermediate Suzuki and unitary phases on that group.
 */
export function boundaryDigest(
  values: readonly (readonly C[])[],
  group: 'full' | 'tits',
): string[] {
  return values.map((row) => {
    const powers = row.map((x, j) => {
      if (group === 'full') {
        return x.toCanonical(120);
      }
      if (j === 16 || j === 17) {
        return x.toCanonical(13);
      }
      return x.toCanonical(24);
    });
    return createHash('sha256').update(JSON.stringify(powers)).digest('hex');
  });
}

export const fixedOracle = {
  centralizers: [
    35942400, 20480, 3072, 216, 384, 256, 128, 100, 24, 64, 64, 16, 20, 12, 13, 16, 16, 1280, 1280,
    192, 128, 32, 16, 12, 12, 16, 16, 20, 20,
  ].map(BigInt),
  hashes: [
    '60a78f8de37b86fe20cefa81d23d9bd963369afee864111eae6f139045758d94',
    '9ed701084713fd1798eaaf3255b45fadc764672162ba3ae1096d309c2dde0a15',
    '83699e5572e3e613d91f9cd52f2b1b2a11fca0b76ec6ffa951003e865880970b',
    'cf5b5b4f50a553d6b2a9e2f5994da7834cda9f75949d55da1f22c0bcafe9139b',
    'fdac6cc685c9eae6c03409f84b4c08f1a83a292caf093cb002606165e5fc4693',
    '5cfaf3b524ba5d2c6dc064c1f800abb1a3d1535d69c38865904678f9f56e14c7',
    '4a3092ada111650d6ec3f97e41d7196cb1a779460b67cd286ec5c0441c9a29f2',
    'bf685da5f62cf879378f8a90074ec7ad9df996f9d5dd471abf789c30f64cf5eb',
    'd07efb6281d133f9f0820b11bd9a98d6954189d2dd69304377e17ce52a8dc67f',
    'ab0a993c00ea74672aad9eae8fcc608270608530039208a68af49ec01758198e',
    '682a2cb9272316aeed7692008e965cf330b6d7fecc85b8f855e5e30c64fdb9b4',
    '8f2dacfef16ee372c21a4399b506015e3ee11a38d8fbd32608516e88d35efbd4',
    '076e14a0e77a8f1e6ebd7c9383e641051d97fd5004b8fd01205dbd7827b54404',
    'f630a424a29255e94c344b01268c2e77f8733b35b884acfde9e77373f331714b',
    '911878b1b2540c2ce21255a8a848c8c0a7e55de3b354e028b09907e28ccc1da5',
    '91b5f4fb9b692df27183678977cdfd07ad63fb749ed75ffba487b4373690aa30',
    '5872b1be1e3a2eb49441f66e3d9a19cb0e2674369dd265c26750a2fea6774915',
    'ef3420a5e31fee3ad289a7a752d45527cf634992feb266b787a593dc10fbb985',
    'e7734c87465ff9c494c87991d1541cef63ba5c3c891bfbb705721d868342980e',
    '959508399dfb554b52c2a9da50ba091167c31f72c6d3a01e5957c219c1191475',
    'b11fed66cf0f10185f4484760ba302211b7a997fec406d49c173b8ef75c7a807',
    '39537db60bda0e71ff883c7c9afdcc9c3afdc1e451d3b847517d663229c63fdf',
    'a291056ae240be51dbc18364cf3290c1824db06cffe33301d400eea05ed4bc0d',
    '4f394056bfc35cf709d178682bfe3e9bf89228a2e7cecf41edc4b643fe559cb9',
    '37fc101db5a6f54ae67872eb385e2fcdbe3292c7f18ee49161d908de381e1a78',
    '18e54ccd0d79ca1094190359c4cafc901c2c629eca69d655552cfcfd912f72a9',
    'e0af9c73b98fc0d00907f296629925ce1dffb4d06edeaf9106880ee87b118035',
    '59fe4f890b802f7d340f77e47b559b9b229045c315661aa3358c96733a388ab3',
    'bb98c7e8368846d0f5121a3f8367a09a29d091815d743585adfc6901612b9a4d',
  ],
};
export const titsOracle = {
  centralizers: [
    17971200, 10240, 1536, 108, 192, 128, 64, 50, 12, 32, 32, 16, 16, 10, 12, 12, 13, 13, 16, 16,
    16, 16,
  ].map(BigInt),
  hashes: [
    'b87bc2f5c30d26601ce1cd198d743cc8b14a77138d5e6fe3d78fd51fcbc85355',
    '76bdb80decf9c0ca605467c6b5e07d4cf96cee6fd13f58a900a6a174ee5a8f05',
    '7aea67b334f22dfab273fbb06ba66b20832173de6d10d588636e9bf0d4348c8c',
    'bc80796ef45e710fe678a5e36311fbd3322ab4edef3823e5b59f60cc9f2acca8',
    '033c187529513a6e3f3a21e5cf95a910c96b6c5e12f7958b577c9ac5fd709c12',
    '3531bd5a3108601168f1ec1268a3ad45c43eb5c01cb3bec4146184c0da95d8ad',
    'a89ca850cdffd6e341e70105edfcacf2e9d23552dae7809418aa160873ada30a',
    '3daecad66164a5c237a878a9758d9d8b67ac7c0e87513d40639f5dc9c5db1080',
    '166511b91e7c814e4482d9b5d173a1bafc602e2b20b95ff0c886ea0940f5e1e9',
    'ab7d0448c1f3b47dce55e58de8dc1eb8620be5d7eb45995c2b2690514e195835',
    '4a34f0776485805242bb9655c6e6277ee5417c04183a3863e56d93d8a7e699c9',
    '855eb10e0bc5285fc311d97f9e81ce374b655111ab5f3144f2f0274d47d473a7',
    '3af644de46cdcb09f873c413524866b800c727ee653f9b9fc50b792a56436a63',
    'b2f8fca58816ec50f0e0dbd7c263a5c49d751b101a4cbd6a19ca18eda1abc308',
    '55f69435e830dfb24a2e6961b5d9b051917467c4da02e6a7e235e103f7faf36a',
    '8dcc48539741f1a6b5ff5050424a7e8f9394c47aa0b55f036eb8765066216b4a',
    'ac7833333ac2f61ab06205efc814665ca1bac19f241680b84d79bde237092aa1',
    '84398adbe5657252138a3c03dab49ecfafc7ff0a3cf4738a50f1acbc50a0355d',
    '4a1281999a191e3f515b28bcbde83835f6963636ef91225e65d6452b54638113',
    '5d4c10770651a1735bafb5ac4f1442459ce6e94f1ab2479d1876fd16fdf67566',
    'ace4ee6afb7e0c82e777f0d91d6d6b9c39bc9b054fa002a774b06dd90c889460',
    '45b7c9ed768f12e11100becc87e04b77e3b066b0a44413c2ee61106c470b3bc4',
  ],
};
