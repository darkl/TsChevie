# Irreducible character values on Jordan classes

`unipotentCharacterValues` evaluates actual unipotent irreducibles on supplied
Jordan classes of split symplectic groups in odd characteristic. Its coefficients
are exact polynomials in q. The rational unipotent labels are the existing Sp
labels, including their component suffixes. The involution input below selects
the four-symbol family; the general Jordan input selects all unipotent rows.

```ts
import { rootdatum, unipotentCharacterValues } from 'tschevie';

const values = unipotentCharacterValues(rootdatum('sp', 6), {
  kind: 'symplectic-involution',
  plus: { rank: 2, unipotentLabel: '211(11)' },
  minus: { rank: 1, unipotentLabel: '2(11)' },
});
console.log(values.specialize(5).scalar);
```

```text
[ 28n, 3n, -23n, 2n ]
```

The input denotes X perpendicular to -Y, with X and Y in the indicated rational
unipotent classes. Both eigenspaces have positive rank. The connected centralizer
is the product of their symplectic groups. The library retains the caller's
root datum and any compatible identity Frobenius coset.

## Four-symbol family

The default character order is
(0,n | 1), (1,n | 0), (0,1 | n), (0,1,n | empty), modulo row exchange.
The result's `characters` contain the existing symbol and degree metadata.
Its `characterIndices` identify these rows in `unipotentCharacters(group)`.

`scalar` holds the actual irreducible values. `uniform` holds the orthogonal
projection onto torus Deligne–Lusztig characters. `almost` holds the four Fourier
columns in the same symbol order. Each entry exposes exact coefficients through
`coefficient(exponent)`. The result's `conditions` record odd characteristic,
and `specialize` validates the field as a prime power.

Opposite regular unipotent labels on one eigenspace can have the same uniform
values while their actual values differ. On two transvections the fourth
almost character is ±q^(n-1). A simultaneous nonsquare similitude changes both
local signs, preserving their product.

The calculation uses the full classical family Fourier matrix and closed
local traces. If l is the number of Jordan blocks of U, exactly one of the
local E and O is nonzero. In the existing split rational basis its value is
q^floor(l/2) times the product component character. E occurs for even rank(U-I),
O for odd rank(U-I). The fourth almost character on X perpendicular to -Y
is q O(X)O(Y). This closed calculation works for every odd prime power.

## Sources and conventions

