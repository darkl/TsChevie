import {
  rootdatum,
  evenOrthogonalClassTypes,
  orthogonalCharacterExpression,
  orthogonalVariantCharacterExpression,
  oddOrthogonalClassTypes,
  symbolicElement,
  symbolicConstant,
  CyclotomicNumber,
  Rational,
  RationalLaurentPolynomial,
  unipotentCharacters,
  q,
} from 'tschevie';
import type { EvenOrthogonalCharacteristicTwoCharacter } from 'tschevie';

/** Select an even SO rational class and inspect its q-free ordinary formula. */
export function checkEvenOrthogonalClasses(): readonly string[] {
  const G = rootdatum('so', 6);
  const C = evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const info = C.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    plusOne: { rank: 1, form: 'split' },
  });
  const row: EvenOrthogonalCharacteristicTwoCharacter = {
    characteristic: 2,
    factors: [{ degree: 1, sign: -1, partition: [2], character: 'eta' }],
    residual: { rank: 1, characterIndex: 0 },
  };
  const f = orthogonalCharacterExpression(G, row, info.parameter);
  const powers = f.terms.map((t) => t.theta.argument[0]);
  if (
    f.group !== G ||
    !info.conditions.some((c) => c.kind === 'characteristic-is' && c.prime === 2) ||
    f.terms.length !== 3 ||
    !f.terms.every((t) => t.coefficient.toString() === '-1') ||
    !powers.some((p) => p.kind === 'constant' && p.value === 1) ||
    !powers.some((p) => p.kind === 'power' && p.exponent === 2) ||
    !powers.some((p) => p.kind === 'power' && p.exponent === -2) ||
    !f
      .specialize({ fieldSize: 2, eigenvalues: { x1: new Rational(1, 3) }, character: [1] })
      .value.equals(0)
  ) {
    throw new Error('Packed characteristic-two even SO ordinary formula failed');
  }
  const D = evenOrthogonalClassTypes(rootdatum('so', 8), { characteristic: 2, scope: 'all' });
  const pair = ['(2222)+', '(2222)-'].map((unipotentLabel) =>
    D.classInfo({
      primary: [],
      plusOne: { rank: 4, form: 'split', unipotentLabel },
    }),
  );
  if (
    pair[0].profile.orientation !== 'even' ||
    pair[1].profile.orientation !== 'odd' ||
    pair[0].orthogonalName !== pair[1].orthogonalName ||
    pair[0].connectedLabels[0].plusOne === pair[1].connectedLabels[0].plusOne ||
    !pair.every((i) => i.classMultiplicity.equals(1))
  ) {
    throw new Error('Packed characteristic-two SO connected orientations were fused');
  }
  const H = rootdatum('so', 10);
  const mixed = evenOrthogonalClassTypes(H, { characteristic: 2, scope: 'all' }).classInfo({
    primary: [{ degree: 1, sign: -1, partition: [1] }],
    plusOne: { rank: 4, form: 'nonsplit', unipotentLabel: '62(11)' },
  });
  const characterIndex = unipotentCharacters(H).characters.findIndex((c) => c.name === 'D4:2');
  const value = orthogonalCharacterExpression(
    H,
    { characteristic: 2, factors: [], residual: { rank: 5, characterIndex } },
    mixed.parameter,
  );
  if (
    value.terms.length !== 1 ||
    !new RationalLaurentPolynomial(q.pow(2).neg(), 2).equals(value.terms[0].coefficient) ||
    !value.specialize({ fieldSize: 2, eigenvalues: { x1: new Rational(1, 3) } }).value.equals(-2)
  ) {
    throw new Error('Packed characteristic-two nonsplit SO localization failed');
  }
  const lifted = rootdatum('gspin', 10);
  const scalar = symbolicElement('c', { fieldDegree: 1 });
  const transported = orthogonalVariantCharacterExpression(
    lifted,
    {
      orthogonal: { characteristic: 2, factors: [], residual: { rank: 5, characterIndex } },
      scalarCharacters: ['sigma'],
    },
    { orthogonal: mixed.parameter, scalars: [scalar] },
  );
  if (
    transported.group !== lifted ||
    transported.transport.centralCocharacters.length !== 1 ||
    transported.terms.length !== 1 ||
    !new RationalLaurentPolynomial(q.pow(2).neg(), 2).equals(transported.terms[0].coefficient) ||
    transported.terms[0].theta.argument[0].kind !== 'eigenvalue' ||
    !transported
      .specialize({
        fieldSize: 4,
        eigenvalues: { x1: new Rational(1, 5), c: new Rational(1, 3) },
        character: [1],
      })
      .value.equals(CyclotomicNumber.rootOfUnity(3).mul(-8))
  ) {
    throw new Error('Packed GSpin mixed value or scalar character transport failed');
  }
  const oddSO = rootdatum('so', 5);
  const cusp = unipotentCharacters(oddSO).characters.findIndex((c) => c.name === 'B2');
  const mark = oddOrthogonalClassTypes(oddSO, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 0 },
    minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
  }).parameter;
  const extended = orthogonalVariantCharacterExpression(
    { kind: 'o', specialOrthogonal: oddSO },
    { orthogonal: { factors: [], residual: { rank: 2, characterIndex: cusp } }, centralSign: -1 },
    { orthogonal: mark, scalars: [symbolicConstant(-1)] },
  );
  if (!extended.specialize({ fieldSize: 7, eigenvalues: {} }).value.equals(-3)) {
    throw new Error('Packed odd O central sign transport failed');
  }
  return [
    'even SO mixed nonuniform term on the pinned twisted D4 class',
    'even SO characteristic-two mixed ordinary formula',
    'even SO connected class orientations',
    'GSpin mixed ordinary coefficient and independent scalar character',
    'odd O exact central sign on a rational mixed class',
  ];
}
