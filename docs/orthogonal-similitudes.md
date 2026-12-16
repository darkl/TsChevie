# Ordinary characters of even orthogonal similitudes

For odd q, [full connected GSO](#full-connected-gso-at-odd-q) accepts
either multiplier class. The [outer GO calculation](#nonsquare-outer-go)
covers the two trivial and Steinberg extensions and multiplier twists on
the nonsquare coset. For the scalar product construction use the
following interface.

## Scalar transport

Use `evenOrthogonalSimilitudeCharacterExpression` with an SO vector
datum of dimension 2n, n≥2, and its split or nonsplit Frobenius. The descriptor
`{ kind: 'gso', specialOrthogonal: S }` selects connected similitudes.
`{ kind: 'go', specialOrthogonal: S }` selects full similitudes, with an
ordered O character. Here GO means similarities of the quadratic form.

Supply normalized isometry data h and the multiplier μ in g=ch,
where c²=μ. The returned `group` and `coset` retain the underlying SO
vector datum. The `sources` retain the delegated SO/O expressions,
including their rational unipotent labels and connected orientations.
This API evaluates supplied representatives.

| Field  | Supported group                         | Scalar and character conditions                                                                          |
| ------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Even q | Full GSO or GO                          | c is the unique square root of μ in the base field. The scalar character is independent of the SO/O row. |
| Odd q  | Square-multiplier subgroup of GSO or GO | Supply a base-field root c. The scalar character and SO/O row must agree at −I.                          |

In even characteristic the [SO evaluator](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
handles every supplied connected class and row. The [outer O guards](outer-orthogonal-traces.md#domain-and-ordering)
still apply. At odd q all supplied SO/O rows and normalized rational
classes are available on the square subgroup. The degree refers to an
irreducible of that subgroup. It does not specify an irreducible of the
full group on nonsquare multipliers.

## A formula at even q

This example selects the nonsplit four-dimensional vector form and an
outer symmetry. Both the determinant character η and scalar character σ
remain formal. The terms have coefficient q−1 and arguments (1,c).

```ts
import {
  rootdatum,
  symbolicElement,
  Rational,
  CyclotomicNumber,
  evenOrthogonalSimilitudeCharacterExpression,
} from 'tschevie';

const multiplier = symbolicElement('mu', { fieldDegree: 1 });
const value = evenOrthogonalSimilitudeCharacterExpression(
  { kind: 'go', specialOrthogonal: rootdatum('so-', 4) },
  {
    orthogonal: {
      characteristic: 2,
      factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
      residual: { rank: 1, form: 'split', characterIndex: 0 },
    },
    scalarCharacter: 'sigma',
    extension: 1,
  },
  {
    orthogonal: { kind: 'even-field', cycles: [], fixed: 'reflection' },
    multiplier,
  },
);
console.log(value.multiplierDomain);
console.log(value.scalarRoot.expression.kind);
console.log(value.terms[0].coefficient.toString());
console.log(value.characterCoordinates.map((x) => x.name).join(', '));
console.log(
  value
    .specialize({
      fieldSize: 4,
      eigenvalues: { mu: new Rational(1, 3) },
      character: [1, 1],
    })
    .value.equals(CyclotomicNumber.rootOfUnity(3, 2).mul(3)),
);
```

```text
all
even-square-root
q - 1
eta, sigma
true
```

The `even-square-root` expression is independent of a chosen generator
or numerical q. Its finite-field specialization uses the inverse of 2
modulo q−1. An optional supplied `scalarRoot` is checked against the same
equality. The parameter h describes g/c, so its nonfixed eigenvalues are
already normalized to reciprocal pairs.

## Odd q and the central-product condition

Keep both μ and c symbolic, with the separate class condition c²=μ.
A scalar character σ acts on c. To express a multiplier character ω,
choose σ=ω². The free character coordinates are the SO determinant
characters followed by σ, all in the existing root-of-unity calibration.

Let $m_i$ be the sizes of the free dual GL/unitary partitions and $k_i$ their
determinant-character residues. Let the fixed negative dual space have
rank t and Witt sign $\epsilon_-$, with $t=0$ and $\epsilon_-=1$ when absent. An isolated
negative plane means t=1. Set

$$
 A(q)=\frac{t(q-1)+1-\epsilon_-}{2}
   +j\frac{n(q-1)+1-\epsilon}{2},
$$

where ε is the ambient Witt sign and j is 1 exactly when the row has a
spinor twist. The scalar residue e must satisfy

$$
 e+\sum_i m_i k_i+A(q)\equiv0\pmod2.
$$

This is inspectable as a `scalar-trivial` character condition, with
weights (m₁,…,m_l,1), offset A(q), and modulus 2. The coefficient
polynomials and formal arguments are available before selecting any q.
Class conditions and dual-character conditions are checked even on a
zero trace.

For GO supply `extension: 1` or `-1` for a graph-invariant SO row.
The two choices agree on the identity component. For an interchanged
pair supply `extension: 'induced'`. On a connected class the
formula adds the two SO conjugates. On an outer class it is zero.

## Proof of the scalar reduction and the parity

The similitude convention agrees with [Kret–Shin, §2](https://www.cambridge.org/core/journals/journal-of-the-institute-of-mathematics-of-jussieu/article/galois-representations-for-even-general-special-orthogonal-groups/3A5DEC7990ECF37D160AB03D7F95FAF2).
The following finite-point statements and label translations follow
directly. They apply to either rational Witt form.

Let H be SO(V) or O(V) and let K be the corresponding similitude
subgroup with square multiplier. The homomorphism

$$
 \mathbb F_q^\times\times H(q)\longrightarrow K(q),\qquad (c,h)\longmapsto ch
$$

is onto by dividing by a square root of the multiplier. Its kernel
consists of the pairs (c,c⁻¹I) with c²=1. At even q this kernel is
trivial and every multiplier is a square. The square-root map on the
base field is multiplicative, giving a direct product. At odd q the
kernel is generated by (−1,−I). Thus σ⊗χ descends exactly when
σ(−1)ω_χ(−I)=1. Every irreducible of K arises this way, by pulling
back to the direct product and using its irreducible tensor factors.
The resulting character formula is exactly

$$
 \chi_{\sigma,\chi}(ch)=\sigma(c)\chi(h).
$$

This proves preservation of each rational label of h. At odd q the
other root gives (−c,−h). The same kernel condition makes the value
unchanged on this alternative presentation.

Here is the central-character computation in the library's coordinates.
The left action of a rational central element on the
[Deligne–Lusztig variety](https://doi.org/10.2307/1971021)
agrees with its right torus action. Hence the θ-isotypic virtual
representation has that central character, as does each constituent
with nonzero multiplicity. Every irreducible occurs in such an
induction. This determines the central character independently of
any missing nonuniform values.

On a free factor of size m_i the determinant of −I is (−1)^m_i.
Its contribution is (−1)^(m_i k_i). On the fixed negative dual factor,
write d_l and δ_l for the signed lengths of a rational torus.
Its prescribed quadratic characters contribute

$$
 (-1)^{\sum_l(q^{d_l}-\delta_l)/2}
 =(-1)^{(t(q-1)+1-\epsilon_-)/2}.
$$

Indeed q^d≡1+d(q−1) modulo four and the parity of the number
of negative torus cycles is determined by their product ε_−.
The positive unipotent factor has trivial rational central action.
The two individual SO constituents in one series have the same
central character.

Finally the [spinor convention](orthogonal-character-values.md#spinor-norm-twists)
gives ω_spin(−I)=κ(det V)=ε κ(−1)^n. One can see this by factoring
−I into the orthogonal reflections of a diagonal basis and multiplying
their quadratic values. This adds the second term of A(q). Combining
the factors proves the displayed parity for every odd q.

The two O extensions of an invariant SO row have the same central
character, since −I has determinant one. For a noninvariant row,
Clifford induction restricts to χ+χ^τ and vanishes off SO.
The two summands have the same central character because τ fixes
−I. This proves the same parity for both kinds of O labels. The graph
action on labels is the [existing fixed-symbol action](outer-orthogonal-traces.md#character-and-extension-labels).

These are scalar and normalization deductions from the published
isometry character inputs. They introduce no additional local trace
formula.

## Full connected GSO at odd q

Use `gsoCharacterExpression` on either SO vector datum in dimension
$2n\ge4$. This computes one full GSO irreducible on a supplied class.
The following example uses the two members of the split four-dimensional
tensor frame. The multiplier character stays formal.

```ts
import { gsoCharacterExpression, rootdatum, symbolicElement } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
for (const orientation of ['even', 'odd'] as const) {
  const f = gsoCharacterExpression(
    rootdatum('so', 4),
    {
      orthogonal: { factors: [], residual: { rank: 2, characterIndex: 1 } },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare',
      multiplier: mu,
      scalarRoot: c,
      cycles: [],
      exchanged: { rank: 1, form: 'split' },
      orientation,
    },
  );
  console.log(orientation, String(f.terms[0].coefficient), f.characterCoordinates[0].name);
}
```

```text
even 1 omega
odd -1 omega
```

The following deductions use the [SO character calculation](orthogonal-character-values.md#localizing-the-other-fourier-columns)
and its hypotheses, including the [all-odd-field comparison](orthogonal-character-values.md#passing-from-large-fields-to-every-odd-q).
They concern **supplied labels**, with the same finite expansion budget.
No enumeration of all characters or all eigenvalues is needed.

### Nonsquare class marks

Put $K=\mathbb F_{q^2}$ and choose $c\in K^\times$ with $c^2=\mu$ and
$c^q=-c$. In a rational basis $h=g/c$ satisfies $F(h)=-h$.
Use the eigenvalues of **g** for this branch. Match x to $\mu/x$.
The nonfixed primaries are signed cycles of degree d, multiplicity m,
and sign $\tau$. The return satisfies $x^{q^d}=x$ or $\mu/x$
respectively. They use the same primitive-orbit, disjointness and
partition conditions as the [signed-cycle construction](symbolic-deligne-lusztig.md).
A positive block is hyperbolic and a negative one has Witt sign
$(-1)^m$, by the GL pair and Hermitian descriptions.

The remaining two eigenspaces for $c,-c$ are nondegenerate, exchanged,
and each has dimension M. Taking determinants on the pairs gives

$$
 \det(g)/\mu^n=(-1)^M.
$$

For GSO write $M=2r$. Supply `exchanged` of rank r with one
K-form and one native rational SO label for its unipotent part.
Omit it for $r=0$. To see the form rule, descend the two spaces by
the trace of the K-bilinear form. Each diagonal line of coefficient b
gives determinant of square class $\Delta N(b)$, where $\Delta$ is
a nonsquare (the trace pairing has determinant $4\Delta$ in the basis
$1,\sqrt\Delta$). Thus in even K-dimension the Witt sign is unchanged.
Multiply it by the free-block signs to get the prescribed ambient sign.
A simultaneous determinant change on both members is proper and
rational. Consequently the return unipotent mark is taken up to
**full** K-isometry, including fusion of a very-even pair. All base
multipliers are squares in K, so they add no further fusion on this
block. The nonfixed centralizer factors are GL or unitary, where
partitions suffice.

There is still an ambient orientation. Write
$K_0=\mathbb F_q^\times\mathrm{SO}(q)$ and use orientation and
multiplier square class as coordinates on $\mathrm{GO}(q)/K_0$.
Both bits occur independently by reflections and surjectivity of
the multiplier on GSO (Lang's theorem for SO). A square-multiplier
element centralizing g rescales to an isometry. It has determinant
one on every reciprocal pair, and equal determinants on the two
conjugate fixed spaces, hence determinant one in total. Since g
itself centralizes g, the image of its centralizer is precisely
$\langle gK_0\rangle$. Thus each nonsquare GO class gives two
$K_0$-orbits. For proper g these are the two GSO classes exchanged
by graph conjugation. For improper g the two orbits fuse under GSO.

Use `orientation: 'even'` for forward Frobenius lists with the marked x
on each copy. On the exchanged block mark r double-length cycles
starting at c, all positive except one negative if the return is
nonsplit. The other orientation reverses one hyperbolic pair.
Witt extension gives an isometry realizing any identification of the
primary data, and the determinant argument proves that the two
choices differ by exactly this orientation. Changing c to $-c$
requires toggling that bit precisely on a nonsplit return, since
moving the start across a negative wrap reverses one pair.
The tests check both the mark and its effect on character arguments.

### Choosing the extension

Supply an [SO Jordan row](orthogonal-character-values.md#character-and-class-parameters),
including its embedding mark. Write A and B for the dual positive
and negative symbols, counting an absent space as degenerate.
If both symbols are nondegenerate, choose either SO constituent and
`extension: 'induced'`. Otherwise choose `1` for the marked lift or
`-1` for its twist by the quadratic multiplier. In all cases append
one multiplier character $\omega$ with exponent b. These labels
allow equivalent presentations.

Here is the justification. The inclusion of SO in GSO is a regular
embedding. The dual map from GSpin to SO has connected central
kernel, and the derived group upstairs is simply connected. The
centralizer of a lifted parameter is connected. Its projection is
the identity component of the projected centralizer, since the
commutator on the inverse image of that component takes values in
the finite intersection of the central kernel with the derived group.
Lang's theorem gives rational lifts. The component outside the
connected centralizer exists exactly when both fixed spaces occur.
It reverses their two orientations simultaneously. It takes a lift
to its translate by the nontrivial central element of order two,
because the commutator is nontrivial and its square is trivial.
In character terms this is the quadratic multiplier twist.

By connected-centre Jordan decomposition and equivariance under
central twists ([Geck–Malle, §4.7](https://doi.org/10.1017/9781108779081)),
the twist stabilizes the row exactly when both fixed labels are
nondegenerate. Indeed it fixes the unordered nondegenerate symbols
and exchanges each degenerate fork. No larger multiplier self-twist
is possible since scalar multipliers include all squares. The
[SO stabilizer calculation](orthogonal-character-values.md#the-two-symbol-calculation)
then gives the same constituents on restriction. Equivalently
Clifford theory for the cyclic multiplier quotient gives multiplicity
one, and the squared restriction norm is the self-twist order. In
the pair case the two constituents are interchanged by a nonsquare
similitude. The induced trace vanishes on nonsquares, **after**
validating the class, and adds both rows on the square subgroup.

On `kind: 'square'` supply $h=g/c$ over the base field. Multiply the
SO value or sum by the scalar character of exponent

$$
  A(q)+\sum_i m_i k_i+2b
$$

on c with the offset above. The choice of root changes both factors
by the same sign. This recovers every permitted central character,
since $2b$ ranges over the even residues.

### Torus phase and connected reduction

Use the common multiplier lattice. On a unitary dual primary of
degree d, size m, the determinant generator to power $q^d+1$ is
$\mu^m$. Hence changing its residue by $q^d+1$ also changes b by m.
Positive primaries have modulus $q^d-1$ with no shift. On a relative
cycle of length j use the norm for GL and for a unitary factor use

$$
 \prod_{i=0}^{j-1}
  \mu^{[i\ \mathrm{odd}]}x^{(-1)^i q^{di}} .
$$

This follows by taking determinants on one half of the pairs along
the signed return. On the dual side each odd turn exchanges d pairs,
contributing parity $d\lfloor j/2\rfloor$. In the SO signed-word
convention a negative cycle of length l reads the other $l-1$
entries in the reciprocal half, relative to the forward list. Add
that conversion for every negative free cycle when using forward
coordinates. At relative length one this gives the original SO
character frame. The same alternating-turn correction is required in
SO on either characteristic branch. Omitting it separates two tori
in a single unitary factor into different embeddings.

For a fixed negative space B of Witt bit $e_B$ (one for nonsplit)
put, on its marked torus with k negative cycles,

$$
 \lambda_B=\mu^{(e_B-k)/2}\prod_{(l,\tau,x)} x^{(q^l-\tau)/2}.
$$

These powers are formal multiplicative character arguments in the
common root-of-unity chart. A fork reversal multiplies the phase
by $\kappa(\mu)$. The [lattice calculation for the spin lift](symplectic-character-formulas.md#similitude-series-and-descent)
applies word for word because the coordinates here are also the
chosen vector half and the multiplier. Applying $q\phi-1$ to
the half mark on B gives the displayed powers and evaluating at
$cI$ gives the B part of $A(q)$. For a spinor twist apply the
analogous $\lambda_V$ on the marked element torus, once. When B
is evaluated by a nonuniform term, use its complement J instead,

$$
 \lambda_B=\lambda_V\lambda_J^{-1}\mu^{e_B e_J}.
$$

This follows by adding the half marks and using
$e_V=e_B+e_J-2e_Be_J$. Use the complement fork in this division.
The ambient orientation of the chosen row is applied to the torus
embedding. A separate spinor twist always uses the original element
frame.

Expand each free dual row in its GL/U torus basis. Apply the
[SO single-symbol transform](orthogonal-character-values.md#from-an-ordered-symbol-to-a-weighted-average)
to each fixed label. Its uniform part uses both D fork indices,
with ordinary torus multiplicity divided by the rational Weyl
centralizer. A plane contributes just its one signed cycle. In the
extension case at most one fixed symbol has higher terms because
a degenerate symbol is uniform. Thus one may expand the other fixed
factor entirely into tori. Connected-centre compatibility with
Lusztig induction (Geck–Malle, Theorem 4.7.2) proves this substitution
by applying it to the Levi retaining the remaining fixed space.
For a remaining negative space first use the full spin twist and
inverse complementary phase just computed. The overall sign is
$\epsilon_G\epsilon_{C^*}$ with $\epsilon$ equal to minus one to
the rational split rank. The two intermediate Levi signs cancel.
The common scalar torus cancels too. The fixed factors contribute
ranks $r-e$ each and the free factors contribute m or
$\lfloor m/2\rfloor$ for GL or U. This gives the induction sign
used in the ordinary SO formula.

For positive even height h, expand the remaining almost column
as the signed-cycle average of induction from its cuspidal almost
column in rank $h^2$. The weight on w is its bipartition character
divided by the signed centralizer order, with the same Fourier
weight $2F$ as in SO. To justify this class-function identity
use [Waldspurger, §§3.1–3.3, 3.7–3.8, Theorem 5.1](https://www.numdam.org/item/MSMF_2004_2_96__1_0/)
first over sufficiently large odd fields. The rank sign cancels the
induction shift [as in SO](orthogonal-character-values.md#relative-tori-and-local-rows).
The identity of coefficients is field independent. Indeed successive
restrictions at signed cycles on these graph-invariant symbols have
the [hook and cohook matrices](orthogonal-character-values.md#nonuniform-localization-at-every-even-q)
by Asai's rule and the positive-length restriction argument there,
which uses only unipotent Harish–Chandra series and works also at
odd q. All remaining ranks are at least $h^2$. Equivalently one can
apply signed base change and the SO comparison on these unipotent
rows. Restriction from GSO to SO identifies the unipotent bases
([Geck, Lemma 4.4](https://arxiv.org/pdf/2105.00722#page=16)).
It commutes with these inductions since the Levi maps onto the same
multiplier torus, with connected kernel. In the induction variety
the rational multiplier fibres are permuted transitively by right
Levi multiplication and the fibre at one is the SO variety. Taking
the Levi tensor product therefore gives precisely the restricted
induction. This proves the expansion upstairs.

### Return Green function and its sign

The next argument determines the exchange sign. It is a deduction
using the cited cuspidal-sheaf and SO results. Write
$\delta=\kappa(-1)$, $E_h=(h^3-h)/3$ and let $\xi$ be the Witt
sign of the whole return block.

Allocate signed cycles to primary blocks with each distinct starting
value counted once. GL/U blocks keep their usual Green coefficients.
On the exchanged block only even lengths can occur. Divide the
length by two and keep the sign, since the first step exchanges c and
$-c$ and the reciprocal map fixes each of them.

- At height zero the return cycles must have product sign $\xi$.
  Select the ambient parity by comparing the marked lists. A
  changed start on a negative cycle changes this parity. Sum the
  direct and reversed SO Green transports over K. Even when the
  two numbers agree they are separate terms.
- At positive height h reserve $h^2$ dimensions of the K-space
  for the cuspidal seed. Insufficient space gives zero. Allow either
  sign for the remaining torus. Use one shifted generalized Green
  function $\mathcal G_h$ on the supplied rational label, evaluated
  over K, multiplied by
  $$
      \sigma_h\,\delta^{h/2}\,\xi .
  $$
  Use the [full-isometry normalization](orthogonal-character-values.md#the-full-orthogonal-lift-on-nonsplit-blocks)
  in $\mathcal G_h$. The identity and very-even supports give zero
  at positive height. The recursion below specifies $\sigma_h$.

**Seed comparison.** Work in the adjoint group on the image of
the semisimple element. Unipotent characters pull back along the
central torus quotient with their labels, as also follows by
restriction of the torus rows, whose multiplicities separate the
unipotents. Use [Shoji, §§3.1(b)(iii), 3.2 and 4.2–4.4](https://arxiv.org/pdf/0712.2296#page=8)
for the odd-characteristic cuspidal datum and rank-one order-two
local systems, and the almost-character comparison of Shoji
([Geck, Theorem 2.7 and the paragraph following it](https://arxiv.org/pdf/1711.05778v2#page=5),
including the nonsplit case). The adjoint group has connected centre
and simple quotient, and odd p is good. The unipotent cuspidal
sheaf in split rank $h^2$ has two orthogonal spaces of dimension
$h^2$ with partition $(2h-1,2h-3,\ldots,1)$ on each, modulo central
scalars. Cleanness gives zero off this support. The same sheaf is
graph stable by uniqueness. Its trace spans the cuspidal almost
line also for the graph Frobenius. Indeed the other unipotent
almost columns are obtained by relative induction from smaller
ranks or from tori, by the preceding expansion. The orthogonal
complement is one-dimensional at this source rank in either form.
The cuspidal trace belongs to that complement by cuspidality and the
unipotent comparison. This argument does not require the existence
of a cuspidal **irreducible** of the twisted form at that rank.

At the split origin take two identical split representatives with
the same ordered chains. By the
[SO local signs](orthogonal-character-values.md#signs-and-local-system-coordinates)
the almost trace there is $\delta^{h/2}q^{E_h}$. The plain exchange
P of the two spaces has determinant one, order two and centralizes
the projective point. It acts on the stalk by a sign $\sigma_h$,
independent of the power of Frobenius for fixed characteristic.
Indeed the same geometric unipotent sheaf and the same exchange
are used for each power. The arbitrary scalar of a Frobenius
isomorphism cancels in the ratio to the origin. Lang's theorem
realizes this twist in the adjoint group. The two-step return has
unchanged split mark since $P^2=1$. On lifting to GSO its scalar
satisfies $c^q=-c$, as required.

For the nonsplit form compose Frobenius at the origin with the
reflection R on the shortest chain of the second space. The SO
trace there acquires a minus sign. Twisting this Frobenius by P
has the **same** stalk ratio $\sigma_h$, and the return now acts by
R on both members since $(PR)^2$ is their pair of shortest-chain
reflections. This is exactly the nonsplit return origin. More
generally twists on the two spaces enter the return by their
product. Their common alternating chain mask selects the first,
third and subsequent alternate sizes in increasing order. The
product of the two signs is its value on the return twist. This
proves the seed formula since $(q^2)^{E_h/2}=q^{E_h}$.

**Induction at a marked point.** Apply
[Malle–Rotilio, Theorem 2.1](https://arxiv.org/abs/2003.14231)
with the torus slots and residual seed. A matched point determines
the remaining K-form by orthogonal subtraction. At height zero
there are two components in the semisimple centralizer if the
exchanged block is present. A determinant reversal over K has base
determinant one and represents the additional component. The
torus has connected centralizer within itself, so the two transports
both contribute. Without the exchanged block the ordinary oriented
GL/U rule applies. At positive height an isometry of the remaining
space permits determinant correction over the algebraic closure,
and the torus assignment determines one rational class in the
inducing group. More explicitly, of the two orientations
in the inducing group exactly one agrees with the given ambient
orientation after inserting the marked tori. Both produce the same
seed value since this unipotent almost column is graph invariant.
The simultaneous reversal on the two seed spaces represents the
extra centralizer component already in the Levi. Thus the component
indices cancel and each point contributes once.

On the connected centralizer the two-step induction is ordinary
induction over K. Write $F(x,y)=(F_2(y),F_1(x))$ on the exchanged
product and take radicals $U_1=F_2(U_2)$. In the induction variety
$y=F_1(x)v$ for $v\in U_2$, and $x^{-1}F_2F_1(x)\in U_1$.
Projection has affine fibre $U_2$, contributing its degree-one
action in even top compactly supported cohomology. The common
multiplier cancels by the same fibre argument as above. A negative
relative cycle lifts with a reversal on the **longest** seed
chain, unselected by the positive mask. Thus the initial Witt
factor is that of the whole K-block. Applying the full-isometry
lift on each rational support gives precisely $\xi\mathcal G_h$,
including the change of shortest chain at the nonsplit origin.
This also proves independence of the residual orientation.

### Determining the geometric exchange

At $h=2$ use the split D₄ cuspidal irreducible on the return
$(3,1)$ class marked `2,2(11)`. In its uniform projection only
$(-2,-2)$ can contribute, with weight $-1/8$. Two starts survive
the parity condition and each gives two regular Green values one.
The higher Fourier entry is $1/2$. Hence the trace is
$(-1+\sigma_2\delta q^2)/2$. The projective semisimple part has
order two, so reduction modulo two of this trace gives the trace
at u alone. This follows by decomposing into its two eigenspaces,
which are stable under u. On restriction of scalars u has partition
$(3,3,1,1)$. Each primitive multiplicity line of square class b
over K becomes a plane of sign $-\delta\kappa_K(b)$ by the trace
determinant above. On the chosen mark both lines are square since
$-1$ is square over K. Thus both planes are nonsplit if $\delta=1$
and split otherwise. The split SO₈ unipotent column calculation
gives $q^3$ on `3311(2)` and zero on `3311(11)` for this row.
These two inputs can be reproduced independently of the exchange:
use the ordinary torus projection of `D4` at u in SO and omit
the positive height, since the opposite fixed space is empty.
Consequently the value is odd exactly when $\delta=1$. Since
$q^2\equiv1\bmod4$, this forces $\sigma_2=-1$ in each odd
characteristic. Changing to `2,2(2)` changes both primitive signs.
For the nonsplit return the shortest chain is changed first.
In particular the corresponding `.3` check uses $(+2,-2)$
and the opposite sign of the nonuniform coefficient.

For even $h\ge4$ use the split special row with singles
$0,\ldots,2h-1$ and alternating rows. The Fourier denominator is
$2^{h-1}$, all signs positive. Take the split exchanged origin in
rank $h^2$. For even $0\le d<h$ let $S_d$ be the bipartitions
obtained by distributing those singles with row-length difference
$2d$ and subtracting staircases. Keep both orders when $d=0$.
For a signed partition x let $D x$ double lengths retaining signs,
and let $z_B(x)$ be its full signed Weyl centralizer. Compute

$$
 L_h=\sum_{d=0,2,\ldots,h-2}\sigma_d
 \sum_{|x|=(h^2-d^2)/2}
 \frac{\sum_{\rho\in S_d}\operatorname{tr}\rho(Dx)}{z_B(x)}
 \mathcal G_d(x,u;1),
 \qquad \sigma_0=1.
$$

For $d=0$ retain only positive total sign and use one ordinary
return Green value. To verify the weights, if x has l cycles then
$z_B(Dx)=2^l z_B(x)$. At positive d there are $2^l$ starts and
one transport. At zero height with a negative cycle half the starts
survive, the D centralizer is half as large, and there are two
transports. If all cycles are positive only one fork survives with
all starts, the full centralizer, and two transports. Both counts
at zero height give the factor two accounted for by the two
orders. The remaining top contribution at formal $q=1$ is just
$\sigma_h$.

For each fixed odd p take $q=p^{2^j}$, $j\to\infty$. These tend
to one 2-adically and have $\delta=1$ for $j>0$. At each q take
a fresh nonsquare and the same split geometric marking. The
special-row trace is rational by the formula, hence an integer by
character integrality. The rational polynomials in the lower
terms have fixed denominators. Passing to the limit gives

$$
 (L_h+\sigma_h)/2^{h-1}\in\mathbb Z_2 .
$$

Exactly one sign can work since their difference is $2^{2-h}$.
Existence follows from the geometric comparison. Induction now
determines the same sign in every odd characteristic. This is a
finite rational recursion, with no specialization of the requested
formula. For example $L_4=3-4=-1$, forcing $\sigma_4=1$.
The GSO₃₂ regression checks the $q^{20}/8$ top term and the
$-\delta q^{14}/2$ lower coefficient on `7531(11,11,11)`.

### Nonsquare outer GO

Use `goNonsquareOuterCharacterExpression` with `row: 'steinberg'`
or `'trivial'`, an extension sign and a multiplier character.
Here M is odd, so `exchanged: { rank: r }` specifies $M=2r+1$.
It accepts the native odd SO unipotent label. The trace determinant
determines the K-discriminant uniquely from the ambient form and the
free blocks. Scaling the odd form gives the same isometry group.
An outer element of the full isometry group of the K-block acts by
an inner automorphism since $-I$ has determinant minus one.
These labels specify the fused class needed for a GO value.

The trivial extension has value one before twisting. For the
canonical Steinberg extension use [Digne–Michel, Proposition 2.13](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf#page=11).
At odd p quasi-semisimplicity here is equivalent to semisimplicity:
the graph component has order two and the unipotent part of a
quasi-semisimple element would lie in the torus of a normalized
Borel pair. Conversely the eigenspace decomposition of a semisimple
outer element gives such a pair by leaving a single swapped
hyperbolic plane and diagonalizing the other pairs over the closure.
Thus a nonidentity unipotent part gives zero. Otherwise put

$$
 R=r+\sum_{\tau_i=1}m_i+\sum_{\tau_i=-1}\lfloor m_i/2\rfloor,
 \qquad D=2r^2+\sum_i d_i m_i(m_i-1)/2 .
$$

The value before twisting is $(-1)^{n-1-R}q^D$. The connected
centralizer has one odd SO factor over K and GL/U factors over
the indicated return fields. They give rank R and p-part $q^D$.
The additional split scalar dimension occurs in both ranks in the
sign. Multiply either result by the extension sign and $\omega(\mu)$.

In dimension four use the tensor model for the split form and
Hermitian matrices for the nonsplit form. The map on the first is
$(A,B)\mapsto A\otimes B$ with kernel the opposite scalars.
On the second it is $X\mapsto AX\bar A^t$ with kernel the norm-one
scalars. The determinant multiplier is respectively $\det A\det B$
and $N(\det A)$. The kernel computations and group orders give
surjectivity. In the connected tests the first model gives a
product of two GL₂ values, the second a GL₂ over K value.
For the positive outer extension the split flip contracts the
Steinberg tensor to the trace at AB. In the other form q-Frobenius
acts on the projective line over K, and its twisted permutation
trace counts the lines fixed by the semilinear product. For regular
norm, those lines are eigenlines of its square, fixed individually
for split norm and exchanged for nonsplit norm. Subtracting the
constant gives $+1,-1$ respectively, just as for AB. These checks
fix the extension sign independently in both forms.

Other outer GO rows remain outside this entry point. Even on
semisimple classes [Digne–Michel, Proposition 6.4](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf#page=18)
requires the scalar products with **ordered** disconnected torus
inductions. Their values for the SO square subgroup do not determine
the chosen intertwiner on the other coset. On mixed classes one also
needs the corresponding nonuniform trace on the odd return space.
The two Steinberg extensions already distinguish the ordering on a
regular GL₂ norm in dimension four.

## Verification

The exact tests use both Witt forms, a nonuniform mixed connected
class, the paired W(2) outer column and its two extension signs, and an
induced O pair. Independent scalar-product expectations check the
formal square-root argument and coefficients. The odd-field tests
check the symbolic parity including fixed negative dual spaces and
spinor twists, both ordered constituents, and the alternative square
root. Finite specializations verify these translations and the rejected
nonsquare input in the scalar-only interface. The tests exercise the public exports.
