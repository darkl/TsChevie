# Irreducible character values on Jordan classes

This guide covers symplectic groups and their similitude and projective forms.
For vector special orthogonal groups, the [SO coverage matrix](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
lists the character and class inputs accepted by `orthogonalCharacterExpression`
in each dimension, Witt form and characteristic.

See [Symplectic character formulas on rational Jordan classes](symplectic-character-formulas.md)
for the hypotheses, proofs, rational sign conventions and references. Its
[four-row theorem](symplectic-character-formulas.md#four-ordinary-unipotent-characters-on-every-rational-jordan-class)
gives closed expressions for arbitrary odd-characteristic Jordan classes.

`unipotentCharacterValues` evaluates actual unipotent irreducibles on supplied
Jordan classes of split Sp, GSp and adjoint symplectic groups. Its coefficients
are exact polynomials in q, in either characteristic branch. The rational
unipotent labels are the existing Sp labels, including their component suffixes. The involution input below selects
the four-symbol family. The general Jordan input selects all unipotent rows.
For other irreducibles, see [odd-characteristic Levi series](#odd-characteristic-levi-series),
[individual Sp and PSp rows](#individual-sp-and-psp-rows),
[the projective Weil row](#the-projective-weil-row) and [even-characteristic ordinary characters](#even-characteristic-ordinary-characters).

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
give its uniform projection. The signed Weyl averages give the first three
columns. The fourth uses the product of two height-one Springer traces,
with normalization fixed by the oscillator difference on unipotents.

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
restriction. The type-A unipotent tables use the actual return field q^d.
Every residual symplectic core works at every odd q, including two nonzero
self-dual blocks and nonzero higher-defect almost-character columns.
The field hypothesis in `conditions` is odd characteristic; `classConditions`
continue to describe the supplied rational class separately.

The original four-symbol involution input also works for every odd q,
including its central-trivial transport to GSp and the symplectic image in PGSp.

### Normalization across odd fields

The full core combines
[Waldspurger, Theorem 5.1 and Proposition 13.2](https://www.numdam.org/item/MSMF_2004_2_96__1_0.pdf)
with the complete family Fourier matrix.
[Geck, §§3.2–3.3 and Proposition 3.4](https://arxiv.org/pdf/1711.05778v2#page=6)
provides the power compatibility for comparison scalars under iterated
Frobenius. The split cuspidal stalk normalization and odd-extension rational
labels give a field-compatible comparison for every defect. This uses the
regular embedding Sp -> GSp and connected-center induction compatibility,
summarized in [Taylor–Tiep, §§1.9–1.12](https://arxiv.org/pdf/1809.00173).

For defect 2h+1, the preferred signed-defect convention exchanges the
relative bipartition alphabets when h is odd. Its correction is sgn_CD^h,
where sgn_CD is the coordinate-sign character, trivial on ordinary adjacent
transpositions. The relative-Weyl correction is described in
[Bonnafé, Corollary 6.5 and Example 6.6](https://arxiv.org/pdf/math/0304500#page=30)
(preprint numbering), with the IC conventions in
[Taylor, Proposition 5.6 and Theorem 9.4](https://arxiv.org/pdf/1403.7606).
Local rational phases retain the product of the two component characters,
including the simultaneous common-similitude action.

Exact regressions compare the defect-five seed and induced block with
committed Julia ICC coefficients, including its off-diagonal q^2 term.
For the first higher cuspidal core in Sp12, local partition (4,2) in both
Sp6 factors gives q^5 times the two component signs. All sixteen rational
component pairs are checked through public small-field specialization;
odd extensions retain the same rational class indices. The defect-seven
seed checks the next cuspidal shift without constructing every rank-twelve
character. These checks retain all coefficients and component phases.

Independent GAP3 controls compare all twelve unipotent rows on the 42 mixed
columns of Sp6(3) whose ninth powers are noncentral involutions. A single
column alignment uses all row values and centralizer orders; a square-map
check additionally distinguishes relative rational signs. The degree-2457
row is calibrated first on known unipotent transvections, independently of
the mixed values. Reproduce the stored fixture with
`scripts/oracles/odd-symplectic-small-fields.g` and the same
[gap3-jm pin](https://github.com/jmichel7/gap3-jm/tree/64365f30757f5374c86511b377d7d98eb15c1e02)
used below.

The higher-defect regressions use the stored ICC coefficients together with
the power-compatible normalization. The independent ordinary-table comparison
is the complete Sp6(3) mixed section above.

## Symplectic forms and characteristic two

The general Jordan entry point retains the caller's `group`, identity Frobenius
`coset`, canonical character records and original covering eigenvalue marks.
Use `rootdatum('csp', 2*n)` for GSp. The datum `rootdatum('psp', 2*n)` is adjoint:
its full rational points are PGSp(2n,q). For odd q the finite image PSp(2n,q)
is an index-two subgroup, selected by a square covering multiplier. A plain
symplectic input with omitted multiplier uses multiplier one. Existing regular
and mixed PGSp catalog parameters also work directly; the result retains
`projectiveParameter` and `classInfo`, including `classInfo.classExists(q)`.

All unipotent characters are central-trivial. Their canonical GSp extensions
restrict irreducibly to Sp; see the proof of
[Geck, Lemma 4.4](https://arxiv.org/pdf/2105.00722#page=16).
A GSp value therefore descends unchanged to PGSp. Scalar stabilizers govern
class sizes, never an extra factor in the character value.

For odd q, a base-field square multiplier is removed by a central scalar.
The two square roots differ by central -I, which leaves every unipotent value
unchanged. Rational labels on different self-dual blocks undergo one common
similitude action. `selfDualUnipotentOrbit` exposes that joint orbit; its
representatives are evaluated once, without summing them or fusing each block
independently. Changing just one local rational label can change actual values
while preserving their uniform projections.

For odd q and a nonsquare multiplier μ, a root ρ of ρ² = μ satisfies
ρ^q = −ρ. Supply one degree-two self-dual block of rank r for the exchanged
pair, or select `root: 'exchanged'` in the [PGSp catalog](projective-symplectic-classes.md).
It contributes 2r to the ambient rank. Use the rational Sp(2r) unipotent
label over q². Both choices of ρ give the same character values. Other
GL and unitary primaries retain their own return fields.

The calculation uses one local IC trace over q². Signed cycles double
in length and keep their signs. The exchange phase is normalized on the
cuspidal support using the flag count at defect three and the integral
special Fourier row at higher defects. For example, a rank-one return
block labeled `2(11)` gives the almost-character entry q at `B2` in GSp₄,
while `2(2)` gives −q. Their uniform projections coincide.

The regressions check the six unipotent rows on columns 16, 21 and 20 of
[the GAP3 table U4(2).2](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/tbl/ctounit3.tbl#L1451).
In rank six, the flag bitrace of [Shoji, §6.5](https://arxiv.org/pdf/0712.2296)
uses the Hecke parameters (q, −1). On return partition (4,2) the tests compare
the signed cycles (−2,−4) and (−3,−3) with direct flag counts at q = 3
for all four rational labels.

In characteristic two every base-field multiplier has a unique square root.
Sp and PGSp have the same finite points under the central isogeny, and dividing
a GSp element by that root gives the same central-trivial values. Rational Sp
labels remain distinct, and the simultaneous similitude orbit is a singleton.
The residual core uses the full characteristic-two unipotent table, including
its nonprincipal rows. Select `{ characteristic: 2 }` if no named self-dual
label records the branch; otherwise it is inferred from those labels.

```ts
import { rootdatum, symbolicConstant, unipotentCharacterValues } from 'tschevie';

const values = unipotentCharacterValues(rootdatum('psp', 4), {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [],
  selfDualBlocks: [
    {
      rank: 2,
      element: symbolicConstant(1),
      unipotentClass: { characteristic: 2, label: '4(11)' },
    },
  ],
});
console.log(values.characteristic, values.characters.length);
```

```text
2 6
```

Exact quotient checks use the pinned GAP3 fusion from `2.S6(3)` to `S6(3)`.
Each of the twelve quotient rows is identified by inflation on the complete
ordinary table before comparing the 21 selected mixed columns (252 entries).
`S6(3)` denotes finite-image PSp6(3), rather than full PGSp6(3). The reproduction
script above retains the full selected cover section unchanged. In even
characteristic the same public evaluator is checked against the stored Sp4(2)
and Sp6(2) ordinary tables, with rows calibrated on unipotent classes first.
Normal tests need neither GAP3 nor Julia.

### Ordinary checks on the nonsquare multiplier coset

The class-side centralizer contains GL and unitary primaries and optionally
one exchanged Sp\_(2r)(q²) factor. Its rational unipotent label is over q².
An orthogonal block in a character parameter belongs to the dual centralizer;
it is not an additional class-side input.

The [parabolic check](symplectic-character-formulas.md#ordinary-checks-with-an-exchanged-return-factor)
gives independent formulas for nontrivial ordinary series, including a
nonuniform cuspidal residual row. Exact tests cover two GL unipotent rows,
mixed primary partitions and both exchanged rational marks. Higher return
ranks use the trivial and signed Steinberg formulas. These checks require
no new runtime API or lower bound on odd q.

This example selects an ordinary row and a mixed projective class before
choosing the field. The source is the GL₂ trivial unipotent row with
determinant character η, and the GSp₄ cuspidal unipotent row B₂. The
shared multiplier character is ω. PGSp descent is the single relation
2k+2s≡0 (mod q−1), rather than separate conditions on η and ω.

```ts
import {
  Rational,
  projectiveSymplecticClassTypes,
  rootdatum,
  symplecticCharacterExpression,
} from 'tschevie';

const G = rootdatum('psp', 8); // Full rational PGSp, including nonsquare multipliers.
const classes = projectiveSymplecticClassTypes(G, { characteristic: 0, scope: 'all' });
const info = classes.classInfo({
  primary: [{ degree: 1, sign: 1, partition: [1, 1] }],
  selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel: '2(11)' }],
  multiplierSquareClass: 'nonsquare',
  scalarOrder: 1,
});
const chi = symplecticCharacterExpression(
  G,
  {
    characteristic: 0,
    residual: { rank: 2, characterIndex: 5 }, // Native B2 row.
    factors: [{ degree: 1, sign: 1, partition: [2], character: 'eta' }],
    multiplierCharacter: 'omega',
  },
  info.parameter,
);

console.log(info.classExists(5));
console.log(
  chi
    .specialize({
      fieldSize: 5,
      character: [1, 1],
      eigenvalues: { mu: new Rational(1, 4), rho: new Rational(1, 8), x1: 0 },
    })
    .value.toString(),
);
```

```text
true
-18
```

Changing the return label to `2(2)` gives 12. The two return labels
have the same regular Green values; those uniform inputs alone do not
determine these ordinary values. The proof fixes the nonuniform sign.
This example does not assign an external ordinary-table row number.

The [higher-defect ordinary check](symplectic-character-formulas.md#higher-defect-ordinary-induction-from-a-known-unipotent-column)
uses the pinned B₆ cuspidal unipotent column of Sp₁₂ with a degree-one
symplectic return and allocated GL₁/GL₂ cycles. It compares complete formal
arguments and exact coefficients, including nonuniform rational marks and
PGSp scalar descent. This is a separate check from the quadratic-return
family above; it uses a finite parabolic construction and no new runtime API.

## Even-characteristic ordinary characters

`symplecticCharacterExpression` computes an actual ordinary irreducible on a
supplied Jordan class of split Sp(2n), GSp(2n) or PGSp(2n) over any even field.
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

### Similitudes and the adjoint group in even characteristic

Use `rootdatum('csp', 2*n)` for GSp or `rootdatum('psp', 2*n)` for PGSp.
An Sp input with `descent: 'psp'` also works. In characteristic two its
central kernel on rational points is trivial, so every Sp row descends.
The multiplier μ has a unique root c with c² = μ in the base field.
The map g ↦ (g/c, μ) identifies GSp with Sp × F_q^×. Each primary
eigenvalue x becomes x/c, the reciprocal μ/x becomes c/x, and the
self-dual block goes to the unit eigenspace with its rational label intact.
This scalar change commutes with Frobenius, so all determinant characters
use the same moduli and orbit tests as on Sp.

The optional `multiplierCharacter` adds one independent coordinate of
modulus q−1, evaluated at μ. Omitting it selects the trivial character.
On PGSp each scalar z contributes z² to this coordinate alone. The
`scalar-trivial` condition therefore forces its exponent to vanish modulo
q−1. Both a marked lift and a [projective catalog parameter](projective-symplectic-classes.md)
are accepted. The result retains the supplied class conditions, including
the original norm relations.

The formula uses the marked c when a self-dual block is present. With no
such block, the `even-square-root` node in `theta.argument` represents the
root of the variable multiplier. At specialization it raises μ to q/2,
the inverse of squaring in F_q^×. A unit multiplier gives c = 1 directly.

```ts
import { projectiveSymplecticClassTypes, rootdatum, symplecticCharacterExpression } from 'tschevie';

const classes = projectiveSymplecticClassTypes(rootdatum('psp', 6), {
  characteristic: 2,
  scope: 'all',
});
const mixed = classes.classInfo({
  primary: [{ degree: 1, sign: -1, partition: [1] }],
  selfDual: [{ root: 'unique', rank: 2, unipotentLabel: '4(11)' }],
  multiplierSquareClass: 'square',
  scalarOrder: 1,
});
const row = symplecticCharacterExpression(
  rootdatum('csp', 6),
  {
    residual: { rank: 2, characterIndex: 5 },
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
    multiplierCharacter: 'omega',
  },
  mixed.parameter.lift,
);
console.log(row.terms.map((term) => term.coefficient.toString()).join(', '));
console.log(row.characterCoordinates.map((c) => c.modulus.toString()).join(', '));
```

```text
1, (-q)/2, (-q)/2
q + 1, q - 1
```

Here the value is ω(μ) times 1 − q/2 · (η(x/c) + η(c/x)).
The rational label `4(2)` changes the minus to a plus.

## Odd-characteristic Levi series

Use `characteristic: 0` on the character to evaluate an ordinary irreducible
of Sp, GSp or PGSp when the **full dual centralizer is a Levi**. The same
rank and partition conventions apply. Supply any Jordan class from the
[classes guide](symbolic-symplectic.md) or the [PGSp catalog](projective-symplectic-classes.md).
The construction keeps q, eigenvalues and character arguments formal.

```ts
import { rootdatum, symbolicConstant, symplecticCharacterExpression } from 'tschevie';

const row = symplecticCharacterExpression(
  rootdatum('sp', 6),
  {
    characteristic: 0,
    residual: { rank: 2, characterIndex: 5 }, // Sp4 cuspidal unipotent
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
  },
  {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 1,
        element: symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: '2(11)' },
      },
      {
        rank: 2,
        element: symbolicConstant(1),
        unipotentClass: { characteristic: 0, label: '211(11)' },
      },
    ],
  },
);
console.log(row.terms.map((term) => term.coefficient.toString()).join(', '));
console.log(row.specialize({ fieldSize: 3, eigenvalues: {}, character: [1] }).value.toString());
```

```text
(q^2 - q)/2, (-q^3 + 2q^2 - 2q + 1)/2
-10
```

The arguments are `eta(-1)` and `eta(1)`. Changing `211(11)` to `211(2)`
gives 8 at the same specialization. The two rational labels have equal
ordinary torus Green values. The calculation retains the nonprincipal local
systems of the residual unipotent character through induction. This also
applies to exchanged symplectic factors over the quadratic return field.

### Character coordinates and descent

Each determinant exponent k belongs to a block of size m and return degree d.
The dual parameter has phase k/(q^d−sign). Its Frobenius and reciprocal orbit
must have 2d elements and be disjoint from the other orbits. GSp and PGSp
also admit one isolated quadratic parameter of degree one and size one.
The corresponding plane in the projected odd orthogonal group has a toral
centralizer in the spin cover. On Sp the full dual centralizer in SO has an
extra component. `specialize` rejects that parameter on Sp.

- On Sp, add `descent: 'psp'` to check a finite-image PSp character on an Sp
  lift. The sum of m times k must be even. Either central lift then gives
  the same answer.
- On GSp or PGSp, `multiplierCharacter` optionally names the final coordinate
  with exponent b on the common multiplier μ. Omitting it fixes b at zero.
  A positive block uses the ordinary determinant norm. A negative block uses
  the alternating transport x, μ/x^(q^d), x^(q^(2d)), … in the determinant D.
  The relation D^(q^d+1) = μ^m is recorded by `multiplierPower`. Adding q^d+1
  to k requires subtracting m from b to preserve the character.
- The adjoint `rootdatum('psp', 2*n)` evaluates PGSp on either multiplier
  coset. Its `scalar-trivial` condition requires sum(m k) + 2b = 0 modulo q−1.
  Marked scalar stabilizers contribute no multiplicity. The result retains
  the supplied `projectiveParameter`, `classInfo` and simultaneous rational
  label orbit where applicable.

These are supplied character parameters. Different Weyl representatives can
label the same row. The reduction uses signed Lusztig induction in the
Levi-centralizer case (Digne–Michel, _Representations of Finite Groups of Lie
Type_, 1991, Theorem 13.25) and the
[local character formula](https://arxiv.org/pdf/2003.14231#page=2).

### Even orthogonal factors in the dual of GSp and PGSp

For a projected −1 space of dimension 2j with j ≥ 2, supply
`orthogonal: { rank: j, sign, characterIndex }`. Use the zero-based
unipotent row of `rootdatum('so', 2*j)` for sign +1 or
`rootdatum('so-', 2*j)` for sign −1. On PGSp add
`(j*(q−1) + 1 − sign)/2` to the scalar-triviality sum above.
The row's `characterConditions` include this offset.

Uniform rows retain the rational torus calculation. A nonuniform orthogonal
row has a `squareRestriction`. Read `multiplierSquareClass` to see whether
the input fixes the coset or admits either one.

- A nonsquare multiplier gives zero for every odd q by the
  [quadratic self-twist](https://arxiv.org/pdf/2005.03916#page=9).
  Specialization still checks class availability and character descent.
- For a square multiplier, the formula uses the sum of the two
  [ordered Sp rows](#individual-sp-and-psp-rows) times the central character.
  Use terms with `qMod4` equal to the field residue, including their
  `orthogonalPhase` powers. The sum works for every odd q, so
  `squareRestriction.qGreaterThan` is zero.

The [Jordan torus multiplicities](https://arxiv.org/pdf/2005.03916#page=8)
identify the GSp row. [Prime-degree base change](https://arxiv.org/pdf/2609.22331#page=2)
and the [Glauberman congruence](https://arxiv.org/pdf/2612.10910#page=3)
carry its ordinary trace from sufficiently large extensions back to the
original field. The sum is independent of the order of the Sp constituents.
The individual calculation below also fixes that order.

For example, on PGSp₈ take split orthogonal index 13 (`D4`), no free
factors, and the +1 and −1 blocks labeled `42(11,11)` and `2(11)`.
For q ≡ 1 modulo four the value is (q³−q)/2.
The regression derived from
[Waldspurger, §13.6](https://www.numdam.org/item/MSMF_2004_2_96__1_0/)
checks all four split labels, both field residues and the rational marks.
At q = 3, rows 32 and 33 of the [GAP S8(3) table](https://www.math.rwth-aachen.de/homes/sam/ctbllib/ctbltoc/data/S8%283%29.html)
sum to 15 on columns 169–172 and −12 on columns 173–176. These are the
two choices of the relative rational sign on the square subgroup PSp₈(3).
In the split IC frame at q = 3, `42(11,11)` has opposite multiplicity
signs at lengths two and four. Pairing it with `2(11)` gives column 173
and sum −12. Pairing it with `2(2)` gives column 172 and sum 15.

### Individual Sp and PSp rows

Use an Sp lift and mark self-dual eigenspaces by `symbolicConstant(1)` and
`symbolicConstant(-1)`. The negative symbol below belongs to the **character**.
The supplied **element** can have any supported Jordan profile.

```ts
import {
  Rational,
  rootdatum,
  symbolicConstant,
  symbolicElement,
  symplecticInvolutionSeriesExpression,
  symplecticWeilExpression,
  type SymplecticSemisimpleCycleParameter,
} from 'tschevie';

const sp = rootdatum('sp', 4);
const point: SymplecticSemisimpleCycleParameter = {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [
    { length: 1, sign: 1, multiplicity: 1, element: symbolicElement('a', { fieldDegree: 1 }) },
  ],
  selfDualBlocks: [
    {
      rank: 1,
      element: symbolicConstant(1),
      unipotentClass: { characteristic: 0, label: '2(11)' },
    },
  ],
};
const specialization = { fieldSize: 9, eigenvalues: { a: new Rational(1, 8) } };
for (const phase of [1, -1] as const) {
  const row = symplecticWeilExpression(sp, { phase, parity: 'even', descent: 'psp' }, point);
  const { degree, value } = row.specialize(specialization);
  console.log(String(degree), String(value.toBigInt()));
}

const row = symplecticInvolutionSeriesExpression(
  sp,
  { negative: [[2], [0]], factors: [], descent: 'psp' },
  point,
);
console.log(String(row.degree), String(row.specialize(specialization).value.toBigInt()));
```

```text
41 -2
41 1
(q^2 + 1)/2 -2
```

`symplecticWeilExpression` covers both parities and both phases at every odd q.
Choose the phase by the full oscillator's trace on the split two-dimensional
transvection, in units of the positive real or positive imaginary square root
of κ(−1)q. Each branch multiplies its exact half-power coefficient by the
quadratic character at each entry of `quadraticArguments`.
Changing the label above to `2(2)` swaps the two answers. The two sums
coincide even though the individual entries differ.

`symplecticInvolutionSeriesExpression` uses the ordered symbols of
[Waldspurger, §§2.1, 3.10, 4.11, 5.1 and 13.2](https://www.numdam.org/item/MSMF_2004_2_96__1_0/).
Supply the two increasing beta sets of the even-defect `negative` symbol in
order. Row exchange gives the diagonal conjugate. The two orders coincide
for equal rows. The optional `positive` is an odd-defect `ClassicalSymbol`,
defaulting to rank zero. The two ranks sum to the core rank m. The branch
convention uses the same square root as above in the split IC normalization.
Every odd prime power is supported (`qGreaterThan` is zero).
The individual labels continue the large-field ordering under prime
extension. This uses the same normalized Harish–Chandra generators
[as in §§4.1–4.2 and 4.9–4.11](https://www.numdam.org/item/MSMF_2004_2_96__1_0/),
including the chosen Gauss root when the reflection parameter is one.
The cuspidal choice is the continuation of §5.1.
For pure negative cuspidal pairs of rank $k^2$, the
[marked staircase selector](symplectic-gggr-staircase.md#using-the-selector)
returns the ordered multiplicities and ordinary labels from the long-chain,
binary determinant and additive marks. Its binary list is ordered by
sizes $2,4,\ldots,2k-2$.
The existing `sp8GelfandGraevSelector` and `sp18GelfandGraevSelector`
are the $k=2,3$ wrappers. Mixed cuspidal sources and external table
numberings require their own comparison.
The [proof of continuation](symplectic-character-formulas.md#continuation-to-all-odd-fields)
uses the prime-degree base change and Glauberman preprints cited there.
The comparison needs
the geometric formula only over sufficiently large extensions, avoiding
the numerical cutoff discussed in [Taylor–Tiep, §1.13](https://arxiv.org/pdf/1809.00173#page=3).

For the [split IC convention](https://arxiv.org/pdf/math/0611415#page=25),
count chains from the largest. At the cuspidal partition (2h,…,2)
the primitive sign of the chain 2i is κ(−1)^(h−i) at the split origin.
Thus the product over odd i in §3.9 contributes κ(−1) at heights
h ≡ 2 modulo four and 1 otherwise. Apply this conversion separately
in the +1 and −1 blocks.

Use `factors` for the remaining GL and unitary factors as in the
[Levi series](#odd-characteristic-levi-series). These are included by signed
induction from the rational Levi as in
[Schaeffer Fry–Taylor, Theorem 16.4 and §16.6](https://arxiv.org/pdf/2005.14088#page=43).
Each branch term combines a coefficient in Q(i)[√q,1/√q], the free
`theta.argument` list, and any `orthogonalPhase` powers. The option
`descent: 'psp'` checks that `coreCentralSign` times (−1) to the sum of the
partition-size-weighted determinant exponents is +1.
This selects the finite image PSp inside PGSp.

The [GAP Character Table Library S4(9) table](https://www.math.rwth-aachen.de/homes/sam/ctbllib/ctbltoc/data/S4%289%29.html)
gives the example in rows 2 and 3. On the four order-24 columns the eighth
power identifies the transvection label and the ninth identifies the
semisimple part. We name the split label by column 4 and calibrate the first
row by its trace 14 there. Neither choice of primitive reciprocal pair affects
the example.

### Two symbolic checks in Sp₄

The [ordinary-character tests](https://github.com/darkl/TsChevie/blob/eb9f842f3d157cd4b1d01189a465739f6b0ab854/test/sp4-ordinary-literature-comparisons.test.ts)
use upper transvections t_b with off-diagonal entry b. Write κ for the quadratic
character and δ = κ(−1).

- **Published values.** [An–Hiss, §4 and Remark 5.2](https://www.math.rwth-aachen.de/homes/Gerhard.Hiss/Preprints/restunipotI.pdf#page=18)
  take the two classes of u₄(0,b) in the outer hyperbolic plane. In the square
  upper-entry frame C₁ is `211(11)` and C₂ is `211(2)`. Their θ₃ column
  corresponds to `negative: [[0], [2]]` with empty positive core. Its value
  is (1 − κ(b) q δ √(δq))/2 with the root chosen above. Transposing the
  symbol interchanges the two values.
- **Derived values.** [Deshpande, Propositions 4.7, 4.12 and 6.4](https://arxiv.org/pdf/0804.2722v2#page=5)
  identify θ₁₀ with the cuspidal unipotent row `B2` of degree q(q−1)²/2.
  At t_b ⊥ (−t_d) its value is (q κ(bd) − 1)/2. Each plane has label
  `2(11)` for a square entry and `2(2)` for a nonsquare entry.

For the second check, [equation (11)](https://arxiv.org/pdf/0804.2722v2#page=7)
projects the Weil trace onto the sign of the anisotropic plane E. In the
function model on E ⊕ E (Propositions 4.5 and 4.11), an isometry t acts on
the two coordinates by t and −t with total determinant one. Only fixed
vectors contribute. Of the rotations, q−1 fix only zero and each of ±I
contributes the anisotropic plane sum −q. For a reflection, the fixed
coordinates lie on orthogonal lines of norms r and s with κ(rs) = −δ.
The two one-dimensional Gauss sums give δ q κ(bd rs) = −q κ(bd).
Subtracting the q+1 reflection traces from the rotation sum −(q+1) and
dividing by 2(q+1) gives the claimed value.

### The projective Weil row

`projectiveSymplecticWeilExpression(group, parameter)` evaluates one further
odd-characteristic irreducible of PGSp and its inflation to GSp.
Its degree is q^n + κ(−1)^n with κ the quadratic character. The value is zero
on nonsquare multipliers. On the square coset choose the branch for q modulo
four and multiply `squareCoefficient` by the quadratic characters listed in
`quadraticArguments`. Divide each eigenvalue by the common `multiplierRoot`,
or by either base-field square root of μ when no self-dual block fixes the root.
The indicated order is q^d−1 or q^d+1. The two root choices give the same
sum. `specialize({fieldSize, eigenvalues})` checks the class and returns
the exact degree and value as big integers.

```ts
import {
  projectiveSymplecticClassTypes,
  projectiveSymplecticWeilExpression,
  rootdatum,
} from 'tschevie';

const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 4), { scope: 'all' });
const info = catalog.classInfo({
  primary: [],
  selfDual: [
    { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
    { root: 'minus', rank: 1, unipotentLabel: '11' },
  ],
  multiplierSquareClass: 'square',
  scalarOrder: 1,
});
const row = projectiveSymplecticWeilExpression(catalog.group, info.parameter);
console.log(row.specialize({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } }).value);
```

```text
-3n
```

The normalization uses [Ladisch, Theorems B–C](https://arxiv.org/pdf/2303.09676#page=3)
and [Pan, Proposition 4.9 and Corollary 4.11](https://arxiv.org/pdf/1906.01158#page=22).
Exact checks use the GAP3 pin above. They include `2.S6(3)` row 87 on mixed
classes, `U4(2).2` rows 3, 22 and 23 on all 25 classes, and `S6(3).2`
row 3 on two rank-three mixed classes.
