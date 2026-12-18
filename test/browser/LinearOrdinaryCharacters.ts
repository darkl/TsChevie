import {
  determinantOneJordanClass,
  generalLinearCharacterExpression,
  specialLinearCharacterExpression,
  Rational,
  q,
  rootdatum,
  symbolicElement,
} from 'tschevie';

/** Exercise actual type-A rows and unchanged determinant fibres through the installed ESM API. */
export function checkLinearOrdinaryCharacters(): readonly string[] {
  const x = symbolicElement('x', { fieldDegree: 1 }),
    y = symbolicElement('y', { fieldDegree: 1 });
  const formula = generalLinearCharacterExpression(
    rootdatum('gl', 3),
    {
      factors: [
        { degree: 1, partition: [1, 1], character: 'eta' },
        { degree: 1, partition: [1], character: 'xi' },
      ],
    },
    [
      { degree: 1, partition: [1, 1], element: x },
      { degree: 1, partition: [1], element: y },
    ],
  );
  if (
    formula.terms.length !== 2 ||
    !formula.terms[0].coefficient.equals(q) ||
    !formula.terms[1].coefficient.equals(q.add(1)) ||
    formula.terms[0].theta.argument[0].kind !== 'power' ||
    formula.terms[1].theta.argument[0].kind !== 'product'
  ) {
    throw new Error('GL ordinary mixed coefficients and formal character arguments');
  }
  const G = rootdatum('sl', 4),
    b = symbolicElement('b', { fieldDegree: 2 });
  for (const power of [0, 1]) {
    const selected = determinantOneJordanClass(
      G,
      { kind: 'special-linear', primary: [{ degree: 2, partition: [2], element: b }] },
      power,
    );
    const f = specialLinearCharacterExpression(
      G,
      { factors: [{ degree: 1, partition: [3, 1], character: 'eta' }], descent: 'psl' },
      selected,
    );
    const value = f.specialize({
      fieldSize: 3,
      character: [0],
      eigenvalues: { b: new Rational(1, 4) },
    });
    if (
      f.terms.length !== 1 ||
      !f.terms[0].coefficient.equals(-1) ||
      value.label.power !== power ||
      value.projectiveLabel.power !== power ||
      !value.value.equals(-1)
    ) {
      throw new Error('Individual extendible PSL ordinary value and two determinant labels');
    }
  }
  return [
    'GL ordinary mixed coefficient and character monomials',
    'PSL ordinary descent and determinant fibre labels',
  ];
}