The Fourier convention follows Lusztig's
[unipotent character theorem](https://doi.org/10.1007/BF01389170) and the symbol
description in [Pan, §2.2](https://arxiv.org/pdf/2208.01246).
The local normalization follows [Waldspurger, §§1.8, 3.9, 13.2](https://www.numdam.org/item/MSMF_2004_2_96__1_0.pdf).
[Thomas, Theorem 1A](https://arxiv.org/pdf/math/0610644) gives the oscillator
trace, and [Pan, Proposition 4.9 and Corollary 4.11](https://arxiv.org/pdf/1906.01158)
give its uniform projection. Combining that projection with the incidence
operator on symplectic lines gives the displayed fourth column, with the
Gauss square roots cancelling between the two eigenspaces.

## Arbitrary odd-characteristic Jordan classes

The `semisimple-cycles` input uses the same supplied class parameters as the
[symplectic symbolic evaluator](symbolic-symplectic.md). Non-self-dual primary
blocks carry a return degree, a sign, a multiplicity and a unipotent partition.
The two possible self-dual blocks carry their exact rational Sp labels.
Constructing the result leaves q and the eigenvalues symbolic.

```ts
import { rootdatum, symbolicConstant, symbolicElement, unipotentCharacterValues } from 'tschevie';

const values = unipotentCharacterValues(rootdatum('sp', 6), {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [
    {
      length: 1,
      sign: -1,
      multiplicity: 1,
      element: symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) }),
    },
  ],
  selfDualBlocks: [
    {
      rank: 2,
      element: symbolicConstant(1),
      unipotentClass: { characteristic: 0, label: '4(11)' },
    },
  ],
});
console.log(values.characters.length);
console.log(values.scalar[8].toString());
```

```text
12
1
```

`scalar`, `uniform` and `almost` retain the complete catalog order. Optional
`scope: 'four-symbols'` selects the original family. `characters` and
`characterIndices` preserve the caller's catalog records. In rank one, Sp2 and
SL2 retain their partition parameters and labels `11`, `2`; the internal Fourier
calculation uses the common C1/A1 degree identification.

`classConditions` describe existence of the supplied eigenvalue and rational
unipotent data. `conditions` state the hypotheses for the character-value
calculation. Specialize only afterward with
`values.specialize({ fieldSize, eigenvalues })`; this checks both sets of
conditions, including the field's characteristic.

The calculation removes non-self-dual primaries through rational Levi
restriction. The type-A unipotent tables use the actual return field q^d. If
r is the sum of the two self-dual ranks, the remaining core has these scopes:

- With at most one nonzero self-dual block, all unipotent rows work at every odd q.
- With two nonzero blocks, all rows work at every odd q if every localized
  almost-character column of defect at least five vanishes. This includes
  r < 6, either self-dual rank less than three, and larger classes satisfying
  the same exact vanishing test.
- If a higher-defect column contributes, the full-row comparison retains the
  sufficient hypothesis q > 2r. This uses the residual core rank, independently
  of the ambient rank. The result records that bound in `conditions`, and
  `specialize` enforces it.

The original four-symbol involution input continues to work for every odd q.
GSp, PSp and PGSp actual irreducible values remain separate extensions.

### Normalization and the small-field boundary

The full core uses [Waldspurger, Theorem 5.1 and Proposition 13.2](https://www.numdam.org/item/MSMF_2004_2_96__1_0.pdf)
and the complete family Fourier matrix. Exact regressions compare the
defect-five seed and induced block with committed Julia ICC coefficients,
including its off-diagonal q^2 term. The defect-seven seed checks the next
cuspidal shift without constructing every rank-twelve character. Both checks
retain rational component characters and their signs.

The defect-three normalization uses the all-odd-q Sp4 seed and
connected-center induction comparison through Sp -> GSp. The preferred
signed-defect convention exchanges the two relative bipartition alphabets
for defect three. Its correction is the coordinate-sign character sgn_CD,
which is trivial on ordinary adjacent transpositions; it is distinct from
the full Coxeter sign. The relative-Weyl correction is described in
[Bonnafé, Corollary 6.5 and Example 6.6](https://arxiv.org/pdf/math/0304500#page=30)
(preprint numbering), with the IC conventions in
[Taylor, Proposition 5.6 and Theorem 9.4](https://arxiv.org/pdf/1403.7606).
The connected-center comparison and induction compatibility are summarized in
[Taylor–Tiep, §§1.9–1.12](https://arxiv.org/pdf/1809.00173).
Local rational phases retain the product of the two component characters,
including the simultaneous common-similitude action.

Independent GAP3 controls compare all twelve unipotent rows on the 42 mixed
columns of Sp6(3) whose ninth powers are noncentral involutions. A single
column alignment uses all row values and centralizer orders; a square-map
check additionally distinguishes relative rational signs. The degree-2457
row is calibrated first on known unipotent transvections, independently of
the mixed values. Reproduce the stored fixture with
`scripts/oracles/odd-symplectic-small-fields.g` and the same
[gap3-jm pin](https://github.com/jmichel7/gap3-jm/tree/64365f30757f5374c86511b377d7d98eb15c1e02)
used below.

The ICC comparisons alone do not fix the higher cuspidal almost-character
scalars in the small-field range. The first remaining normalization is the
defect-five seed in Sp12, with local partition (4,2) in both Sp6 factors.
Its geometric value is q^5 times the two component signs. Its ordinary
comparison at q = 3,5,7,9,11 remains uncertified here, so the bound stays
whenever that or a higher column contributes. Exact polynomial vanishing
removes the need for such a scalar; agreement at selected fields does not.

## Even-characteristic ordinary characters

`symplecticCharacterExpression` computes an actual ordinary irreducible on a
supplied arbitrary Jordan class of split Sp(2n), in every even prime-power field.
The character may belong to any Lusztig series. No field size, eigenvalue, or
character residue is selected while constructing the expression.

A dual Jordan parameter consists of a residual Sp(2r) unipotent row and factors
GL_m(q^d) or U_m(q^d). A factor records `degree: d`, `sign: 1` or `-1`, its
unipotent `partition` of m, and the name of its determinant character.
These fill n = r + sum(d*m). The residual row uses the zero-based
`unipotentCharacters(rootdatum('sp', 2*r))` catalog index.

```ts
import {
  rootdatum,
  symplecticCharacterExpression,
  symbolicElement,
  symbolicConstant,
  Rational,
} from 'tschevie';

const expression = symplecticCharacterExpression(
  rootdatum('sp', 4),
  {
    residual: { rank: 1, characterIndex: 1 }, // trivial Sp2 row
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
  },
  {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      {
        length: 1,
        sign: -1,
        multiplicity: 1,
        element: symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) }),
      },
    ],
    selfDualBlocks: [
      {
        rank: 1,
        element: symbolicConstant(1),
        unipotentClass: { label: '2', characteristic: 2 },
      },
    ],
  },
);
console.log(expression.degree.toString());
console.log(expression.terms.map((term) => term.coefficient.toString()).join(', '));
console.log(expression.characterCoordinates[0].modulus.toString());
console.log(
  expression.specialize({
    fieldSize: 4,
    eigenvalues: { a: new Rational(1, 5) },
    character: [1],
  }).fieldSize,
);
```

```text
q^3 - q^2 + q - 1
-1, -1, -1
q + 1
4n
```

The three terms are -eta(1), -eta(a), and -eta(a^-1). Each coefficient is an
exact `ValuePolynomial`; `theta.argument` contains its expression trees.
With the Steinberg residual row (index 0), this mixed value is 1.

The class parameter is shared with the
[characteristic-two symplectic catalog](symbolic-symplectic.md). Non-self-dual
primary blocks carry arbitrary `unipotentPartition`s. The unit eigenspace carries
its exact characteristic-two rational unipotent label. Omitting that label
selects identity unipotence. A catalog's `classInfo(profile).parameter` can be
passed directly. Rational labels remain distinct even when uniform values agree.

`conditions` describe class existence and characteristic two, separately from
`terms`. `characterCoordinates` expose the determinant-character moduli q^d-1 or
q^d+1. `characterConditions` require each dual reciprocal orbit to have length 2d,
and equal-degree, equal-sign factors to have disjoint dual orbits.
`specialize` checks both domains before evaluating, including when `terms` is
empty. Character residues use a common calibrated root-of-unity convention with
the supplied eigenvalue phases. Invalid dual parameters do not define an
irreducible by this API. `maximumTerms` bounds partial positions and the type-A
torus expansion.

### Reduction and independent checks

The normalization is epsilon*G epsilon_M R_M^G(lambda tensor rho), with M the
full dual-centralizer Levi. Type-A unipotents are expanded in the rational torus
basis, retaining their preferred unitary signs. For each partial torus matching,
the leftover spectrum defines a rational Levi K of the residual symplectic
factor. Its local coefficient is assembled from the restriction matrix
B*(M,K), the induction matrix B\_(H,K), and the full unipotent values U_H,
where H is the element centralizer. This retains the nonprincipal rows.
Return fields substitute q^d; unitary determinant arguments retain alternating
Frobenius transport.

The local induction formula and unipotent restriction basis are discussed in
[Geck, Lemma 3.5 and Proposition 3.6](https://arxiv.org/pdf/2403.02434#page=8).
In characteristic two all semisimple centralizers in this symplectic reduction
are connected Levi groups. No large-q cutoff is imposed. The implementation
uses the natural odd-orthogonal/symplectic finite-point identification for its
canonical induction model, preserving the caller's original Sp datum and
compatible identity Frobenius.

The checked-in GAP3 fixtures compare all 11 ordinary rows on all 11 classes of
Sp4(2), 18 rows on 11 selected classes of Sp6(2), and the noninteger cyclotomic
values of the quadratic series in Sp4(4). A single class alignment is used for
each table; power maps fix the mixed-section labels. In Sp6(2), the degree-21
series built from the Sp4 cuspidal row gives values 2 and 0 on the two rational
regular labels. Ordinary torus Green rows cannot distinguish those labels.

The public reproduction script is
[`scripts/oracles/even-symplectic-characters.g`](https://github.com/darkl/TsChevie/blob/fb89221822381a285bc0e560875e1bb275e0af24/scripts/oracles/even-symplectic-characters.g),
run against [gap3-jm at the recorded pin](https://github.com/jmichel7/gap3-jm/tree/64365f30757f5374c86511b377d7d98eb15c1e02).
For example, with `GAP3_ROOT` pointing to that checkout:

```sh
"$GAP3_ROOT/bin/gap.linux" -m 256m -q -b -r -x 240 \
  -l "$GAP3_ROOT/lib/" -h "$GAP3_ROOT/doc/" \
  < scripts/oracles/even-symplectic-characters.g > ordinary.json
```

The output matches `test/fixtures/oracles/even-symplectic-ordinary.json` as JSON.
Ordinary tests use that stored data without GAP3 or Julia.

This entry point accepts split Sp lattices and compatible identity Frobenius
cosets, at arbitrary rank. Similitude and projective lattices and odd
characteristic remain separate extensions. It evaluates a supplied irreducible
parameter and class; it does not enumerate ordinary irreducibles.
