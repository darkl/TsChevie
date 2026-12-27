# Triality ordinary character values

The [symbolic selector](ordinary-selection.md#triality-and-central-tori)
generates class and character families with their parameter conditions.
The native APIs construct ordinary-character formulas from a supplied row and
rational class, with q and theta formal. Both `3D4` and `3D4sc` retain the
caller's integral lattices and full Frobenius in either triality orientation.
The nonunipotent series follow
[Deriziotis–Michler, Theorem 4.3 and Table 4.4](https://doi.org/10.1090/S0002-9947-1987-0896007-9).
The [exact sources](#exact-sources-and-ordered-labels) give the ordered
character and class labels separately. For a central extension such as
`3gpin8`, first [split the torus and choose the derived frame](central-descent.md#triality-with-a-central-torus).
The same frame identifies either exceptional class from the centralizer
of the square and transports the ordinary character back.

## Supported rows and supplied classes

Start with a [worked example](#from-a-supplied-class-to-an-ordinary-formula)
or choose a constructor below. A row and a class have independent indices.
For example, a dual involution row `[2,*]` can be evaluated on a unipotent
class, and the involution class `[2,j]` can be evaluated with a different row.

**Unipotent rows `[1,*]`.** Use
`trialityJordanUnipotentValue(G, row, parameter)` for supplied classes.
The [supplied-class guide](#one-supplied-class-evaluator-for-unipotent-rows)
lists the complete domain, rational marks and exceptional phases.
`unipotentValues` supplies the full native unipotent table, and
`trialityInvolutionUnipotentValue` keeps its field-size-only specialization.

**Shared inputs for the two tables below.** Supply one of the following
classes in the same triality coset as the row.

- A `unipotent` record with a native rational `label` and `characteristic`
  (0 for all odd fields, a prime for that exact characteristic).
- A `regular-semisimple` record with an owned torus and a regular point
  in the caller's original X coordinates.
- A [marked Jordan class](#marked-semisimple-and-mixed-classes) from
  `trialityJordanClass`, including the [cyclic A1³ case](#native-a1-cubed-class-transport),
  or a label from `trialityInvolutionClasses` at odd q.

### Positive-rank dual centralizers

Whenever a residue k occurs in this table, k and −k label the same row.

| Series                                                                   | Constructor                                        | Character parameter                                 |
| ------------------------------------------------------------------------ | -------------------------------------------------- | --------------------------------------------------- |
| [Dual involution `[2,*]`](#the-four-dual-involution-rows)                | `trialityInvolutionCharacterExpression`            | Odd q only, prescribed quadratic lattice characters |
| [Split-center `[3,*]`](#a-positive-rank-ordinary-series)                 | `trialitySplitA1CharacterExpression`               | k modulo q−1, with 2k nonzero                       |
| [Split A2 `[4,*]`](#the-three-split-a2-rows)                             | `trialitySplitA2CharacterExpression`               | Nonzero k modulo q²+q+1                             |
| [Cubic-center `[5,*]`](#the-two-cubic-center-a1-rows)                    | `trialityCubicCenterA1CharacterExpression`         | k modulo q³−1, with (q−1)∤k and 2k nonzero          |
| [Nonsplit-center `[7,*]`](#the-two-nonsplit-center-a1-rows)              | `trialityNonsplitA1CharacterExpression`            | k modulo q+1, with 2k nonzero                       |
| [Unitary A2 `[9,*]`](#the-three-unitary-a2-rows)                         | `trialityUnitaryA2CharacterExpression`             | Nonzero k modulo q²−q+1                             |
| [Nonsplit cubic-center `[10,*]`](#the-two-nonsplit-cubic-center-a1-rows) | `trialityNonsplitCubicCenterA1CharacterExpression` | k modulo q³+1, with (q+1)∤k and 2k nonzero          |

### Regular toral rows

A named constructor fixes the published pairing. A two-residue label is
admissible exactly when its joint rational-normalizer stabilizer is trivial.
The Phi12 constructor also accepts a cyclic `phi12` point. For an arbitrary
owned torus, supply four X weights subject to the joint `characterRelations`.

| Series                                                            | Constructor                                     | Character parameter                                              |
| ----------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------- |
| [Split toral `[6,0]`](#the-split-toral-family)                    | `trialitySplitToralCharacterExpression`         | (k,l) modulo (q³−1,q−1)                                          |
| [Cyclic cubic toral `[8,0]`](#the-cyclic-cubic-toral-family)      | `trialityCubicToralCharacterExpression`         | k modulo (q³−1)(q+1), with regularity exclusions, k ∼ ±k, ±q³k   |
| [Nonsplit cubic toral `[11,0]`](#the-nonsplit-cubic-toral-family) | `trialityNonsplitCubicToralCharacterExpression` | k modulo (q³+1)(q−1), with regularity exclusions, k ∼ ±k, ±q³k   |
| [Phi3-squared toral `[12,0]`](#the-phi3-squared-toral-family)     | `trialityPhi3SquaredToralCharacterExpression`   | (k,l) modulo (Phi3(q),Phi3(q))                                   |
| [Phi6-squared toral `[13,0]`](#the-phi6-squared-toral-family)     | `trialityPhi6SquaredToralCharacterExpression`   | (k,l) modulo (Phi6(q),Phi6(q))                                   |
| [Phi12 `[14,0]`](#from-a-supplied-class-to-an-ordinary-formula)   | `trialityToralCharacterExpression`              | Nonzero k modulo Phi12(q), identified under ±1 and ±q³           |
| [Nonsplit toral `[15,0]`](#the-nonsplit-toral-family)             | `trialityNonsplitToralCharacterExpression`      | (k,l) modulo (q³+1,q+1)                                          |
| Regular toral series                                              | `trialityRegularTorusCharacterExpression`       | Original-X torus character with trivial rational Weyl stabilizer |

### Reading the result

For a unipotent row on a Jordan class, inspect the polynomial in `value`
and the class conditions in `conditions`. Specialization takes a field
size and eigenvalues. There is no torus-character parameter to supply.

For a nonunipotent row, check class availability in `conditions` and row
availability in `characterConditions`. Inspect the sum in `terms` or evaluate it
exactly with `specialize`. A torus miss or cancellation can give zero.
An unavailable row, such as `[11,0]` at q=2, fails the domain check even
when the sum is empty. Unsupported class inputs raise an error.

The A1, A2 and dual involution expressions expose the normalized torus
`combination` and its expanded `contributions`. A1 and A2 collect equal
scalar arguments. The dual involution series keeps each prescribed
`twiceCharacterWeight` even when bare arguments agree. The toral routes
retain individual `contributions` except for Phi12, which exposes its
cyclic terms directly.

### Checked marks and external labels

A generic label fixes the series and the order of its parameters. An
external table position also depends on the chosen class representative
and, for torus characters, its pairing with the dual generator. The row
and class axes are independent even when they use the same pair of indices.

| Generic labels                                                                                                                        | What fixes the order                                                                     | External evidence and limits                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [Unipotent `[1,*]`](#unipotent-rows-and-regular-classes)                                                                              | Eight degree polynomials and the individual values on every unipotent column             | The four nonuniform rows order u6/u7 at even q. ATLAS words at q=2 and CTblLib square maps at q=2,4 distinguish them |
| [Involutions `[2,*]`](#ordered-signs-and-the-primary-representative-anchor)                                                           | Dual degrees D times 1,q,q³,q⁴. The five classes use the coupled component mark          | Himstedt representatives and q=3 square maps order c2,3/c2,4. The four dual involution rows alone agree there        |
| [A1³ centers `[3,*]`, `[7,*]`](#native-a1-cubed-class-transport) and [cubic centers `[5,*]`, `[10,*]`](#the-two-cubic-center-a1-rows) | Trivial then Steinberg, with degree ratio q³ and q respectively                          | The embedded roots and return field fix the class labels. Residues need a marked generator                           |
| [Split A2 `[4,*]`](#the-three-split-a2-rows) and [unitary A2 `[9,*]`](#the-three-unitary-a2-rows)                                     | Character partitions 3,21,111 and class partitions 111,21,3                              | The ordered phases use the declared center generator and Frobenius. See the q=3 column check below                   |
| [Two cyclic factors `[6,0]`](#the-split-toral-family) and [`[15,0]`](#the-nonsplit-toral-family)                                      | Ordered periods and the joint twelve-element normalizer                                  | [Coroot transport and the q=3 power maps](#external-marking-for-150) fix a relative order for `[15,0]`               |
| [Cyclic `[8,0]`](#the-cyclic-cubic-toral-family), [`[11,0]`](#the-nonsplit-cubic-toral-family) and [`[14,0]`](#the-phi12-mark-at-q2)  | Primitive weight and normalizer orbit                                                    | The Phi12 comparison fixes the ATLAS word and the dual phase at q=2. Other cyclic marks still need a generator       |
| [`[12,0]`](#the-phi3-squared-toral-family) and [`[13,0]`](#the-phi6-squared-toral-family)                                             | Two ordered residues and 24 actions, with the corrected GenericCharacterTables.jl phases | A matrix basis needs its own change of coordinates and dual pairing                                                  |

Both the class and character can have several equivalent representatives.
Matching the set of values cannot select one of them. The comparisons below
state which choices the sources actually fix.

## One supplied-class evaluator for unipotent rows

`trialityJordanUnipotentValue(G, row, parameter)` accepts the existing
`TrialityOrdinaryClass` union of [supplied inputs](#supported-rows-and-supplied-classes).
The [domain table](#audit-against-the-published-class-strata) links each input
to a construction example. Select a native row name or its zero-based native character
index. The returned `publishedCharacter` and `publishedClass` retain
the independent source axes.

`unipotentValues` remains available for the full native unipotent table.
The involution-only evaluator keeps its field-size-only specialization.
Existing public names and marked-class inputs are preserved.

### Native columns and the nonprincipal contribution

The native class record selects its defining characteristic and exact
rational label. This example keeps q formal and distinguishes the two
characteristic-two regular columns.

```ts
import { q, rootdatum, RationalLaurentPolynomial, trialityJordanUnipotentValue } from 'tschevie';

const G = rootdatum('3D4');
const plus = trialityJordanUnipotentValue(G, 'phi2,1', {
  kind: 'unipotent',
  characteristic: 2,
  label: '62(11)',
});
const minus = trialityJordanUnipotentValue(G, 'phi2,1', {
  kind: 'unipotent',
  characteristic: 2,
  label: '62(2)',
});
console.log(plus.publishedClass.join(','), minus.publishedClass.join(','));
console.log(
  plus.nonuniformAlmostCharacter.equals(q.pow(2)),
  minus.nonuniformAlmostCharacter.equals(q.pow(2).neg()),
);
console.log(
  plus.value.equals(new RationalLaurentPolynomial(q.pow(2), 2)),
  minus.value.equals(new RationalLaurentPolynomial(q.pow(2).neg(), 2)),
);
```

```text
1,6 1,7
true true
true true
```

The seven principal coordinates still come from the certified Green
returns. For native characteristic-two unipotence, the eighth coordinate
is the existing `cuspidal` Green row with its preferred Frobenius
normalization. The lookup uses the selected geometric and component
indices in `table.classes`. It supplies $+q^2$ on u6 and $-q^2$ on u7,
rather than identifying the columns from their equal principal Green
values. On odd-characteristic native unipotence there is no extra row
and this coordinate is zero.

The same full Fourier matrix applies in every route. The two odd-q
involution marks `[2,3]`, `[2,4]` retain $+q^2,-q^2$ from their
normalized square product. For example, the `phi2,2` values are
$(1-q^2)/2$ and $(1+q^2)/2$ despite their common uniform value $1/2$.
The [ordered mark checks](#local-green-values-and-the-full-fourier-step)
and the [native u6/u7 comparison](#unipotent-rows-and-regular-classes)
fix these signs independently.

A native input is copied and frozen. Its characteristic condition stays
in `conditions` and is checked at specialization, including for zero
values. Unknown or incompatible rational labels throw during construction.

### Support of the eighth almost character

Write $\chi_j$ for the ordinary row `[1,j]` in
[published order](#unipotent-rows-and-regular-classes). The existing Fourier
convention gives $A=(\chi_3-\chi_2+\chi_4-\chi_5)/2$. These four
irreducibles are distinct, so $\langle A,A\rangle=1$.

Two independently normalized columns exhaust this norm.

- At odd q the [both-regular involution marks](#local-green-values-and-the-full-fourier-step)
  `[2,3]`, `[2,4]` give $+q^2,-q^2$, each with centralizer order $2q^4$.
- At even q the [regular unipotent marks](oracles.md#triality)
  `62(11)`, `62(2)` give $+q^2,-q^2$, also with centralizer order
  $2q^4$ from the class lengths of u6 and u7 in `3D4.0`.

The applicable pair contributes $2q^4/(2q^4)=1$ to
$\sum_{[g]}|A(g)|^2/|C_G(g)|$. All other summands are nonnegative,
so $A$ vanishes off that pair at every admissible field size.

In each supporting pair the semisimple part has centralizer of root
rank four. The certified cyclic A1³, A2, cubic-center A1 and regular
strata have root ranks three, two, one and zero respectively, so they
are disjoint from the support. Their eighth coordinate is zero, and
their seven Green returns still require the existing certificates.
This argument determines the eighth coordinate only. It supplies
neither missing Green returns nor a default for an unknown class.

### Audit against the published class strata

The integration tests reuse the independently stored native, involution,
mixed and regular coefficient fixtures. A direct comparison with all
columns of the three [pinned generic tables](#exact-sources-and-ordered-labels)
checks the same ordered row and column marks.

| Published class families       | Supplied input                                                               | Odd q | Even q |
| ------------------------------ | ---------------------------------------------------------------------------- | ----- | ------ |
| `[1,*]`                        | [Native unipotent record](#native-columns-and-the-nonprincipal-contribution) | 7     | 8      |
| `[2,*]`                        | [Owned involution mark](#involution-and-mixed-classes-at-odd-q)              | 5     | 0      |
| `[3,*]`, `[7,*]`               | [Cyclic A1³ Jordan class](#native-a1-cubed-class-transport)                  | 4     | 4      |
| `[4,*]`, `[9,*]`               | [Split or unitary A2 Jordan class](#marked-semisimple-and-mixed-classes)     | 6     | 6      |
| `[5,*]`, `[10,*]`              | [Cubic-center A1 class](#the-two-cubic-center-a1-rows)                       | 4     | 4      |
| `[6,0]`, `[8,0]`, `[11..15,0]` | [Owned regular semisimple point](#unipotent-rows-on-owned-regular-points)    | 7     | 7      |
| Total                          |                                                                              | 33    | 29     |

These are generic column strata. Their existence conditions can make a
stratum empty at a particular q. They are distinct from the number of
individual finite-field classes.

For the eight ambient unipotent rows, every published class stratum in
`3D4.0`, `3D4.11` and `3D4.13` has a supplied-class route, giving
760 ordered coefficient comparisons. This audit concerns evaluation on
supplied labels. Other ordinary series retain the row domains and label
evidence in the tables above. With external matrix generators, use
[the power test](central-descent.md#which-generator-choices-remain) to
find the residual freedom after specifying the available anchors.

## From a supplied class to an ordinary formula

Choose a formal cyclic coordinate and a formal character name. No field,
eigenvalue or character exponent is selected when constructing the formula.

```ts
import { rootdatum, symbolicElement, trialityToralCharacterExpression } from 'tschevie';

const G = rootdatum('3D4');
const z = symbolicElement('z', { fieldDegree: 12 });
const f = trialityToralCharacterExpression(
  G,
  { family: 'phi12', name: 'theta' },
  { kind: 'phi12', element: z },
);
console.log(String(f.degree));
console.log(String(f.characterCoordinates[0].modulus));
console.log(
  f.terms.length,
  f.terms.every((term) => term.coefficient.equals(1)),
);
```

```text
q^12 - 2q^6 + 1
q^4 - q^2 + 1
4 true
```

The four formal arguments are $z,z^{-1},z^{q^3},z^{-q^3}$.
`conditions` retains $z^{q^4}z=z^{q^2}$ and $z\ne1$ as typed
expression trees. The independent `characterConditions` require a nonzero
exponent modulo M. Specialization takes one integral `character` residue
and exact multiplicative phases in `eigenvalues`, using the
[existing phase convention](symbolic-deligne-lusztig.md).
Residues differing by M give the same character; residues related by
$\{1,-1,q^3,-q^3\}$ label the same row. The API evaluates supplied labels;
it does not enumerate ordinary irreducibles.

The Phi12 evaluator accepts these class inputs:

- `TrialityInvolutionClass` supplies the five source-marked odd-q involution/mixed classes.
- `TrialityJordanClass` supplies a certified proper type-A centralizer and its native rational unipotent label.
- `phi12` supplies the single cyclic element above.
- `unipotent` supplies a defining `characteristic` and native rational
  Green-column `label`. Characteristic 0 selects any odd field;
  a prime selects that characteristic exactly.
- `regular-semisimple` supplies an owned root-free `subspets` and one
  symbolic coordinate per original integral X-basis vector. Conditions
  enforce qF-fixity and nontriviality on every root. Exact rational Weyl
  conjugators determine the individual character arguments.

A different rational torus type gives an empty sum on its regular
classes. All class and character conditions are checked before returning
zero. For a nonregular point choose the [corresponding Jordan or
unipotent input](#audit-against-the-published-class-strata). This keeps
the rational unipotent label when the semisimple centralizer grows.

## Lattice and normalization

The published regular-toral classification and the Deligne–Lusztig
scalar-product, degree and local-value formulas are inputs here.
The integral certificates and cyclic marking conversion below make the
normalization deductions used by the implementation explicit.

Let F be the unscaled character action of the chosen torus. The finite
character group is $X/(qF-I)X$. The implementation finds an integral weight
$\lambda$ for which the rows $\lambda F^{-j}$, $0\le j<4$, form a
unimodular basis K of the caller's actual X lattice. It checks
$\det(qI-F)=\Phi_{12}(q)$ exactly. Thus this presentation is cyclic with
annihilator M. On a rational point,

$$
 \lambda F^{-j}(t)=\lambda(t)^{q^j}.
$$

Consequently `cyclicWeight`, `cyclicBasis`, `torusPoint(z)` and
`ambientCharacter(k)` make the pairing inspectable. The last method
returns $k\lambda$ in the original X basis. Torus choice and primitive
weight can also be supplied explicitly in the character record.
They fix a marking rather than a canonical external table generator.

There is an all-q regularity certificate. For each root write
$\alpha=p_\alpha(q)\lambda$ in the cyclic quotient. Exact cyclotomic
inversion modulo $\Phi_{12}$ supplies integral polynomials A, B and a
positive integer D such that

$$
 A p_\alpha-D=B\Phi_{12}.
$$

The code checks that D has no prime factors outside 2 and 3.
For every integer q, M is odd and $M\equiv1\pmod3$.
Hence $p_\alpha(q)$ is a unit modulo M. Every nonidentity point of
this torus is therefore regular. These are polynomial identities;
no field sampling establishes the conclusion.

The actual rational normalizer is computed in the ambient Weyl group.
It has four actions, which the same integral basis identifies with
$1,-1,q^3,-q^3$. Each nonzero residue has trivial stabilizer:
$\gcd(M,2)=\gcd(M,q^3-1)=\gcd(M,q^3+1)=1$, since
$(q^2+1)M=q^6+1$. Deligne–Lusztig orthogonality therefore makes
$R_T(\theta)$ an irreducible up to sign. The degree formula fixes the sign
to plus: the ambient rational split rank is 2 and this torus is elliptic.
It gives

$$
 \chi_\theta(1)=\frac{|G^F|_{p'}}{M}=(q^6-1)^2.
$$

For a unipotent argument the local formula gives the single native Green
value $Q_T^G(u)$, independent of theta. For a matching regular semisimple
argument its connected centralizer is the torus, so every individual
normalizer contribution has coefficient one. On the other regular torus
types there is no matching rational conjugator.

The central isogeny from simply connected to adjoint triality induces an
isomorphism on rational points. At odd q the order-three Frobenius action
on the three nontrivial elements of the geometric center makes F-1
bijective; its fixed points and first cohomology vanish. In characteristic
two the central isogeny has no nontrivial rational kernel and is radicial.
This justifies using both native isogeny frames without changing the
character value. The integral cyclic certificates are checked separately
in each frame.

The cyclic markings also need transport. If C is the inclusion of adjoint
characters in simply connected characters and $K_{sc}$ is the latter cyclic
basis, the row $\lambda_{ad} C K_{sc}^{-1}$ gives a polynomial u with

$$
 z_{ad}=z_{sc}^{u(q)},\qquad k_{sc}=u(q)k_{ad}\pmod M.
$$

For the default standard frames, the exact weight calculation gives
$u(q)=1-q^3$. Its inverse exists modulo every M. At q=2, the marked
adjoint coordinate $\zeta_{13}$ and exponent 1 correspond to the simply
connected coordinate $\zeta_{13}^{11}$ and exponent 6. Tests check the
full X-lattice inclusion and the transported pairing. Giving the same
unmarked coordinate to the two constructors is not a matrix-label match.

## Exact sources and ordered labels

The series numbers follow [Deriziotis–Michler](https://doi.org/10.1090/S0002-9947-1987-0896007-9),
Proposition 2.3, Theorem 4.3 and Table 4.4. The exact label pairs and
coefficient comparisons here use
[GenericCharacterTables.jl](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/3D4)
at revision `7b4e6e01d00786141c33dd44b4b195c7f937d322`. Use `3D4.0`
for even q and `3D4.11`, `3D4.13` for $q\equiv1,3\pmod4$ respectively.
Look up `charinfo` and `classinfo` separately. Even q has an extra
unipotent class and no involution family `[2,*]`, so global indices shift.
All numerical row and column positions below are one-based in
[CTblLib 1.3.11, ctotwis1.tbl](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/).
The exact comparisons in `test/triality-labels.test.ts` use the public
evaluators with independent expected coefficients and cyclotomic periods.

### Unipotent rows and regular classes

The eight rows `[1,0..7]` in order are `phi1,0`, `phi1,3'`, `phi2,2`,
`phi2,1`, `^3D4[-1]`, `^3D4[1]`, `phi1,3''` and `phi1,6`.
The degree on u0 identifies each. The table gives the column marks for
`unipotentValues(unipotentClasses(G, p))` in each characteristic.

| Published class | Native, odd q | Native, even q | ATLAS at q=2 |
| --------------- | ------------- | -------------- | ------------ |
| u0              | `11111111`    | `11111111`     | 1A           |
| u1              | `221111`      | `(22)1111`     | 2A           |
| u2              | `3221`        | `2222`         | 2B           |
| u3              | `3311(11)`    | `3311(11)`     | 4A           |
| u4              | `3311(2)`     | `3311(2)`      | 4B           |
| u5              | `53`          | `44`           | 4C           |
| u6              | `71`          | `62(11)`       | 8A           |
| u7              | absent        | `62(2)`        | 8B           |

The full centralizer orders of u3 and u4 are $2q^8(q^2+q+1)$ and
$2q^8(q^2-q+1)$ respectively. Both regular classes at even q have
centralizer order $2q^4$. The seven ordinary Green rows are 1 on both,
and every nonunipotent row in `3D4.0` agrees on the pair. The columns
separate in the following four unipotent characters.

| Generic row | Native row | Degree                  | Value on u6 | Value on u7 |
| ----------- | ---------- | ----------------------- | ----------- | ----------- |
| `[1,2]`     | `phi2,2`   | $q^3(q+1)^2\Phi_{12}/2$ | $-q^2/2$    | $q^2/2$     |
| `[1,3]`     | `phi2,1`   | $q^3(q^3+1)^2/2$        | $q^2/2$     | $-q^2/2$    |
| `[1,4]`     | `^3D4[-1]` | $q^3(q^3-1)^2/2$        | $q^2/2$     | $-q^2/2$    |
| `[1,5]`     | `^3D4[1]`  | $q^3(q-1)^2\Phi_{12}/2$ | $-q^2/2$    | $q^2/2$     |

Here $\Phi_{12}=q^4-q^2+1$. The signs agree with the
[Spaltenstein split and twisted regular marks](oracles.md#triality).
Thus `62(11)` is u6 and `62(2)` is u7. The same four rows are the
only generic rows separating c2,3 and c2,4 in **both** odd-q tables.
Their [involution values](#local-green-values-and-the-full-fourier-step)
have a different constant term.

Two independent finite checks fix the representative convention.

- At q=2, the four rows above are 10,6,4,3 in CTblLib. Columns 15,16
  square to 6,7, with square centralizers 3584,1536. The
  [ATLAS representatives](https://brauer.maths.qmul.ac.uk/Atlas/v3/exc/TD42/)
  are `ababbb` in 8A and `abb` in 8B. Their squares are the listed
  words in 4A and 4B. At q=4 the corresponding rows are 6,5,4,3 and
  columns 19,20 square to 6,7, with square centralizers 2752512,1703936.
- In the ATLAS action on 819 points, compose the permutations
  [a](https://brauer.maths.qmul.ac.uk/Atlas/exc/TD42/gap/TD42G1-p819B0.g1)
  and [b](https://brauer.maths.qmul.ac.uk/Atlas/exc/TD42/gap/TD42G1-p819B0.g2)
  in word order. Counting fixed points of each word, its square and its
  fourth power gives $(1,15,19)$ and $(1,7,19)$ respectively. The orbits
  on ordered pairs have sizes $819d$ for $d\in\{1,18,288,512\}$, so the
  transitive permutation character has norm four. The three nontrivial
  constituents are distinct and their degrees sum to 818. The only such
  choice in the table has degrees 26, 324 and 468. Adding their values
  and the trivial row gives exactly these fixed-point counts.

These checks identify named classes. Comparing an arbitrary matrix with
these representatives still requires a power, character or conjugacy test.

### The Phi12 mark at q=2

The `[14,0]` coefficients on u3 and u4 are $1-q^3$ and $1+q^3$.
At q=2, make an explicit external marking: choose the cyclic generator
$t=ab\in13A$ and the dual character with $\theta(t)=\zeta_{13}$.
The normalizer acts by $\{1,5,8,12\}$ modulo 13. With
$P_j=\sum_{h\in\{1,5,8,12\}}\zeta_{13}^{jh}$, CTblLib rows 31,32,33
have cyclic exponents 1,4,2 under this marking. On $t,t^2,t^4$ their
ordered values are

$$
 (P_1,P_2,P_4),\quad(P_4,P_1,P_2),\quad(P_2,P_4,P_1).
$$

The tests check the original-lattice pairing as well as these exact
cyclotomic values. They do not assign the unmarked default algebraic
torus generator to ATLAS standard-generator matrices automatically.

## Unipotent rows on owned regular points

All eight ambient unipotent rows also accept
`TrialityRegularSemisimpleClassParameter` through
`trialityJordanUnipotentValue`. Supply a root-free torus belonging directly
to the same triality owner, and one symbolic element per original X
coordinate. Both integral forms and triality orientations use this route.

This example constructs the formula and its class conditions with q free.

```ts
import {
  rootdatum,
  symbolicElement,
  trialityJordanUnipotentValue,
  twistings,
  type TrialityRegularSemisimpleClassParameter,
} from 'tschevie';

const G = rootdatum('3D4');
const torus = twistings(G, []).find((T) => T.order === 12);
if (torus === undefined) {
  throw new Error('Missing the Phi12 torus');
}
const parameter: TrialityRegularSemisimpleClassParameter = {
  kind: 'regular-semisimple',
  torus,
  coordinates: [0, 1, 2, 3].map((i) => symbolicElement('x' + i, { fieldDegree: 12 })),
};
const f = trialityJordanUnipotentValue(G, 'phi2,1', parameter);
console.log(f.publishedClass.join(','), f.value.equals(-1));
console.log(f.conditions.length, f.nonuniformAlmostCharacter.isZero);
```

```text
14,0 true
16 true
```

The conditions retain four qF-fixity equations and twelve positive-root
inequalities, together with the elements' field and norm constraints.
Specialization validates them even when the ordinary value is zero.
The regular input is copied and frozen, retaining its owned torus and
a snapshot of its coordinates.

### Rational torus types and ordered values

The full action on the roots selects one of the seven rational torus
types. The [pinned tables](#exact-sources-and-ordered-labels) independently
identify each family by the centralizer order `|G|/classlength`.

| Class family | Centralizer order |
| ------------ | ----------------- |
| `[6,0]`      | (q−1)(q³−1)       |
| `[8,0]`      | (q+1)(q³−1)       |
| `[11,0]`     | (q−1)(q³+1)       |
| `[12,0]`     | (q²+q+1)²         |
| `[13,0]`     | (q²−q+1)²         |
| `[14,0]`     | q⁴−q²+1           |
| `[15,0]`     | (q+1)(q³+1)       |

On each valid regular point the coefficients are the following constants,
identically in q in all three reference regimes.

| Native row | `[6,0]` | `[8,0]` | `[11,0]` | `[12,0]` | `[13,0]` | `[14,0]` | `[15,0]` |
| ---------- | ------- | ------- | -------- | -------- | -------- | -------- | -------- |
| `phi1,0`   | 1       | 1       | 1        | 1        | 1        | 1        | 1        |
| `phi1,3'`  | 1       | −1      | 1        | −2       | 2        | 0        | −1       |
| `phi2,2`   | 2       | 0       | 0        | −1       | −3       | 0        | 0        |
| `phi2,1`   | 2       | 0       | 0        | 2        | 0        | −1       | 0        |
| `^3D4[-1]` | 0       | 0       | 0        | 0        | −2       | 1        | −2       |
| `^3D4[1]`  | 0       | 0       | 0        | 3        | 1        | 0        | −2       |
| `phi1,3''` | 1       | 1       | −1       | −2       | 2        | 0        | −1       |
| `phi1,6`   | 1       | −1      | −1       | 1        | 1        | 1        | 1        |

### The Fourier justification on this domain

The full root inequalities give centralizer root rank zero, so the
[shared support proof](#support-of-the-eighth-almost-character) makes the
eighth coordinate zero on this domain.

The connected local Green factor is one. A rational torus transporter
exists exactly when the two full Frobenius actions are Weyl-conjugate.
For a matching type wF the shared transport calculation gives
$|C_W(wF)|$ points. The rational-component certificate ensures that these
are distinct. Each of the other six types contributes zero. Since the
coset class has size $|W|/|C_W(wF)|$, its preferred Weyl scalar product
recovers the corresponding Weyl trace. The full Fourier transform,
with eighth coordinate zero, gives the table above. The implementation
still obtains all seven returns from the shared class adapter.

The returned `publishedClass` marks the torus family. Eigenvalue parameters
remain in `parameter`. The [external label anchors](#checked-marks-and-external-labels)
are separate correspondences.

## Marked semisimple and mixed classes

Supply the complete vanishing-root subsystem, its rational torus and a native
unipotent label. This constructs a class family, including its existence
conditions, without choosing q or a character. In the default adjoint root frame,
roots 2 and 10 generate the A2 centralizer in this example:

```ts
import {
  q,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityJordanClass,
  trialityJordanUnipotentValue,
  trialityRegularTorusCharacterExpression,
  trialityToralCharacterExpression,
  twistings,
} from 'tschevie';

const G = rootdatum('3D4');
const a = symbolicElement('a', { fieldDegree: 3 });
const cl = trialityJordanClass(G, {
  torus: subspets(G, []),
  coordinates: [a, symbolicFrobenius(a, 2), symbolicConstant(1), symbolicFrobenius(a)],
  centralizerRoots: [2, 10],
  characteristic: 2,
  label: '21',
});
const source = twistings(G, []).find(
  (T) => T.order === 3 && T.F.reduce((sum, row, i) => sum + row[i], 0) === -2,
);
if (source === undefined) {
  throw new Error('Missing the Phi3-squared triality torus');
}
const f = trialityRegularTorusCharacterExpression(G, { torus: source, name: 'theta' }, cl);
const miss = trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, cl);
console.log(cl.unipotentClass.label, f.terms.length);
console.log(f.terms.every((term) => term.coefficient.equals(q.neg().add(1))));
console.log(miss.terms.length);
const u = trialityJordanUnipotentValue(G, '^3D4[1]', cl);
console.log(u.publishedClass.join(','), u.value.equals(q.neg().add(1)));
```

```text
21 8
true
0
4,1 true
```

The class conditions impose qF-fixity and exactly this root centralizer:
roots in the subsystem evaluate to one and every other root evaluates to a
nonidentity element. They include the defining-characteristic condition and
retain every variable's field and norm constraints. Label `111` selects identity
unipotence, `21` the mixed subregular class, and `3` regular unipotence.
Malformed or unsupported centralizers and unknown labels throw before a zero
formula is returned. A specialisation where the root pattern changes is an
unavailable class in this stratum, not a zero character value.

`f.characterRelations` contains the original four-by-four matrix qF_T−I.
The four entries of `specialize({ character })` are integral X weights modulo
these relation rows. `characterConditions` lists the nonidentity rational
normalizer actions that must not fix that quotient character. The formula is
an actual positive-degree irreducible on this regular-character domain;
a nonregular character throws, including on an empty torus intersection.
`contributions` keeps the individual point, original lattice action,
connected-centralizer word, Green row and column. No transport is replaced by
a multiplicity, and `terms` exposes the polynomial coefficients and formal theta
argument trees directly.

## Rational-component and local-value justification

The inputs are Steinberg's connected-centralizer theorem and central-isogeny
component injection (Endomorphisms of Linear Algebraic Groups, Theorems 8.1 and
9.1), the Deligne–Lusztig local character formula and scalar-product theorem,
and the existing type-A Green formulas. A public account of the two Steinberg
statements and their commutator map appears in
[Cotner, Introduction](https://arxiv.org/html/2607.00088v1#S1).
The following consequences specify the normalization used here.

Let pi be the simply connected D4 cover. In odd characteristic its center is
C2×C2 and triality cycles its three nonidentity elements. Thus both the fixed
subgroup and H1(F,Z) are trivial. The code verifies the corresponding integral
statement: the rows of the Cartan matrix together with those of delta−I span
the entire fundamental-weight lattice. In characteristic two the central
isogeny is radicial on geometric points; over a finite perfect field it is a
bijection on rational points. Hence the simply connected and adjoint triality
finite groups are isomorphic in every characteristic.

For a semisimple element s, the component group A(s) embeds F-equivariantly in
the cover's center: the embedding sends a lifted centralizer element x to the
central commutator x*s*x^−1\*s^−1. Connectedness upstairs identifies its kernel
with the connected centralizer downstairs. In odd characteristic any
F-stable subgroup of C2×C2 is either trivial or the whole group, since the
order-three action has no invariant subgroup of order two. Therefore
A(s)^F=1 and H1(F,A(s))=1. In characteristic two A(s) is already trivial on
geometric points. A stable geometric semisimple orbit consequently has one
rational class, and rational components cannot fuse its connected unipotent
labels. This does not assert that every geometric centralizer is connected.

For a nonempty proper type-A root centralizer with saturated root characters,
the center is a connected
torus. Unipotent classes descend through this torus by Lang's theorem; their
rational labels agree with the existing adjoint type-A provider, retaining the
full return Frobenius and the embedded lattice. No partition-only identification
between distinct labeled factors is made. The nonsaturated cyclic A1³ case uses
the [explicit central-isogeny comparison](#native-a1-cubed-class-transport) below.

Write points as coordinate columns. Let F_C be the normalized connected
centralizer Frobenius and F_T the source torus action. For an ambient Weyl
matrix A, the corresponding point is A(s). Right multiplication by W(C)
does not change it. The connected coset is rational precisely when

$$
 A^{-1}F_T A=dF_C,\qquad d\in W(C).
$$

If a point initially satisfies rationality only modulo the full geometric
stabilizer, the bijectivity of F−1 on A(s) chooses a unique component correction
modulo W(C). Thus each distinct rational torus point corresponds to exactly one
of the surviving connected cosets. Lang's theorem in C supplies the rational
transport. The local character formula, after canceling its connected-centralizer
conjugator count, is

$$
 R_T(\theta)(su)=\sum_{[A]}Q_{dF_C}^{C}(u)\,\theta(A(s)).
$$

Every summand has weight one. The implementation obtains d in the actual simple
root frame and reuses its certified field-independent ordinary Green row. A
missing provider certificate remains an explicit error. The positive irreducible
is epsilon_G*epsilon_T*R_T(theta); the ambient split rank is two, so the sign is
(−1) to the split rank of T. A trivial rational Weyl stabilizer gives norm one
by Deligne–Lusztig orthogonality, and the degree fixes the positive sign.
All arguments apply at every prime power where the separate class and character
conditions hold.

For the Phi12 source, every nonidentity point is regular by the integral
certificate above. Any supplied nonidentity point with a nonempty root
centralizer therefore has an empty intersection with this source. Its zero is
proved independently of whether its Green provider has a symbolic row lookup.

## Independent ordered A2 comparisons

All three pinned generic tables give these coefficients on identity,
subregular and regular unipotence in the centralizer:

| Ordinary family | Class family          | Torus order | Three coefficients on each of eight theta terms |
| --------------- | --------------------- | ----------- | ----------------------------------------------- |
| `[12,0]`        | split A2 `[4,0..2]`   | (q²+q+1)²   | (q−1)²(q+1), 1−q, 1                             |
| `[13,0]`        | unitary A2 `[9,0..2]` | (q²−q+1)²   | −(q−1)(q+1)², q+1, 1                            |

Here is the explicit pairing in the default adjoint X basis. Put

$$
 u=(0,-1,0,-1),\qquad v=(0,-1,0,1),\qquad\theta=ku+lv.
$$

For `[12,0]` use the default Phi3-squared torus and class coordinates
(a,a^(q²),1,a^q), with a^(q²+q+1)=1 and the full root-pattern conditions.
For `[13,0]` negate both torus Frobenius actions with the longest D4 element
and use (a,a^(q²),1,a^(−q)), with a^(q²−q+1)=1. The rows u,uF,v,vF have Smith
factors (1,1,2,2). Their index four is coprime to both odd torus moduli, so k,l
modulo the respective modulus form the full finite character group: F relates
each conjugate weight to q^−1 times its generator, and the group has order the
square of the modulus. This verifies the dual marking without adding scalar lifts.

If c=2q+1 in the split case and c=1−2q in the unitary case, the eight exponents
of a are

$$
 k+l,\ -k-l,\ k-l,\ l-k,\ k-cl,\ -ck-l,\ ck+l,\ -k+cl.
$$

Tests compare every exponent as a polynomial modulo the appropriate cyclotomic
polynomial, with k and l independent and unevaluated. Direct extraction from
`3D4.0`, `.11` and `.13` verifies all eighteen coefficient/column comparisons and
the same eight phase pairs. Secondary exact specializations give mixed values
−1 at q=2 in the split case and 4 at q=3 in the unitary case for k=l=1.
Inverse triality orientation and the actual simply connected central isogeny
are checked on the same formal arguments. These are marked algebraic-family
comparisons, not an automatic match to named external matrix conjugacy classes.

### Ambient unipotent rows on A2 classes

Use `trialityJordanUnipotentValue` with the [marked class](#marked-semisimple-and-mixed-classes).
The centralizer of the semisimple part must have exactly the A2 root
system and connected center. Use the normalized Frobenius preserving
its simple roots. Changing the containing torus by an element of the
centralizer Weyl group leaves this normalized action unchanged up to
conjugacy.

| Form    | Simple roots | Characteristic polynomial on the full lattice | `111`   | `21`    | `3`     |
| ------- | ------------ | --------------------------------------------- | ------- | ------- | ------- |
| Split   | Fixed        | $(X-1)^2\Phi_3(X)$                            | `[4,0]` | `[4,1]` | `[4,2]` |
| Unitary | Exchanged    | $(X^2-1)\Phi_6(X)$                            | `[9,0]` | `[9,1]` | `[9,2]` |

The first factor in each polynomial comes from the root span. The
remaining factor checks the two central directions. In particular, the
unitary norm from degree six to degree three alone does not imply the
required root conditions. At q=2 a parameter of order nine satisfies
that norm but fails the $\Phi_6$ condition. Specialization rejects it
even on a row that vanishes on the whole valid stratum.

The exact vanishing-root conditions give semisimple rank two. The
[shared support proof](#support-of-the-eighth-almost-character) therefore
makes the eighth coordinate zero on all six columns. The evaluator
still requires all seven certified torus sums before the Fourier step.

For example, on the mixed columns `[4,1]` and `[9,1]` respectively,
`^3D4[1]` gives $1-q$ and $q$, while `phi2,2` gives $q$ and $-q-1$.
All 48 ordered polynomials agree in each of the
[three generic tables](#exact-sources-and-ordered-labels). For odd q,
[Himstedt, Table A.35, pp. 216–217](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf#page=218)
gives the same columns, with $\rho_1$ and $\rho_2$ identified by degree
as `[1,3]` and `[1,2]` respectively.

## Native A1-cubed class transport

The simply connected A1³ centralizer is supported even though its character
root quotient has torsion C2×C2. Its three A1 factors form one Frobenius cycle.
The native rational unipotent labels and published class symbols are

| Source class | Center parameter          | Native unipotent label |
| ------------ | ------------------------- | ---------------------- |
| `[3,0]`      | a in F_q×                 | `11,11,11`             |
| `[3,1]`      | a in F_q×                 | `2,2,2`                |
| `[7,0]`      | a in F\_(q²)× with N(a)=1 | `11,11,11`             |
| `[7,1]`      | a in F\_(q²)× with N(a)=1 | `2,2,2`                |

All four strata require a²≠1. The first label is identity unipotence, the
second regular unipotence in all three cycled factors. A partial tuple such
as `2,11,11` is not F-stable and is rejected. Class existence remains
symbolic: in particular the split-center stratum has no points at q=2 or q=3.

In the default simply connected frame, the marked point is
(a,a,a²,a), mapping to (1,1,a,1) in adjoint root coordinates.
The actual embedded centralizer and both of its paired lattices stay on
`cl.centralizer`. The ordinary Green comparison is explicit in
`cl.greenTransport`, with source, target, character pullback,
cocharacter pushforward and the paired simple-root map.

```ts
import {
  Coxeter,
  longestperm,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  Rational,
  trialityJordanClass,
  trialityJordanUnipotentValue,
  trialityNonsplitA1CharacterExpression,
  type SymbolicElement,
} from 'tschevie';

const G = rootdatum('3D4sc');
const W = new Coxeter(G.W.cartan);
const a = symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) });
const square: SymbolicElement = {
  ...a,
  expression: { kind: 'power', value: a.expression, exponent: 2 },
};
const cl = trialityJordanClass(G, {
  torus: subspets(G, [], W.permtoword(longestperm(W))),
  coordinates: [a, a, square, a],
  centralizerRoots: [0, 1, 3],
  characteristic: 2,
  label: '2,2,2',
});
const comparison = cl.greenTransport;
if (comparison === undefined) throw new Error('Missing certified Green comparison');
const f = trialityNonsplitA1CharacterExpression(G, { name: 'theta', unipotent: 'trivial' }, cl);
console.log(cl.unipotentClass.label);
console.log(
  comparison.kernelOrder.toString(),
  cl.centralizer.parent === G,
  cl.unipotentClasses.coset === comparison.target,
);
console.log(
  f.publishedCharacter.join(','),
  f.terms.length,
  f.terms.every((t) => t.coefficient.equals(-1)),
);

const u = trialityJordanUnipotentValue(G, '^3D4[1]', cl);
console.log(u.publishedCharacter.join(','), u.publishedClass.join(','), u.value.equals(-1));
console.log(u.specialize({ fieldSize: 2, eigenvalues: { a: new Rational(1, 3) } }).toString());
```

```text
2,2,2
4 true true
7,0 4 true
1,5 7,1 true
-1
```

Construction chooses neither q nor a character residue. The square record
uses the public expression type and retains a's field and norm constraints.
For an odd-characteristic branch use characteristic 0 or the defining prime.
The same adapter serves the existing A1, A2, dual-involution, Phi12 and regular
toral row routes wherever their own character domains admit the class.

### Central isogeny and ordinary Green proof

The inputs are Steinberg's connected-centralizer theorem and the
Deligne–Lusztig definitions of ordinary Green functions. The following is the
normalization and lattice transport used here, without a priority claim.

Let G_sc be simply connected triality, pi its map to G_ad, and C the
connected centralizer of a semisimple point in this A1³ stratum. Steinberg's
Theorem 8.1 makes the semisimple centralizer upstairs connected.
The restriction pi:C→C' is a central isogeny onto the connected
centralizer downstairs, with kernel K=Z(G_sc). These are the same
connectedness and central-isogeny inputs cited above.

For odd q, K has geometric points C2×C2 and F cycles the three nonidentity
points. Inner Weyl twists act trivially on K. Thus F−1 is bijective on K,
so K^F=1 and H¹(F,K)=1. The fixed-point exact sequence gives an
isomorphism C^F→C'^F. At even q the central isogeny is radicial, hence
bijective on points over the finite perfect field. The group-scheme kernel
still has order four; it does not give four rational kernel elements.
Consequently pi gives a bijection on rational unipotent classes in this
stratum for every prime power. The two labels in the table are the unique
rational classes on the two F-stable geometric supports: all identity or
all regular. No independent regular sign is assigned to each cycled factor.

Write A for the ambient simple-root matrix in the original X basis.
Adjoint root coordinates have paired matrices (I,Cartan) and
F_ad=A F A⁻¹. The adapter verifies integrality and checks

$$
 F_{C'}A=AF_C,\qquad F^{\mathrm{input}}_{C'}A=AF_C^{\mathrm{input}},
$$

on the complete rank-four lattices, including the central complement.
It also checks every root under pullback A and every coroot under
pushforward Aᵀ. The paired simple-root map therefore transports each
relative Weyl word used for the Green row. In the default frame
A log(a,a,a²,a)=log(1,1,a,1), fixing the class parameter without a square-root
choice. The A1 center weight pulls back to the same character, with value a².

For a corresponding torus and unipotent point, the ordinary Green identity is

$$
 Q_T^C(u)=Q_{\pi(T)}^{C'}(\pi(u)).
$$

This follows directly by comparing both sides in their common adjoint
quotient using [Deligne–Lusztig, Definition 4.1 and equation (4.1.1)](https://publications.ias.edu/sites/default/files/Number27.pdf#page=22).
Equivalently, a central isogeny identifies the flag varieties, their
relative positions and their F-actions. It identifies each X(w)
equivariantly on corresponding unipotent points. The trivial-character
cohomological formula in [Section 1.9](https://publications.ias.edu/sites/default/files/Number27.pdf#page=10)
then gives the same alternating trace. No preferred-extension or
root-of-unity phase is chosen by this comparison.

The local return group is SL2(q³), whose ordinary Green rows on identity
and regular unipotence are (q³+1,1) and (1−q³,1).
The full source torus transport and character pairing are still computed
in the caller's original lattice. Only this equal Green input is read in
the comparison model, so no factor of four enters a character value.
Both triality orientations and arbitrary compatible integral bases obey the
same argument; the code certifies the matrices rather than selecting a
natural-vector representation.

### Ambient unipotent rows on cyclic A1-cubed classes

The normalized Frobenius permutes the three simple roots in a single
cycle. Its trace on their span is zero. The trace on the full rank-four
lattice therefore gives the action on the one remaining direction,
+1 for the split center and −1 for the norm-one center. Together with the
rational unipotent label this selects the column in the table above.

For each of the seven rational torus types, sum the ordinary Green
returns over the actual matching points, taking the torus character
trivial. An empty intersection contributes zero. Use the
[preferred Weyl scalar products](#local-green-values-and-the-full-fourier-step)
to recover the seven uniform almost characters. One more coordinate is
needed to recover the individual irreducibles.

The [shared support proof](#support-of-the-eighth-almost-character)
gives eighth coordinate zero on this root-rank-three stratum.
Here $a^2\ne1$ also makes the semisimple part have order greater than two.

Applying the full Fourier matrix gives the following values in row order
`[1,0..7]`. These are also the independent entries of all three
[pinned generic tables](#exact-sources-and-ordered-labels).

| Class   | `0` | `1` | `2`     | `3`     | `4`     | `5`     | `6`   | `7`    |
| ------- | --- | --- | ------- | ------- | ------- | ------- | ----- | ------ |
| `[3,0]` | 1   | 1   | $1+q^3$ | $1+q^3$ | 0       | 0       | $q^3$ | $q^3$  |
| `[3,1]` | 1   | 1   | 1       | 1       | 0       | 0       | 0     | 0      |
| `[7,0]` | 1   | −1  | 0       | 0       | $q^3-1$ | $q^3-1$ | $q^3$ | $-q^3$ |
| `[7,1]` | 1   | −1  | 0       | 0       | −1      | −1      | 0     | 0      |

For odd q see also [Himstedt, Table A.35](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf#page=218).
Match the rows by degree. In particular $\rho_1,\rho_2$ are `[1,3]`, `[1,2]`
respectively, and these columns alone cannot distinguish them. Both
cuspidal rows give −1 on `[7,1]` even though $A$ vanishes there.

### Coverage and the metadata boundary

The exact fixtures compare all four source columns with the eight ambient
unipotent rows, the six ordered A2 rows, both A1 series and all four odd-q
dual-involution rows. They check the coefficients and quadratic phases in
each applicable generic regime. Tests also retain the original X/Y/F data,
exercise both graph orientations and a changed integral basis and simple-root order.

Phi12 has a proved empty intersection on these four class columns.
An unavailable specialization such as a²=1 still throws before returning
zero. A missing native label throws as well. This does not add other
ordinary row series or enumerate classes.

`cl.unipotentClasses` is the comparison model's ordinary class/Green
record when `greenTransport` is present. Its geometric/component indices
refer to that record. They do not transfer the original disconnected-center
generalized Springer, component-group or ICC metadata. The direct
`unipotentClasses(cl.centralizer)` provider remains a separate capability.
The ordinary class evaluator preserves the actual centralizer through the
explicit certificate instead of substituting a product lattice.

## Involution and mixed classes at odd q

`trialityInvolutionClasses` supplies the five rational classes `[2,0..4]` in the
published involution stratum. Its semisimple representative is beta-coroot at
−1, where beta is the unique Frobenius-fixed simple node. Both paired lattices
and the full action are retained, in either triality orientation and native
isogeny. This construction uses exact two-torsion coordinates and leaves q
formal. The stratum has the typed condition `characteristic-not: 2`.

```ts
import {
  q,
  RationalLaurentPolynomial,
  rootdatum,
  trialityInvolutionClasses,
  trialityInvolutionUnipotentValue,
  trialityToralCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const classes = trialityInvolutionClasses(G);
const plus = classes.find((cl) => cl.normalizedSquareProduct === 1);
const minus = classes.find((cl) => cl.normalizedSquareProduct === -1);
if (plus === undefined || minus === undefined) {
  throw new Error('Missing the two regular-by-regular rational marks');
}
const f = trialityInvolutionUnipotentValue(G, '^3D4[1]', plus);
const g = trialityInvolutionUnipotentValue(G, '^3D4[1]', minus);
console.log(classes.length, f.uniformValue.equals(g.uniformValue), f.value.equals(g.value));
console.log(f.value.equals(new RationalLaurentPolynomial(q.pow(2).add(1).neg(), 2)));
console.log(g.value.equals(new RationalLaurentPolynomial(q.pow(2).sub(1), 2)));
const miss = trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, plus);
console.log(miss.terms.length);
```

```text
5 true false
true
true
0
```

Each record exposes the two factor partitions, their original root indices and
return degrees 3 and 1, the published label, its rational component mark, its
full mixed-centralizer order and the native ambient unipotent label of its
square. Class existence stays separate from the value: even q rejects this
stratum; odd q accepts zero Steinberg values at nontrivial unipotence and the
proved zero of the Phi12 row. Unknown rows or incompatible owners throw.

### The coupled rational class calculation

The connected centralizer has four geometric A1 factors. Frobenius cycles three
and fixes one, so the simply connected covering fixed group is
`SL2(q^3) × SL2(q)`. Restricting the caller's X basis to the four
covering fundamental weights certifies that the fixed cover-center kernel is
exactly the diagonal sign. Its order-three action on a 2-group gives the same
order-two H1. Thus the map on finite points has kernel of order two and image
of index two, in both isogenies; their geometric kernels can differ. The latter coset induces the simultaneous nonsquare
diagonal automorphism on both return factors. It is essential to retain this
common quotient when classifying rational unipotence.

Here is a direct proof of the five rational labels. A regular unipotent `t_b` in
SL2 over an odd field has two square classes of its nonzero parameter b.
The common outer coset flips both square classes simultaneously: its connecting
cocycle is the same central −1 in the fixed A1 and, after three returns, also
−1 in the length-three cycle. Unipotents lift uniquely through the central
isogeny, since multiplication by a nontrivial central semisimple element cannot
preserve unipotence. Thus there is one label on each single-regular support and
two labels on the both-regular support. The identity gives the fifth label.
The simply connected-to-adjoint triality isogeny is a finite-point isomorphism,
as proved above, so this calculation transports to both native forms.

The resulting full centralizer orders in the ambient finite group are:

| Published class | Partitions at degrees (3,1) | Centralizer order |
| --------------- | --------------------------- | ----------------- |
| `[2,0]`         | (11,11)                     | q^4(q^6−1)(q^2−1) |
| `[2,1]`         | (11,2)                      | q^4(q^6−1)        |
| `[2,2]`         | (2,11)                      | q^4(q^2−1)        |
| `[2,3]`         | (2,2), first rational mark  | 2q^4              |
| `[2,4]`         | (2,2), second rational mark | 2q^4              |

For a nonidentity support the outer coset flips at least one active square
class, so it contributes no additional centralizer elements. Dividing the two
rank-one centralizer orders by the common central kernel gives the entries in
the table. The five class sizes inside this centralizer sum symbolically to
`1+(q^2−1)+(q^6−1)+(q^2−1)(q^6−1)=q^8`, independently checking the count.

### Ordered signs and the primary representative anchor

The root-parameter normalization is taken from
[Himstedt, Tables A.9 and A.11–12](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf#page=189).
In that relative-root convention h4 is `h(1,−1,1,1)`. For a nonsquare zeta in
F_q, the products

- `h4 x_beta(1) x_(2alpha+beta)(−1)` fuse to `[2,3]`;
- `h4 x_beta(1) x_(2alpha+beta)(−zeta)` fuse to `[2,4]`.

If b is the degree-three root parameter and c the degree-one parameter, the
normalized mark is `delta = kappa(−bc)`, with the degree-three quadratic character
used on b. It is +1 for the first representative and −1 for the second. The odd
extension preserves the square class of zeta. Accordingly `normalizedSquareProduct`
means this pinned invariant; the unnormalized `kappa(bc)` equals
`kappa(−1)*delta` and changes its ordering between the two odd-q residue regimes.
The formula never chooses a numerical nonsquare or a generator.

There is an apparent torus typo in Table A.7: its both-regular rows combine h2
with the beta and 2alpha+beta root factors. The Cartan pairing makes h2 negate
both of those groups. As they commute, each printed product would square to one.
Tables A.11–12 instead give the commuting h4 representatives above and their
explicit fusion. The implementation uses that fusion. Transport to arbitrary
external matrix models still requires their declared root-group pinning.

At q=3 an independent [CTblLib 1.3.11 table](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/),
`MOT("3D4(3)")`, fixes this order through the square map. Columns 11 and 12
have centralizer order 162 and square to columns 5 and 6, with centralizer
orders 170586 and 91854. These are the native ambient labels `3311(11)` and
`3311(2)`, respectively, also fixed independently by their distinct centralizer
polynomials. The unique degree-3942 row `^3D4[1]` gives −5 and 4 in that order.
The tests retain the source version and exact file hash. This is a companion
check of the ordered symbolic formula, not its all-q proof.

### Local Green values and the full Fourier step

The bridge supplies the ordinary return Green rows of the coupled centralizer;
its global Springer/ICC provider remains a separate capability. In the existing
rank-one provider the identity Green values are `1+q` and `1−q`, and both
regular rational labels have value one. For the length-three cycle substitute
q^3 exactly. The return twist is the parity of the Weyl word along that cycle;
the fixed root has its own parity. Ordinary Green functions are invariant under
the central isogeny, so their product gives every local uniform coefficient,
while the two both-regular rational labels remain distinct.

The shared rational Weyl-coset construction then retains every actual torus
point and transport. Four rational torus types meet this involution. Two have
three matching points and the mixed-sign types have just one; treating their
characters as independent product residues would lose this distinction.
The remaining three types, including Phi12, have odd order at odd q and miss
the involution. The independent references give the corresponding three- or
one-term parity character sum on every one of the five columns.

For the unipotent irreducibles, let `E_i` be the existing seven preferred Weyl
extensions. Their principal almost-character values are obtained from
`(1/192) sum_c |c| E_i(c) R_{T_c}(1)(su)`, using the seven complete torus types.
This is the published uniform scalar-product inversion, with every local Green
factor computed above. It leaves one nonprincipal coordinate.

For the nonprincipal coordinate, apply the inverse of the ordered Fourier
matrix to the eight unipotent rows in each of the [two odd-q reference tables](#exact-sources-and-ordered-labels).
Both give zero on `[2,0..2]` and `delta*q^2` on the two both-regular classes.
This independent input fixes a sign that uniform torus columns cannot detect.
Deriziotis–Michler §4 refers to [Spaltenstein](oracles.md#triality) for the
unipotent characters. Theorem 4.3 supplies the combinations for the other series.

Multiplying the complete eight-coordinate vector by the existing ordered
Fourier matrix gives all eight actual unipotent rows. For example, on a
both-regular class the four nonsingleton-family rows are:

| Native ordinary row | Exact value       |
| ------------------- | ----------------- |
| `phi2,1`            | (1+delta\*q^2)/2  |
| `^3D4[1]`           | −(1+delta\*q^2)/2 |
| `phi2,2`            | (1−delta\*q^2)/2  |
| `^3D4[-1]`          | (delta\*q^2−1)/2  |

Their uniform projections are respectively 1/2, −1/2, 1/2, −1/2, independent
of delta. The other rows and the three remaining columns are computed by the
same inversion, with no nonuniform term on those supports. Thus the reconstruction
recovers the individual values and the rational distinction without averaging
two rows or fitting a field-size sample.

The exact tests compare all forty unipotent coefficients and the twenty
nonzero regular-toral coefficients against `3D4.11` and `.13`, and confirm the
stratum is absent in `3D4.0`. They check both triality orientations and native
isogenies. All statements here hold for every odd prime power, including q=3;
no large-field or defining-prime bound is used.

## A positive-rank ordinary series

`trialitySplitA1CharacterExpression` evaluates the rows `[3,0]` and `[3,1]`,
respectively $\chi_{3,1}$ and $\chi_{3,\mathrm{St}}$ in
[Deriziotis–Michler, Theorem 4.3(b), p. 50, and Table 4.4, p. 53](https://doi.org/10.1090/S0002-9947-1987-0896007-9).
The dual derived centralizer is geometrically A1³, with Frobenius cycling its
three factors; its rational group is SL2(q³). Its remaining center is split.
The two labels select its trivial and Steinberg unipotent characters.

```ts
import {
  q,
  rootdatum,
  trialityInvolutionClasses,
  trialitySplitA1CharacterExpression,
  trialityNonsplitA1CharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const cl = trialityInvolutionClasses(G)[3];
const trivial = trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent: 'trivial' }, cl);
const steinberg = trialitySplitA1CharacterExpression(
  G,
  { name: 'theta', unipotent: 'steinberg' },
  cl,
);
const normOne = trialityNonsplitA1CharacterExpression(
  G,
  { name: 'theta', unipotent: 'trivial' },
  cl,
);
console.log(trivial.publishedCharacter.join(','), steinberg.publishedCharacter.join(','));
console.log(
  normOne.publishedCharacter.join(','),
  normOne.characterCoordinates[0].modulus.equals(q.add(1)),
);
console.log(trivial.characterCoordinates[0].modulus.equals(q.sub(1)));
console.log(trivial.terms.length, steinberg.terms.length);
console.log(trivial.terms.every((term) => term.coefficient.equals(1)));
console.log(
  trivial.specialize({ fieldSize: 5, character: [1], eigenvalues: {} }).value.equals(0),
  steinberg.specialize({ fieldSize: 5, character: [1], eigenvalues: {} }).value.equals(-1),
);
```

```text
3,0 3,1
7,0 true
true
2 1
true
true true
```

The `normOne` formula uses the same supplied class and a character modulo q+1.
Its separate residue condition and negative torus coefficients are explained
[in the nonsplit-center section](#the-two-nonsplit-center-a1-rows).

The split-center trivial formula here is `theta(1)+theta(-1)` and the second is `theta(-1)`.
They are constructed before q or the character exponent is selected. A valid
character can cancel the first value to zero. The class remains available,
independently of that cancellation.

There is one cyclic character coordinate modulo q−1. Its separate typed
`characterConditions` require `2k != 0 mod (q−1)`. Residues k and −k identify
the same ordinary row. Removing the one self-inverse residue at even q
or the two at odd q and pairing the rest gives $(q-2)/2$ or $(q-3)/2$
labels per row, respectively, as in Table 4.4. There are no admissible residues
at q=2 or q=3, even on an existing class. Specialization checks the complete
class domain and this row condition before returning any value, including zero.
This is a parameter condition, rather than a large-field hypothesis.

### The two-torus formula and its normalization

Here is the lattice and Harish–Chandra translation used by the implementation.
The published character formula is an input; the integral marking, the exact
domain and the following normalization checks explain its use in this API.
No priority claim for these deductions is intended.

Let beta be the fixed central simple node, and let I be the orbit of the
three outer simple nodes. Let lambda be the fundamental weight with
`<lambda, beta-coroot>=1` and zero pairing with the three other simple coroots.
In D4 it is also the highest root. It belongs to both native X lattices; its
coordinates are `(1,1,2,1)` in the adjoint simple-root basis and `(0,0,1,0)`
in the simply connected fundamental-weight basis used here. The computation
uses the actual paired lattice matrices, rather than either coordinate list.
The integral pairing equal to one proves lambda is primitive.

The standard Levi L on I is rational. Its derived group has three A1 factors
cycled by F. Lambda is a character of L, trivial on the derived group, with
values in F_q×. There are two rational return tori in L: use the ambient
F-stable torus T+ and twist by the product of the three commuting outer
reflections to obtain T−. The same lambda is fixed on both. Their orders are

$$
 |T_+^F|=(q^3-1)(q-1),\qquad |T_-^F|=(q^3+1)(q-1).
$$

Since lambda is primitive and fixed by either torus action, its class in
`X/(qF_T-I)X` has exact order q−1: solving
`m*lambda = v*(qF_T-I)` over the rationals gives
`v=m*lambda/(q−1)`, which is integral exactly when q−1 divides m.
Thus no independent residue is introduced on the three-cycle. This retains
the coupled lattice even when the rational torus is cyclic.

Let theta be the character of $\mathbb F_q^\times$ with exponent k, and inflate it along
lambda. Write R+ and R− for the raw Deligne–Lusztig characters of these
two tori, with that same character. They are $R_{0,3}$ and $R_{2,3}$,
respectively, in Theorem 4.3(b). The rank-one return identities in L are
$1_L=(R_+^L(1)+R_-^L(1))/2$ and $\mathrm{St}_L=(R_+^L(1)-R_-^L(1))/2$, with Steinberg degree q³.
Twisting by theta and applying Harish–Chandra induction gives, by
Deligne–Lusztig transitivity,

$$
 \chi_{3,0}(k)=\tfrac12(R_++R_-),\qquad
 \chi_{3,1}(k)=\tfrac12(R_+-R_-).
$$

These are actual characters: the inducing trivial/Steinberg characters and
their twists are actual, and L is a Levi of a rational parabolic. This also
fixes the extension phases; none is inferred from a restriction sum.

For completeness, the parameter restriction makes these characters
irreducible. Among the twelve positive coroots, pairing with lambda gives
three zeros, eight ones and one two. If `2k != 0 mod (q−1)`, the vanishing
dual roots are exactly those of I. There is no extra Weyl stabilizer hidden
by an isogeny: put d equal to the order of k modulo q−1, so d≥3.
If a Weyl element fixes the associated dual point, then
`w(lambda)-lambda` lies in dX. Every Weyl translate of lambda is a root of
squared length two. The D4 weight lattice has minimum nonzero length one
(in the orthonormal model its coordinates are either all integral or all
half-integral). Since X is contained in that weight lattice,

$$
 \|w(\lambda)-\lambda\|\le 2\sqrt2<3\le d
$$

forces the difference to vanish. The full stabilizer is therefore the
ordinary parabolic Weyl group A1³. Its F-fixed subgroup has order two,
both before and after the outer-reflection twist. Deligne–Lusztig
orthogonality gives `<R+,R+>=<R−,R−>=2` and `<R+,R−>=0`, as the two
rational tori have different orders. Hence the two actual half-combinations
have norm one and are orthogonal. They are the two irreducibles claimed.
The longest element sends lambda to −lambda and preserves both return
tori, giving the equivalence k~−k. This proof works at every prime power
with an admissible k, without a bound on q or the defining prime.

The raw torus degrees have signs + and −. Substituting their exact p′-indices
in the half-combinations gives ordered degrees

$$
 D=(q+1)(q^8+q^4+1),\qquad q^3D.
$$

These distinguish `[3,0]` from `[3,1]` and agree with the pinned published
rows. The API exposes their two signed summands in `combination`. Its
`contributions` retain every connected transport. The collected `terms`
have exact rational-polynomial coefficients and typed theta arguments.
For cycled connected factors, the ordinary Green row is selected by the
ordered return word and the existing provider over q^d, including any
certified return twist; it is never selected by sampling q.

### Native and regular inputs for the split center

Pass `{ kind: 'unipotent', characteristic: 0, label: '3311(11)' }` for
the first odd-characteristic mark. Both tori contribute at the identity
point, using the selected rational Green column. On `3311(11)` and
`3311(2)` the first row gives $q^3+q^2+q+1$ and $q^3-q^2+q+1$ in that
order. The Steinberg row gives $q^3$ on both. In characteristic two,
`62(11)` and `62(2)` remain distinct inputs even though both give 1 on
`[3,0]` and 0 on `[3,1]`. The latter zero comes from cancellation of
the two half-weight contributions.

For `{ kind: 'regular-semisimple', torus, coordinates }`, use a torus
of the same ambient owner and its original X coordinates. A regular
point has a unique maximal torus. Only two rational types can contribute.

- On the [split torus](#the-split-toral-family) `[6,0]`, take
  $(a,a^{q^2},b/N(a),a^q)$ in the default adjoint frame. The twelve
  transports pair under the order-two stabilizer of the center weight.
  Both rows have coefficient one on each of $b$, $N(a)/b$, $N(a)/b^2$
  and their inverses. With $a=g^A$ and $b=(g^{1+q+q^2})^B$, the phases
  are $\pm B,\pm(A-B),\pm(A-2B)$ times $k/(q-1)$.
- On the [cyclic torus](#signed-lattice-and-ordered-pairing) `[11,0]`,
  the center weight $(1,1,2,1)$ evaluates to $z^{-(q^3+1)}$. The four
  transports give the two arguments $z^{\pm(q^3+1)}$, with coefficient
  +1 in `[3,0]` and −1 in `[3,1]`.

The other five regular types have different Frobenius characteristic
polynomials from both return tori, so their transport lists are empty.
Specialization still checks rationality, regularity and the character
residue. An unknown class label or a torus from another owner raises an
error.

### Independent class and coefficient checks

The base-field variable class is h3(t)=h(t,t²,t,t) in
[Himstedt, Tables A.5–6](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf#page=179).
In the adjoint X chart this is `(1,1,a,1)`, with a in F_q× and a²≠1.
The two native unipotent labels of its three-cycle are `11,11,11` and `2,2,2`.
The root-parameter pinning makes the theta arguments `a²,a⁻²,a,a⁻¹`.
On the semisimple column their coefficients are respectively
`(1,1,q³+1,q³+1)` in `[3,0]` and `(q³,q³,q³+1,q³+1)` in `[3,1]`.
On the regular mixed column they are `(1,1,1,1)` and `(0,0,1,1)`.
Thus the comparison checks unequal allocations and inverse arguments,
rather than just degrees or a sampled value.

The exact regression fixtures also check all five odd-q involution columns,
and the split/unitary A2 semisimple and mixed columns. They are compared with
the independent named rows of `3D4.0`, `3D4.11` and `3D4.13` at the pinned
GenericCharacterTables.jl revision specified above. Those regimes are
respectively even q, odd q congruent to 1 modulo 4, and odd q congruent to
3 modulo 4. Polynomial coefficients and formal arguments are the oracle;
small-field evaluations are secondary checks. No generic character table
is loaded by the runtime.

## The two cubic-center A1 rows

`trialityCubicCenterA1CharacterExpression` constructs the ordered ordinary
rows `[5,0]` and `[5,1]`, with dual derived group SL2(q). Their common center
character has modulus M=q³−1, rather than the q−1 or q+1 moduli of the
SL2(q³) series. The dual trivial and Steinberg rows have degrees D and qD, where

$$
 D=(q+1)(q^2+q+1)(q^4-q^2+1)(q^2-q+1)^2.
$$

The `characterConditions` are typed `not-self-inverse` and `not-divisible`
records. They require 2k≠0 modulo M and (q−1)∤k, independently of class
existence. In particular this series has no admissible characters at q=2.
Changing k by M, or replacing it by −k, does not change the row. A general
Frobenius power of k is not silently identified with the same row.

### A native mixed-class formula

In the default adjoint root frame take the point
(a,a^(q²),1,a^q), where a belongs to F\_(q³)×. Its complete root
centralizer is the fixed simple A1 at node 2 when N(a)≠1 and a²≠1.
The native labels `11` and `2` select identity and regular unipotence.
The root equalities, complementary inequalities and field constraints remain
available in `conditions`; construction chooses no numerical field.

```ts
import {
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityJordanClass,
  trialityJordanUnipotentValue,
  trialityCubicCenterA1CharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const a = symbolicElement('a', { fieldDegree: 3 });
const cl = trialityJordanClass(G, {
  torus: subspets(G, []),
  coordinates: [a, symbolicFrobenius(a, 2), symbolicConstant(1), symbolicFrobenius(a)],
  centralizerRoots: [2],
  characteristic: 0,
  label: '2',
});
const f = trialityCubicCenterA1CharacterExpression(G, { name: 'theta', unipotent: 'trivial' }, cl);
console.log(f.publishedCharacter.join(','), String(f.characterCoordinates[0].modulus));
console.log(f.characterConditions.map((condition) => condition.kind).join(','));
console.log(
  f.terms.length,
  f.terms.every((term) => term.coefficient.equals(1)),
);
console.log(f.characterWeight.join(','), f.dualLeviRoots.join(','));
const u = trialityJordanUnipotentValue(G, '^3D4[1]', cl);
console.log(u.publishedClass.join(','), u.value.isZero);
```

```text
5,0 q^3 - 1
not-self-inverse,not-divisible
4 true
1,0,0,0 11
5,1 true
```

The four formal theta arguments are a, a⁻¹, a^(q²+q) and a^(−q²−q).
Their trees remain in `terms`; no display-text parsing is needed. The dual
Steinberg row on this mixed class has only theta(a)+theta(a⁻¹).
On the semisimple class with label `11`, write
A=theta(a)+theta(a⁻¹) and B=theta(a^(q²+q))+theta(a^(−q²−q)).
The two coefficients are exactly (q+1)A+B and (q+1)A+qB.
These are different Green allocations on the same class and torus family.

### Ambient unipotent rows on cubic-center A1 classes

The same marked inputs also support `trialityJordanUnipotentValue`
for all eight ambient unipotent rows. The complete vanishing-root
subsystem must be A1 with connected center. The normalized Frobenius
fixes that root. Its characteristic polynomial on the full lattice is
$(X-1)(X^3-1)$ on `[5,*]` and $(X-1)(X^3+1)$ on `[10,*]`.
Removing the root direction leaves the cubic center action. This
certifies the rational form independently of the containing torus,
including when a centralizer reflection changes its representative.
Labels `11` and `2` select columns 0 and 1 respectively.

The [shared support proof](#support-of-the-eighth-almost-character)
gives eighth coordinate zero on this root-rank-one stratum. The seven
certified Green returns and full Fourier matrix recover every row.
A missing return or uncertified centralizer still throws.

All three [pinned tables](#exact-sources-and-ordered-labels) give the
following ordered coefficients, with q formal.

| Native row | `[5,0]` | `[5,1]` | `[10,0]` | `[10,1]` |
| ---------- | ------- | ------- | -------- | -------- |
| `phi1,0`   | 1       | 1       | 1        | 1        |
| `phi1,3'`  | q       | 0       | q        | 0        |
| `phi2,2`   | q+1     | 1       | 0        | 0        |
| `phi2,1`   | q+1     | 1       | 0        | 0        |
| `^3D4[-1]` | 0       | 0       | q−1      | −1       |
| `^3D4[1]`  | 0       | 0       | q−1      | −1       |
| `phi1,3''` | 1       | 1       | −1       | −1       |
| `phi1,6`   | q       | 0       | −q       | 0        |

The split class stratum is absent at q=2 because every degree-three
parameter then has norm one and enlarges its centralizer. In contrast,
a degree-six norm-one parameter of order nine realizes the nonsplit A1
stratum at q=2, while one of order three enlarges it to unitary A2.
The expression retains these availability conditions even if its
polynomial is zero. The tests first compare all 32 formal coefficients
in each regime, then check specialization, both original lattices,
inverse triality and changes of the containing torus.

### Integral dual pairing and normalization

The following translates the published rank-one reconstruction into the
library's original lattice; it makes no priority claim. Write F for the
given triality action and choose t to be its first outer simple root in X.
Put Phi3=q²+q+1 and

$$
 \lambda=t+qtF+q^2tF^2,\qquad M=q^3-1.
$$

Since F³=I, lambda(qF−I)=Mt. Pairing lambda with every positive coroot
has exactly one zero. The other values are among

$$
 \pm2q^i,\quad \pm\Phi_3,\quad
 \pm(\Phi_3-2q^i),\qquad i=0,1,2.
$$

Each Phi3−2q^i is a unit modulo M at every prime power q. Indeed their
products with q²+q, q+1 and q²+1, respectively, are congruent to 2
modulo M. Any common divisor therefore divides 2. At odd q these three
values are odd; at even q M is odd. Thus they are coprime to M in both
cases. Also q is a unit modulo M, and M=(q−1)Phi3. It follows that the
zero-root subsystem is exactly one A1 precisely when 2k≠0 modulo M
and (q−1)∤k. This proves the exclusions for every q, without testing field
sizes. In the default frame the fixed dual root is root 11. It differs
from the simple-root mark of the supplied class above: the class and dual
character axes are distinct.

In the adjoint model t is one cyclic coordinate on the split rational
torus, of order M. The simply connected cover has no rational kernel or
H¹ under triality, as in the [central-isogeny proof](#central-isogeny-and-ordinary-green-proof).
Its finite rational torus map is an isomorphism. Pulling t back therefore
retains its primitive order and fixes the character generator in both
native lattices. The implementation computes t from the actual simple-root
matrix, rather than inserting the displayed adjoint coordinate vector.

Let beta be the unique zero root. It is F-fixed, and its reflection fixes
t and lambda. The two physical return tori have full actions F and r_beta F,
orders M(q−1) and M(q+1), and retain the same identity
lambda(qF_T−I)=Mt on the entire rank-four lattice. The code checks these
identities together with every dual-root pairing. Both triality orientations
use the caller's full paired frame.

The rank-one Jordan-decomposition rule gives

$$
 \chi_{5,0}=\tfrac12(R_{T_+}(\theta)+R_{T_-}(\theta)),\qquad
 \chi_{5,1}=\tfrac12(R_{T_+}(\theta)-R_{T_-}(\theta)).
$$

Here the raw Deligne–Lusztig degrees are |G|\_p′/[M(q−1)] and
−|G|\_p′/[M(q+1)]. Their half-sum and half-difference are D and qD,
fixing the trivial/Steinberg ordering. This is the
[Deriziotis–Michler Theorem 4.3 / Table 4.4](https://doi.org/10.1090/S0002-9947-1987-0896007-9)
`[5,0/1]` normalization, checked independently against the pinned
`3D4.0`, `3D4.11` and `3D4.13` entries. The evaluator uses the shared
individual torus transports and Green coefficients, without storing those
ordinary table entries at runtime.

### Ordered reference checks and supported inputs

The reference character is theta(g)=exp(2πik/M), for a chosen generator
g of F\_(q³)×. In the mixed chart a=g^A, the last two phases above are
the source ±Aq(q+1)k/M. The argument trees retain the ordinary Frobenius
actions; construction does not specialize the character.

For regular source column `[6,0]`, take a in F\_(q³)× and b in F_q×,
with root coordinates (a,a^(q²),b/N(a),a^q). Both rows give six
coefficient-one arguments

$$
 a^{\pm1},\quad (b/a)^{\pm1},\quad
 (a^{q^2+q}/b)^{\pm1}.
$$

Calibrating a=g^A and b=(g^Phi3)^B gives precisely the source exponent
pairs ±A, ±(Phi3 B−A), ±((q²+q)A−Phi3 B) modulo M. This pins the
marked generator/dual pairing; it does not identify an unmarked external
matrix generator automatically.

Exact tests also compare every native unipotent column in both
characteristics, all five ordered odd-q involution columns, the split A2
columns and all four cyclic A1³ columns. They retain the original rational
labels, including the two distinct `3311` marks on the q-Steinberg row.
The generic entries agree in all three pinned regimes. The
[unipotent rows](#unipotent-rows-and-regular-classes) distinguish
the two characteristic-two `62` labels that agree here.

The public route accepts the shared native unipotent, owned regular and
certified marked mixed inputs. The class and Green-provider guards remain.
Unitary A2 `[9,*]`, nonsplit cubic-center A1 `[10,*]` and regular Phi12
`[14,0]` have proved empty torus intersections for these rows. An unknown
stratum or unsupported centralizer throws before returning a formula;
class nonexistence and excluded character residues still throw when the
formal value has no terms. This adds supplied-row evaluation, not a class
or irreducible enumerator.

## The two nonsplit cubic-center A1 rows

`trialityNonsplitCubicCenterA1CharacterExpression` constructs the ordered
ordinary rows `[10,0]` and `[10,1]`. The dual derived group is SL2(q),
and the cyclic center character has modulus M=q³+1. The two row degrees
are D− and qD−, where

$$
 D_-=(q-1)(q^2-q+1)(q^4-q^2+1)(q^2+q+1)^2.
$$

The typed character conditions exclude 2k=0 modulo M and multiples of
q+1. They are separate from class availability and are invariant under
k↦k+M and k↦−k. This family exists at q=2: k=1 modulo 9 is admissible.
A Frobenius shift k↦qk is not identified with the same ordered row.

### A norm-constrained mixed input

Use a in F\_(q⁶)× with N\_(q⁶/q³)(a)=1. In the default adjoint frame
the point (a,a^(q²),1,a^(−q)) has the fixed simple A1 centralizer at
node 2 when a^(q²−q+1)≠1 and a²≠1. Its native unipotent labels are
`11` and `2`. These root-stratum conditions remain symbolic.

```ts
import {
  Coxeter,
  longestperm,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityJordanClass,
  trialityJordanUnipotentValue,
  trialityNonsplitCubicCenterA1CharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const W = new Coxeter(G.W.cartan);
const a = symbolicElement('a', {
  fieldDegree: 6,
  norm: symbolicConstant(1),
  normToDegree: 3,
});
const cl = trialityJordanClass(G, {
  torus: subspets(G, [], W.permtoword(longestperm(W))),
  coordinates: [a, symbolicFrobenius(a, 2), symbolicConstant(1), symbolicFrobenius(a, 4)],
  centralizerRoots: [2],
  characteristic: 2,
  label: '2',
});
const f = trialityNonsplitCubicCenterA1CharacterExpression(
  G,
  { name: 'theta', unipotent: 'trivial' },
  cl,
);
console.log(f.publishedCharacter.join(','), String(f.characterCoordinates[0].modulus));
console.log(f.characterCoordinates[0].degree, f.characterConditions.map((c) => c.kind).join(','));
console.log(
  f.terms.length,
  f.terms.every((term) => term.coefficient.equals(-1)),
);
console.log(f.characterWeight.join(','), f.dualLeviRoots.join(','));
const u = trialityJordanUnipotentValue(G, '^3D4[1]', cl);
console.log(u.publishedClass.join(','), u.value.equals(-1));
```

```text
10,0 q^3 + 1
6 not-self-inverse,not-divisible
4 true
1,0,0,0 11
10,1 true
```

The intermediate norm target 3 is retained on the symbolic element. Under
that constraint a^(q³)=a⁻¹, hence F⁴(a)=a^(−q); the code does not
choose a square root or a finite-field generator. Characteristic 0 or an
odd defining prime selects the corresponding odd-characteristic class branch.

Write A=theta(a)+theta(a⁻¹) and
B=theta(a^(q²−q))+theta(a^(−q²+q)). The exact source coefficients are

| Ordinary row | Semisimple class `[10,0]`, label `11` | Mixed class `[10,1]`, label `2` |
| ------------ | ------------------------------------- | ------------------------------- |
| `[10,0]`     | (q−1)A−B                              | −A−B                            |
| `[10,1]`     | −(q−1)A−qB                            | A                               |

The four arguments in the first row's mixed value remain separate typed
theta arguments, each with coefficient −1. These formulas use the
[pinned source rows](#exact-sources-and-ordered-labels), independently of
the positive-center `[5,*]` fixture entries.

### Full Frobenius and the ordered signs

The following is the nonsplit normalization translation of the published
rank-one Jordan-decomposition rule, with no priority claim. Let E=−F on
the entire original lattice, and let t be the first outer simple root.
Put Phi6=q²−q+1 and

$$
 \lambda=-t+qtF-q^2tF^2,\qquad
 \lambda(qE-I)=(q^3+1)t.
$$

The one zero coroot pairing is the fixed root beta, root 11 in the
default frame. The nonzero pairings are among ±2q^i, ±Phi6 and
±(Phi6−2(−q)^i), for i=0,1,2. The last three expressions, multiplied
respectively by q²−q, 1−q and q²+1, are congruent to 2 modulo M.
Their common divisors with M therefore divide 2; at odd q these
expressions are odd, and at even q M is odd. They are units modulo M
in every characteristic. Since M=(q+1)Phi6, the exact dual A1 stratum
is consequently 2k≠0 modulo M and (q+1)∤k, with no field-size bound.

The two physical torus actions are E and r_beta E. Their orders are
M(q+1) and M(q−1). Both preserve the displayed full-lattice pairing
identity: r_beta fixes t and lambda. The first is the nonsplit derived
A1 torus, the second the split derived A1 torus after normalizing the
negative root action. In the adjoint frame t is a primitive coordinate
of the norm-one torus of order M. The simply connected cover has the
same rational torus group, by the [central-isogeny argument](#central-isogeny-and-ordinary-green-proof):
the longest Weyl twist acts trivially on the central kernel. Thus the
same primitive character pulls back to the actual simply connected X
lattice, with its unchanged paired data. Both triality orientations use
this certificate.

Since t annihilates beta's coroot, it is a character of the paired
original Levi quotient L/L_der. Each rational return torus surjects
onto this quotient: its kernel is the connected derived torus, whose
H¹ vanishes by Lang's theorem. Pullback therefore retains the same
primitive order M on both return tori.

Here the dual connected centralizer has rational split rank one,
whereas G has rational split rank two. The Jordan-decomposition sign
is therefore −1. Applying the rank-one trivial and Steinberg Fourier
vectors in this physical torus order gives

$$
 \chi_{10,0}=-\tfrac12(R_E(\theta)+R_{r_\beta E}(\theta)),\qquad
 \chi_{10,1}=\tfrac12(R_E(\theta)-R_{r_\beta E}(\theta)).
$$

The two raw degrees are +|G|\_p′/[M(q+1)] and
−|G|\_p′/[M(q−1)]. These coefficients give D− and qD−, fixing
the source trivial/Steinberg order. In particular the nonsplit rows
are not obtained by substituting −q into completed `[5,*]` values.
The shared engine keeps the actual E-actions, raw signs and local
Green transports before collecting equal arguments.

### Reference marking, support and zero values

Choose g of order M in the norm-one subgroup of F\_(q⁶)× and fix
theta(g)=exp(2πik/M). In the displayed class chart a=g^A, the second
argument pair has source exponents ±Aq(q−1)k/M. For regular source
column `[15,0]`, take additionally b in F\_(q²)× with N(b)=1 and
write n(a)=a^(q²−q+1). The root coordinates
(a,a^(q²),b/n(a),a^(−q)) give six arguments

$$
 a^{\pm1},\quad (b/a)^{\pm1},\quad
 (a^{q^2-q}/b)^{\pm1}.
$$

Their coefficients are all −1 in row zero and +1 in row one. Calibrating
a=g^A and b=(g^Phi6)^B gives the source phases
±A, ±(Phi6 B−A), ±((q²−q)A−Phi6 B), modulo M. This fixes the
marked torus generator and dual pairing, without asserting an automatic
match to unmarked external matrix generators.

Exact fixtures compare the ordered coefficients and phases in all three
pinned generic regimes. They also cover every native unipotent label in
both characteristics and native lattice forms, all five odd-q involution
columns, unitary A2 classes and all four cyclic A1³ class columns.
The distinct `3311` rational labels and the two equal-valued
characteristic-two `62` labels remain distinct inputs.

Split A2 `[4,*]`, positive cubic-center A1 `[5,*]` and regular Phi12
`[14,0]` have certified empty intersections with these return tori.
The `[10,1]` row on the unitary A2 regular-unipotent class `[9,2]`
also has value zero, but retains nonempty individual transports: its
ordinary Green combination vanishes. Unknown strata and unsupported
class providers throw. Impossible classes and excluded character
residues still throw on a zero formula. The public route accepts the
same native unipotent, owned regular and certified marked class domain
as `[5,*]`; it does not enumerate rows or classes.

## The four dual involution rows

`trialityInvolutionCharacterExpression` evaluates the four ordinary rows
`[2,0..3]` of [Deriziotis–Michler, Theorem 4.3 and Table 4.4](https://doi.org/10.1090/S0002-9947-1987-0896007-9)
at every odd q on native ambient unipotence, supplied regular semisimple
torus points, and the existing marked type-A and involution class domain.
The dual centralizer has four geometric A1 factors: one is fixed and the
other three form a Frobenius cycle. Its central quotient remains coupled.
The unipotent factor labels are selected explicitly by their return fields:

| `overQ`     | `overQ3`    | Published row | Degree, with D=q⁸+q⁴+1 |
| ----------- | ----------- | ------------- | ---------------------- |
| `trivial`   | `trivial`   | `[2,0]`       | D                      |
| `steinberg` | `trivial`   | `[2,1]`       | qD                     |
| `trivial`   | `steinberg` | `[2,2]`       | q³D                    |
| `steinberg` | `steinberg` | `[2,3]`       | q⁴D                    |

```ts
import {
  rootdatum,
  trialityInvolutionClasses,
  trialityInvolutionCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const cl = trialityInvolutionClasses(G)[1];
const fixed = trialityInvolutionCharacterExpression(
  G,
  { overQ: 'steinberg', overQ3: 'trivial' },
  cl,
);
const cycled = trialityInvolutionCharacterExpression(
  G,
  { overQ: 'trivial', overQ3: 'steinberg' },
  cl,
);
console.log(fixed.publishedCharacter.join(','), cycled.publishedCharacter.join(','));
console.log(fixed.combination.length, cycled.combination.length);
console.log(
  fixed.terms.every((term) => term.twiceCharacterWeight.length === term.theta.argument.length),
);
console.log(
  fixed.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(-1),
  cycled.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(26),
);
```

```text
2,1 2,2
4 4
true
true true
```

### Native unipotent and regular inputs

The reusable class-side types are `TrialityUnipotentClassParameter` and
`TrialityRegularSemisimpleClassParameter`. Together with the existing marked
mixed classes they form `TrialityOrdinaryClass`. An ordinary series still
applies its own row restrictions; the s₂ series exists only at odd q.

Select an ambient unipotent label from `unipotentClasses(G,p)`. Characteristic
0 selects all odd fields; a prime selects that characteristic exactly.
The class catalog and Green table have different orders. The adapter finds
the geometric/component pair belonging to the label and uses that pair to
select the Green column. It preserves both `3311(11)` and `3311(2)`.
For the q-Steinberg row their polynomials are q³+q²+q and q³−q²+q,
respectively, in both odd-q generic reference regimes.

For a regular semisimple family, supply an owned root-free `subspets` and
one symbolic element per original X-basis character. `conditions` records
qF-fixity and nontriviality on every root, independently of
`characterConditions`, which excludes characteristic two for this series.
Thus an existing even-field regular class does not imply that an s₂ row exists.

```ts
import {
  q,
  Rational,
  rootdatum,
  subspets,
  unipotentClasses,
  symbolicElement,
  symbolicFrobenius,
  trialityInvolutionCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4sc');
const classes = unipotentClasses(G, 0);
const label = classes.rationalClassNames.find((name) => name === '3311(11)');
if (label === undefined) throw new Error('Missing native rational label');
const u = trialityInvolutionCharacterExpression(
  G,
  { overQ: 'steinberg', overQ3: 'trivial' },
  { kind: 'unipotent', characteristic: classes.characteristic, label },
);
const polynomial = u.terms
  .reduce(
    (sum, term) => sum.add(term.coefficient.numerator.mul(4n / term.coefficient.denominator)),
    q.mul(0),
  )
  .divExact(4);
console.log(String(polynomial));
console.log(u.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(39));

const a = symbolicElement('a', { fieldDegree: 3 });
const b = symbolicElement('b', { fieldDegree: 1 });
const regular = trialityInvolutionCharacterExpression(
  G,
  { overQ: 'trivial', overQ3: 'trivial' },
  {
    kind: 'regular-semisimple',
    torus: subspets(G, []),
    coordinates: [a, symbolicFrobenius(a, 2), b, symbolicFrobenius(a)],
  },
);
console.log(regular.contributions.length);
console.log(regular.characterConditions[0].kind);
console.log(
  regular
    .specialize({
      fieldSize: 5,
      eigenvalues: { a: new Rational(1, 124), b: new Rational(1, 2) },
    })
    .value.equals(-1),
);
```

```text
q^3 + q^2 + q
true
12
characteristic-not
true
```

Both formulas are constructed before a field or phases are selected. Their
typed coefficients, theta arguments and prescribed lattice weights are
available without parsing display text. The final numerical substitutions
are secondary checks.

For ambient unipotence, C_G(1)=G and W/W(C_G(1)) has one coset. Each raw
Deligne–Lusztig summand therefore contributes its native ordinary Green
column, independently of its torus character. The adapter selects the row
using the actual full wF root action and the established triality coset
classification, so root reorderings and reversed triality do not change
the preferred row convention.

For regular semisimple input, C_G(s)° is the supplied torus and its Green
factor is one. Rational conjugators are exactly the original-X Weyl
actions A satisfying F_T A=A F_C. The shared triality component certificate
ensures that geometric cover-center components have no fixed points or
H¹; they add no rational labels or transport multiplicities here. If
there is no conjugator, the sum is zero. The class regularity and the
odd-q row domain are still checked before specializing that empty sum.
In particular, a regular Phi12 class misses all four s₂ return tori.
A nonregular point supplied under the regular input tag is rejected,
rather than silently treated as a torus miss.

The independent tests cover all seven odd-characteristic ambient unipotent
labels and every regular torus type in both `3D4.11` and `3D4.13` at the
pinned reference revision. The two three-phase regular charts come from
[Himstedt, Tables A.5–6](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf#page=179).
In the default simply connected X basis they are
`(a,a^(q²),b,a^q)` and `(a,a^(q²),b,a^(−q))`.
The first has `a^(q³−1)=b^(q−1)=1`. The second has
`a^(q³+1)=b^(q+1)=1`: declare a in F*(q⁶) with norm one to F*(q³),
and b in F\_(q²) with norm one to F_q. Root inequalities remain separate
regularity conditions. This is a coroot-coordinate marking; the tests
transport it to the adjoint lattice through the actual paired datum.

Writing eta₃ and eta₁ for the unique quadratic characters of the two
cyclic factors, the first chart gives
`eta₃(a)+eta₁(b)+eta₃(a)*eta₁(b)` in every row. The second gives that sum
with row signs `(+,-,-,+)`. In the norm-one chart these are quadratic
characters of the cyclic norm-one groups, not restrictions of the
quadratic character of the full extension-field multiplicative group.
The other two matching regular tori are cyclic; a primitive point has
quadratic value −1, fixing their ordered signs independently of a
particular generator. Native `ss`, connected centralizers and rational
splitting certify the nonzero specialization points; they are not used
as a source of the expected character values.

Finite-field `RationalSemisimpleClass` records are useful for those
independent checks. This symbolic API takes the owned torus and original-X
symbolic coordinates, rather than converting a numerical catalog record
or an arbitrary external matrix into a q-free family automatically.

### Quadratic pairing and the four-torus transform

The ordinary-row identification is the published input. The following
lattice calculation explains the normalization and its all-odd-q scope;
it does not infer irreducibles from a uniform projection alone.

Let lambda be the fixed central simple root, expressed in the caller's
integral X basis. The dual point is lambda/2 modulo X. Its vanishing
roots are precisely the coroots gamma with even pairing
`<lambda,gamma>`. The code certifies four mutually orthogonal A1 factors,
with return lengths one and three, using the existing embedded involution
frame. The ambient root and coroot indices are retained separately from
any natural-vector coordinates.

For each return factor choose either a split or nonsplit torus. This gives
four full-rank tori $T_{e,f}$, where e and f are zero for split and one for
nonsplit, in the q and q³ factors respectively. Their orders are

$$
 (q-(-1)^e)(q^3-(-1)^f).
$$

Write F_T for the unscaled original-X action. Since it fixes lambda modulo
2X, the prescribed character has the integral weight

$$
 k_T(q)=\frac{\lambda(qF_T-I)}2\quad\text{in }X/(qF_T-I)X.
$$

This is integral for every odd q: each coordinate of lambda F_T−lambda
is even. It has exact order two. Indeed its inverse image under qF_T−I
is lambda/2, which is not integral, while doubling it is integral. This
also shows why separate arbitrary signs on the two return factors would
give the wrong character: their shared lattice relation is part of k_T.
`twiceCharacterWeight` records its polynomial numerator without choosing
q. Pair each entry, divided by two, with the corresponding typed
`theta.argument` coordinate. Specialization does this exact pairing;
it rejects a user-supplied character residue for this isolated series.

Put $R_{e,f}=R_{T_{e,f}}(\theta_{e,f})$. The four published rows, in the above
degree order, are

$$
 \chi_{i,j}=\frac14\sum_{e,f\in\{0,1\}}(-1)^{ie+jf}R_{e,f},
 \qquad i,j\in\{0,1\},
$$

where i selects Steinberg over q and j selects Steinberg over q³.
The two rank-one unipotent transforms give these signs. The positive-degree
normalization agrees with the raw torus signs `(+,-,-,+)`: applying the
same transform to their p′-indices gives D, qD, q³D, q⁴D. The four rational
Weyl stabilizers of the prescribed characters each have order four; the
implementation verifies this by the exact condition
`lambda*A−lambda in 2X` on normalizer actions commuting with F_T.
Their different torus orders separate the four raw characters. These
integral certificates and the published row identification apply at every
odd q, with no large-field bound or inferred preferred-extension phase.

On a supplied mixed class each R\_(e,f) reuses
`trialityJordanContributions`: every rational torus point and connected
transport keeps its own local Green coefficient. Cycled factors use the
provider over q³ and the actual return word. `contributions` and `terms`
retain these summands, including cancellations; equal theta values do not
replace distinct transports by a guessed multiplicity.

### Independent ordered checks and the field regimes

The stored coefficient fixtures are taken independently from the named
rows `[2,0..3]` of `3D4.11` and `3D4.13` at the
[pinned GenericCharacterTables.jl revision](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/3D4).
The first uses q≡1 modulo four; the second uses q≡3 modulo four.
At an involution point, the phase depends only on this residue class.
Tests group the prescribed quadratic phases in each regime and compare
the remaining coefficients as exact polynomials, rather than evaluating
the polynomials at a sample field.

For example, put epsilon=(-1)^((q−1)/2). On `[2,0..4]` the first row is

$$
 (1+\epsilon(q+q^3),\ 1+\epsilon q^3,\ 1+\epsilon q,\ 1,\ 1).
$$

The other three rows are checked just as completely. At q=3 the
independent CTblLib degree pins 6643, 19929, 179361 and 538083 give

```text
-29 -26 -2  1  1
-79  -1  2 -1 -1
-55  26 -1 -1 -1
 51 -27 -3  0  0
```

CTblLib orders the semisimple involution as column 2 and the four mixed
classes as columns 9–12; these are not five consecutive columns in that
table. The [existing representative and square-map anchor](#ordered-signs-and-the-primary-representative-anchor)
fixes the final pair. The two rational marks remain distinct although
these four uniform ordinary rows agree on them.

The same tests compare exact coefficients on the variable split-center
A1 family and on the split/unitary A2 semisimple and mixed columns.
For h3(a), the first two rows have semisimple value
`1+(q³+1)*eta(a)` and mixed value `1+eta(a)`; the third and fourth have
`q³+(q³+1)*eta(a)` and `eta(a)`, respectively. Eta is the prescribed
quadratic base-field character, not a chosen numerical residue. The
corresponding source formulas agree in both odd-q reference regimes.
On the A2 charts the eigenvalue order divides the odd polynomial
q²±q+1, so the fixed quadratic phases are provably trivial. The unitary
A2 signs independently distinguish the q and q³ Steinberg factors.
The packed-browser check also exercises these two ordered labels through
the installed public entry point.

## The three split A2 rows

`trialitySplitA2CharacterExpression` evaluates the three ordinary rows
`[4,0]`, `[4,1]` and `[4,2]` of Deriziotis–Michler. Select the dual
unipotent partition `[3]`, `[2,1]` or `[1,1,1]`, respectively. Their degrees
are D, q(q+1)D and q³D, where

$$
D=(q+1)(q^4-q^2+1)(q^2-q+1)^2.
$$

The character parameter is one nonzero residue k modulo N=q²+q+1.
Opposite residues label the same row; multiplication by q is not an
additional identification. Its domain is exposed by `characterCoordinates`
and `characterConditions`, separately from the supplied class conditions.
The partition, common character name, coefficients and arguments are all typed.

```ts
import {
  rootdatum,
  subspets,
  symbolicElement,
  symbolicFrobenius,
  symbolicConstant,
  trialityJordanClass,
  trialitySplitA2CharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const a = symbolicElement('a', { fieldDegree: 3 });
const cl = trialityJordanClass(G, {
  torus: subspets(G, []),
  coordinates: [a, symbolicFrobenius(a, 2), symbolicConstant(1), symbolicFrobenius(a)],
  centralizerRoots: [2, 10],
  characteristic: 0,
  label: '21',
});
const f = trialitySplitA2CharacterExpression(G, { name: 'theta', unipotent: [2, 1] }, cl);
console.log(f.publishedCharacter.join(','));
console.log(f.characterWeight.join(','));
console.log(f.characterConditions[0].kind);
```

Expected output:

```text
4,1
0,1,0,-1
nonzero
```

On this class, writing c=2q+1 and retaining both inverse arguments, the
three exact expressions are

$$
\begin{aligned}
\chi_{4,0}&=(1-q)(\theta(a)+\theta(a^{-1}))
             +\theta(a^c)+\theta(a^{-c}),\\
\chi_{4,1}&=(q-1)(\theta(a)+\theta(a^{-1}))
             +q(\theta(a^c)+\theta(a^{-c})),\\
\chi_{4,2}&=(1-q)(\theta(a)+\theta(a^{-1})).
\end{aligned}
$$

Here a has order dividing N; its full class conditions exclude the other
root strata. No field size, eigenvalue or character residue constructs
these formulas. `specialize` checks those choices later, including k!=0,
even on a class whose value is zero.

### Lattice marking and the ordinary transform

The following is the normalization translation used by the implementation.
It uses the published ordinary reconstruction in Theorem 4.3 and the split
type-A unipotent/Weyl correspondence. It introduces no nonuniform trace or
unspecified root-of-unity phase.

Let alpha be the first arm simple root in the caller's supplied frame, and
let F act on the original X lattice. Put

$$
t=\alpha F-\alpha F^2,\qquad
\lambda(q)=-t+q\,tF^2,\qquad N=q^2+q+1.
$$

Since t+tF+tF²=0, direct multiplication gives
lambda(q)(qF−I)=N t. Thus the character t has order dividing N, with dual
point lambda(q)/N modulo X. The code checks every coroot pairing: exactly
three positive pairings vanish; the others are ±2, ±2q or ±2(q+1).
Each nonzero pairing is a unit modulo N because N is odd and coprime to
q(q+1). Consequently t has order exactly N and every nonzero k gives
exactly the stated A2 centralizer, at every prime power. This certifies the
character domain rather than extrapolating it from small fields.

The full dual centralizer is connected as well. The simply connected D4
cover has a 2-group center. An odd-order semisimple point has an odd-order
lift; if conjugation changes that lift by a central element z, taking its
odd order forces z=1. Steinberg's connected-centralizer theorem upstairs
then gives connectedness downstairs. Thus these parameters require no
additional component-group constituent labels.

F fixes the two simple roots of this A2 subsystem. Its three return tori,
indexed by cycle types 111, 21, 3, have orders
(q−1)²N, (q²−1)N, N². Their embedded reflections fix lambda and t, so the
same identity lambda(q)(qF_T−I)=N t holds on each torus. This fixes the
common dual pairing without choosing unrelated cyclic generators.
In the default adjoint frame t=(0,1,0,−1). On the h6 chart
(x,x^(q²),y,x^q), its character argument is x^(q(q−1)). If x is the
published generator to power a, this is exactly exp(2πi a k q/N).
The separate A2 chart above gives the published arguments ±a and ±(2q+1)a.
These independent alignments fix the parameter k, rather than only matching
degrees or unordered numerical values.

For a dual unipotent partition nu, Theorem 4.3 gives

$$
\chi_{4,\nu}=
\frac{\chi^{S_3}_\nu(111)}6R_{T_{111}}(\theta)
+\frac{\chi^{S_3}_\nu(21)}2R_{T_{21}}(\theta)
+\frac{\chi^{S_3}_\nu(3)}3R_{T_3}(\theta).
$$

The three Weyl rows are (1,1,1), (2,0,−1), (1,−1,1).
The ambient and connected dual centralizer have the same rational split
rank two, so no overall Jordan-decomposition sign remains. The raw
Deligne–Lusztig degrees have signs +,−,+; applying this transform gives
the three positive degrees stated above and orders the individual rows.
The implementation computes the Weyl coefficients with the existing
symmetric-group character algorithm and evaluates each R_T through the
shared rational transports and Green providers. It loads no ordinary table.

### Class coverage and independent checks

This route accepts `TrialityOrdinaryClass`: every native ambient
unipotent label in either characteristic, supplied regular semisimple
points on owned rational tori, certified marked type-A classes, and the
five odd-q involution labels. Both native lattice forms and triality
orientations retain their original paired bases. The marked mixed route
keeps its class and return-provider certificates; an unsupported
class still throws before a character value is returned.

The tests compare exact polynomials and formal monomials with ordered rows
`[4,0..2]` in the pinned `3D4.0`, `3D4.11` and `3D4.13` references. They
include every ambient unipotent column, all five odd-q involution columns,
the three split A2 semisimple/mixed columns, h6 and h12 regular arguments,
and the zero unitary A2 columns. The [unipotent rows](#unipotent-rows-and-regular-classes)
order the characteristic-two u6/u7 pair independently of this comparison.
For the h12 chart, the existing u,v pairing basis has index four. Using
twice its inverse gives integral coordinates, with published parameters
2a,2b. Since N is odd, this changes neither the available points nor their
multiplicity; each of the eight formal arguments occurs once, with signs
1,−1,1 in the ordered rows.

The unitary A2 stratum and regular Phi12 input have proved empty
intersections with these three return tori. Their zero values are distinct
from unsupported class adapters and the excluded character residue k=0.
This evaluates supplied labels and classes; it does not enumerate the
ordinary character series. The unitary dual A2 route below retains its separate Frobenius normalization.

## The three unitary A2 rows

`trialityUnitaryA2CharacterExpression` evaluates ordered rows `[9,0..2]`
at every prime power. Their dual unipotent partitions `[3]`, `[2,1]`,
`[1,1,1]` have relative degrees 1, q(q−1), q³. The ordinary degrees are
these multiples of

$$
D_-=(q-1)(q^4-q^2+1)(q^2+q+1)^2.
$$

Choose one nonzero character residue k modulo M=q²−q+1. Opposite residues
identify the same row; multiplication by q is not an extra identification.
`characterCoordinates` records field degree six and the exact modulus M.
`characterConditions` keeps this row domain separate from class existence,
empty torus intersections and cancellation.

```ts
import {
  Coxeter,
  longestperm,
  rootdatum,
  subspets,
  symbolicElement,
  symbolicConstant,
  symbolicFrobenius,
  trialityJordanClass,
  trialityUnitaryA2CharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const W = new Coxeter(G.W.cartan);
const negativeTorus = subspets(G, [], W.permtoword(longestperm(W)));
const a = symbolicElement('a', {
  fieldDegree: 6,
  norm: symbolicConstant(1),
  normToDegree: 3,
});
const cl = trialityJordanClass(G, {
  torus: negativeTorus,
  coordinates: [a, symbolicFrobenius(a, 2), symbolicConstant(1), symbolicFrobenius(a, 4)],
  centralizerRoots: [2, 10],
  characteristic: 0,
  label: '21',
});
const f = trialityUnitaryA2CharacterExpression(G, { name: 'theta', unipotent: [2, 1] }, cl);
console.log(f.publishedCharacter.join(','));
console.log(f.characterCoordinates[0].degree);
console.log(f.characterCoordinates[0].modulus.toString());
```

Expected output:

```text
9,1
6
q^2 - q + 1
```

The norm constraint preserves a^(q³)=a⁻¹; hence a^(q⁴)=a^(−q).
The additional root-pattern conditions select the required order-M
semisimple stratum. With c=2q−1, P=theta(a)+theta(a⁻¹) and
Q=theta(a^c)+theta(a^(−c)), the three exact subregular expressions are

$$
\chi_{9,0}=-(q+1)P-Q,\qquad
\chi_{9,1}=(q+1)P+qQ,\qquad
\chi_{9,2}=(q+1)P.
$$

### Full Frobenius and normalization

This is a normalization translation of the published reconstruction in
Deriziotis–Michler, Theorem 4.3 / Table 4.4, using the existing preferred
unitary type-A extensions and singleton Fourier factors. It requires no
new nonuniform local trace.

Retain t=alpha F−alpha F² from the split construction, but put
lambda₋=−t−q tF². The exact lattice identity is
lambda₋(q(−F)−I)=M t. Its three zero positive coroot pairings give A2;
the remaining pairings ±2, ±2q, ±2(q−1) are units modulo M at every
integer q. Thus every nonzero residue gives precisely this dual root
subsystem. Its full centralizer is connected by the same odd-order lift
argument used above.

Minus identity is the longest D4 element and acts on the entire original
lattice. The code composes it with each A2 return word, including its action
on the central complement. On the derived A2 system, chamber normalization
turns this action into the graph involution. The three physical torus
orders, for cycle types 111,21,3, are (q+1)²M, (q²−1)M, M². The identity
lambda₋(qF_T−I)=M t holds on each return torus, fixing their common pairing.
In the default frame t=(0,1,0,−1). On the h15 chart
(x,x^(q²),y,x^(−q)), it gives x^(q(q+1)). For a generator x of order
q³+1 this is exactly the reference phase exp(2πi a k q/M), fixing the
character parameter independently of the mixed chart.

Here is the sign calculation. Write w*\* for the longest A2 element and
Gamma for its positive-chamber graph action. The physical action −I is
w*_ Gamma. For a partition nu, the preferred extension acts by
(−1)^a rho*nu(w*_), where a is the lowest fake-degree exponent.
At (w w\_\*)Gamma its trace is therefore (−1)^a chi_nu(w).
The unitary singleton Fourier factor is (−1)^(a+A), with A the highest
generic-degree exponent. Finally epsilon_G epsilon_C=−1 because their
rational split ranks are two and one. Multiplying these three factors gives
(−1)^(A+1). For the ordered A2 partitions A=(0,2,3), so the three
normalizations are (−1,−1,+1). Thus

$$
\chi_{9,\nu}=(-1)^{A(\nu)+1}
\sum_{\mu\vdash3}\frac{\chi^{S_3}_\nu(\mu)}{z_\mu}
R_{T_\mu}(\theta).
$$

The implementation reads a and the singleton Fourier coefficient from the
unitary character provider and computes the symmetric-group character.
The raw torus degrees have signs +,−,+; this transform gives the positive
ordinary degrees above. The change in Frobenius, preferred extension and
Fourier factor is explicit, rather than a substitution in an ordinary-value
formula inferred from numerical samples.

### Verified classes and limits

Both A2 routes use the same class adapter and Green transports. The unitary
route accepts all native ambient unipotent labels in either characteristic,
owned regular semisimple torus points, supported marked type-A centralizers,
and the five odd-q involution labels. The two native lattice forms and
triality orientations preserve the original bases, rational labels and
individual transports. The marked mixed route retains its class and certified
Green-return guards, including the explicit cyclic A1³ comparison.

Exact tests compare ordered rows with `3D4.0`, `3D4.11` and `3D4.13` at the
pinned revision: all ambient unipotent columns, all five odd-q involution
columns, the unitary A2 semisimple/mixed columns and regular h13/h15 arguments.
They test a nontrivial mixed character in both lattice forms and orientations.
The equal-valued characteristic-two u6/u7 labels remain separate.
The doubled h13 pairing basis uses the
published parameters 2a,2b; M is odd, so this introduces no multiplicity.
Split A2 classes and regular Phi12 classes have proved empty intersections.
Unknown class adapters still throw, and k=0 is rejected even when the
supplied class would otherwise have value zero. Evaluation of supplied
labels is separate from enumeration of all classes or ordinary rows.

## The two nonsplit-center A1 rows

`trialityNonsplitA1CharacterExpression` evaluates the ordered `[7,0]` and `[7,1]`
rows of [Deriziotis–Michler, Theorem 4.3 and Table 4.4](https://doi.org/10.1090/S0002-9947-1987-0896007-9).
The dual derived centralizer is SL2(q³), as for `[3,*]`, while its
one-dimensional center is nonsplit. The character coordinate has field degree
two and modulus q+1. Its separate `characterConditions` exclude `2k=0 mod (q+1)`;
k and −k label the same row. This works at every prime power with an admissible
residue, including q=2.

The supplied class below has regular unipotence in its three cycled A1 factors.
The four terms are `-theta(a²)-theta(a⁻²)-theta(a)-theta(a⁻¹)`.
Construction chooses neither q nor a value of a or theta.

```ts
import {
  Coxeter,
  longestperm,
  q,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  trialityJordanClass,
  trialityNonsplitA1CharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const W = new Coxeter(G.W.cartan);
const T = subspets(G, [], W.permtoword(longestperm(W)));
const a = symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) });
const cl = trialityJordanClass(G, {
  torus: T,
  coordinates: [symbolicConstant(1), symbolicConstant(1), a, symbolicConstant(1)],
  centralizerRoots: [0, 1, 3],
  characteristic: 2,
  label: '2,2,2',
});
const f = trialityNonsplitA1CharacterExpression(G, { name: 'theta', unipotent: 'trivial' }, cl);
console.log(
  f.publishedCharacter.join(','),
  f.characterCoordinates[0].degree,
  f.characterCoordinates[0].modulus.equals(q.add(1)),
);
console.log(
  f.terms.length,
  f.terms.every((term) => term.coefficient.equals(-1)),
);
```

```text
7,0 2 true
4 true
```

The conditions retain N(a)=1 and a²≠1 separately from the formula.
Selecting `unipotent: 'steinberg'` gives `[7,1]` and `theta(a)+theta(a⁻¹)`.
As a secondary exact check, at q=2 with a primitive cube root and character
residue one, the two values are 2 and −1. Identity unipotence in the centralizer
uses label `11,11,11`.

### Full return tori and ordered normalization

Use the same primitive integral weight lambda and outer-node subsystem I as
in the split-center calculation. Set w0=−I in the actual D4 lattice, and let
t be the product of the three commuting outer reflections. The physical
return tori T0 and T1 have actions w0F and tw0F and orders

$$
 |T_0^F|=(q^3+1)(q+1),\qquad |T_1^F|=(q^3-1)(q+1).
$$

Both send lambda to −lambda. Its class has exact order q+1 in
`X/(qF_T-I)X`: the unique rational solution of `v*(qF_T-I)=m*lambda`
is `v=-m*lambda/(q+1)`, integral exactly when q+1 divides m.
Thus both summands use the same norm-one character, with no independent
residue on the derived factor. The implementation checks the full lattice
action and characteristic polynomial, including the central complement,
in both native lattice forms and triality orientations.

The positive-coroot pairings with lambda are three zeros, eight ones and
one two. For `2k!=0 mod (q+1)`, the dual root kernel is exactly I.
A Weyl stabilizer of the dual point must normalize I, so preserves its
one-dimensional orthogonal line. Length preservation sends lambda to lambda
or −lambda. The negative choice cannot fix the dual point, since lambda is
primitive and 2k is nonzero. The remaining stabilizer is exactly the
dominant-weight stabilizer W_I. Thus the full dual centralizer is connected;
no extra component quotient enters this calculation.

Chamber normalization leaves the center anisotropic and cycles the three A1
factors, with split return group SL2(q³). In that derived group T0 is nonsplit
and T1 split. The rank-one identities give the trivial row as their half-sum
and the Steinberg row as `(R_T1-R_T0)/2`.
The ambient split rank is two and the centralizer split rank is one.
The published Jordan/Lusztig compatibility contributes sign −1, giving

$$
 \chi_{7,0}(k)=-\tfrac12(R_{T_0}(\theta)+R_{T_1}(\theta)),\qquad
 \chi_{7,1}(k)=\tfrac12(R_{T_0}(\theta)-R_{T_1}(\theta)).
$$

This uses Lusztig induction from a rational Levi whose anisotropic center
prevents it from being a Levi of a rational parabolic. The raw ambient torus
degrees have signs + and −. Their combinations have ordered degrees

$$
 D=(q-1)(q^2+q+1)(q^2-q+1)(q^4-q^2+1),\qquad q^3D,
$$

which independently pin the trivial and Steinberg labels. These marking and
sign translations use the published character formula. They are not a new
classification or a phase inferred from unordered numerical values.

### Independent arguments and supplied-class scope

The pinned `3D4.0`, `3D4.11` and `3D4.13` references give the same two
symbolic rows across the even and both odd-q regimes. Exact tests compare
polynomials and formal phases on every native ambient unipotent column, all
five odd-q involution classes, the own semisimple/mixed `[7,*]` classes,
split and unitary A2 classes and regular h15 points.

In the default adjoint frame the own-class marking is `(1,1,a,1)`, with
N(a)=1. For h15 use `(x,x^(q²),y⁻¹,x^(-q))`, where N(q⁶/q³)(x)=1
and N(q²/q)(y)=1. Put M=q²−q+1. The six arguments are

$$
 y,\ y^{-1},\ x^M y^{-1},\ x^{-M}y,\ x^M y^{-2},\ x^{-M}y^2.
$$

With compatible marked generators of orders q³+1 and q+1 for x and y,
these are the source phases ±b, ±(a−b), ±(a−2b) modulo q+1.
The inverse on the third X coordinate fixes the sign of the second source
generator. Each distinct argument occurs once, with coefficient −1 on
`[7,0]` and +1 on `[7,1]`. This is a marked pairing comparison,
rather than an automatic match to arbitrary external matrix generators.

The route accepts native ambient unipotence in either characteristic, owned
regular torus points, certified marked type-A classes and odd-q involution
classes. It retains the existing mixed-center and return-Green provider
guards. Valid split-center `[3,*]` classes and regular Phi12 classes have
certified empty intersections and value zero. Class existence and excluded
character residues are still checked on these zero formulas. Unknown class
kinds, foreign owners and uncertified centralizers throw. Equal-valued
characteristic-two `62(11)` and `62(2)` labels remain distinct; these rows
do not pin their individual external representatives.

## The split toral family

`trialitySplitToralCharacterExpression` supplies named ordinary row `[6,0]`
at every characteristic, on the shared supplied-class domain. It uses the
untwisted maximal torus of order $(q^3-1)(q-1)$ and positive
Deligne–Lusztig sign. Write $M=q^3-1$, $L=q-1$ and $P=q^2+q+1$.
For a chosen generator g of F\_(q³)×, the source character is

$$
 \theta(g^A,(g^P)^B)=\exp\bigl(2\pi i(Ak/M+Bl/L)\bigr).
$$

The ordered parameters are k modulo M and l modulo L. The marked root
coordinates of a source regular class `[6,0]` are
$(a,a^{q^2},b/N(a),a^q)$, where a lies in F\_(q³)×, b lies in F_q×,
and $N(a)=a^{1+q+q^2}$. Thus the original-X weights are the first
outer simple root and the sum of the four simple roots. In the standard
CHEVIE root basis they are `(1,0,0,0)` and `(1,1,1,1)`; the API
retains their actual coordinates in the caller's lattice. This pins the
source k/l pairing, without assigning an unmarked external matrix generator.

### Character domain and normalizer

An arm, its two inverse-Frobenius translates, and the sum of all four
simple roots form a unimodular root basis: subtract the three arm rows
from the sum to obtain the central simple root. Frobenius cycles the
first three rows and fixes the fourth. Their relation module is therefore
Z/M ⊕ Z/L. The existing trivial fixed-center/H1 certificate identifies
this finite module for both triality isogenies; the computation keeps
the original X lattice and its full relation matrix `qF_T−I`.

The rational normalizer has order twelve. Its actions include

$$
 (a,b)\longmapsto(a,N(a)/b),\qquad (a,b)\longmapsto(b/a,b),
$$

which act on row character parameters by
$(k,l)\mapsto(k+Pl,-l)$ and $(k,l)\mapsto(-k,k+l)$ respectively.
The constructor derives every action from the integral Weyl matrices.
`normalizerParameters` gives the twelve polynomial matrices, in the
same order as the original-X `normalizerActions`. Each of the eleven
`characterConditions` requires `(k,l)A` to differ from `(k,l)` modulo
the ordered moduli M,L. These conditions are joint; checking k and l
individually for nonzero residues does not suffice. `specialize` checks
the complete original-lattice stabilizer before evaluating a value.

The positive-degree irreducible is $R_T(\theta)$ whenever that stabilizer
is trivial, by Deligne–Lusztig orthogonality. Its degree is
$(q+1)^2P(q^2-q+1)^2(q^4-q^2+1)$. At q=2 the second modulus is one,
and the first reflection above fixes every character: the named family
has no available row. This is separate from a valid row's torus miss or
theta cancellation.

### Supplied classes and exact checks

The route accepts native ambient unipotent labels, owned regular torus
points and the existing certified marked Jordan classes, including the
odd-q coupled involution stratum and native simply connected A1³
comparison. It computes Green contributions and individual transports
through the shared evaluator; it stores no ordinary character table.

The independent `[6,0]` fixtures in
`test/fixtures/TrialitySplitToralOracle.ts` are transcribed from the three pinned
[GenericCharacterTables.jl sources](#exact-sources-and-ordered-labels),
using [Deriziotis–Michler Theorem 4.3 / Table 4.4](https://doi.org/10.1090/S0002-9947-1987-0896007-9).
They check the twelve regular monomials with their two distinct
denominators, every ambient unipotent coefficient and all five ordered
involution columns. In particular, the involution values are

$$
 c_j\,[\theta(-1,-1)+\theta(-1,1)+\theta(1,-1)],
 \quad c_j=((q+1)(q^3+1),q^3+1,q+1,1,1).
$$

The split A1³ `[3,0/1]` coefficients are $q^3+1$ and 1 on six points;
the split A2 `[4,0..2]` coefficients are $(q+1)P$, $2q+1$ and 1
on $(z,1)$ and $(z^{-1},1)$. Cubic-center A1 `[5,0/1]` has coefficients
q+1 and 1 on $(a,1)$, $(a,N(a))$, $(a^{q+q^2},N(a))$ and their
inverses. The norm in that second theta slot is essential.

The nonsplit-center A1³, unitary A2 and nonsplit cubic-center A1 strata
have proved empty intersections, as do regular tori not rationally
conjugate to this one. Class validity and the character domain are still
checked on those zero formulas. Unknown native labels and uncertified
centralizers throw rather than being converted to zero. The equal-valued
characteristic-two `62` labels remain distinct. This route evaluates
supplied rows and classes without enumerating them.

For example, construct a q-free mixed class and inspect the typed terms,
then optionally specialize the two character parameters:

```ts
import {
  Rational,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  trialityJordanClass,
  trialitySplitToralCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const z = symbolicElement('z', { fieldDegree: 1 });
const cl = trialityJordanClass(G, {
  torus: subspets(G, []),
  coordinates: [symbolicConstant(1), symbolicConstant(1), z, symbolicConstant(1)],
  centralizerRoots: [0, 1, 3],
  characteristic: 2,
  label: '2,2,2',
});
const f = trialitySplitToralCharacterExpression(G, { name: 'theta' }, cl);
console.log(f.terms.length);
console.log(f.terms[0].theta.argument.length);
console.log(
  f
    .specialize({
      fieldSize: 4,
      character: [3, 1],
      eigenvalues: { z: new Rational(1, 3) },
    })
    .value.toString(),
);
```

```text
6
2
-3
```

## The cyclic cubic toral family

`trialityCubicToralCharacterExpression` constructs the regular toral ordinary
family `[8,0]` in every characteristic. Its torus has order
$N=(q^3-1)(q+1)$, and the positive-degree character is $-R_T(\theta)$.
The constructor reuses the general toral engine's full original-X relation
matrix, rational transports and local Green coefficients. Its public terms
use one theta coordinate and retain each transport separately.

This example supplies a marked mixed class `[5,1]`, with a regular
unipotent in its fixed SL2(q) centralizer factor:

```ts
import {
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityJordanClass,
  trialityCubicToralCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const z = symbolicElement('z', { fieldDegree: 3 });
const cl = trialityJordanClass(G, {
  torus: subspets(G, []),
  coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z)],
  centralizerRoots: [2],
  characteristic: 0,
  label: '2',
});
const f = trialityCubicToralCharacterExpression(G, { name: 'theta' }, cl);
console.log(f.publishedCharacter.join(','));
console.log(f.characterCoordinates[0].modulus.toString());
console.log(
  f.terms.length,
  f.terms.every((term) => term.coefficient.equals(-1)),
);
console.log(f.conditions === cl.conditions);
```

```text
8,0
q^4 + q^3 - q - 1
2 true
true
```

The formula is $-\theta(z)-\theta(z^{-1})$. No field size, eigenvalue
generator or character exponent was chosen to construct it. Class existence
is recorded in `conditions`; the separate `characterConditions` record
which formal character labels give an irreducible. A final `specialize`
call supplies exactly one integer exponent k and checks both domains,
including on an empty intersection.

### Pairing, normalizer and permissible labels

In the default adjoint frame, let the fixed central root be $\alpha_2$,
the first arm be $\alpha_0$, and
$\beta=\alpha_0+\alpha_1+2\alpha_2+\alpha_3$. The source action is
$F_T=r_\beta F$ and the primitive character is
$\lambda=-\alpha_0-\alpha_2$. These are derived from the supplied root
datum, not from coordinates of a stored character table. The ordered rows
$\lambda F_T^{-j}$ form the integral root-lattice basis

$$
 B=\begin{pmatrix}
 -1&0&-1&0\\
 1&1&1&0\\
 0&-1&-1&0\\
 0&1&1&1
 \end{pmatrix},\qquad \det B=1.
$$

The characteristic polynomial of $F_T$ is N. This cyclic integral basis
therefore identifies $X_{\rm root}/(qF_T-I)X_{\rm root}$ with $\mathbb Z/N$.
The shared triality central-isogeny certificate has trivial rational kernel
and H1, also after this Weyl twist: Weyl elements act trivially on the
covering center. Hence the root character remains primitive on both native
`3D4` and `3D4sc` finite tori. The original X/Y lattices and Frobenius are
retained; no adjoint lattice replaces a supplied simply connected lattice.
The basis certificate is recalculated after a paired integral change of frame.

For an adjoint torus point with $\lambda(t)=z$, its four original-X
coordinates are

$$
 \bigl(z^{q(q+1)},\ z^{q+1},\ z^{-(q^2+q+1)},\ z^{q^2(q+1)}\bigr).
$$

Here $z\in\mathbb F_{q^6}^{\times}$, $z^N=1$, and root inequalities
separately impose geometric regularity. The coordinates follow directly
from $B^{-1}$ and $\lambda F_T^{-j}(t)=z^{q^j}$. This is an adjoint-frame
chart; simply connected class inputs must use their actual original-X
coordinates. The public `ambientCharacter(k)` gives $k\lambda$ in either
input lattice, with its dual pairing fixed by $\theta_k(t)=\zeta_N^k$ when
$\lambda(t)=\zeta_N$.

The complete rational normalizer is generated by $-I$ and $r_\beta$.
Indeed $F_T^3=r_\beta$, so its Weyl centralizer also commutes with F;
inside the triality-fixed dihedral group of order 12, the centralizer of
this reflection has order four. Its actions on lambda are exactly
$\pm\lambda$ and $\pm\lambda F_T^{-3}$, giving powers $1,-1,q^3,-q^3$.
`normalizerActions` and `normalizerPowers` retain the paired actions
individually. Consequently

$$
 (q+1)\nmid k,\qquad (q^3-1)\nmid k,\qquad 2k\not\equiv0\pmod N
$$

are the typed character exclusions. The first two follow from fixedness
under $q^3$ and $-q^3$, respectively: $q^3+1=(q+1)(q^2-q+1)$ and
$\gcd(q^3-1,q^2-q+1)=1$. The third records the action of $-1$.
Labels are identified under $k\mapsto\pm k,\pm q^3k$; primality of k
to N is not required. Deligne–Lusztig orthogonality gives an irreducible
for every permitted label. Its sign is negative because the source torus
has split rank one and the ambient group has split rank two. Its degree is
$(q^8+q^4+1)(q^3+1)(q-1)$.

### Exact reference comparisons and class coverage

The expectations in `test/fixtures/TrialityCubicToralOracle.ts` are
independent entries of the pinned `3D4.0`, `3D4.11` and `3D4.13` sources
linked [above](#exact-sources-and-ordered-labels), ordinary row `[8,0]`.
All native unipotent columns are compared as exact polynomials, preserving
the ordered `3311(11)`/`3311(2)` pair. The five odd-q involution coefficients
multiply $\theta(-1)$ in their existing pinned column order. The equal-valued
characteristic-two `62(11)` and `62(2)` labels remain separate; this row does
not identify their individual external matrix representatives.

On a matching regular class `[8,0]` the four terms are

$$
 -\theta(z)-\theta(z^{-1})-\theta(z^{q^3})-\theta(z^{-q^3}).
$$

For the established class charts, each of the two arguments z and its
inverse has the following exact coefficient:

| Class columns                 | Coefficients in the listed column order | Class generator               |
| ----------------------------- | --------------------------------------- | ----------------------------- |
| Split A2 `[4,0..2]`           | $q^3-1,-1,-1$                           | z of order dividing $q^2+q+1$ |
| Cubic-center A1 `[5,0..1]`    | $q-1,-1$                                | z of order dividing $q^3-1$   |
| Nonsplit-center A1 `[7,0..1]` | $-(q^3+1),-1$                           | z of order dividing $q+1$     |

These pairings use the same class generators as the corresponding guides
and explicit embedded root frames. The two theta arguments are retained
even when their Green coefficients agree. Tests also transport the full
regular point between Weyl-conjugate torus frames and check all character
residues at q=2 and q=3 against the separate exclusions. Numerical cyclotomic
specializations supplement the symbolic oracles.

The supplied-class domain is the shared native unipotent, owned regular
semisimple, certified marked type-A and odd-q involution domain. A valid
unitary-A2 class has a certified empty intersection and value zero. Unknown
native labels, foreign owners, unsupported class kinds or uncertified
centralizers throw. Rational labels are validated before a zero is returned;
the general toral engine now uses this same class adapter.

## The nonsplit cubic toral family

`trialityNonsplitCubicToralCharacterExpression` supplies ordinary family
`[11,0]`, with torus order $N_-=(q^3+1)(q-1)$. Its positive-degree row is
$-R_{T_-}(\theta)$. Both cubic facades share the lattice certificate and
the general toral engine's individual rational transports. They also use
the existing `TrialityCubicToralCharacter` and character-metadata types.
Their selected moduli and typed exclusions specify the different domains.

For a marked `[10,1]` mixed class, with a regular unipotent in its fixed
SL2(q) factor, the formula is $-\theta(z)-\theta(z^{-1})$:

```ts
import {
  Coxeter,
  longestperm,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityJordanClass,
  trialityNonsplitCubicToralCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const W = new Coxeter(G.W.cartan);
const z = symbolicElement('z', {
  fieldDegree: 6,
  norm: symbolicConstant(1),
  normToDegree: 3,
});
const cl = trialityJordanClass(G, {
  torus: subspets(G, [], W.permtoword(longestperm(W))),
  coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z, 4)],
  centralizerRoots: [2],
  characteristic: 0,
  label: '2',
});
const f = trialityNonsplitCubicToralCharacterExpression(G, { name: 'theta' }, cl);
console.log(f.publishedCharacter.join(','));
console.log(f.characterCoordinates[0].modulus.toString());
console.log(
  f.terms.length,
  f.terms.every((term) => term.coefficient.equals(-1)),
);
console.log(f.conditions === cl.conditions);
```

```text
11,0
q^4 - q^3 + q - 1
2 true
true
```

The norm target is explicitly $\mathbb F_{q^3}$, so $z^{q^3}=z^{-1}$
and `symbolicFrobenius(z,4)` is $(z^q)^{-1}$. Class-root inequalities
remain in `conditions`. The construction leaves q, z and theta symbolic.

### Signed lattice and ordered pairing

Use the fixed root beta and primitive root character lambda from the
[positive cubic route](#pairing-normalizer-and-permissible-labels).
The new full action is $F_-=-r_\beta F$, obtained by the longest D4 word
on the original lattice. Thus its cyclic root-lattice basis has rows
$(-1)^j\lambda F_T^{-j}$ and determinant one:

$$
 B_-=\begin{pmatrix}
 -1&0&-1&0\\
 -1&-1&-1&0\\
 0&-1&-1&0\\
 0&-1&-1&-1
 \end{pmatrix}.
$$

Its characteristic polynomial is $N_-$. The integral cyclic certificate
and the same central-isogeny argument give a primitive character of order
$N_-$ in both native isogenies and either triality orientation. The signed
domain recomputes its basis and normalizer on the supplied X/Y/F data.

In the default adjoint frame the point with $\lambda(t)=z$ is

$$
 \bigl(z^{q^2-q},\ z^{1-q},\ z^{-q^2+q-1},\ z^{q^2-q^3}\bigr),
 \qquad z\in\mathbb F_{q^6}^{\times},\quad z^{N_-}=1.
$$

This follows from $B_-^{-1}$ and the q-Frobenius equations. Geometric
regularity is separately imposed by the root inequalities; the formula
does not silently evaluate a collision as a regular point. As before,
simply connected inputs use their actual original-X coordinates.
`ambientCharacter(k)` is $k\lambda$, fixing the dual pairing by
$\theta_k(t)=\zeta_{N_-}^k$ when $\lambda(t)=\zeta_{N_-}$.

Multiplication by $-I$ leaves the rational Weyl centralizer unchanged.
It therefore still has four actions, generated by $-I$ and $r_\beta$.
Now $F_-^3=-r_\beta$, so the reflection acts by $-q^3$ on the cyclic
coordinate. The paired `normalizerActions` and `normalizerPowers` record
these actions individually, with powers $1,-1,q^3,-q^3$. Hence the
permissible labels satisfy

$$
 (q-1)\nmid k,\qquad (q^3+1)\nmid k,\qquad 2k\not\equiv0\pmod{N_-},
 \qquad k\sim\pm k,\ \pm q^3 k.
$$

Fixedness under $-q^3$ gives the first divisibility condition. Fixedness
under $q^3$ gives the second, since $q^3-1=(q-1)(q^2+q+1)$ and
$\gcd(q^3+1,q^2+q+1)=1$. The third excludes the fixed points of $-1$.
Every remaining label has trivial rational stabilizer, so the
Deligne–Lusztig orthogonality and degree arguments apply at every q.
The torus has split rank one, giving sign minus and degree
$(q^8+q^4+1)(q^3-1)(q+1)$. Nonprimitive regular labels are allowed.

### Exact coefficients, available classes and zero values

The independent `[11,0]` fixtures in
`test/fixtures/TrialityNonsplitCubicToralOracle.ts` come directly from the
three pinned generic sources. They are checked as exact coefficients and
character monomials, separately from the `[8,0]` fixtures. On a matching
regular class the four terms are

$$
 -\theta(z)-\theta(z^{-1})-\theta(z^{q^3})-\theta(z^{-q^3}).
$$

In the established class charts, each separate argument z and its inverse
has the following Green coefficient:

| Class columns                        | Coefficients in the listed column order | Class generator               |
| ------------------------------------ | --------------------------------------- | ----------------------------- |
| Split-center A1 `[3,0..1]`           | $q^3-1,-1$                              | z of order dividing $q-1$     |
| Unitary A2 `[9,0..2]`                | $-(q^3+1),-1,-1$                        | z of order dividing $q^2-q+1$ |
| Nonsplit cubic-center A1 `[10,0..1]` | $-(q+1),-1$                             | z of order dividing $q^3+1$   |

The five ordered odd-q involution coefficients of $\theta(-1)$ are
$(q^3-1)(q+1),q^3-1,-(q+1),-1,-1$. All native unipotent coefficients
are also compared, retaining the distinct rational `3311` and `62`
labels. These checks do not add an unmarked external matrix-label match.

The shared class domain accepts native unipotent records, owned regular
points, certified marked type-A classes and the odd-q involution classes,
including the native simply connected A1³ comparison. Valid split-A2,
positive cubic-center A1 and nonsplit-center A1³ classes have empty
intersections. Other regular torus types, including Phi12, also miss.
Unsupported native labels, owners and uncertified centralizers throw.

At q=2 the divisor q−1 is one: **no character label in this family is
admissible**. Specialization rejects such a row even on a valid class
with an empty intersection. This differs from the proved zero of an
available row on a valid class. Cancellation is separate again: at q=3,
$N_-=56$ and $q^3=N_-/2-1$, so a primitive matching point and k=1 give
zero while retaining four distinct theta terms. The browser checks
exercise the mixed formula, this cancellation and the empty q=2 label
domain through the installed public API.

## The Phi3-squared toral family

`trialityPhi3SquaredToralCharacterExpression` supplies named ordinary row
`[12,0]`. Put N=q²+q+1. Both ordered character parameters k,l are modulo N;
for a chosen generator g of the norm-one subgroup of F\_(q³)×, the pairing is

$$
 \theta(g^A,g^B)=\exp(2\pi i(Ak+Bl)/N).
$$

The source weights in the default adjoint root frame are
u=(0,−1,0,−1) and v=(0,−1,0,1), as in the
[independent ordered A2 comparisons](#independent-ordered-a2-comparisons).
The constructor retains their actual original-X coordinates in both
isogenies and triality orientations. It selects the source torus by its
full order polynomial N², without relying on an enumeration index.

The Frobenius satisfies F_T²+F_T+I=0. The rows u,uF_T⁻¹,v,vF_T⁻¹ have
Smith factors (1,1,2,2) in the root lattice. Their relation quotient is
two copies of Z/N. The index-four inclusion induces an isomorphism on
finite character groups: its kernel and cokernel are killed by four,
whereas both groups have odd order N². The root-to-weight inclusion in
D4 also has 2-power index, so the same conclusion holds in the simply
connected lattice. No scalar lifts or extra multiplicities are introduced.

`normalizerActions` retains the 24 rational Weyl actions in X;
`normalizerParameters` gives their polynomial two-by-two actions on row
parameters (k,l), in the same order. Each action is certified to preserve
the source sublattice. The 23 `characterConditions` exclude every
nonidentity stabilizer modulo N in both coordinates. These are joint
conditions, stronger than requiring two nonzero residues.
`ambientCharacter([k,l])` pulls the pair back to X, and `specialize`
checks the complete original qF_T−I relation lattice. Deligne–Lusztig
orthogonality then gives the actual positive-degree irreducible R_T(theta),
of degree (q−1)²(q+1)²(q²−q+1)²(q⁴−q²+1), at every q on that domain.

The independent fixtures in
`test/fixtures/TrialityPhi3SquaredToralOracle.ts` use the three pinned [symbolic reference tables](#exact-sources-and-ordered-labels).
Those sources explicitly correct the sign of l in older CHEVIE copies:
twelve regular summands and four A2 summands had the wrong sign. Exact
tests compare the corrected 24 regular monomials, the eight A2 phases,
and every native unipotent coefficient, retaining both rational marks.
The implementation computes individual lattice transports and Green
values through the shared engine; no ordinary table is stored at runtime.

On split A2 classes `[4,0..2]` the eight terms have respective coefficients
(q−1)²(q+1), 1−q and 1 for identity, subregular and regular unipotence,
with the [explicitly marked phases](#independent-ordered-a2-comparisons).
Other supported nonidentity mixed strata, including the five odd-q
involution labels, have proved empty intersections. In particular an
odd-order N² torus cannot contain an involution. Regular classes on other
rational torus types also miss. Unknown labels, incompatible owners,
changed root patterns and uncertified centralizers remain errors; class
availability and character admissibility are checked even for a zero.
This evaluates supplied rows and classes rather than enumerating them.
The unmarked external generators still require a basis identification.

For example, construct a mixed class without selecting q, inspect its
joint theta arguments, then optionally specialize exactly:

```ts
import {
  Rational,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityJordanClass,
  trialityPhi3SquaredToralCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const z = symbolicElement('z', { fieldDegree: 3 });
const cl = trialityJordanClass(G, {
  torus: subspets(G, []),
  coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z)],
  centralizerRoots: [2, 10],
  characteristic: 2,
  label: '21',
});
const f = trialityPhi3SquaredToralCharacterExpression(G, { name: 'theta' }, cl);
console.log(f.normalizerActions.length, f.terms.length);
console.log(f.terms.every((term) => term.theta.argument.length === 2));
console.log(
  f
    .specialize({
      fieldSize: 2,
      character: [1, 1],
      eigenvalues: { z: new Rational(1, 7) },
    })
    .value.toString(),
);
```

```text
24 8
true
-1
```

## The Phi6-squared toral family

`trialityPhi6SquaredToralCharacterExpression` evaluates named ordinary row
`[13,0]`. The two ordered residues k,l are modulo M=q²−q+1. In a marked
Phi6 subgroup of F\_(q⁶)× with generator g, the source pairing is
θ(g^A,g^B)=exp(2πi(Ak+Bl)/M). The original-X weights remain
u=(0,−1,0,−1), v=(0,−1,0,1) in the default adjoint frame. Both isogenies
and both triality orientations retain their actual weights and Frobenius.

The source torus is selected by its full order M². It satisfies
F_T²−F_T+I=0, and u,uF_T⁻¹,v,vF_T⁻¹ have root-lattice Smith factors
(1,1,2,2). Their two Phi6 relation blocks have quotient (Z/M)². Since
M is odd, the index-four inclusion induces an isomorphism of finite
character groups by the same kernel-and-cokernel argument as
[the Phi3 certificate](#the-phi3-squared-toral-family). The D4
root-to-weight inclusion also has 2-power index. This proves that the
two residues supply the complete character domain in both lattices.

The shared certificate computes all 24 rational-normalizer actions in X
and in the ordered k,l coordinates, requiring integral preservation of
the source sublattice. The 23 joint `characterConditions` exclude every
nonidentity stabilizer. The resulting positive-degree R_T(θ) is an
irreducible by Deligne–Lusztig orthogonality, with degree
(q−1)²(q+1)²(q²+q+1)²(q⁴−q²+1). At q=2, M=3 and none of the nine
parameter pairs has trivial stabilizer in a group of order 24. This is
an empty **row domain**, independent of whether the supplied class exists.

Exact independent fixtures in `test/fixtures/TrialityPhi6SquaredToralOracle.ts`
retain the corrected k,l signs of the three pinned
[symbolic references](#exact-sources-and-ordered-labels). They check all
24 regular-class monomials with the two parameters independent. On the
unitary A2 classes `[9,0..2]`, each of eight theta terms has coefficient
−(q−1)(q+1)², q+1 or 1 for identity, subregular or regular unipotence.
The [ordered A2 comparison](#independent-ordered-a2-comparisons) fixes
the inverse-q transport and the eight formal phases. Native unipotent
columns retain both rational marks, including the two regular marks in
characteristic two. The original class conditions remain available
separately from the row domain and the value.

Other supported mixed strata have proved empty intersections. In
particular M² is odd, so all five odd-q involution labels are missed;
owned regular classes on other rational torus types are also missed.
Unsupported labels, owners or uncertified centralizers still throw.
This route evaluates supplied classes and rows; it does not enumerate
ordinary characters or claim unmarked external matrix-generator matches.

A mixed example through the installed public API is:

```ts
import {
  Coxeter,
  Rational,
  longestperm,
  q,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityJordanClass,
  trialityPhi6SquaredToralCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const W = new Coxeter(G.W.cartan);
const z = symbolicElement('z', {
  fieldDegree: 6,
  norm: symbolicConstant(1),
  normToDegree: 3,
});
const cl = trialityJordanClass(G, {
  torus: subspets(G, [], W.permtoword(longestperm(W))),
  coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z, 4)],
  centralizerRoots: [2, 10],
  characteristic: 0,
  label: '21',
});
const f = trialityPhi6SquaredToralCharacterExpression(G, { name: 'theta' }, cl);
console.log(f.publishedCharacter.join(','), f.terms.length);
console.log(f.terms.every((t) => t.coefficient.equals(q.add(1))));
console.log(
  f
    .specialize({
      fieldSize: 3,
      character: [1, 1],
      eigenvalues: { z: new Rational(1, 7) },
    })
    .value.toString(),
);
```

```text
13,0 8
true
4
```

## The nonsplit toral family

`trialityNonsplitToralCharacterExpression` evaluates the ordinary family
`[15,0]` on native unipotent classes, owned regular points and certified
marked Jordan classes in either triality orientation. The source torus has
rational split rank zero and the ambient group has rational split rank two.
Thus the positive-degree character is $R_T(\theta)$ for a regular parameter,
of degree $(q-1)^2(q^2+q+1)^2(q^2-q+1)(q^4-q^2+1)$.

The independent `[15,0]` fixtures in `test/fixtures/TrialityNonsplitToralOracle.ts`
use Deriziotis–Michler, Theorem 4.3 / Table 4.4, through the three pinned
[symbolic references](#exact-sources-and-ordered-labels). They retain `q`,
the two class parameters and the two character parameters symbolically.

Put $M=q^3+1$, $L=q+1$ and $R=q^2-q+1$. Choose $g$ of order $M$ in the kernel
of $N_{\mathbb F_{q^6}/\mathbb F_{q^3}}$ and set $h=g^R$, of order $L$.
For $a=g^A$, $b=h^B$, the ordered dual pairing is

$$
 \theta_{k,l}(a,b)=\exp\bigl(2\pi i(Ak/M+Bl/L)\bigr).
$$

The residues k modulo M and l modulo L vary independently, with the
generators calibrated together. In the default adjoint root frame the
primitive weights are u=(1,0,0,0) and v=(1,1,1,1), and the torus has the
full action $F_T=-F$. The corresponding original-X coordinates are

$$
 (a,a^{q^2},b/N_{\mathbb F_{q^6}/\mathbb F_{q^2}}(a),a^{-q});
$$

here the norm is $a^R$ on this subgroup since $a^{q^3}=a^{-1}$.
The twelve regular monomials check each coordinate with its own cyclic
modulus, including that norm map. They fix the symbolic source labels
relative to this marking, without assigning an external matrix generator.

### External marking for [15,0]

There is a useful independent **coordinate** identification for odd q.
Use [Himstedt, (3.1) and Tables A.4–5](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf#page=179)
with $x^M=y^L=1$. His $h_{15}$ is the product of simple coroots with
coordinates $(x,y,x^{-q},x^{q^2})$. In the default `3D4sc` frame the
order is $(x,x^{q^2},y,x^{-q})$. The orders $M,L$ in Tables A.4–5
fix the norm-one generators to use here. The zeta symbols printed
for this row in Table A.6 would have orders $q^3-1,q-1$ under his
Table 3.1, so we use the explicit equations of A.5.

Evaluating the arm root and the sum of the four simple roots gives the
two character coordinates $(x^2/y,x^R/y)$. Indeed their weights on
this simply connected lattice are $(2,0,-1,0)$ and $(1,1,-1,1)$.
On $x=g^I,y=h^J$ the resulting indices in the displayed pairing are

$$
 (A,B)=(2I-RJ,I-J)\pmod{(M,L)}.
$$

Equivalently, evaluation of the **individual** character on this
representative has phase $I(2k+Rl)/M-J(k+l)/L$. This relates its two
dual exponents to the coroot generators before taking any Weyl sum.
For the **ordinary row**, the same class is represented by
$(A,B)=((R-2)I,J)$. To see this, apply the normalizer reflections
$(A,B)\mapsto(A,A-B)$ and then $(A,B)\mapsto(-A+RB,B)$ to the latter
pair. They give the first displayed indices since $R\equiv3\pmod L$
and $M=RL$. The factor $R-2$ is a unit modulo M because it is 1 modulo L
and R is odd. The regression compares all twelve formal monomials with
these substitutions, retaining each denominator. This calculation
transports a specified coroot generator without selecting a generator
in an external matrix model.

#### Power maps at q=3

Here $(M,L,R)=(28,4,7)$. Write $t=h_{15}(g,h^2)$ in the **coroot**
convention, with $h=g^7$. Its two character coordinates have indices
$(16,3)$, equivalent to $(5,2)$. The three regular columns of
centralizer order 112 in CTblLib's `3D4(3)` are 55,56,57. **Choose**
$g$ so that t belongs to 55. This is possible since the cube map
cycles $55\to57\to56\to55$, and replacing g by its cube sends t to
its cube. In column order we therefore use $t,t^9,t^3$.

Put $P_j=\zeta_7^j+\zeta_7^{-j}$. The three rows of degree 345436
give the following exact block.

| CTblLib row | One dual representative $(k,l)$ | 55      | 56      | 57      |
| ----------- | ------------------------------- | ------- | ------- | ------- |
| 51          | (9,1)                           | $-2P_1$ | $-2P_2$ | $-2P_3$ |
| 52          | (1,1)                           | $-2P_3$ | $-2P_1$ | $-2P_2$ |
| 53          | (3,3)                           | $-2P_2$ | $-2P_3$ | $-2P_1$ |

The CTblLib entries for rows 52 and 53 are the third and second
Galois powers of row 51 on seventh roots. In the evaluator the
three chosen dual representatives give these three different rows.
For example $3(9,1)=(27,3)$ is equivalent to $(1,1)$ by inversion.
The three columns move together under powering. The table fixes this
**relative** correspondence. Replacing every point by its cube and
every character by its 19th power leaves every pairing unchanged
because $3\cdot19\equiv1\pmod{28}$. These tests cannot assign
column 55 to a particular unmarked field generator.

This choice also fixes the mixed columns without a second choice of
generator. The table below gives the semisimple part and the entry of
row 51 on the first column of each triple. Use the same powers 1,9,3
on the semisimple part and seventh roots across each triple.

| CTblLib columns | Class and native unipotent label | Semisimple part | z in the marked root chart | First entry |
| --------------- | -------------------------------- | --------------- | -------------------------- | ----------- |
| 34–36           | `[10,0]`, `11`                   | $t^2$           | $g^{10}$                   | $2P_2$      |
| 13–15           | `[9,0]`, `111`                   | $t^4$           | $g^8$                      | $-14P_3$    |
| 37–39           | `[9,1]`, `21`                    | $t^{20}$        | $g^{12}$                   | $-5P_1$     |
| 40–42           | `[9,2]`, `3`                     | $t^{20}$        | $g^{12}$                   | $P_1$       |
| 70–72           | `[10,1]`, `2`                    | $t^{10}$        | $g^{22}$                   | $-P_3$      |

Indeed 55 squares to 34, which squares to 13. Columns 37 and 40
cube to 13, and 70 cubes to 34. Cubing kills their unipotent parts
and has inverse exponent 5 on the order-seven and order-fourteen
parts. The centralizer orders 756 and 63 distinguish `21` and `3`.
For each power the test checks conjugacy to $(z,z^{q^2},1,z^{-q})$
under the rational normalizer, then evaluates the marked Jordan class.

There is also a generator-independent check. All three regular
columns have seventh power in column 7, the unique order-four class
of type `[7,0]` at q=3. Column 21 of type `[7,1]` cubes to 7.
Each of the three characters gives 52 and −2 respectively on these
two columns. Thus the series is visible there but its members
cannot be ordered from those two values.

### Character domain and mixed columns

As in the [split construction](#character-domain-and-normalizer), the
three signed arm translates and v give a unimodular root basis. Now
$u F_T^3=-u$ and $v F_T=-v$. In the quotient by $qF_T-I$ the two
inverse-Frobenius steps act by $q$ and $q^2$, giving the periods M and L.
The longest Weyl element acts trivially modulo the root lattice, so the
same central-isogeny argument applies to `3D4sc`. The evaluator retains
the original integral X lattice in both forms.

For example, $(a,b)\mapsto(a,N(a)/b)$ acts on character parameters by
$(k,l)\mapsto(k+Rl,-l)$. The twelve matrices in `normalizerParameters`
act on the right of $(k,l)$, reducing the outputs modulo M and L
respectively. A row corresponds to a free orbit. The eleven
`characterConditions` exclude all nonidentity stabilizers, and
`specialize` checks them in the full lattice.

The following mixed columns use the indicated source marks.

| Source columns | Marked chart and unipotent labels                        | Exact check                                                |
| -------------- | -------------------------------------------------------- | ---------------------------------------------------------- |
| `[7,0..1]`     | (1,1,z,1), N\_(Fq²/Fq)(z)=1; `11,11,11` and `2,2,2`      | Six ordered joint theta arguments; coefficients 1−q³ and 1 |
| `[9,0..2]`     | (z,z^(q²),1,z^(−q)), ord(z) divides R; `111`, `21`, `3`  | (z,1) and (z⁻¹,1); coefficients −(q−1)R, 1−2q, 1           |
| `[10,0..1]`    | Same negative chart, z of order dividing M; `11` and `2` | Six arguments including N(z)=z^R; coefficients 1−q and 1   |

The existing full root-pattern conditions distinguish these strata; field
membership alone does not select them. Positive-torus strata `[3,*]`,
`[4,*]` and `[5,*]` have empty intersections. Specialization still checks
the character and class conditions on such a zero expression. Unknown
native labels and uncertified centralizers raise errors.

The ordered native `3311(11)` and `3311(2)` columns use their existing
source u3/u4 identification: their respective `[15,0]` coefficients are
−(2q−1)(q²+q+1) and −2q³+q²−q+1. The fixtures check that order directly.
The five odd-q involution columns retain the established c2,0..4 marks;
this uniform row gives the same coefficient on c2,3 and c2,4 and cannot
independently distinguish that pair. The [unipotent rows](#unipotent-rows-and-regular-classes)
order both c2,3/c2,4 and the characteristic-two regular pair u6/u7.

For even q the reference character-sum rule gives
q(q−2)(q²+2)/12 admissible rows, so the `[15,0]` row domain is empty at
q=2. This differs from a valid row having value zero on a supplied class.

For a mixed `[7,1]` example, take a norm-one z and regular unipotence
on the three cycled factors. The six phases have exponents
$\pm l,\ \pm(k+l),\ \pm(k+2l)$ modulo L when z is h. At q=4 and
$(k,l)=(5,1)$ they give $\zeta_5+\zeta_5^{-1}-1$.

```ts
import {
  Coxeter,
  CyclotomicNumber,
  Rational,
  longestperm,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  trialityJordanClass,
  trialityNonsplitToralCharacterExpression,
} from 'tschevie';

const G = rootdatum('3D4');
const W = new Coxeter(G.W.cartan);
const one = symbolicConstant(1);
const z = symbolicElement('z', { fieldDegree: 2, norm: one });
const cl = trialityJordanClass(G, {
  torus: subspets(G, [], W.permtoword(longestperm(W))),
  coordinates: [one, one, z, one],
  centralizerRoots: [0, 1, 3],
  characteristic: 2,
  label: '2,2,2',
});
const f = trialityNonsplitToralCharacterExpression(G, { name: 'theta' }, cl);
console.log(f.publishedCharacter.join(','), f.terms.length);
const { value } = f.specialize({
  fieldSize: 4,
  character: [5, 1],
  eigenvalues: { z: new Rational(1, 5) },
});
const r = CyclotomicNumber.rootOfUnity(5);
console.log(value.equals(r.add(r.pow(-1)).sub(1)));
```

```text
15,0 6
true
```

## Remaining triality scope

**Ordinary values.** The [constructors above](#supported-rows-and-supplied-classes)
cover the seven regular toral and seven positive-rank nonunipotent series on
their stated inputs. The
[eight unipotent rows](#one-supplied-class-evaluator-for-unipotent-rows)
have one supplied-class entry point covering all 29 even-q and 33 odd-q
published column strata. Native rational labels, exceptional involution
phases and regular-point conditions retain their existing normalization.
Uncertified inputs retain their explicit guards.
For central extensions such as `3gpin8`, use
[`trialityCentralTransport`](central-descent.md#triality-with-a-central-torus)
with the derived formula and central coordinates in the returned frame.

**Class inputs.** The type-A bridge covers certified proper nonempty
connected-center centralizers and the native cyclic A1³ comparison. The
coupled involution stratum has its own bridge. Other disconnected-center
cases and uncertified Green returns raise an error. The A1³ comparison
keeps the simply connected lattices for ordinary values. It supplies no
additional generalized Springer or ICC metadata.

**Enumeration and labels.** The [symbolic selector](ordinary-selection.md#triality-and-central-tori)
generates these rows and columns on the simply connected factor. It uses
the same derived coordinates for all ambient lattices. Write $Q=q$ on the
split return and $Q=-q$ on the nonsplit return. In diagram order the three
fundamental weights on the arms take values $y,y^{Q^2},y^Q$. Write $c$
for the fixed weight and $N=1+Q+Q^2$. The fixed simple root vanishes
when $c^2=y^N$. The three cyclic families use the following charts.

| Centralizer roots | Order of the parameter group for $x$ | $y$       | $c$   |
| ----------------- | ------------------------------------ | --------- | ----- |
| A₁³               | $q\mp 1$                             | $x$       | $x^2$ |
| A₂                | $N$                                  | $x$       | $1$   |
| A₁                | $q^3\mp 1$                           | $x^{1+Q}$ | $x^N$ |

In the last chart the two powers are coprime, so all starts are retained.
Omit $x^N=1$ there to exclude the A₂ locus. In each family remove the
self-inverse elements and divide by inversion. On the A₂ locus the
adjoint arm coordinate is $x^2$.

For a rational torus $T$, each nonregular semisimple stratum contributes
its orbit count times the number of rational transporter cosets
$W/W(C)$ into $T$. Subtract these contributions once per stratum
from $|T|$ and divide by the rational normalizer quotient order.
This counts regular orbits because their stabilizers are trivial.
Duality preserves these counts by the rational central isogeny.
The derived totals on either side are $q^4+q^3+q^2+q+5$ in even
characteristic and one more in odd characteristic, in agreement with
the CTblLib counts for [q=2](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbltoc/data/3D4%282%29.html)
and [q=3](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbltoc/data/3D4%283%29.html).
The [external checks](#checked-marks-and-external-labels)
identify specific ATLAS words, rational marks and relative generator choices.
Other finite-table numberings and unmarked matrix generators still need an
independent correspondence.

See the [classical ordinary-character checklist](coverage.md#remaining-classical-ordinary-character-scope)
for the separate order-two twisted-D routes.
