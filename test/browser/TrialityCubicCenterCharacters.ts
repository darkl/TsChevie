import {
  CyclotomicNumber,
  Coxeter,
  Rational,
  longestperm,
  q,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityCubicCenterA1CharacterExpression,
  trialityJordanClass,
  trialityJordanUnipotentValue,
  trialityNonsplitCubicCenterA1CharacterExpression,
} from 'tschevie';

/** Check both cubic-center ordinary families through the installed browser-facing API. */
export function checkTrialityCubicCenterCharacters(): readonly string[] {
  const input = rootdatum('3D4');
  const W = new Coxeter(input.W.cartan);
  for (const nonsplit of [false, true]) {
    const a = symbolicElement(
      'cubicA',
      nonsplit
        ? { fieldDegree: 6, norm: symbolicConstant(1), normToDegree: 3 }
        : { fieldDegree: 3 },
    );
    const parameter = trialityJordanClass(input, {
      torus: subspets(input, [], nonsplit ? W.permtoword(longestperm(W)) : []),
      coordinates: [
        a,
        symbolicFrobenius(a, 2),
        symbolicConstant(1),
        symbolicFrobenius(a, nonsplit ? 4 : 1),
      ],
      centralizerRoots: [2],
      characteristic: nonsplit ? 2 : 0,
      label: '2',
    });
    const expression = nonsplit
      ? trialityNonsplitCubicCenterA1CharacterExpression(
          input,
          { name: 'theta', unipotent: 'trivial' },
          parameter,
        )
      : trialityCubicCenterA1CharacterExpression(
          input,
          { name: 'theta', unipotent: 'trivial' },
          parameter,
        );
    const sign = nonsplit ? -1 : 1;
    const modulus = nonsplit ? 9 : 26;
    const ambient = trialityJordanUnipotentValue(input, "phi1,3''", parameter);
    const zero = trialityJordanUnipotentValue(input, nonsplit ? 'phi2,1' : '^3D4[1]', parameter);
    if (
      ambient.publishedClass.join(',') !== (nonsplit ? '10,1' : '5,1') ||
      ambient.parameter !== parameter ||
      !ambient.value.equals(sign) ||
      ambient.specialize({
        fieldSize: nonsplit ? 2 : 3,
        eigenvalues: { cubicA: new Rational(1, modulus) },
      }) !== BigInt(sign) ||
      !zero.value.isZero
    ) {
      throw new Error('Packed ambient unipotent row lost its cubic-center A1 mark or coefficient');
    }
    const root = CyclotomicNumber.rootOfUnity(modulus);
    const expected = (nonsplit ? [1, -1, 2, -2] : [1, -1, 12, -12]).reduce(
      (sum, p) => sum.add(root.pow(p).mul(sign)),
      CyclotomicNumber.of(0),
    );
    if (
      expression.publishedCharacter[0] !== (nonsplit ? 10 : 5) ||
      expression.publishedCharacter[1] !== 0 ||
      expression.characterCoordinates[0].degree !== (nonsplit ? 6 : 3) ||
      !expression.characterCoordinates[0].modulus.equals(q.pow(3).sub(sign)) ||
      expression.characterConditions[1].kind !== 'not-divisible' ||
      !expression.characterConditions[1].divisor.equals(q.sub(sign)) ||
      expression.terms.length !== 4 ||
      !expression.terms.every(
        (term) => term.coefficient.equals(sign) && term.theta.argument.length === 1,
      ) ||
      !expression
        .specialize({
          fieldSize: nonsplit ? 2 : 3,
          character: [1],
          eigenvalues: { cubicA: new Rational(1, modulus) },
        })
        .value.equals(expected)
    ) {
      throw new Error(
        'Packed cubic-center A1 ordinary row, character domain or mixed pairing failed',
      );
    }
  }
  return [
    'triality cubic-center A1 ordered ordinary row, exact mixed coefficients and separate character domain',
    'triality nonsplit cubic-center A1 normalization, intermediate norm target and q=2 mixed value',
    'triality ambient unipotent values on split and nonsplit cubic-center A1 classes',
  ];
}
