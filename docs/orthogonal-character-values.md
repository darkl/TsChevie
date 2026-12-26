# Ordinary character values for special orthogonal groups

`orthogonalCharacterExpression` constructs exact values of ordinary
irreducibles on supplied rational Jordan classes, with q and the
determinant characters left formal. At even q, [odd SO uses its polar quotient](#odd-so-in-characteristic-two)
to evaluate arbitrary supplied classes and irreducibles in the symplectic domain.
[Even SO has its own characteristic-two class translation and verified ordinary routes](#even-so-in-characteristic-two).
For even-dimensional O, see [ordinary traces on the outer component](outer-orthogonal-traces.md).
[Orthogonal variants with a direct SO reduction](#orthogonal-variants-with-a-direct-so-reduction) retain these individual labels and add the certified scalar factors.
The odd-characteristic domain consists of the vector forms SO(2n+1), SO(2n)
and SO⁻(2n). It includes
all unipotent rows, nonfixed dual primaries and [spinor-norm twists](#spinor-norm-twists).
For two fixed dual spaces choose [two symplectic labels in odd SO](#choosing-both-dual-eigenspaces-in-odd-so)
or [an ordered constituent in even SO](#choosing-an-individual-even-so-constituent).
Even SO also supports [isolated negative planes](#isolated-negative-dual-planes). See the [local trace proof](#localizing-the-other-fourier-columns)
and the [SO₅ calibration](#fixing-the-two-so₅-labels).

## Coverage of supplied labels and classes

The public entry point accepts the following complete Jordan label types
for the native vector forms. Here $n\ge1$ in odd dimension and $n\ge2$
in even dimension. Field and dual-orbit conditions remain part of the
expression. Specialization checks them before evaluating even an empty
sum.

| Vector group and field                                      | Supplied irreducible label                                                                                                                           | Supplied rational class                                                                                                                                       |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Split $\mathrm{SO}_{2n+1}$, odd $q$                         | GL/unitary dual primaries and both fixed dual symplectic labels, including nonuniform rows and spinor twists                                         | GL/unitary primary partitions and the odd positive and even negative fixed-space labels, with their Witt and component marks                                  |
| Split $\mathrm{SO}_{2n+1}$, even $q$                        | All ordinary Sp labels, pulled back through the polar quotient                                                                                       | Every marked Sp Jordan parameter, with the additional polar radical recorded by `oddOrthogonalPolarClass`                                                     |
| $\mathrm{SO}_{2n}^{+}$ and $\mathrm{SO}_{2n}^{-}$, odd $q$  | GL/unitary dual primaries, fixed dual SO symbols, degenerate indices, and the required ordered constituent when both fixed symbols are nondegenerate | Both fixed-space Witt forms, rational unipotent marks and connected SO orientations, including simultaneous full-isometry fusion                              |
| $\mathrm{SO}_{2n}^{+}$ and $\mathrm{SO}_{2n}^{-}$, even $q$ | GL/unitary dual primaries and the single positive fixed dual SO symbol, including its nonuniform rows                                                | Native connected SO unipotent labels on the 1-space, their paired-block invariants and the connected orientations, with arbitrary nonfixed primary partitions |

These are evaluations of supplied labels. There is no field-size lower
bound in these routes. A zero-dimensional dual fixed space is omitted.
In odd characteristic a series with just the negative fixed space can
be selected by the spinor twist of the positive-core series. The free
dual characters still have to satisfy the stated full-orbit and
disjointness conditions. Selecting a connected-label stabilizer
constituent is independent of selecting an SO embedding orientation.

This is coverage in the supplied internal conventions. The
[classical scope and label checklist](coverage.md#remaining-classical-ordinary-character-scope)
records the remaining Spin, full outer GO and triality work, together
with external ordering and matrix-label correspondences.

Enumeration has a separate scope.

| Operation                                                 | Public coverage                                                                                                                              |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| List unipotent irreducible labels                         | `unipotentCharacters` lists the full native unipotent catalog in each form                                                                   |
| List arbitrary ordinary irreducibles at a numerical field | No ordinary-character enumerator is provided. Supply the dual factors, local unipotent indices and allowed character residues                |
| Select odd-characteristic rational class families         | `oddOrthogonalClassTypes` and `evenOrthogonalClassTypes` with `scope: 'all'` retain multiplicities, rational labels and existence conditions |
| Select characteristic-two even SO families                | `evenOrthogonalClassTypes` with `characteristic: 2, scope: 'all'` retains the native connected labels                                        |
| Select characteristic-two odd SO families                 | Select a symplectic class and use `oddOrthogonalPolarClass`. This is the finite-group isomorphism described below                            |
| Enumerate concrete eigenvalues for every class            | The symbolic catalogs describe families. Individual supplied eigenvalues are checked at specialization                                       |

The audit includes all eleven classes and all eleven irreducibles of
$\mathrm{SO}_5(2)$, higher-rank mixed polar examples, both SO₄
constituent orders, spinor twists, and complete small-rank
characteristic-two unipotent and Green tables. The D₁₆/D₁₇ public
regressions recover the signed cuspidal almost row by its exact
Fourier combination of individual ordinary rows. These pointwise
checks supplement the rank-general reductions proved below. They do
not enumerate every field and rank.

A supplied characteristic-two fixed-space column is evaluated directly
through the [reciprocal Green pairing](#evaluation-of-a-supplied-unipotent-column).
Thus the D₁₆ source comparison reaches the public ordinary evaluator.
The separate characteristic-two nonsplit `iccTable` restriction has
no role in this path. Tests disable both ICC and full-table construction
while evaluating the public expressions. The contribution budget
`maximumTerms` still bounds the expansion size. Large ranks and
unipotent supports can require substantial computation.

```ts
import { rootdatum, oddOrthogonalClassTypes, orthogonalCharacterExpression } from 'tschevie';

const G = rootdatum('so', 7);
const catalog = oddOrthogonalClassTypes(G, { scope: 'all' });
const info = catalog.classInfo({
  primary: [{ degree: 1, sign: 1, partition: [2, 1] }],
  plusOne: { rank: 0 },
});
const formula = orthogonalCharacterExpression(
  G,
  {
    factors: [{ degree: 1, sign: 1, partition: [3], character: 'eta' }],
  },
  info.parameter,
);
console.log(formula.degree.toString());
console.log(
  formula.terms
    .map((t) => t.coefficient.toString())
    .sort()
    .join(', '),
);
console.log(formula.characterCoordinates[0].modulus.toString());
```

```text
q^6 + q^5 + q^4 + 2q^3 + q^2 + q + 1
1, 1, q + 1, q + 1
q - 1
```

The four formal arguments are eta(x³), eta(x), eta(x⁻¹), eta(x⁻³).
The coefficients of the middle two are q+1. Each term exposes its
`coefficient` and typed `theta.argument`. Constructing the formula
does not select a field or a character exponent.

## Orthogonal variants with a direct SO reduction

`orthogonalVariantCharacterExpression` transports the supplied SO label
and class through a certified finite-group isomorphism. The output keeps
the original datum in `group` and `coset`, the delegated SO formula in
`source`, and the root identification in `transport`.

| Input form                                      | Field  | Supplied data                                                                          |
| ----------------------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| Odd O                                           | Odd q  | An SO row, its value ±1 on −I, an SO class and the scalar ±1                           |
| Odd GO                                          | Odd q  | An SO row, an independent character σ of the scalar group, and g=ch with h in SO       |
| Spin and adjoint B/D, compatible half-spin D    | Even q | Individual SO character and rational class labels in the certified pinned root frame   |
| Connected central extensions of these B/D forms | Even q | The same SO labels and one scalar character for each split connected central direction |

O and GO are supplied as `{ kind: 'o' | 'go', specialOrthogonal: S }`.
Their scalar parameter is the actual scalar c, including its sign.
The connected routes take the original `RootDatum` or `RootDatumCoset`.
They support split and compatible order-two Frobenius actions. A compatible
D₄ half-spin involution may require another fork, displayed in
`transport.rootOrder`. The SO indices and rational marks are interpreted
in that fork, including connected orientations. They are not automatically
the numerical indices in a separate native half-spin character catalog.

For connected centers, `transport.centralCocharacters` is the primitive
basis of the original connected center. The scalar list uses that basis.
It has one entry for CSO or standard GSpin and two for even CHEVIE gpin.
The scalar character coordinates follow the SO determinant coordinates,
each with modulus q−1. This also specifies a trivial scalar character
by choosing exponent zero at specialization.

For example, extend the cuspidal SO₅ row with value −1 on the O₅
central element −I.

```ts
import {
  rootdatum,
  q,
  RationalLaurentPolynomial,
  symbolicConstant,
  unipotentCharacters,
  oddOrthogonalClassTypes,
  orthogonalVariantCharacterExpression,
} from 'tschevie';

const S = rootdatum('so', 5);
const row = unipotentCharacters(S).characters.findIndex((c) => c.name === 'B2');
const mark = oddOrthogonalClassTypes(S, { scope: 'all' }).classInfo({
  primary: [],
  plusOne: { rank: 0 },
  minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
}).parameter;
const f = orthogonalVariantCharacterExpression(
  { kind: 'o', specialOrthogonal: S },
  { orthogonal: { factors: [], residual: { rank: 2, characterIndex: row } }, centralSign: -1 },
  { orthogonal: mark, scalars: [symbolicConstant(-1)] },
);
console.log(new RationalLaurentPolynomial(q.sub(1), 2).equals(f.terms[0].coefficient));
console.log(f.specialize({ fieldSize: 7, eigenvalues: {} }).value.toString());
```

```text
true
-3
```

The coefficient is (q−1)/2 and its separate scalar phase is −1. On
the other rational mark `2,2(2)` the coefficient is −(q+1)/2.
Both labels survive the transport. For GO replace the central sign
with `scalarCharacters: ['sigma']` and supply a base-field symbolic
scalar. Each formal theta argument then has that scalar as its last
coordinate. The SO spinor twist remains a separate prescribed power.

### Why these transports preserve individual values

The following are elementary deductions from the group decompositions,
rather than new local character formulas. The reductive structure input
is the almost-direct product of the connected center and the derived
group, and the description of the simply connected center by P/Q.
See Milne, [Algebraic Groups, version 2.00](https://www.jmilne.org/math/CourseNotes/iAG200.pdf),
Theorem 22.125, Remark 22.128 and §27.35.

**Odd-dimensional scalar decomposition.** Let d=2n+1, let q be odd, and
let Q be a nondegenerate quadratic form. For g in O(Q), put
c=det(g) and h=c⁻¹g. Then c²=1, det(h)=c⁻ᵈdet(g)=1 and h preserves Q.
This decomposition is unique since the only scalar in SO(Q) satisfies
c²=cᵈ=1 and hence c=1. Thus O(Q)=SO(Q)×{±I}.

For g in GO(Q) with multiplier μ, determinants give det(g)²=μᵈ.
Set c=det(g)μ⁻ⁿ. Then c²=μ, and h=c⁻¹g preserves Q and has
det(h)=det(g)/(cμⁿ)=1. Both c and h are defined over the base field.
Uniqueness follows by the same scalar-intersection argument. Consequently

$$
\operatorname{GO}_{2n+1}(q)\simeq
\mathbb F_q^\times\times\operatorname{SO}_{2n+1}(q),
\qquad
(\sigma\otimes\chi)(ch)=\sigma(c)\chi(h).
$$

The irreducibles of a direct product are the exterior tensor products.
Scalar conjugation is trivial, so the SO rational class label does not
fuse. This proves the O and GO rules for every irreducible and supplied
class accepted by the SO source, at every odd q. It also shows why σ
is a character of c, rather than a character of μ=c².

**Characteristic-two isogenies.** Let H be a connected semisimple form
of type B or D, with the same pinned Frobenius as a vector SO source.
At rank two of type D use A₁×A₁, and at rank three use A₃.
There is a common simply connected cover. Its center has character
group of order 2 in type B, of order 4 in type D, and of order 4
in these low-rank boundaries. The kernels of both covering maps
therefore have 2-power order and are diagonalizable group schemes.

In characteristic two, a finite diagonalizable group of 2-power order
has only the identity as a geometric point, since x^(2^r)=1 implies
x=1. Each covering map consequently gives a bijection on geometric
points. The unique lift of an F-fixed point is F-fixed, because its
Frobenius image is another lift. Both maps are therefore isomorphisms
of finite fixed-point groups. This argument includes the full adjoint
fixed-point group. It gives the same individual irreducibles and the
same rational conjugacy classes in both directions. Semisimple and
unipotent parts are preserved by group homomorphisms. No averaging
over components or connected orientations occurs.

The certificate orders paired simple roots, checks their Cartan
pairings, and verifies

$$
F_{\mathrm{SO}}A=AF_H,
$$

where A is `transport.rootPullback`. Both sides use character rows.
For nonsplit forms the selected fork interchanges the two D ends.
Thus the preceding finite-group argument applies with the full
Frobenius, including after an integral ambient basis change.

**Connected scalar extensions.** Write Z for the connected center of
a connected reductive B/D form G. Multiplication
Z×G_sc → G is a surjective central isogeny. Its kernel embeds into the
center of G_sc, so it again has 2-power order. The same unique-lift
argument gives G^F ≅ Z^F×G_sc^F in characteristic two. When F fixes the
displayed primitive central cocharacters, Z^F ≅ (F_q^×)^dim(Z).
Replacing G_sc^F by the certified SO source proves the independent
scalar factors and their character phases. It also proves that the
common connected center is counted once. A nonsplit action on Z
requires another scalar presentation and is rejected by this adapter.
The native twisted CHEVIE gpin datum has such a nonsplit center, whereas
the standard twisted GSpin datum has a split connected center.

### Boundary of this reduction

At odd q, [full adjoint PSO](orthogonal-similitudes.md#projective-orthogonal-values-at-odd-q)
uses scalar-trivial GSO characters, including nonsquare multipliers.
The rational image of SO uses its own order-two scalar condition and
individual SO labels. The connected quotient adds no new local trace.
Odd-characteristic Spin and half-spin rows with nontrivial covering-center
action require additional character data. Restrictions to their rational
images can also require new Clifford constituent traces.

The [outer-component evaluator](outer-orthogonal-traces.md) takes
a separate extension choice for even-dimensional O. It covers both
Witt forms in both characteristics, including the
[ordered matrix at even q](outer-orthogonal-traces.md#ordered-extensions-in-characteristic-two).
For Dickson-odd classes, the [outer catalog](even-outer-classes.md)
constructs and recognizes marked Jordan families in O, GO and PGO.
[Even-dimensional GO and GSO](orthogonal-similitudes.md) use scalar transport
for every multiplier at even q and for the square-multiplier subgroup
at odd q, retaining the SO/O markings and central-character conditions.
For odd q use [full GSO](orthogonal-similitudes.md#full-connected-gso-at-odd-q)
on either multiplier class, or the [outer GO traces](orthogonal-similitudes.md#nonsquare-outer-go)
on the nonsquare coset within their stated scope. Triality Frobenius and
nonsplit central tori require further character and class transport.

## Odd SO in characteristic two

At every $q=2^f$, the action of $\mathrm{SO}_{2n+1}(q)$ on the quotient
by the polar radical gives an isomorphism with $\mathrm{Sp}_{2n}(q)$.
Use `oddOrthogonalPolarClass` to mark a supplied rational class and
pass its `parameter` to `orthogonalCharacterExpression` with a
`OddOrthogonalPolarCharacter`. The construction keeps q symbolic.

```ts
import {
  rootdatum,
  symbolicConstant,
  symbolicElement,
  oddOrthogonalPolarClass,
  orthogonalCharacterExpression,
} from 'tschevie';
import type { OddOrthogonalPolarCharacter } from 'tschevie';

const G = rootdatum('so', 5);
const info = oddOrthogonalPolarClass(G, {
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
});
const character: OddOrthogonalPolarCharacter = {
  characteristic: 2,
  residual: { rank: 1, characterIndex: 1 },
  factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
};
const f = orthogonalCharacterExpression(G, character, info.parameter);
console.log(info.oneEigenspace.partition.join(','));
console.log(f.degree.toString());
console.log(f.terms.map((t) => t.coefficient.toString()).join(', '));
console.log(f.characterCoordinates[0].modulus.toString());
```

```text
2,1
q^3 - q^2 + q - 1
-1, -1, -1
q + 1
```

The three arguments are $\eta(1),\eta(a),\eta(a^{-1})$.
The exact value is $-1-\eta(a)-\eta(a^{-1})$ under the separate class
and character conditions. The class's natural 1-eigenspace has partition
(2,1). Its quotient has partition (2), with rational Sp label `2`.
The other two eigenvalues are $a,a^{-1}$.

**Class and character translation.** Supply the complete quotient parameter
used by the [symplectic evaluator](unipotent-mixed-values.md#even-characteristic-ordinary-characters).
Its multiplier must be one. Every nonfixed reciprocal Frobenius orbit
keeps its element, field and norm constraints and its GL/unitary Jordan
partition. The only self-dual eigenvalue is 1. On that space keep the
exact characteristic-two Sp label, geometric support and component
representative. This is the same label convention already used by
`unipotentClasses(rootdatum('so',2*r+1),2)`. Its stored
`partition` is the symplectic quotient partition. The adapter exposes
both that partition and the natural odd partition in `oneEigenspace`.
With no quotient 1-eigenspace, the natural space is just the radical line.

The character label means pullback of the named ordinary Sp irreducible.
Keep the residual index in `unipotentCharacters(rootdatum('sp',2*r))`.
The odd SO catalog has the same symbol and partition ordering.
The type-A factors keep their partitions, signed degrees and determinant
characters, with moduli $q^d-1$ or $q^d+1$. No additional constituent,
spinor sign or multiplier character is selected. The result retains the
original SO datum and explicit identity coset, while `polarClass.quotientGroup`
records the canonical Sp datum used for computation.

**Proof of the transport.** The finite isomorphism is standard, for example
[Nagy–Smaldore, §1.2 and Appendix A](https://alco.centre-mersenne.org/articles/10.5802/alco.470/).
Here is its explicit construction and the Jordan-data consequence.
Choose a nonsingular quadratic form on V of dimension $2n+1$ over
$\mathbb F_q$. Its polar form has a one-dimensional radical R on which
the quadratic form is nonzero. Scale a generator r so $Q(r)=1$.
Every isometry fixes r since its scalar on R has square one. On
$W=V/R$ it induces a symplectic isometry.

Choose a linear complement and write $Q(cr+w)=c^2+Q_0(w)$.
For any symplectic isometry A of W, the function
$Q_0(Aw)+Q_0(w)$ has zero polar form. There is a unique linear
functional $f_A$ with

$$
 f_A(w)^2=Q_0(Aw)+Q_0(w).
$$

Indeed squaring is bijective on the finite field, and taking square
roots of this identity proves additivity and scalar linearity.
The unique isometric lift of A is

$$
 \widehat A(cr+w)=(c+f_A(w))r+Aw .
$$

It has determinant $\det A=1$. Uniqueness proves that the lift
preserves products and inverts the quotient map on rational points.
It therefore identifies conjugacy classes, centralizer groups and
individual irreducible representations by pullback.

For the natural Jordan data put $N=A-I$. If $w\in\ker N$, then
$f_A(w)=0$. Therefore $f_A=\ell\circ N$ for some linear functional
$\ell$ on W, obtained first on $\operatorname{im}N$ and extended
linearly. Relative to the complement $w\mapsto\ell(w)r+w$, the lift
acts as $1\oplus A$. Consequently its natural Jordan form adds
exactly one size-one block at eigenvalue 1, and preserves all
nonfixed blocks. This choice of complement may depend on A.
It imposes no condition on q.

Take a standard torus with coordinates $x_i,x_i^{-1}$ on W.
Its lift is diagonal with the additional fixed radical line.
The torus eigenvalues and their Frobenius transports are unchanged.
Thus the determinant characters use the original x coordinates.
For every ordinary Sp row $\chi$ and supplied quotient class g,
the transported row has value $\chi(g)$, including each nonuniform
contribution and its rational component mark. This proves equality
of the symbolic terms and degrees under all the conditions of the
symplectic evaluator, for every power of two. The argument requires
no large-field comparison or new character-sheaf phase.

The tests verify the construction on all 720 matrices of Sp₄(2), on
every vector and on multiplication by all symplectic transvections.
They check the extra size-one block through all kernels of powers
of $A-I$. Symbolic tests retain every formal determinant argument.
The independent GAP3 fixture covers all eleven SO₅(2) classes and
irreducibles. A higher-rank fixture identifies 18 SO₇(2) ordinary rows
on five unipotent classes and then checks their six mixed values.
The distinct labels `4(11)` and `4(2)` retain different values
despite the same natural partition (4,1).

## Even SO in characteristic two

Use `evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' })`
for the connected vector groups SO(2n) and SO⁻(2n). The catalog is lazy
and q-free. `classInfo` retains the original lattice, total Frobenius,
Witt form, natural partition, paired-block invariant and exact rational
unipotent label. `specialize(q)` streams the families available at a
power of two, and `classCount(q)` counts them without constructing
Green or ICC factors. The field-aware nonsplit unipotent getters
`rationalClassesAt`, `rationalClassNamesAt` and `springerSeriesAt`
now use the same connected labels.

There is one self-dual eigenvalue, 1; `minusOne` is invalid.
On its even-dimensional space select `plusOne: { rank, form,
unipotentLabel }`. Omitting the label selects identity. On each
nonfixed primary retain its signed degree and Jordan partition.
The product of the block Witt signs must equal the ambient form.
Availability conditions use the characteristic-two trace pools
y=x+1/x and remain separate from a zero character value.

The label `2222` and the two labels `(2222)+`, `(2222)-`
are three split SO₈ classes with natural partition (2,2,2,2).
The last two form one full-isometry orbit, with SO orientations
`even` and `odd`. Their `orthogonalName` agrees, while their
connected labels remain distinct. SO₈⁻ retains only `2222`
of these three. With no fixed space, supply one of the two
SO orientations explicitly. The local connected labels and paired-block
invariant come from the existing unipotent providers; they are not
reconstructed from the natural partition.
The classification input is [Gonshaw–Liebeck–O'Brien, Theorem 3.1
and Proposition 3.2](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf).

### Why the connected labels survive

Let g=su be in connected SO(V) over an even field. Over the algebraic
closure, decompose V into its 1-eigenspace V₁ and its nonfixed
reciprocal eigenspaces. An isometry commuting with s preserves this
decomposition. On a reciprocal pair its action has the form
A⊕A⁻ᵗ and hence lies in a connected GL group. Rational Frobenius
orbits give GL or unitary groups over the appropriate return fields.
The only possible disconnected factor of the full isometry centralizer
is O(V₁). Its nonidentity component has nonzero Dickson invariant,
while every GL factor has zero invariant. Intersecting with connected
SO(V) therefore gives

$$
 C_{\mathrm{SO}(V)}(s)=\mathrm{SO}(V_1)
       \times\prod_\Gamma H_\Gamma,\qquad
 H_\Gamma=\mathrm{GL}_{m_\Gamma}(q^{d_\Gamma})
          \text{ or }\mathrm U_{m_\Gamma}(q^{d_\Gamma})
$$

on rational points. In particular this semisimple centralizer is
connected. There is no second fixed space whose component can
compensate an orientation reversal on V₁. Conjugating u inside this
centralizer retains its connected SO(V₁) label and its rational GL/U
partitions. Its full centralizer order is the product of these local
unipotent centralizer orders.

If V₁ is absent, the full-isometry centralizer of s is already
contained in SO. Its isometry orbit consequently splits into the two
SO orientations, since SO has index two in O on rational points.
If V₁ is present, the index-two orbit-stabilizer criterion reduces
the splitting question for g to the connected splitting question
for u₁ in O(V₁). This proves the catalog translation from the
published unipotent classification. The argument also proves the
absence of a component-fusion factor in its class multiplicity.

Green evaluation allocates the actual torus cycles to these factors.
The signed-permutation inversion parity is its Dickson invariant:
permuting hyperbolic pairs lies in the connected GL subgroup, whereas
exchanging one member with its dual represents the other component.
It selects the direct or reversed local SO Green column, retaining
the chosen connected label. GL/U blocks use their existing Green
provider with q replaced by q^d. This proves the matching rule
without reusing the odd-characteristic two-fixed-space component sum.

### Ordinary values currently enabled

Pass an `EvenOrthogonalCharacteristicTwoCharacter` with
`characteristic: 2` to `orthogonalCharacterExpression`.
Type-A factors keep their determinant characters of modulus
q^d−sign; the residual index is in the native SO unipotent catalog.
The residual Witt form must match its dual embedding. An orientation
marks the two even-SO embeddings. Negative dual eigenspaces,
spinor twists and odd-characteristic constituent selectors are invalid.

The evaluator combines the oriented torus projection with
[nonuniform localization](#nonuniform-localization-at-every-even-q)
by signed restriction on actual symbols. Its inputs are the GL/U
Green rows and the rational unipotent column on the fixed space.
The construction works at every even q, including nonsplit fixed factors
of arbitrary rank. On pure unipotent classes the unipotent series
uses a native rational column directly.

```ts
import { rootdatum, evenOrthogonalClassTypes, orthogonalCharacterExpression } from 'tschevie';
import type { EvenOrthogonalCharacteristicTwoCharacter } from 'tschevie';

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
console.log(f.terms.length);
console.log(f.terms.map((t) => t.coefficient.toString()).join(', '));
```

```text
3
-1, -1, -1
```

Here x₁ is a norm-one variable with x₁≠1. The three terms give
−η(1)−η(x₁²)−η(x₁⁻²); each θ argument is a typed expression tree.
The determinant-one term is required. Indeed the U₂ trivial row is half
the sum of its two torus rows. The ambient tori have signed cycles
(−1,−1,+1) and (+2,+1). On this regular U₂-unipotent class all local
Green values are one. The first torus has four points with determinant
arguments x₁²,1,1,x₁⁻²; the second has two with arguments x₁²,x₁⁻².
Multiplying their half-sum by ε_G ε_L=−1 gives the displayed expression.
This derivation keeps the two rational torus embeddings and the formal
character unchanged. At q=2 the degree is 35,
the mixed element has order 6 and centralizer order 6, and a nontrivial
η gives zero. These uniquely select A₈ ordinary row 9 and column 10
in the pinned GAP table. This is a numerical control of the symbolic
expression, not a numerical construction of it.

Independent counts for SO₄±, SO₆± and SO₈± at q=2 are
9/5, 14/20 and 53/39. Complete class-size sums give the corresponding
group orders. Both SO₈ unipotent bases are checked against every
existing actual unipotent row. The packed-browser test exercises
class selection, separate SO orientations and the ordinary formula.

### Nonuniform localization at every even q

Write $D_r^\delta$ for the connected vector group of rank $r$ and
Witt sign $\delta$. In this section $q=2^a$, $a\geq1$. We give a
reduction to **actual local unipotent values**. It applies to both Witt
forms and does not require a new comparison between character sheaves
on different ranks.

**Inputs.** The same eigenspace argument as on the element side
applies to the vector dual. In characteristic two the only self-reciprocal
eigenvalue is 1. Centralizing the torus which scales each chosen
nonfixed eigenspace against its dual gives the full connected dual
centralizer. Thus it is a rational Levi. Use the signed Lusztig
induction theorem of Digne–Michel (1991), Theorem 13.25, as in the
[general reduction](#reduction-and-proof). Expand every GL/U row in
the rational torus basis, keeping its determinant character. It remains
to evaluate

$$
 R_{T\times M}^{G}(\theta\boxtimes v)(su),
 \qquad M=D_r^\xi .
$$

Here $T$ is the product of the selected signed cycles and $v$ is the
nonuniform part of the chosen unipotent row in $M$. The original
induction sign $\epsilon_G\epsilon_L$ and the GL/U expansion coefficients
multiply the answer once. The torus projection of the row is already
evaluated by the oriented torus formula above.

**Coordinates.** In each Lusztig family let $S$ have almost characters
as rows and actual unipotent characters as columns. These are real
orthogonal matrices. The principal **almost** series spans the uniform
unipotent subspace by the Weyl coset character transform. See Lusztig,
_Characters of Reductive Groups over a Finite Field_, §§4.23–4.24,
and [Geck, §§2.1 and 3.8](https://arxiv.org/pdf/2403.02434v2#page=10).
Writing $N$ for the other rows, the correction to the actual row $j$
is $v=N^{\mathsf t}N e_j$. This also works in a nonsymmetric family.
In split D, degenerate symbols are singleton uniform families and the
graph automorphism induced by a full isometry fixes the other symbols.
In twisted D the actual symbols all have defect $2\bmod4$ and are
fixed. Thus $v$ is graph invariant, including for the vector
involution of $D_4$. Any distinction between the degenerate rows
stays in the uniform term.

**Signed restriction.** Let $B_c$ be Lusztig restriction for a signed
cycle $c$ with trivial torus character, deleting its torus factor
after restriction. Rows index the smaller group, columns the larger.
On actual symbols, use [Asai's rule in Lübeck–Malle, Theorem 3.2](https://arxiv.org/pdf/1508.01627v4#page=7).
A symbol with equal rows denotes the **sum** of its two characters.
For each choice of row $X$, other row $Y$ and $x\in X$, put
$y=x-d\geq0$ for length $d$. Sum the following moves, omitting a move
if the destination already contains $y$.

| Cycle | Destination of $y$ after deleting $x$ | Exponent of $-1$                      | Smaller Witt sign |
| ----- | ------------------------------------- | ------------------------------------- | ----------------- |
| $+d$  | $X$                                   | $\#\{t\in X:y<t<x\}$                  | unchanged         |
| $-d$  | $Y$                                   | $1+\#\{t\in X:t<x\}+\#\{t\in Y:t<y\}$ | reversed          |

The leading 1 in the second exponent is the type D sign. For a list
$\sigma$, $B_\sigma$ applies the restrictions successively. By
transitivity this is the restriction for the product of the slots.

For clarity about the range, [Malle's proof, Theorem 1](https://agag-malle.math.rptu.de/~malle/download/asai.pdf)
covers all negative lengths and odd positive lengths. Here is also
the positive-length argument for the graph-invariant subspace used
here, including even $d$. In the only nonzero cases below the
remaining rank is at least four. Factor restriction through the
rational parabolic Levi $\mathrm{GL}_d\times D_{r-d}^\xi$.
By the Howlett–Lehrer comparison and the symbol labeling in §3 of
that proof, each nonzero-defect series restricts by the relative
Weyl inclusion $S_d\times W(B_{m-d})\subset W(B_m)$, with $m$
the rank above the cuspidal source. If $m<d$ it contributes zero.
Restriction to the cyclic torus in $\mathrm{GL}_d$ then contracts
the first character with a $d$-cycle. In the induced model of a
signed-permutation representation labeled by a bipartition, the
basis of summands is indexed by the subset assigned to the first
alphabet. A summand contributing to this trace assigns the entire
cycle to one alphabet, since the subset must be invariant. Each
choice therefore gives the symmetric-group rim-hook rule on that
alphabet, with the unchanged representation on the other. In beta
sets these are exactly the moves in the first row of the table.
For defect zero use the split principal series and restrict the
signed-permutation representation to the even subgroup. This gives
one nondegenerate character or the sum of the degenerate pair.
Restriction further to $S_d\times W(D_{m-d})$ commutes with the
same trace, giving the stated convention also in this case.

**The contribution at a position.** Put
$H=C_G(s)=D_f^\delta\times\prod_i A_i(m_i)$, where $A_i(m)$ is
$\mathrm{GL}_m(q^{d_i})$ or $\mathrm U_m(q^{d_i})$ with sign
$e_i=+1$ or $-1$. Let $\pi_i$ be the class partition there.
Place the marked torus slots of $T$ on the primary spaces. A slot
placed on $A_i$ has absolute length $d_i b$ and sign $e_i^b$.
Record its relative length $b$ in $\sigma_i$. Slots on the fixed
space retain their signed lengths in $\sigma_0$. Write
$\ell_i=m_i-|\sigma_i|$ and $k=f-|\sigma_0|$, using the sum of
lengths without signs. The unused part of $s$ in $M$ has centralizer

$$
 K=D_k^\gamma\times\prod_i A_i(\ell_i),\qquad
 \gamma=\delta\prod_{c\in\sigma_0}\operatorname{sign}(c)
       =\xi\prod_i e_i^{\ell_i}.
$$

A rank-zero orthogonal factor means the trivial group. For
$\lambda_i\vdash\ell_i$ let $\widehat\lambda_i$ replace each part
$b$ by the signed slot $(d_i b,e_i^b)$. Put
$z_\lambda=\prod_b b^{m_b(\lambda)}m_b(\lambda)!$.
Let $E_{u_1}$ be the evaluation column of actual unipotent characters
at the supplied rational fixed-space label, projected onto the
graph-invariant subspace. Write $Q^i_\nu(\pi_i)$ for the ordinary
GL/U Green row on $A_i(m_i)$ at field size $q^{d_i}$, with its
own Frobenius and the Deligne–Lusztig sign.

For $k<4$ the correction is zero. Otherwise the contribution to the
displayed induction from this torus point $t$ is

$$
 \theta(t)\sum_{\lambda_i\vdash\ell_i}
 \left\langle B_{\bigsqcup_i\widehat\lambda_i}v,\,
                 B_{\sigma_0}E_{u_1}\right\rangle_{D_k^\gamma}
 \prod_i\frac{Q^i_{\sigma_i\cup\lambda_i}(\pi_i)}{z_{\lambda_i}}.
$$

The pairing is the ordinary real character pairing. A degenerate
sum has squared norm two. Accordingly its coefficient in $E_{u_1}$
is the average of the two actual entries. The empty partition has
weight one. One sums over the distinct marked torus points, keeping
all allowed Frobenius phases in $\theta(t)$.

**Proof.** Apply [Malle–Rotilio, Theorem 2.1](https://arxiv.org/pdf/2003.14231#page=2)
to $L'=T\times M$. Group the conjugating elements into
$H^F,L'^F$ double cosets. For a position with centralizer $K'$ in
the transported Levi, its orbit size $|H^F||L'^F|/|K'^F|$ cancels
the prefactor. Each position gives one local induction from $K'$
to $H$, evaluated at $u$. Here $K'$ is the assigned tori times $K$.

To count the positions, use the equivalent description as rational
$L'$-classes of conjugates of $s$ in $L'$. A marked point fixes the
torus components, and the remaining multiplicities and Witt form
determine the full-isometry orbit in $M$. For $k>0$ an isometry of
nonzero Dickson invariant on the residual fixed space belongs to the
centralizer, so the conjugator can be chosen in connected SO. The
same adjustment is possible in $G$. Connectedness of both centralizers
and Lang's theorem give a single rational position. In particular
there is no choice of a numbered copy among identical primary spaces.
Changing the residual frame acts by the graph automorphism, which
fixes $v$. When $k=0$, either orientation can be considered separately
in the vanishing argument below.

Write $s_0$ for the residual semisimple element. On $K$-unipotents
$w$, [Schewe's formula as stated by Geck, §2.4](https://arxiv.org/pdf/2403.02434v2#page=4)
gives

$$
 v(s_0 w)=({}^*R_K^M v)(s_0 w)=({}^*R_K^M v)(w).
$$

For $K=M$ the first equality is immediate. The second uses preservation
of the unipotent series and trivial central character of each
unipotent row on $K$. Only these values are needed in the local
induction formula. By adjointness and transitivity the restriction is
orthogonal to every torus row of $K$. When $k<4$ all its unipotent
characters are uniform, giving zero even if the position splits.
For $k\geq4$ the restriction is graph invariant on $D_k^\gamma$,
since an outer isometry supported there commutes with $s_0$.

Expand the $A_i(\ell_i)$ parts in their trivial-character torus
rows. These form an orthogonal basis of their unipotent characters
with squared norms $z_{\lambda_i}$. Pairing against the product
of these rows amounts by adjunction and transitivity to
$B_{\bigsqcup_i\widehat\lambda_i}v$. Indeed the $d_i$-step return
acts directly or by inverse transpose on the chosen half, so a
relative $b$-cycle has exactly the indicated absolute length and sign.
Inducing in $H$ joins the assigned and residual cycles on each
$A_i$, giving the indicated Green values. On the fixed space one
induces with the trivial characters of $\sigma_0$. The induced row
is graph invariant by equivariance under an outer isometry supported
on the remaining $D_k^\gamma$. Evaluation is consequently the
displayed pairing by adjunction. This proves the formula. At $u_1=1$
the correction vanishes as well. The identity indicator is uniform
and its Lusztig restriction is uniform by the torus case of the
[Mackey formula](https://arxiv.org/pdf/1003.4922#page=1), so that
the pairing is zero. The classical groups here satisfy the full
Mackey hypothesis even at $q=2$.

### Preferred extensions and the local input

For an individual normalized almost row, take
$v=S_M^{\mathsf t} e_j$ with $j$ outside the principal almost series.
If $B$ is a restriction from $X$ to $Y$ on actual orthonormal bases,
its matrix on almost characters is

$$
 S_Y B S_X^{\mathsf t}.
$$

For a graph-invariant linear combination the same identity holds by
expanding degenerate sums first. This is the explicit transport of
the preferred extensions. The twisted D convention puts the least
unpaired beta entry in the second row of a defect-zero symbol,
extending to the signed permutation group and evaluating on the odd
coset. The actual defects are $2\bmod4$, the almost defects $4j$.
For $j>0$ the relative group is split $B_{r-4j^2}$. In the catalog
the ordered almost rows interchange the two beta sets for odd $j$.
In relative rank one the catalog lists the $A_1$ order and the value
solver restores the $B_1$ bipartition order once. See the
[preferred coset convention](harish-chandra.md) and the
[unipotent comparison certificates](even-twisted-d-normalization.md).
The transpose in the formula follows from orthogonality, with no
symmetry assumption on $S$. A signed permutation of intermediate
almost rows cancels with its inverse at the next change of basis.
The same cancellation in $N^{\mathsf t}N$ shows that **no additional
mixed comparison scalar** is needed. A change to the local actual
unipotent column, in contrast, can change the answer.

This calculation is a deduction from the cited character identities
for **every** even $q$. It leaves the local table normalization as
an explicit input. For split local D the library uses its existing
rank-general values. For twisted local D the
[ordered comparison](even-twisted-d-normalization.md#all-cuspidal-sources)
gives the sign $(-1)^{j-1}$ at every source of rank $4j^2$ and
through its relative series. In split SO₂₀ the row
`D4:6.`, one negative degree-one primary, and fixed-space marks
`[16]2(11)`, `[16]2(2)` now give $-q^2/2,+q^2/2$.
All 36 nonuniform rank-nine coordinates have independent elliptic
comparison checks. On support $(14,10,6,2)$ at rank sixteen,
the ordered almost value is $-q^{20}$ on Shoji's split representative.
The separate nonsplit ICC guard is unchanged.

### Evaluation of a supplied unipotent column

The following linear-algebra deduction lets the ordinary evaluator
request one local column without constructing the full unipotent
table. It uses the same Green factorization and comparison signs.

Write the Weyl pairing in one Springer series as $M=XYX^{\mathsf t}$,
with $X$ lower triangular in decreasing Borel-fiber dimension $b$ and
diagonal $q^b$. The factor $Y$ is block diagonal in $b$. Let $C$ be
the Weyl character table, $W$ its diagonal class weights divided by
the group order, and $\Pi$ the common numerator of the graded regular
characters. Orthogonality gives $CWC^{\mathsf t}=1$. Therefore

$$
 M=q^e CW\operatorname{diag}\left(
   \frac{\Pi}{\det(qI-wF)}\right)C^{\mathsf t},
 \qquad
 q^e\Pi M^{-1}
   =CW\operatorname{diag}\bigl(\det(qI-wF)\bigr)C^{\mathsf t}.
$$

The same identity holds for preferred real extensions on the twisted
coset and for the relative signed Weyl groups. In all three cases the
determinants are products of $q^d-1$ or $q^d+1$ in the existing
signed-cycle order.

For a desired support with dimension $B$, retain every local system
with $b\le B$, including the whole boundary block, and call this
suffix $I$. Since $X^{-1}$ is lower triangular, its columns in $I$
have no entries before $I$. Hence

$$
 (M^{-1})_{I,I}
   =X_{I,I}^{-\mathsf t}(Y^{-1})_{I,I}X_{I,I}^{-1}.
$$

Factor the restricted reciprocal pairing after multiplying it by
$q^{2B}$, in increasing original dimension. Its diagonal normalization
is $q^{B-b}$, so its triangular factor is
$R=q^B X_{I,I}^{-\mathsf t}$. The common scalar changes only the
middle factor. The exact polynomial certificate used by the Green
solver verifies this factorization.

Let $w_i$ be the component-character weight of the chosen rational
mark on the target support, zero on all other supports. All nonzero
entries have $b_i=B$. Solve

$$
 R^{\mathsf t}v=q^B w.
$$

This gives $v=X_{I,I}w$. The omitted rows have zero value on the
target column by triangularity. Applying the cuspidal shift and the
[ordered source sign](even-twisted-d-normalization.md#all-cuspidal-sources),
then the transpose family Fourier transform, recovers the individual
actual-character values. Principal Weyl-character combinations of the
same column give the ordinary Green values needed by torus matching.

The public tests compare every column with the existing split and
nonsplit D₄/D₅ tables, including degenerate labels. At the new D₁₆
support $(14,10,6,2)$ the selected systems number 116 in the principal
series, 100 in the D₄-source series, and one in the D₁₆ source.
This replaces a dense 4,066-square table for this supplied column.
The exact Fourier combination gives $-q^{20}$ at the independently
marked split representative. The D₁₇ test checks its positive
one-hook successor on $(16,10,6,2)$.

The mixed regression uses the actual symbol $(012345\mid68)$ in
split SO₃₄. Take one degree-one negative primary and a nonsplit
D₁₆ fixed space on the same cuspidal support. Negative one-cohook
restriction has just one term in that cuspidal family,
$(0123457\mid6)$, with coefficient $+1$. Its entry in the ordered
cuspidal Fourier row is $-1/8$. Multiplying by $-q^{20}$ and summing
with the cuspidal component character on all eight rational marks
therefore gives $q^{20}$. The other local systems cancel by character
orthogonality. This checks the new normalization through the mixed
ordinary-value path. The uniform torus part uses the same certified
signed cycle action as its ambient reflection word, with no repeated
root-datum construction.

### Ordering the two SO10 columns

Take split SO₁₀, one degree-one negative primary of multiplicity one
and a nonsplit SO₈ fixed block of type $(6,2)$. In the notation of
[Geck, §3.8(b) and Proposition 3.9](https://arxiv.org/pdf/2403.02434v2#page=10),
write $\rho_{X,Y}$ for the symbol with beta sets $X,Y$. The normalized
nonuniform function is

$$
 f_0=(\rho_{123,0}-\rho_{012,3}+\rho_{013,2}-\rho_{023,1})/2.
$$

It takes $+q^2$ on the regular simple-root product $u_0$ and
$-q^2$ on the other rational regular class. These are the marks
`62(11)` and `62(2)`, respectively. All torus Green rows take the
value one on a regular unipotent element. The trivial character is
uniform and pairs to one with each such torus row, so evaluation of
the uniform projection on this column gives just the trivial-row
coefficient. The two signed restrictions below contain no trivial
row. Write $B_{-1}$ for restriction along the negative singleton.
Applying the cohook rule gives

$$
\begin{aligned}
 B_{-1}\rho_{0124,\varnothing}
   &=\rho_{13,\varnothing}-\rho_{014,1}+\rho_{012,3},\\
 B_{-1}\rho_{01234,1}
   &=\rho_{123,0}-\rho_{0124,12}+\rho_{0123,13}.
\end{aligned}
$$

Pairing with $f_0$ and multiplying by its value proves the ordered
symbolic predictions.

| Split SO₁₀ row | `62(11)` | `62(2)`  |
| -------------- | -------- | -------- |
| `D4:2`         | $-q^2/2$ | $q^2/2$  |
| `D4:11`        | $q^2/2$  | $-q^2/2$ |

**Independent identification at $q=2$.** In the vector model use
coordinates $(a,b,c,d,e,f,z,w)\in\mathbb F_2^6\oplus\mathbb F_4^2$
with quadratic form $ad+be+cf+N(z)+N(w)$. The two anisotropic
planes give split total type. The semisimple part has order three
on the $w$-plane and fixes its complement. On the complement the
commuting fork roots of $u_0$ act by
$(c,z)\mapsto(c+\mathrm{Tr}(z)+f,z+f)$. Indeed over the splitting
field the two coordinates of this hyperbolic pair are $z,z^2$.
The two roots separately add $f$ to one coordinate and the opposite
coordinate to $c$, giving the cross term $f$ in their product.
The remaining two simple roots replace $(b,f)$ by $(b+c,f+e)$
and then $(a,e)$ by $(a+b,e+d)$ in that order.

The sixth power kills the semisimple part. Its fixed space equals
that of $u_0^2$ since cubing a 2-element preserves its generated
subgroup. Applying the displayed operations twice gives $c=d=e=0$
and $f=\mathrm{Tr}(z)$. Thus $a,b$ are free and singularity requires
$N(z)=N(w)$. There are $4(1+3^2)-1=39$ nonzero singular vectors.

The action on 527 singular points has rank three. A distinct pair
is perpendicular or nonperpendicular, and Witt extension gives
transitivity in each case with the Dickson invariant adjustable
on the complement. The permutation character therefore has the
trivial constituent and two distinct nontrivial constituents. Of
the GAP table degrees at most 527 only 186 and 340 add to 526.
Evaluating $1+\chi_{186}+\chi_{340}$ on sixth powers gives 23 and
39 fixed points for the order-24 columns 74 and 75 of centralizer
order 96. Hence **75 is the 11 mark and 74 the 2 mark** before
consulting the degree-868 and degree-13888 entries. Those entries
give $(-2,2)$ and $(2,-2)$ in mark order. This last comparison checks
one field independently. The symbolic signs above follow from
restriction and Geck's normalization.

For a second twisted local input see [Hetz, Appendix §§7.1–7.6](https://arxiv.org/pdf/2403.02434v2#page=24).
Induce the split D₄ cuspidal row with one negative torus into
twisted D₅. Its induction sign is positive. The cohook rule gives
$\rho_{1234,01}-\rho_{123,1}+\rho_{023,2}-\rho_{013,3}+\rho_{012,4}$.
Taking scalar products with Hetz's $f_1,f_2$ gives $-1/2,+1/2$,
respectively. The five relative labels are `1111.`, `111.1`, `11.2`, `1.3` and `.4`.
By §§7.4(b) and 7.5(b) only the trivial row and, for `6211`, also
`31.` and `3.1` have nonzero uniform values on these columns.
None occurs here. Thus the values on `82(11)` and `6211(11)` are
$-q^2/2$ and $(q^4-q^3)/2$, with the opposite signs on the other
mark. The regression also reaches this induction through an initial
positive restriction from split D₅, in a mixed class of twisted D₆.

See the [ordinary table inputs and reproduction script](oracles.md#characteristic-two-even-so-jordan-and-ordinary-controls).

## Character and class parameters

This section describes the odd-characteristic labels.

A factor `{ degree: d, sign, partition: lambda, character: name }`
selects the unipotent partition lambda in GL_m(q^d) for sign +1
or U_m(q^d) for sign −1, twisted by the named determinant character.
Here m is the sum of lambda. The character's exponent has modulus
q^d−sign. Its q-Frobenius and reciprocal orbit must have 2d elements,
and factors of the same degree and sign must have disjoint orbits.
These are the typed `characterConditions`. They exclude fixed
dual eigenvalues from the freely marked factors.

An optional `residual: { rank, characterIndex, form }` keeps the
positive dual eigenspace. The index is the zero-based row in
`unipotentCharacters(rootdatum('so', dimension))`, with dimension
2r+1 in odd SO or 2r in even SO. For the nonsplit even core use
`rootdatum('so-', 2*r)` and `form: 'nonsplit'`. The rank-one
even core is GL₁ or U₁. The expansion must recover norm one after
adding all the nonuniform Fourier columns.
In odd SO this row labels the corresponding unipotent of the dual
symplectic factor through the common classical symbols.

The sum of all d\*m and all fixed ranks must equal the vector rank.
In even SO the fixed-space Witt signs times the product of sign^m
must give the ambient sign. Absent factors have sign +1. With a
positive `residual`, `negativePlane: { form }` abbreviates
`negative: { rank: 1, form, characterIndex: 0 }`. Each plane uses its
prescribed quadratic or trivial character and needs no free exponent.

The class input is a marked parameter from
[the odd and even SO catalogs](symbolic-deligne-lusztig.md),
or compatible direct data. It retains the rational Witt form,
connected unipotent labels and SO orientation. The result's
`parameter` retains that normalized class. Class conditions appear
in `conditions` separately from `characterConditions`. A torus
miss may give an empty sum on a valid class.

`specialize({ fieldSize, eigenvalues, character })` checks both
sets of conditions before evaluating the exact cyclotomic sum.
Supply one exponent for each factor in its original order. An
invalid dual exponent is rejected even if the sum has no terms.
The returned degree is a positive integer on admissible parameters.
In either dimension a term with `quadraticMinusOne: true` has the
additional factor κ(−1) = (−1)^((q−1)/2). Terms with the same determinant
argument and different quadratic phases stay separate until specialization.
The specialized coefficient already includes that sign.
Prescribed quadratic powers appear separately in `orthogonalPhase`, with
typed eigenvalue `argument` and integer-valued polynomial `exponent`.
They multiply the free determinant-character product in `theta`.
Specialization includes both phases in its returned `theta` value.

The character's `orientation` selects the embedding of its
Levi in even SO. The default is `'even'`. The other embedding is
obtained by conjugating by inversion of the first defining coordinate.
The torus and its character are transported together. This preserves
degenerate residual labels as well as the two orientations of a
nonfixed dual spectrum. Odd SO already contains that Weyl inversion.

For a cycle starting at the least natural coordinate, the canonical
total action sends successive coordinates forward and has its one
negative edge on the last step. In SO⁻ the outer sign is removed
only when converting that total action to a Weyl word. For example
a negative two-cycle in SO₄⁻ uses the second fork word in the native
frame. Its even element orientation gives z^q and z^−q in the
character arguments, while the other gives z and z⁻¹. Changing the
character orientation exchanges them. This calibration specifies the
generator convention completely.

## Spinor-norm twists

Set `spinorTwist: true` to tensor the selected row by
$\lambda=\kappa\circ\mathrm{sn}$, where sn is the spinor norm and
$\kappa$ is the quadratic character of the base field. The degree and
all supplied rational class labels remain the same. No additional
free character coordinate is needed. This applies to every supported
row, including its nonuniform terms.

Here is the exact multiplier on a Jordan class. Write $2r_-$ for
the dimension of its negative eigenspace and $\epsilon_-$ for that
space's Witt sign, taking both to be zero and one respectively when
it is absent. For each nonfixed primary let $d_i,\tau_i,m_i,x_i$
be its signed degree, sign, total partition size and marked eigenvalue.
Then, with $\delta=\kappa(-1)$,

$$
 \lambda(su)=\epsilon_-\delta^{r_-}
       \prod_i \left(x_i^{(q^{d_i}-\tau_i)/2}\right)^{m_i} .
$$

Each parenthesis is a sign. Even multiplicities therefore disappear.
The constant Witt sign multiplies the polynomial coefficient and the
power of delta toggles `quadraticMinusOne`. All other factors stay
as prescribed `orthogonalPhase` powers until specialization. Thus q,
eigenvalues and free character exponents stay symbolic.

**Proof.** The spinor norm is a homomorphism to a group of exponent
two. Every unipotent element has odd order, so sn(u) is one. It is
multiplicative on orthogonal sums. On the negative space, decompose
the form into orthogonal lines and express $-I$ as the product of
their reflections. Their norms multiply to its determinant. Its
quadratic character is $\epsilon_-\delta^{r_-}$. The positive space
contributes one.

On a positive primary the hyperbolic action of A on L and $A^{-t}$
on its dual has spinor norm det(A). Transfer from the degree-d field
takes this determinant to its field norm. Its quadratic character is
$x^{m(q^d-1)/2}$. For a negative primary the action is unitary over
the degree-d field. Its spinor norm factors through the determinant
in the norm-one group. On a norm-one plane the simply connected
cover Spin₂ to SO₂ is squaring, so the resulting character is its
unique quadratic character $x^{(q^d+1)/2}$. Taking m copies gives
the stated exponent, and field transfer preserves this sign. These
hyperbolic, unitary and transfer rules are the published inputs
[Fintzen–Kaletha–Spice, Lemma 5.2.4 and Remark 5.2.5](https://www.math.uni-bonn.de/people/kaletha/fks3.pdf#page=30).
They apply in every odd characteristic. Multiplication by a linear
character preserves irreducibility, proving the evaluator's twist.

In Jordan parameters tensoring by lambda multiplies the dual
semisimple parameter by the central element $-I$. In particular it
exchanges positive and negative fixed dual spaces. This also follows
from the spin covering lattice: its nontrivial obstruction character
on a rational torus is dual to the central order-two mark. On a
signed cycle its exponent is $(q^d-\tau)/2$, exactly as above.
This covers rows with a negative core and no positive fixed dual
space by twisting the existing positive-core construction. With two fixed dual spaces the spinor twist exchanges
the two symbols on their combined core.

## Choosing both dual eigenspaces in odd SO

Use `residual` for the +1 space and `negative` for the −1 space.
Each rank r is half the dimension of a symplectic eigenspace.
Both indices use the corresponding SO(2r+1) catalog. Leave
`constituent` and `negativePlane` unset. To select only a negative
space use the [spinor twist](#spinor-norm-twists) of a positive core,
twisting the free characters as well if they are present.

Here the dual labels are the rank-two cuspidal row and the rank-one
trivial row. The element has a nonfixed norm-one pair, a positive
line and a negative four-space. Changing the rational unipotent
mark changes the ordinary value. The [trace calculation](#two-symplectic-factors-in-odd-so)
gives both polynomials before specialization.

```ts
import {
  rootdatum,
  unipotentCharacters,
  oddOrthogonalClassTypes,
  orthogonalCharacterExpression,
  Rational,
} from 'tschevie';

const G = rootdatum('so', 7);
const classes = oddOrthogonalClassTypes(G, { scope: 'all' });
const index = (r: number, name: string) =>
  unipotentCharacters(rootdatum('so', 2 * r + 1)).characters.findIndex((c) => c.name === name);
const row = {
  factors: [],
  residual: { rank: 2, characterIndex: index(2, 'B2') },
  negative: { rank: 1, characterIndex: index(1, '2') },
};
for (const unipotentLabel of ['2,2(11)', '2,2(2)']) {
  const { parameter } = classes.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [1] }],
    plusOne: { rank: 0 },
    minusOne: { rank: 2, form: 'split', unipotentLabel },
  });
  const f = orthogonalCharacterExpression(G, row, parameter);
  const x1 = new Rational(1, 4);
  console.log(unipotentLabel, f.specialize({ fieldSize: 3, eigenvalues: { x1 } }).value.toString());
}
```

```text
2,2(11) 1
2,2(2) -2
```

## Isolated negative dual planes

In even SO, `negativePlane: { form }` prescribes a negative dual
eigenspace of dimension two. For an isolated plane omit `residual`
and put all other dual eigenvalues in the nonfixed `factors`. Both Witt forms of
the plane are allowed. It contributes rank one and its Witt sign to
the ambient rank and form equations. It contributes no free character
coordinate, and `spinorTwist` can be applied as well.

```ts
import { rootdatum, evenOrthogonalClassTypes, orthogonalCharacterExpression } from 'tschevie';

const G = rootdatum('so', 4);
const mixed = evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
  primary: [{ degree: 1, sign: 1, partition: [2] }],
  orientation: 'even',
});
const formula = orthogonalCharacterExpression(
  G,
  {
    factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
    negativePlane: { form: 'split' },
  },
  mixed.parameter,
);
console.log(formula.degree.toString());
console.log(formula.terms.map((t) => t.coefficient.toString()).join(', '));
console.log(formula.terms[0].orthogonalPhase![0].exponent.toString());
```

```text
q^2 + 2q + 1
1, 1
(q - 1)/2
```

If x is the marked eigenvalue, the two summands are
$\eta(x)x^{(q-1)/2}$ and $\eta(x^{-1})(x^{-1})^{(q-1)/2}$.
These are the two invariant lines on a regular Jordan block and its
dual, with their induced residual plane characters.

**Proof of the route.** The connected centralizer of $-I$ in this
plane is SO₂, a one-dimensional torus of order $q-\epsilon$. Every
other eigenvalue lies away from plus and minus one and contributes
a GL or unitary block. An element in its orthogonal centralizer
has determinant one on each paired nonfixed block. It must therefore
also have determinant one on the plane. The full dual centralizer
is connected and is a Levi with this torus factor. This determinant
argument is essential. The usual full-centralizer reduction stated
below applies, with the quadratic character on this torus and the
chosen type-A unipotents on the remaining factors. Its value is
computed by the existing torus formula with the prescribed phase
$t^{(q-\epsilon)/2}$. Its degree uses the denominator $q-\epsilon$.
The rational split-rank induction sign includes this factor once.
No component multiplicity or halving of a value is introduced.

The mixed tests also admit an elementary parabolic count in all
ranks $m+1$ tested. On $xJ_{m+1}\oplus x^{-1}J_{m+1}^{-t}$ in
split SO₂ₘ₊₂, an invariant isotropic m-space chooses j dimensions
on the x half and m−j on the reciprocal half. Each invariant
subspace of a regular block is unique. Its determinant is
$x^{2j-m}$, and the marked residual split plane has coordinate
$x^{(-1)^{m-j}}$. Thus each j from zero through m contributes
one term with this determinant and the plane's quadratic character.
In nonsplit SO₂ₘ₊₂ use $xJ_m\oplus x^{-1}J_m^{-t}$ and an
anisotropic negative plane. The isotropic m-space is L together
with its annihilator; each dimension j is again possible once.
Its determinant is the same and the residual plane coordinate is
always −1. The tests assert these expressions for m = 1, 2 and 3,
before choosing a field.

## Choosing an individual even SO constituent

When both fixed dual spaces are nonzero, enter the positive one in
`residual` and the negative one in `negative`, using the same rank,
form and unipotent row conventions. The following example selects
the two irreducibles over the same dual pair of split planes.

```ts
import { rootdatum, evenOrthogonalClassTypes, orthogonalCharacterExpression } from 'tschevie';

const G = rootdatum('so', 4);
const point = evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
  primary: [],
  plusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
}).parameter;
const plane = { rank: 1, form: 'split', characterIndex: 0 } as const;
for (const constituent of ['+', '-'] as const) {
  const row = { factors: [], residual: plane, negative: plane, constituent };
  const formula = orthogonalCharacterExpression(G, row, point);
  const v = formula.specialize({ fieldSize: 3, eigenvalues: {} });
  console.log(constituent, v.value.toString());
}
```

```text
+ -1
- 2
```

A symbol is degenerate if its two rows coincide. For a nondegenerate
symbol put the longer row on top, breaking a tie by putting the
largest entry outside the intersection on top. This is independent
of a simultaneous symbol shift. The two degree-q rows in the split
SO₄ catalog carry the two degenerate fork labels. The plane symbols
are $((1),(0))$ and $((0,1),\varnothing)$ in split and nonsplit order.

| Fixed dual symbols     | Selector                             | Meaning                                                            |
| ---------------------- | ------------------------------------ | ------------------------------------------------------------------ |
| Both nondegenerate     | `constituent: '+'` or `'-'` required | Keep both marked orders or transpose the second                    |
| Exactly one degenerate | Omit `constituent`                   | Either choice of the single fork gives the same SO row             |
| Both degenerate        | Omit `constituent`                   | Reversing one fork changes the SO row, reversing both preserves it |

This convention names the rows by normalized traces. It makes no
assumption about signs in a different character table. In particular
the `orientation` of the entire dual embedding acts by an isometry of
determinant −1. A nonsquare similitude acts differently.

The [two-column SO₈⁻(3) audit](so8-minus-class-columns.md) separately
pins the printed `3F` / `3G` class names by primitive Witt marks and
the isotropic-line action. It makes no external irreducible-row match.

### Tensor check in dimension four

The [split SO₄ class-sign audit](so4-class-signs.md) gives the explicit
determinant form, ordered root factors and matrix-to-label dictionary.
It fixes the two regular rational marks and the two very-even SO
orientations independently of unordered character values.

The smallest constituent separation occurs already in split SO₄.
Take the dual parameter with one positive plane and one negative
plane, both split. The split-torus induction with one quadratic
and one trivial coordinate has norm two. It is the sum of two
degree-$(q+1)^2/2$ irreducibles. This sum is one at either regular
unipotent rational class and does not order the two rows.

For an explicit separating element use the tensor action of two
SL₂ factors on $\mathbb F_q^2\otimes\mathbb F_q^2$ and let
$g=t_b\otimes t_c$, where $t_b$ is the upper transvection. The
two exceptional principal SL₂ characters have values
$(1\pm\kappa(b)\mathfrak g)/2$, with
$\mathfrak g^2=\delta q$. Their quadratic principal-series
splitting is [Prasad, §2.5](https://arxiv.org/pdf/0712.4051v1#page=19);
the values also follow by taking even traces in the one-dimensional
Schrödinger model, whose quadratic Gauss sum has this square.
The two SO₄ constituents restrict respectively to the equal-sign
and unequal-sign tensor pairs. Indeed the rational SO₄ component
outside the image of Spin₄ acts by the nonsquare diagonal
automorphism on both SL₂ factors and exchanges both exceptional
pairs. Clifford theory pairs $(++),(--)$ and $(+-),(-+)$.
Multiplying the two traces gives the respective values

$$
 \frac{1+\delta q\kappa(bc)}2,\qquad
 \frac{1-\delta q\kappa(bc)}2 .
$$

In this order they are the `+` and `-` rows. To fix the rational
mark, take half the product of the two alternating forms. On a
generator $v=f\otimes f'$ of the long chain,
$B(v,(g-1)^2v)=bc$. Thus $\kappa(bc)$ is +1 on `2,2(11)` and −1
on `2,2(2)` by the chain normalization below. The signed formula
in the [two-symbol calculation](#the-two-symbol-calculation) has
$h=k=1$ as its only separating column here. Its coefficient for
`+` is $2(1/2)^2=1/2$, and its local trace is
$\delta q\kappa(bc)$. This identifies the equal-sign tensor pair.

For positive split and negative nonsplit planes the degree is
$(q^2+1)/2$. Over the tensor cover Frobenius exchanges the factors.
The fixed spin group is $\mathrm{SL}_2(q^2)$, acting by the tensor of
the natural representation with its conjugate. On $t_b$ the same
calculation gives $B(v,(g-1)^2v)=N(b)$, so the mark is
$\kappa_{q^2}(b)$. The trace of the two exceptional principal rows
there is $(1\pm\kappa_{q^2}(b)\mathfrak g_{q^2})/2$ for the additive
character lifted by trace. Indeed a rational Borel gives the usual
quadratic principal series on the spin cover. Its two summands factor
through the image of Spin and the remaining central sign is fixed by
the negative plane. If $j^2=c$ is nonsquare in the base, then
$\mathrm{Tr}((x+jy)^2)=2x^2+2cy^2$. Factoring the Gauss sum gives
$\mathfrak g_{q^2}=\kappa(4c)\mathfrak g_q^2=-\delta q$.
For the stated negative symbol the Fourier weight at $k=1$ is
$1/2$ again. The nonsplit origin supplies the additional minus sign.
Both forms therefore give an independent check of the separating
term, with the sign of the ordered row fixed by the trace convention.

## Reduction and proof

Let G be one of these connected algebraic groups with its specified
Frobenius. Write epsilon_K = (−1)^(rational split rank of K).
Assume a rational semisimple element s* in the dual group has full
centralizer a Levi L*. For this first reduction L\* consists of
the positive fixed-space factor, if present, and the stated GL and
unitary factors. There is no negative fixed dual eigenspace. On the
element side g can be any supported rational class, including one
with disconnected centralizer.

The eigenvalue-space decomposition proves the Levi assertion.
Away from fixed eigenvalues, each chosen half is paired perfectly
with its inverse half. Scaling the halves inversely gives a torus
whose centralizer contains exactly the GL factors. Frobenius either
preserves a half or exchanges halves after d steps, giving GL_m(q^d)
or U_m(q^d). The positive space supplies the residual classical
factor. In even SO its determinant must be one because every other
paired summand has determinant one, so the full centralizer is
connected in this domain. In the dual of odd SO connectedness follows
from the symplectic factor decomposition.

Let L be the corresponding rational Levi in G and let psi be the
chosen tensor product of unipotents and determinant characters.
The Lusztig-series reduction theorem gives

$$
 \chi=\epsilon_G\epsilon_L R_L^G(\psi).
$$

This is a published input, Digne–Michel, _Representations of Finite
Groups of Lie Type_ (1991), Theorem 13.25. The full-centralizer
hypothesis is essential. See also
[Schaeffer Fry–Taylor, Theorem 16.4 and §16.6](https://arxiv.org/pdf/2005.14088v3#page=43)
for the reduction to the fixed-space core. The rational Levi and its
full lattice are retained throughout this construction.

Write Q_rho for trivial-character torus induction in each factor.
Orthogonality of rational torus functions makes
Q_rho/sqrt(c_rho) an orthonormal basis of the uniform subspace,
where c_rho is the centralizer of its rational Weyl action.
Consequently a unipotent psi_j has projection

$$
 \operatorname{proj}(\psi_j)
   =\sum_{\rho} \frac{a_{j,\rho}}{c_\rho} Q_\rho,\qquad
 a_{j,\rho}=\langle\psi_j,Q_\rho\rangle .
$$

The type-A unipotents are uniform. Their denominators are the symmetric
partition centralizers. In a residual classical factor the squared
projection norm is the sum of $a_{j,\rho}^2/c_\rho$. Since psi_j is irreducible of
norm one, this sum equals one exactly when psi_j equals its
projection. This permits an early exit for uniform rows.
The rational coefficients a come from the existing exact Lusztig
induction matrices, with the preferred unitary extension.

In type D use the centralizer in the even signed Weyl group of the
**total** Frobenius action. Its order is half the signed permutation
centralizer except when all cycles are positive and even. In that
case it is unchanged, and both split classes are retained. Indeed a
negative cycle or an odd positive cycle has an odd commuting signed
permutation. In their absence every rotation, equal-cycle interchange
and block sign change is even. This proves both the denominator rule
and the need for both class labels.

Expand the uniform part of each factor by this identity and apply transitivity
of Deligne–Lusztig induction. Each relative length l in a degree-d
factor produces length d\*l and sign sign^l in G. The coefficient is
the product of a/z and the sign epsilon_G epsilon_L. Its value at g
is the existing exact torus formula with all its individual component
transports and rational Green terms. The local character formula is
[Malle–Rotilio, Theorem 2.1](https://arxiv.org/pdf/2003.14231#page=2).
Linearity gives the uniform contribution to the ordinary irreducible.
This step imposes no lower bound on odd q.

For a positive return the determinant of a length-l cycle is
N\_(q^(dl)/q^d)(x). For a negative return it is

$$
 x\,x^{-q^d}x^{q^{2d}}\cdots x^{(-q^d)^{l-1}} .
$$

These follow by multiplying the eigenvalues in the chosen half.
The expression preserves genuine norms and Frobenius phases.
If a matching point lies in a smaller field, its norm is reduced
using that declared field. Inversion and Frobenius commute with
the norm, so equivalent determinant arguments are combined exactly.
All component transports still contribute their own Green values
before this combination. This proves that the grouping introduces
no scalar-lift or class-size multiplicity.

Finally the degree is the p-prime order index
|G^F|_(p')/|L^F|_(p') times the degrees of the chosen unipotents.
For a free factor its rational split rank is m or floor(m/2)
for positive or negative return. Add the residual split rank.
The ambient split rank is n, or n−1 in nonsplit even SO. These
ranks give the sign above and determine positive ordinary degrees.

## Independent checks

The SO₃ tests align with PGL₂ and the principal-series and cuspidal
construction in [Prasad, §§2.3 and 3.5](https://arxiv.org/pdf/0712.4051v1).
The split row has degree q+1, value eta(x)+eta(x⁻¹) on its regular
torus and value 1 on regular unipotents. The anisotropic row has
degree q−1, value −eta(z)−eta(z⁻¹) and unipotent value −1.
On GL₂ take characters (eta,eta⁻¹) on a split diagonal and put
x=a/b. For the elliptic chart take the scalar-trivial character
omega(a)=eta(a/a^q), so its two Frobenius images give z,z⁻¹.
This explicitly passes to PGL₂. The q=5 check compares all seven
SO₃ classes with the S₅ standard character and its sign twist,
and with the exterior square of the standard character.

The higher-rank split tests are independent fixed-subspace counts.
For g=(aU)⊕(a⁻¹U^−t) on a hyperbolic 2m-space, a stable maximal
isotropic space has the form L⊕ann(L), with L a U-stable subspace
of dimension j. Its determinant is a^(2j−m). Odd SO permits every j.
One maximal parabolic in even SO permits j congruent to m modulo two.
The other permits the opposite parity. This gives the marked SO₆
orientation test. For U of partition (2,1), the numbers of stable
lines and planes are q+1, since its rank-one nilpotent has a
two-dimensional kernel and the dual has the same property.
For identity U they are q²+q+1, and for regular U they are one.
The GL₂ Steinberg-source test also checks the source unipotent value
rather than treating all source partitions as trivial.

### Fixing the two SO₅ labels

Let κ be the quadratic character, δ = κ(−1), and set
$\eta(V)=\kappa((-1)^{\lfloor\dim V/2\rfloor}\det B_V)$ for a symmetric
bilinear form B. Normalize the ambient odd form to η = 1 by scaling.
Let s be +1 on a line D generated by d and −1 on Y of dimension four,
of Witt sign ε. Then κ(B(d,d)) = ε. For u of type (3,1) on Y and a
generator v of the long chain put
$\sigma=\kappa(B(v,(u-1)^2v)/B(d,d))$. The cuspidal row is

$$
 B_2(su)=(q\sigma-\epsilon)/2 .
$$

Here is an independent derivation using
[Himstedt–Noeske, Remark 7.1(b), Theorem 7.2 and Table 5](https://arxiv.org/pdf/1309.6135#page=30).
The published input is the restriction of the defect-three character
$[-,-,3]$ to the isotropic-line parabolic, of Type − with the nontrivial
character $\nu^-_1$ trivial on its rotation subgroup.

Choose the bottom line of the long chain, a hyperbolic partner and
middle plane M in Y. The radical of this parabolic is the additive
space $D\perp M$. On the long chain the element u is a translation
by a nonsingular $z\in M$. Indeed choose an isotropic partner v
paired to 1 with the bottom vector e. Then u sends v to
$v+z-B(z,z)e/2$ and x in M to $x-B(x,z)e$. Thus
$\sigma=\kappa(-B(z,z)/B(d,d))$. In the induced model only radical
characters fixed by s contribute. The dual action is the action on
the middle space multiplied by the scalar −1 on e. Its fixed vectors
are in M. Type − selects nonzero y with anisotropic perpendicular
plane in $D\perp M$, equivalently $\kappa(B(y,y)/B(d,d))=-\epsilon$.
The action on that plane fixes D and negates the other line, so the
little character contributes −1.

There are $(q-\epsilon)(q-1)/2$ such vectors, since a binary plane
represents each nonzero value $q-\epsilon$ times (split product or
quadratic norm). On the perpendicular to z the norm ratio has sign
$\epsilon\sigma$. Thus the zero coordinate $B(y,z)=0$ occurs
$(q-1)(1-\sigma)/2$ times. Scaling makes the count at each nonzero
coordinate $(q-1-\epsilon+\sigma)/2$. Summing a nontrivial additive
character and applying the little-group sign gives the stated formula.

For the actual origin use the chain convention of
[Shoji, §§2.9–2.10](https://arxiv.org/pdf/math/0611415v1#page=15).
In increasing order the chain sizes are 1,3. The norm on the first
chain is 1 in the split representative. The second has
$B(v,X^2v)=1$ by (2.9.1), where $X=2(u-1)/(u+1)$, so $X^2=(u-1)^2$
here. The nonsplit origin twists the size-one chain only. The second
component label changes both primitive signs. This gives

| Form of Y | Native label | σ   | Ordinary value | Uniform part |
| --------- | ------------ | --- | -------------- | ------------ |
| split     | `2,2(11)`    | +1  | (q−1)/2        | −1/2         |
| split     | `2,2(2)`     | −1  | −(q+1)/2       | −1/2         |
| nonsplit  | `2,2(11)`    | −1  | (1−q)/2        | 1/2          |
| nonsplit  | `2,2(2)`     | +1  | (1+q)/2        | 1/2          |

There is a second comparison. On the primitive exterior square of two
symplectic planes use $B(x,y)=-x\wedge y/(2\,\mathrm{vol})$ and the
action $\wedge^2(g)/\mu(g)$. This realizes the central quotient
$\mathrm{PGSp}_4\simeq\mathrm{SO}_5$ (the map kills exactly scalars,
and induces the separable B₂/C₂ isogeny in odd characteristic).
For symplectic bases e,f and e′,f′ the difference of the two area
vectors generates D and has norm 1. The tensor summand Y carries
half the product of the alternating forms. For the two upper
transvections with entries b,c, the size-one line is generated by
$b e\otimes f'-c f\otimes e'$ of norm bc, and
$B(f\otimes f',(u-1)^2(f\otimes f'))=bc$.
Thus σ = κ(bc), giving the independent
[Deshpande calculation](unipotent-mixed-values.md#two-symbolic-checks-in-sp₄)
for the split lift. With exchanged planes choose conjugate bases,
$c=b^q$. Both the area difference and $f\otimes f'$ are negated by
Frobenius. Multiplying each by the same trace-zero scalar makes them
rational, so σ is the quadratic character of b in the return field.
The unipotent cuspidal row descends and is unique in this series.
The tests compare the two projective values with the respective
orthogonal labels. The table above is a deduction from the parabolic
restriction, independent of both evaluators.

## Localizing the other Fourier columns

**Claim and inputs.** For odd q and the dual parameters above, add the
following terms to the uniform contribution. This gives the ordinary
irreducible on every supplied Jordan class. The proof uses
[Waldspurger, _Une conjecture de Lusztig pour les groupes classiques_](https://www.numdam.org/item/10.24033/msmf.409.pdf)
(W), [Shoji, _Generalized Green functions and unipotent classes II_](https://arxiv.org/pdf/math/0611415v1)
(S), and the two base-change inputs below. We use W, Theorem 5.1,
initially only over sufficiently large fields of each fixed odd
characteristic. W treats O in even dimension. The restriction to SO,
conversion to these Green columns, extra determinant factors and
prime-extension argument are explained here. The independent SO₅
calculation above fixes the low-rank convention.

### From an ordered symbol to a weighted average

Within a family keep the doubles and redistribute the singles. In B
identify simultaneous row interchange, choosing the longer row on top.
In D keep both orders. Let $I(A)$ consist of singles whose row in A
differs from the special symbol (largest on top, then alternating).
For m singles use the pairing of W, §§2.1–2.2,

$$
 F(A,C)=2^{-\lfloor m/2\rfloor}
 (-1)^{|I(A)||I(C)|+|I(A)\cap I(C)|}.
$$

For a column C put $h=(\mathrm{def}(C)-1)/2$ in B and
$h=\mathrm{def}(C)/2$ in D, with signed defect top length minus bottom
length. Subtract the staircase in each row to obtain its bipartition ρ
(long row first when h is positive). Height zero is the uniform part
already evaluated. A degenerate D pair has no higher column and is
resolved by the two marked torus classes.

For one positive core in D take the second symbol of W to be empty. By W, §§3.6(iii),(vii)
and 4.4, odd h vanishes on SO. Interchanging the two rows of C
multiplies its trace by the Witt sign of the **residual** group.
It multiplies the Fourier coefficient by the same sign
$(-1)^{\mathrm{def}(A)/2}$, by §2.1. The two extensions of the actual
character differ by determinant and agree on SO. Thus take h positive
and even, once, with weight $2F(A,C)$. In B take each positive h with
weight $F(A,C)$. These columns are orthonormal after restriction and
identification. Indeed the inner product of restricted functions is
their O inner product plus the product against the determinant twist.
On the union of Witt forms a nonzero-height column of even h has
norm one and is orthogonal to its different transpose. Projection to
one Witt form halves its squared norm by §3.6(vii), and restriction
doubles it. Distinct positive columns stay orthogonal by the same
calculation. In B use §3.8. Thus the torus norm plus the sum of
squared retained weights must be one.

For clarity, in twisted D the Fourier **row** of the induction matrix
is the oriented almost symbol, and its **column** is the actual symbol.
The former differs from the special symbol in an even set, so the
first product in the exponent disappears. At height zero the first
unpaired entry lies in the lower row of the preferred extension
(S, §4.1). Swapping the rows changes its coset trace and its coefficient
by the same sign. This directly gives the principal projection in the
marked frame. In a 16-member family the matrix has the familiar last
row and column sign correction relative to the reversed pairing. The
ordered formula also covers larger families. The rank-16 test checks
all entries of the eight-singleton family.

### Two symplectic factors in odd SO

Let $G=\mathrm{SO}_{2n+1}$ with odd q. Fix a dual involution on the
core of rank $a+b$ with eigenspace dimensions $2a,2b>0$ in the order
$+1,-1$. Its full centralizer there is
$\mathrm{Sp}_{2a}\times\mathrm{Sp}_{2b}$. Indeed each eigenspace is
nondegenerate and a commuting isometry preserves each one, even for
$a=b$. Thus the centralizer is connected. The two odd symbols $A,B$
give **one** character. The core degree is

$$
 \frac{\prod_{j=1}^{a+b}(q^{2j}-1)}
 {\prod_{j=1}^a(q^{2j}-1)\prod_{j=1}^b(q^{2j}-1)}
 \,\chi_A(1)\chi_B(1)
$$

by the Jordan degree formula (Lusztig, _Characters of Reductive
Groups over a Finite Field_, §4.23). Type B and C share the symbol degrees.
The core row and the spinor interchange are W, §§4.7–4.8. In the
presence of other primaries the inverse scalings on their reciprocal
pairs centralize a Levi with a **single** remaining classical factor.
This Levi contains the full dual centralizer. Apply the signed
reduction above to this combined core and the free type-A factors.

**Trace rule.** For each pair of Fourier outputs $C,D$ of heights $h,k$
form two signed permutations $w_1,w_2$ of ranks $a-h(h+1),b-k(k+1)$.
Sum over their conjugacy classes with coefficient

$$
 F(A,C)F(B,D)
 \frac{\operatorname{tr}\rho_C(w_1)}{|C_W(w_1)|}
 \frac{\operatorname{tr}\rho_D(w_2)}{|C_W(w_2)|},
$$

where each W in a denominator is the full signed group of that rank.
Include the free torus expansion f with its determinant characters
and the outer induction sign as above. On $w_1$ use the trivial
character. On every cycle of $w_2$ of length l and sign t use the
quadratic character of the cyclic group of order $q^l-t$. Thus −1
contributes $t\delta^l$. On a matched primary x of degree j and sign
$\tau$, put $l=jv$, $t=\tau^v$. The quotient
$(q^{jv}-\tau^v)/(q^j-\tau)$ has parity v by the geometric sum.
The phase is therefore $(x^{(q^j-\tau)/2})^v$, invariant under
Frobenius and inversion. At $h=k=0$ evaluate the ordinary marked
torus sum. For every other term take

$$
 \{d,|e|\}=\{h+k+1,|h-k|\},\qquad
 d\text{ odd},\quad e\text{ even},\quad e<0\iff h<k .
$$

Reserve dimensions $d^2,e^2$ in the positive and negative **element**
spaces. Allocate all remaining cycles as in the
[local rule](#relative-tori-and-local-rows), keeping every matched point
and the nonfixed Green values. Write $\nu$ for the product of cycle signs,
$w_\pm$ for the lists assigned to the two fixed element spaces, and
$m=\max(h,k)$. Multiply by

$$
 \nu(f)^m\nu(w_1)^{m+h}\nu(w_2)^{m+k}
 \eta_+^{(d-1)/2}\mathcal G_d(w_+,u_+)\,L_e(w_-,u_-).
$$

Here $\eta_+$ is the discriminant sign of the positive space in the
ambient normalization $\eta(V)=1$, and $\eta_-$ is the Witt sign of
the negative space. The rows use the
[rational marks and shifts](#signs-and-local-system-coordinates).
For $e>0$ take $L_e=\eta_-\mathcal G_e$, for $e<0$ take
$L_e=\nu(w_-)\mathcal G_{|e|}$. For $e=0$ and absent negative space
take 1. For $e=0$ and occupied negative space require
$\nu(w_-)=\eta_-$ and sum the two ordinary Green transports, related
by determinant reversal, even if equal. An impossible allocation
contributes zero.

**Proof.** Use W, Theorem 5.1 first over sufficiently large fields.
Its odd SO statement is $k=\pi\circ(F\otimes F)$, so invert the
involution separately on the two factors. By W, §§2.2 and 3.8, each
output uses the indicated bipartition and Weyl average with the
additional signs $\nu(w_1)^h\nu(w_2)^k$. The torus characters follow
from §3.8 referring to §3.3. For a height-zero factor one can sum
its balanced symbols first, giving the ordinary unipotent torus
scalar product divided by the Weyl centralizer size. This remains
valid when the other height is positive since everything after the
average depends only on the heights and the marked cycles. There
is no component divisor on this dual side. Orthogonality of the
columns is W, §3.8.

The two seed dimensions in §3.8 sum to
$2h(h+1)+2k(k+1)+1$. The perverse induction shift cancels the
prefactor $(-1)^{a+b}$ since the torus rank removed from the core
has parity $a+b$ and the orbit dimension is even. On the seed, W,
§3.7 gives the power $(d+e-1)/2$ of the discriminant sign. This
exponent is congruent to m modulo two. For $h\ge k$ it is h, and
for $h<k$ it is h when the gap is even and $-h-1$ otherwise.
Orthogonal subtraction gives the seed sign
$\nu(f)\nu(w_1)\nu(w_2)$. This proves the three cycle factors, in
particular the sign on the lower-height list when the gap is odd.

On an odd chain of size $2i+1$, §3.7 uses $\delta^i\eta_{2i+1}$.
The positive mask selects i odd and gives $\eta_+^{(d-1)/2}$ by
the chain normalization below. On the negative seed the positive
choice of e selects i even, giving $\eta_-$ after transport. The
negative choice selects exactly the complementary chains. Multiplying
all the chain signs gives the discriminant of this even seed, by W, §1.6(2), since
$\sum_{i=0}^{|e|-1}i\equiv |e|/2\bmod 2$. By
orthogonal subtraction that sign is $\eta_-\nu(w_-)$. Thus the
complement changes $\eta_-$ to $\nu(w_-)$. On the connected group
the two masks restrict identically, and the complementary extension
differs by determinant. This is why the same corrected Green row
serves both signs, including the
[full-isometry lift on nonsplit supports](#the-full-orthogonal-lift-on-nonsplit-blocks).

For $e\ne0$ both seed spaces admit rational reflections. The
simultaneous reflection realizes the extra centralizer component
already in the inducing group, so the local formula counts one
connected trace per point. For $e=0$ the seed centralizer is
connected. If the full negative space is present, the extra
component now supplies a second transport. Its action on the odd
positive factor is inner, since a reflection there differs by the
central scalar −1 from a special isometry. The two actions on the
negative block give exactly the stated sum. With no negative space
both centralizers are connected. This accounts for every component
factor. As a check, swapping the two heights changes the seed term
by $\eta_-\nu(w_-)$ for $e\ne0$. It exchanges trivial and quadratic
characters on both lists. Without free factors their combined
quadratic character supplies the spinor norm on the torus part,
and $\eta_-\nu(w_-)$ is the spinor norm on the remaining negative
seed since $e^2/2$ is even. For $e=0$ the same factor is one by
the Witt condition. This proves the spinor interchange directly. The [prime-extension argument](#passing-from-large-fields-to-every-odd-q)
below removes the initial field bound.

**A mixed coefficient.** On SO₇ take a positive line, a negative
four-space of sign $\epsilon$ with partition $(3,1)$, and one
nonfixed pair x of sign $\tau$. Let $b=1$ for `2,2(11)` and
$b=-1$ for `2,2(2)`. Take the positive cuspidal $B_2$ and on the
negative rank-one dual space the trivial ($j=0$) or Steinberg
($j=1$) row. The value is

$$
 \epsilon\tau^j\frac{\tau b q-1}{2}\,x^{(q-\tau)/2}
 +{\bf1}_{\tau=-1}\epsilon(-\epsilon)^j\delta .
$$

Indeed, placing x on the quadratic singleton gives its two phases
with weight $\tau^j/2$ each. The [SO₅ calculation](#fixing-the-two-so₅-labels)
gives the uniform part $-\epsilon/2$ and correction $\epsilon b q/2$.
Only the correction picks up the singleton sign $\tau$. The uniform
$B_2$ projection is $(R_{(-2)}-R_{(-1,-1)})/4$, by the rank-two Weyl
average. A second placement requires $\tau=-1$ and uses either
negative singleton, either phase and both component transports.
The remaining quadratic cycle has sign $-\epsilon$, value
$-\epsilon\delta$ and weight $(-\epsilon)^j/2$. Regular Green values
are one. Multiplication by $-1/4$ and the eight choices gives the
second summand. This also separates the Witt sign from the two
rational marks.

### The two-symbol calculation

Here is the formula for the disconnected dual centralizer in even SO.
Start with the fixed core of rank $n_0=a+b$, with $a,b>0$ and Witt
sign $\eta=\eta_A\eta_B$. Its dual involution has spaces of dimensions
$2a,2b$. Write $A,B$ for the marked symbols, of respective Witt signs
$(-1)^{\mathrm{def}(A)/2}$ and $(-1)^{\mathrm{def}(B)/2}$.
We use W, §§2.1–2.2, 3.1–3.6, 4.3–4.4, 5.1 and 9.7–9.8 over large
fields first. The [descent below](#passing-from-large-fields-to-every-odd-q)
specifies the same ordering in each odd characteristic.

**Which rows.** In the full orthogonal group, W labels quadratic-unipotent
characters by ordered symbols and normalizes the cuspidal choices by
Theorem 5.1. Write $\sigma$ for transposition of a symbol. Tensoring by
determinant acts by $(\sigma A,\sigma B)$, a proper similitude of nonsquare
multiplier by $(A,\sigma B)$, and the spinor character by $(B,A)$.
On this core the central character at $-I$ is $\eta_B\delta^b$.
For an O irreducible $\pi$, Frobenius reciprocity gives

$$
 \langle\pi|_{\mathrm{SO}},\pi|_{\mathrm{SO}}\rangle
 =1+\langle\pi,\det\otimes\pi\rangle.
$$

Thus restriction is irreducible unless both symbols are degenerate.
Two irreducible restrictions agree exactly up to simultaneous
transposition. This proves the two choices in the first row of the
selector table and uniqueness in the second. In the third case
restriction has two inequivalent summands interchanged by an isometry
of determinant −1. The argument below resolves them individually.

**Uniform part and degree.** The connected dual centralizer is
$H=\mathrm{SO}(V_+)\times\mathrm{SO}(V_-)$ and the full one is
$S(\mathrm O(V_+)\times\mathrm O(V_-))$. Let $\gamma$ be the simultaneous
graph action on H, realized by a rational reflection in each space.
Let $\alpha,\beta$ be the two connected labels with their forks, and
$c$ the order of the stabilizer of $(\alpha,\beta)$ in $\langle\gamma\rangle$,
understood as the group of order two even when its action is trivial.
Then $c=2$ when both symbols are nondegenerate and 1 otherwise.
The $\gamma$-orbits of two degenerate connected labels are precisely
the two relative forks. By
[Lusztig, Proposition 5.1](https://www.numdam.org/item/AST_1988__168__157_0/)
in the form used in W, §§9.7–9.8, each orbit gives c SO rows.
Their degrees are

$$
 \frac{|{\rm SO}_{2n_0}^\eta(q)|_{p'}}{c\,|H^F|_{p'}}
 \alpha(1)\beta(1).
$$

For the projection take the product of the two connected unipotent
torus expansions above, divide by c, concatenate the marked cycles
and put the quadratic character on every second-factor cycle. The
two fork parities add modulo two. To prove this, write $a(t)$ for
the product of the connected scalar products at a marked pair of
tori t and $z(t)$ for the product of their rational Weyl centralizers.
The SO scalar product with the resulting torus row is
$(a(t)+a(\gamma t))/c$ by the same proposition. The norm squared
of that row is $z(t)|\mathrm{Stab}(t)|$ by torus orthogonality.
Indeed an element centralizing the dual point either normalizes both
tori in H or lies in the extra component, and that coset contributes
precisely when $\gamma$ preserves the connected torus class. Dividing
and summing by orbits gives exactly the sum over all marked t with
coefficient $a(t)/(cz(t))$. If both labels are degenerate their
connected projections are orthogonal to their respective graph
images and have norm one. Hence the orbit calculation gives norm
one for each selected SO projection, proving that it is the full
row. One graph reversal exchanges these two projections.

**Other columns.** Suppose at least one symbol is nondegenerate.
For a pair of output symbols $C,D$ in the two families put

$$
 h=\mathrm{def}(C)/2,\quad k=\mathrm{def}(D)/2,\quad
 d=h+k,\quad e=h-k .
$$

Keep $h+k$ even, with $h>0$ or $h=0,k>0$. The balanced pair
$h=k=0$ is already included in the projection. For each retained pair
use the weight

$$
 2 F(A,C) F(B,D)\,
 \frac{\nu(w_1)^{[h<0]}\operatorname{tr}\rho_C(w_1)}{|Z(w_1)|}
 \frac{\nu(w_2)^{[k<0]}\operatorname{tr}\rho_D(w_2)}{|Z(w_2)|}.
$$

Here the signed permutation classes have ranks $a-h^2,b-k^2$,
Z is their signed-group centralizer, $\nu$ is the product of cycle
signs and $\rho$ is obtained as above with the longer row first.
For `-` replace B by $\sigma B$. Apply the allocation rule below to
the concatenation of $w_1,w_2$ and any free cycles. A length-l
cycle of sign $\tau$ in $w_2$ contributes its evaluation
$x^{(q^l-\tau)/2}$. On −1 this is $\tau\delta^l$. On a primary of
degree j with return sign s, write $l=jm$, $\tau=s^m$.
The quotient $(q^l-\tau)/(q^j-s)$ is congruent to m modulo two.
Thus even m gives one and odd m gives the primary quadratic character,
unchanged by inversion or Frobenius. This proves the symbolic phase
reduction even for a point defined over a smaller field.

For each fixed element block define $L_r$ with signed index r,
using its own assigned cycles w, Witt sign $\epsilon$ and unipotent u.

- For $r>0$ take $\epsilon\mathcal G_r(w,u)$.
- For $r<0$ take $\nu(w)\mathcal G_{-r}(w,u)$.
- For $r=0$ use one on an absent space. On a nonempty space require
  $\nu(w)=\epsilon$ and sum the two connected torus values related
  by a determinant reversal. Retain both even when equal.

The fixed-block contribution is
$\delta^{|d|/2}L_d(w_+,u_+)L_e(w_-,u_-)$.
The positive-defect Green rows here include the
[nonsplit transport](#the-full-orthogonal-lift-on-nonsplit-blocks).
For two nondegenerate symbols let U be the projection, E the sum
of these contributions with even h and k, and J the sum with odd
h and k, using B in its marked order. Include the free factors and
rational induction sign in each. Then

$$
 \chi_+=U+E+J,\qquad \chi_-=U+E-J,\qquad \chi_+-\chi_-=2J.
$$

**Proof.** W, Theorem 5.1 and the involutivity in §2.1 express the
O character by the tensor Fourier transform. The determinant of the
semisimple seed is $(-1)^{e^2}$, so the other parity has zero restriction.
By §3.6(vii) simultaneous transposition multiplies the column by
$\eta$, and by §2.1 it multiplies the Fourier product by the same
sign. Pairing these two terms gives the factor 2. Transposing B
alone multiplies the Fourier product by $(-1)^k$, proving the
difference formula. The two signed weights are W, §3.3(1).
The perverse shift cancels the common $(-1)^{n_0}$ since
$h^2+k^2$ is even. The remaining induction has a single connected
trace by W, §3.2. This also explains why one may omit the ambient
frame reversal on these columns.

The allocation proof below handles two nonempty seeds. When exactly
one seed is empty, the other still permits determinant correction
for an embedding. If the zero-seed element space is nonempty, the
extra component of its full centralizer in G is no longer present
in the inducing centralizer. The same transporter count now has
two cosets. Their isometries reverse the two fixed spaces together.
On the positive-defect side the resulting trace is invariant under
the full isometry group. On the zero-defect side they give the two
indicated Green values. If that space is absent both centralizers
are connected and only one term occurs. This is the component factor
of W, Lemma 7.1, with the two marked torus embeddings retained.

To see the signs, write $i=2j+1$ on a seed with $|r|$ chains. W,
§3.1 selects j even for $r>0$ and j odd for $r<0$. The latter
choice complements the former. The product of the normalized chain
signs $\delta^j\eta_i$ is the seed sign $\epsilon\nu(w)$ by §1.6,
since $\sum_{j=0}^{|r|-1}j\equiv |r|/2\bmod 2$. Complementation
therefore replaces the leading $\epsilon$ by $\nu(w)$. The extra
$\delta$ on the positive element side occurs exactly $|d|/2$ times
in either selection. This proves the local rule including negative
indices.

Finally, centralizing the nonfixed pairs by inverse scalings gives
a rational Levi with a single SO factor on $V_+\perp V_-$. This
Levi contains the **full** dual centralizer, including the reflection
pair. The reduction theorem therefore applies after the two fixed
spaces have been handled together. Apply the signed induction once
with the rational rank of this combined core, append the free
determinant characters and use transitivity. In particular it is
the combined rank and Witt sign that enter the outer induction sign.

### Relative tori and local rows

We give the single-symbol case here. For two symbols use the
signed indices and two sets of cycles just derived.

Write $\nu(w)$ for the product of the cycle signs of a signed
permutation. The relative Weyl group is the full signed permutation
group of rank $N=n_0-h(h+1)$ in B or $N=n_0-h^2$ in D, for residual
rank $n_0$. For each signed class w use the weight
$\operatorname{tr}\rho(w)/|C_{W(B_N)}(w)|$ times the preceding
Fourier weight. Retain the type-A expansions, formal arguments and
$\epsilon_G\epsilon_L$ above. Call the cycles supplied by these
additional factors f. They have product sign $\nu(f)$.

Reserve dimensions $d^2,e^2$ in the +1 and −1 spaces respectively.
In B let d be the odd and e the even number among h and h+1. In D
take d = e = h. The column vanishes if either space is too small.
Allocate the marked cycles of w and f to the remaining spaces as
in the torus formula. Nonfixed blocks use their GL or unitary Green
rows over the return field. The fixed blocks take the relative cycles
assigned to them, say $w_+,w_-$, with **either** sign. The space left
for the cuspidal data absorbs the Witt sign. Write $\eta_\pm$ for the
signs of the whole fixed blocks. In odd dimension $\eta_+$ equals
$\eta_-$ times the product of the signs of the nonfixed primaries
raised to their multiplicities.

The local factor multiplying the nonfixed Green rows is

$$
 \mathcal G_d(w_+,u_+)\,\mathcal G_e(w_-,u_-)
 \begin{cases}
 \eta_+^{(d-1)/2}\eta_-\,\nu(f)^h &\text{in B},\\
 \eta_+\eta_-\,\delta^{h/2} &\text{in D}.
 \end{cases}
$$

Here $\mathcal G_r$ is the [shifted generalized Green row](green-algorithm.md#from-local-systems-to-table-columns)
in the Springer series of defect r, with the component indexing below.
For r = 1 this is the ordinary odd row, including value one on a line.
Only positive defects occur. For r greater than one the identity
contributes zero. Indeed the trivial component character on its
support belongs only to the principal series, and no other character
is available there. The same reasoning excludes very-even supports.
In particular no nonuniform term depends on an arbitrary choice
between two very-even orientations.

**Why this is the allocation rule.** By W, §§3.1–3.3 and 3.7–3.8,
5.1, the higher column before averaging is induced from the marked
tori and a cuspidal trace supported over an involution on a residual
space. Its two unipotent partitions are $(2r-1,2r-3,\ldots,1)$ for
r = d,e. The overall sign $(-1)^{n_0}$ in the Weyl average cancels
the perverse induction shift: the orbit dimension is even and
$N\equiv n_0\bmod 2$ in the retained columns. In D with nonzero
cuspidal support W, §3.2 uses a single SO trace, since it is already
invariant under the other component. Transitivity adds f. The
remaining coordinate sign in W is $\nu(w)^h$ in B and 1 in D.

Apply the local induction formula (Malle–Rotilio, Theorem 2.1, as
above) with inducing Levi M consisting of these tori and the seed SO.
A torus assignment fixes the rational semisimple class in M. Indeed
the remaining forms are determined by orthogonal subtraction, and
both seed spaces are nonzero, so a reflection permits determinant
correction in identifying them. Conversely the assignment embeds by
the same classification of finite-field forms. There is one marked
assignment per distinct point, including all choices of Frobenius
phase. Write $H=C_G(s)^\circ$ and $K=C_M(s')^\circ$ for this
transport of s to $s'\in M$. Both full centralizers have two
components, related by the simultaneous determinant change on the two
fixed spaces. Reflections in rational nonsingular vectors in both
seed spaces realize that component already in M. The number of
transporters for one rational M-class of $s'$ is consequently
$|H^F||M^F|/|K^F|$, cancelling the local coefficient exactly.
There is no extra factor two. In the connected centralizer the
remaining induction is a product on the primary factors, with one
generalized Green calculation on each fixed space. This argument
uses the involution calculation of W, §7.1 only on the residual
support. Nonfixed eigenvalues need not satisfy the hypothesis of
that section.

### Signs and local-system coordinates

Use the Cayley transform $u=(1+X/2)(1-X/2)^{-1}$. It is defined on
nilpotents for every odd p and preserves all invariant flags and
their induced endomorphisms. For the seed of dimension $r^2$ set

$$
 t_r=\lfloor r^2/2\rfloor,\qquad E_r=(r^3-r)/3.
$$

The seed unipotent centralizer has dimension $E_r$: in the
orthogonal dimension formula half the sum of squared column lengths
minus half the number of odd parts is
$(r^2+2\sum_{i=1}^{r-1}i^2-r)/2$. Thus its Springer fibre has
dimension $(E_r-t_r)/2$. The IC transition matrix has diagonal
$q^{\dim\mathcal B_u}$, and the Green kernel multiplies by
$q^{t_r/2}$ after relative Weyl transformation. The result on the
seed is exactly $q^{E_r/2}$, as in W. More generally the stalk
shift for a pair on u relative to this seed is
$\dim\mathcal B_u-(E_r-t_r)/2$ (subtract the two centralizer dimensions
and the dimension of the relative torus, then divide by two).
Multiplying by the seed value gives exactly the kernel shift for
every stalk. S, Theorems 3.8 and 4.2 give the correspondence and
split normalization. Use Theorem 4.3(ii) for principal nonsplit
extensions. For positive defect in nonsplit even SO the relative
Weyl action is trivial, and we compute the full isometry action
on each local system separately below.

One must still identify the lift used in twisting this normalization.
In [Waldspurger, _Astérisque_ 269, VIII.8–10](https://www.numdam.org/item/AST_2001__269__1_0/)
a coordinate inversion is lifted by multiplying the longest seed
chain by −1 to restore determinant one. The orthogonal comparison
character is trivial. Here is why the rank-one calculation applies
also in small odd characteristic. By the normalization of the
relative action on the induced open orbit (Lusztig, _Intersection
cohomology complexes on a reductive group_, Theorem 9.2, and the
minimal Levi reduction in VIII.9), it suffices to check generators.
Permuting neighboring hyperbolic pairs acts only on the GL part
with constant local system. For one inversion, induction adds two
to the longest chain and leaves all smaller chains fixed. In fact
on that enlarged chain of size $2r+1$ the only isotropic kernel line
whose perpendicular quotient has the old partition is its bottom
line, since the image of $X^{2r}$ must die in the quotient. This
orbit is open by the dimension formula, as its centralizer gains
one dimension, exactly the GL₁ dimension.

To check the scalar, deform this long chain with its skew Jordan
shift X by adding $\operatorname{diag}(t,0,\ldots,0,-t)$ in the
anti-diagonal form of S. Off zero the two eigenlines for t and −t
give the two branches of the relative cover. Both tend to the
unique bottom line, and the residual zero chain has size $2r-1$
(the shift with these diagonal entries is cyclic). All smaller
chains are unchanged throughout. The cuspidal local system on each
quotient is trivialized by orientations of the primitive multiplicity
lines on the smaller chains: their signs determine the last sign by
determinant one. More explicitly, the component group on the seed
is the tuples of signs of product one. Restricting to the subgroup
fixing these smaller chains kills it. The chosen lift fixes precisely
these trivializing data on the two branches, which extend identically
to zero. It therefore acts trivially on the open stalk. This proves
the required generator comparison using only invertibility of 2.
For a single one-chain the local system itself is constant.

For a chain of size $i=2k+1$ write $\eta_i$ for its discriminant
in W, §1.6. On the increasing seed of S, (2.9.1), it is $\delta^k$:
the hyperbolic pairs cancel and the middle norm is $(-1)^k$.
Transport to a positive odd space of sign $\eta_+$ scales every
chain by that square class. For an even space of sign −1, S, §2.10
changes just the **smallest** odd chain. Removing split hyperbolic
planes for the relative torus leaves these signs unchanged. When
the torus is twisted, the lift just proved changes only the
**largest** seed chain. This distinguishes the origin change from
the change of lift.

For a single positive symbol in B, W, §3.7 selects k odd on the positive space and k even on
the negative space, with factors $\delta^k\eta_i$. Neither largest
chain is selected, since d is odd and e even. Thus the product on
the transported origins is $\eta_+^{(d-1)/2}\eta_-$. In addition W
uses the sign of the whole cuspidal space to power
$(d+e-1)/2=h$. With ambient sign one this is
$(\nu(w)\nu(f))^h$. Multiplying by the coordinate sign above
leaves exactly $\nu(f)^h$. In D, W, §3.1 selects k even on both
spaces, with $\delta^{k+1}\eta_i$ on the positive side and
$\delta^k\eta_i$ on the negative side. Both largest chains again
drop out. The cuspidal space sign to power h is one, and the
extra δ occurs h/2 times. This proves the displayed formula.

**Marking convention.** On a general support use S, §§2.9–2.10 for
the origin and §§3.4–3.8 for characters. Each interval flip gives
the sign of the corresponding odd multiplicity space. Simultaneously
complementing all flips changes nothing on SO, so omit the last
bit after making it zero. The public label records bits in order,
with 11 for zero and 2 for one. Pair a mask with a point by the
binary dot product. Use the Springer provider's change of basis
for three distinct singleton odd sizes (two bits $x,y$ map to
$x+y,x$).

For four distinct singleton odd sizes, possibly with additional even
pairs, care is needed. The native CHEVIE Spin-quotient ordering used
in the raw Green tables is a permutation of the character indices,
not a linear change on all eight interval masks. Here we fix the
character frame explicitly. The principal masks 011 and 110 go to
010 and 001. Fix the remaining basis vector 001 by its native image 100. These three independent images specify our marking, including the
choice inside a pair invisible to the principal series. Linearity
forces 101 to go to 011, as in the defect-four block. The four
defect-two masks in order 001,111,100,010 then give 100,101,111,110.
The native images are 100,101,110,111. The discrepancy is exactly
the interchange of the last two masks. On these four rows it is the
linear operation $(a,b,c)\mapsto(a,b,c+b)$, hence on the column it is
$(i,j,k)\mapsto(i,j+k,k)$. The evaluator performs this transport only
on that series. It fixes the identity point and leaves the original
tables and all uniform columns unchanged. The test on (7,5,3,1)
checks all eight points in both forms. For other supports the raw
interval basis applies except for the two-bit change described above.

### The full orthogonal lift on nonsplit blocks

This step matters even for a single separating coefficient. The
cached Green matrix uses ordinary binary component characters on
every support. We must transport them to one common Frobenius
normalization before using a positive even defect on a nonsplit
element block. The following gives the full-isometry lift of
[Waldspurger, _Astérisque_ 269, VIII.11–12](https://www.numdam.org/item/AST_2001__269__1_0/),
with the change of rational representative made explicit. We give
the line-restriction argument because that volume imposes a large
characteristic hypothesis. Here p need only be odd.

Fix a defect $r>0$ even. On a support $\lambda$, write $m_i$ for
the multiplicity of odd size i. A local character has an interval
mask $b_i$ modulo simultaneous complementation. List the sizes with
$m_i$ odd in **increasing** order $j_1,\ldots,j_{2t}$ and set

$$
 N(b)=\sum_{l=1}^{2t}(-1)^{l+1}b_{j_l}.
$$

Use the unique lift $\tilde b$ with $N(\tilde b)=r/2$. Indeed
the distinguished symbol starts with the first entry in the top row
and alternates. Each odd size gives an interval of length $m_i$,
and an even pair gives a double. A flip in an even-length interval
leaves the defect unchanged and flipping an odd-length interval
changes it by minus twice its initial row surplus. Thus the signed
defect after flipping is $-2N(b)$, and complementation changes its
sign. This is precisely VIII.11 in reversed list order. The positive
seed selects the first, third and subsequent alternate odd sizes.

**Transport lemma.** Normalize the cuspidal system to one on the
split representative and extend it to the full isometry group by
that seed mask. On each top local system the corresponding lift is
$\tilde b$. In particular changing Frobenius by a reflection in
the multiplicity space of size i contributes $(-1)^{\tilde b_i}$
relative to the split normalization.

**Proof.** The action on an SO local system has exactly two possible
extensions because the component groups consist of sign tuples with
and without the product-one condition. On the seed the statement
is the chosen extension. For positive defect the residual rank-zero
seed space has dimension $r^2>0$. Use a reflection there when
extending to a disconnected isometry. It commutes with the relative
signed permutations up to connected Levi action, as the signed
permutations permute hyperbolic pairs and correct determinant on
the longest chain. The seed reflection can itself be chosen on that
chain. In particular the relative modules have no additional graph
permutation.

If the relative rank is positive, restrict the bipartition by removing
a corner. The branching is multiplicity one. By S, (4.14.1–2), one
entry of the Springer symbol decreases by one, keeping the same
ordered rows. Use the order of defect $-r$ at both ends. In the
ordered list of entries there is no crossing of unequal entries
except the formation or separation of a double. In terms of chains
(S, §§3.6(b), 4.9) one odd chain shortens by two, two equal odd
chains shorten by one to an even pair, or an even pair shortens
by one to two odd chains. A pair of zero entries can be dropped.
There is an untouched odd chain in each move. In the first case
there were at least two odd chains. In the second the two removed
chains at one size leave the parity of its multiplicity unchanged,
so there remain at least two odd-multiplicity odd sizes. In the
third the old odd chains remain. On such a surviving chain the two
masks agree. In fact its single stays in its original row and its
position in the alternating order is unchanged modulo two. When
intervals join or split, the row of each surviving single still
reads the flip of its new interval. Dropping a leading double
shifts both rows equally.

Choose the line of S, §4.9 in the changed summand, leaving that
surviving chain orthogonal to it. The induced quotient is split with
the stated normal form. For a shortened odd chain, removing its ends
changes the anti-diagonal sign as required by (2.9.1). For a pair
the two primitive lines make a hyperbolic plane. Reflect on the
untouched chain, acting by −1 there and trivially elsewhere. This
common determinant-reversing isometry fixes the line and acts by the
same reflection on its quotient. It fixes a top incidence component
(the closure of the identity double orbit in these adapted frames).
It fixes them all because the two connected-group component groups
act transitively on that set and commute with the reflection
(S, §§4.7–4.8 and the argument of Lemma 4.13). Split Frobenius
also fixes them by Proposition 4.10.

Now use the twisted restriction identity S, Corollary 1.9, on
Frobenius composed with this reflection. With the two local
characters extended by their proposed signs, the reflection factors
on the two fibres cancel. The trace on the multiplicity space is
therefore the split trace with the same power of q. Since the
restricted relative summand has multiplicity one and the action on
the relative Weyl group is trivial, this determines the scalar on
the entire relative module by (1.6.2) and induction. Equivalently,
the two proposed lifts agree on the common reflection, which
distinguishes the two extensions. This proves the lemma. The proof
only needs a **common** reflection for each restriction step. The
smallest odd size of the source need not give the chosen reflection
on the quotient. Thus we use the restriction identity directly here
rather than assigning a common trivial sign to all nonprincipal
systems at the smallest-chain representatives.

**Conversion to the cached row.** The nonsplit origin in this guide
changes the shortest odd chain on each support. Changing the seed
there contributes −1. Consequently the multiplier on the cached
interval character, relative to that seed, is

$$
 (-1)^{1+\tilde b_{i_{\min}}}.
$$

The relative Weyl pairing and IC transition coefficients are unchanged.
Indeed the relative action is split and all its irreducibles have
identity extension, so the same triangular factorization computes
the transition between compatibly normalized functions. Only the
expansion of local systems into rational columns changes. If $R(x)$
is the row in the linear marking and B the set of masks acquiring a
minus sign, subtract

$$
 \frac{2}{|A(u)|}\sum_{y\in A(u)}R(y)\sum_{b\in B} b(x)b(y)
$$

from $R(x)$ by binary character orthogonality, writing b also for
its sign character. This works even if no translation of points
realizes all multipliers. It preserves the supplied Green table and
the principal series. In particular the sign is applied separately
to each element block, even when the **ambient** space is split.

For example, on $(5,3,1,1)$ the defect-two systems, in the increasing
size order $1,3,5$ with last bit suppressed, are 01 and 11. Their
positive lifts select $\{3\}$ and $\{1,3\}$. The correction on the
nonsplit space is respectively −1 and +1. For the dual positive
rank-four row `.3` in the nonsplit form and a split negative plane,
the two values at `5311(11,11)` are $(q^3\pm\delta q^4)/2$.
Changing the second component reverses their order. Changing just
the first from `11` to `2` gives two zeroes. Omitting the transport
would give a rational noninteger $q^3/2$ on the first class.

### Passing from large fields to every odd q

We spell out the hypotheses of this step. W, introduction and
Theorem 5.1, states a comparison for odd $q>2n$. The size issue
concerns comparison of inductions. See
[Taylor–Tiep, §§1.12–1.13](https://arxiv.org/pdf/1809.00173v5#page=3)
on the numerical bound. We need only its sufficiently-large-field
form at each fixed odd p. We also use two preprint results,
[Cotner, Theorem 1.2, v1](https://arxiv.org/pdf/2609.22331v1#page=2)
and [Geck, Lemma 2.2 and Proposition 3.3, v1](https://arxiv.org/pdf/2612.10910v1#page=3).
The deduction uses signed base change for **connected** reductive
groups, including rational twisted Levi subgroups, after restricting
any O characters to SO.

Fix q, the rank, all parameters over q and the point g. Choose
arbitrarily large primes $\ell\equiv1\bmod M$, where M is divisible
by $4p$, all base group and torus orders involved and all orders of
the finite cycle and diagram actions (Dirichlet's theorem). Set
$Q=q^\ell$. The extension groups have order prime to $\ell$ by
their order polynomials since $Q\equiv q\bmod\ell$. Discard finitely
many primes to meet the comparison and base-change bounds and clear
all fixed denominators. All signs, cycle types and Weyl words persist.
Each type-A determinant character is pulled up by norm. At the
original points the norm raises to power $\ell$, so the character
value is unchanged. This applies also on the unitary torus with
inverse Frobenius. The component labels persist because discriminants
are unchanged by odd-degree extension. The same holds for a marked
very-even orbit, since the two orientations are defined over the
base. It follows directly that the candidate at Q on g is congruent
to the candidate at q modulo every prime above $\ell$.

Here signed base change takes the named unipotent row to the same
row upstairs. To see this, it is a signed isometry on irreducibles
and commutes with torus induction by Cotner. Torus characters lift by
norm. A nonzero pairing with a trivial-character torus identifies
the unipotent series. The complete list of torus multiplicities,
independent of field size for the marked forms, identifies its row
even up to sign. We give the elementary detail behind the last
assertion, using the classical principal Fourier formula
(Lusztig, _Characters of Reductive Groups over a Finite Field_,
Chapter 4, and W, §2.1). Invert the ordinary Weyl character table,
or the preferred-extension table on the nonsplit coset, to read the
balanced output symbols. Distinct families have disjoint nonempty
supports. Within a family the principal choices choose a fixed
number of singles on top, half in D or the ceiling of half
in B. All interchanges of one chosen and one unchosen entry
occur. If two rows agree up to sign, the quotient of their signs
is constant on those choices. By the pairing formula their flip
vectors therefore differ by a vector orthogonal to every two-entry
flip. Such a vector is constant, which gives only a simultaneous
transpose. In D it suffices to test one order, since the opposite
order has the same fixed Witt multiplier for both rows. A family
with one choice has only one row except for the degenerate D pair,
which is distinguished by the two split Weyl constituents. This
proves injectivity, and the same nonzero coefficient fixes the
positive sign. The type-A version follows from the ordinary symmetric
group character table with the fixed unitary signs.

By the same base-change theorem, transitivity and the original
full-centralizer reduction, the induced irreducible therefore also
lifts with the specified parameters. The rational rank sign persists.
Geck's signed Glauberman congruence now makes its actual value
downstairs congruent to the large-field formula at g. The difference
between the proposed and actual values at q lies in a fixed number
field. After clearing fixed denominators a nonzero difference would
have nonzero integral norm divisible by infinitely many primes.
This proves equality at q. No small-field phase is selected by a
numerical fit.

For the odd SO core with two fixed dual spaces, use the marked
torus with trivial characters on the first list and quadratic
characters on the second. Odd extension preserves both marks.
A nonzero pairing identifies the involution series. By the
connected-centralizer Jordan decomposition (Lusztig, §4.23)
the torus multiplicities in that series are the tensor product
of the two unipotent multiplicity lists. The rational rank sign
is positive because the core and its split dual centralizer both
have rank $a+b$. No Weyl element fixing the dual point exchanges
the lists. Both lists are nonzero and their lines identify their
rows by the single-symbol argument above (the same flip argument
works for proportional lists since the nonzero entries in a family
have fixed absolute value). Equality up to sign of two nonzero pure
tensors implies proportionality in each factor by contraction with
a linear functional on the other. Thus signed base change identifies
both labels and a nonzero product fixes the overall sign. The same
congruence and norm argument proves the formula for every odd q,
including after adding the free factors.

In even SO with two fixed dual spaces, torus multiplicities identify the
connected-label orbit but are constant on the two members of a
nondegenerate pair. We descend **each function**, as follows.

First omit the free primaries. For sufficiently large $\ell$ the
large-field functions are irreducibles. The field automorphism of
order $\ell$ permutes the quadratic-unipotent irreducibles, a set
of bounded size in fixed rank by the ordered-symbol list and
Clifford restriction. Hence it fixes each row. The congruence of
Geck, Lemma 2.2, identifies each value on the base group modulo
$\ell$ with that of a signed irreducible of the base group. The
candidate itself specializes compatibly at every element. Indeed
quadratic powers are unchanged because their cyclic order ratios
are odd, the interval lifts use only the Jordan data, and
$\delta_Q=\delta_q$. All remaining operations are fixed rational
polynomials and finite sums with fixed denominators.

There are finitely many signed irreducibles of the base group.
Take a common infinite subsequence of primes with constant descents
for the finite list of ordered rows. For every base element the
difference from the symbolic candidate is now zero modulo infinitely
many primes in a fixed number field. Clearing denominators and taking
norms proves equality. The sign is positive by the degree formula:
the value at 1 agrees with that rational function at infinitely many
extension sizes and hence identically, and the group factors and
generic degrees are positive at q. The two descents are distinct by
injectivity of signed base change for each such prime. Every recurring
subsequence gives those same functions. This defines the ordering at
small q without making a choice between two equal projections.

To see that the connected labels persist, apply Cotner's theorem to
each marked torus. Norm pullback preserves its dual point because
the lattice norm $1+F^*+\cdots+(F^*)^{\ell-1}$ divided by
$(F^*)^\ell-1$ is $(F^*-1)^{-1}$. A nonzero pairing identifies the
rational series. The orbit sum of the two tensor projections
determines the individual graph-invariant factors up to scale by
taking the two tensor factors. If a factor is degenerate its graph
sum retains the underlying equal bipartition by Weyl orthogonality.
In the case of two degenerate factors the graph-anti-invariant
tensor also survives, with a sign recording the relative fork.
These projections thus recover exactly the connected-label orbit
by the injectivity argument above. The factor c gives the full
number of rows over it. Finally signed base change commutes with
induction from the combined rational Levi. This carries the result
to all admissible free primaries with their given determinant
characters, in either orientation. It also preserves the spinor
exchange since the torus signs and all fixed-space discriminants
persist.

## Limits and verification

The tests recover the unipotent input tables in both SO₈ forms and
isolate the product $q^4q$ at the height-two SO₁₃ seed by averaging
against its component character. The SO₇ line-Levi test retains both
formal determinant arguments. These are consistency checks. The
parabolic calculation at SO₅ supplies an independent ordered check.
The verification does not enumerate arbitrary-rank character tables.

The even SO tests retain both constituents on regular unipotents,
induce their difference through a marked GL₁, compare both relative
forks on a very-even pair, and check the four rational labels on
(5,3,1,1). These are tests of the calculation, independent of the
prime-extension argument.

The odd SO tests also check both symplectic labels on SO₅, the
two rational marks with a nonfixed pair on SO₇ and the additional
free linear and unitary arguments on SO₉. Component averages on
SO₉ and SO₁₁ distinguish an absent negative space from an occupied
plane at zero negative defect. The SO₁₇ test isolates the signed
defect-four term in both Witt forms of the negative element space.

These formulas apply to the vector groups in odd characteristic.
The supplied element may have both fixed signs, mixed unipotent
parts and disconnected centralizer. The [polar-quotient route](#odd-so-in-characteristic-two)
covers odd SO in characteristic two. For [even SO in characteristic two](#even-so-in-characteristic-two),
the Jordan catalog retains the connected label of the single fixed space
and the evaluator uses its local unipotent column.
