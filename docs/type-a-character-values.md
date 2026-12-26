# Symbolic ordinary characters in type A

Use `generalLinearCharacterExpression` for split GL_n and
`unitaryCharacterExpression` for the Hermitian isometry group GU_n.
Both evaluate actual irreducible characters on supplied rational Jordan
classes, leaving q, eigenvalues and multiplicative characters formal.
Every positive dimension and finite characteristic is allowed within
the explicit term budget.

`projectiveLinearCharacterExpression` evaluates the scalar-trivial
pullback of a full PGL character. `specialLinearCharacterExpression`
evaluates an individual SL character specified by a GL extension
when that extension restricts irreducibly. For splitting restrictions,
use its `orderedConstituent` method with the self-twist action,
Whittaker index and class-origin determinant. The `descent: 'psl'`
option additionally requires trivial action of the SL center.
The rational image PSL and full rational adjoint PGL have separate
character conditions and class descriptions.

For an intermediate quotient or a connected central torus, use
[`intermediateTypeAPresentation`](central-descent.md#from-a-based-root-datum)
to recover the quotient from the paired lattices and Frobenius. Its
`catalog` and the explicit constructor
[`intermediateTypeACatalog`](central-descent.md#quotient-families-and-representatives)
give both sets of symbolic families, their multiplicities and the ordered
projector. Both reduce central translates and determinant twists, including
on nonlifting classes. [`intermediateTypeACharacter`](central-descent.md#intermediate-type-a-groups)
accepts a GL or GU expression on a full-determinant lift, including
classes with nontrivial scalar discrepancy. Its [ordered selector](central-descent.md#one-row-before-choosing-a-field)
uses the full determinant permutation and the index in the quotient packet.

## What to supply

| Input                            | Meaning                                                                                                                          |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Group                            | The root datum and Frobenius for the chosen GL, GU or determinant/central quotient route                                         |
| Character row                    | Full dual-orbit degrees, partitions and formal character names. Each dual partition labels a unipotent row in a dual centralizer |
| Rational class                   | Eigenvalue parameters with fields and constraints, their actual Jordan partitions, and the rational determinant label for SL/SU  |
| Ordered constituent, when needed | Full self-twist order, its slot permutation, the row index and the origin mark                                                   |
| Specialization                   | A finite-field size, one residue per formal dual character, and exact eigenvalue phases                                          |

The character partitions and class partitions have different roles.
`LinearCharacterFactor.partition` describes the row.
`LinearJordanPrimary.partition` describes the actual unipotent part of
the element. Keep the declared eigenvalue fields and norm conditions,
including inverse-Frobenius data in GU.

For SL, the origin mark is a unipotent Jordan-basis determinant in the
[split Whittaker convention](split-sl-traces.md#formula).
For SU, it is the determinant of an isometry comparing Hermitian cuts in
the [regular-datum convention](unitary-clifford-traces.md#data-and-formula).
The relative rational-class label is measured from that supplied origin.
A partition alone does not determine its matrix convention.
Specialization checks the full self-twist certificate and central descent
even on a class with a zero Fourier contribution.

Class catalogs generate primary profiles, counts and existence conditions.
The ordinary evaluators consume a chosen row and class. They do not
enumerate ordinary irreducible labels or construct matrix representatives.
The [ordered SU/PSU example](#an-ordered-supsu-value) below constructs the
formula before choosing q and then specializes every supplied parameter.

## From a class to an ordinary value

Give each dual character orbit its degree, a unipotent partition
and a character name. Each supplied class primary has its actual
q-Frobenius degree, Jordan partition and symbolic eigenvalue.
Distinct primary slots always mean distinct orbits.

The following GL₃ example is induction from a twisted GL₂
Steinberg row and a GL₁ character. On the repeated eigenspace at x,
the two allocations have different Green coefficients.

```ts
import { generalLinearCharacterExpression, rootdatum, symbolicElement } from 'tschevie';

const x = symbolicElement('x', { fieldDegree: 1 });
const y = symbolicElement('y', { fieldDegree: 1 });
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
console.log(formula.terms.map((term) => String(term.coefficient)).join(', '));
console.log(formula.characterCoordinates.map((c) => c.name).join(', '));
```

```text
q, q + 1
eta, xi
```

The terms are
$q\eta(x^2)\xi(y)+(q+1)\eta(xy)\xi(x)$.
With a regular unipotent part on the x-space, only the second
argument remains, with coefficient one.
These are independent stable-plane counts for parabolic induction.

The unipotent partition [m] labels the trivial GL_m row and
[1,...,1] labels Steinberg. A degree-d dual character has modulus
$q^d-1$ and must have a full q-Frobenius orbit. Equal-degree
dual factors must have disjoint orbits. `characterConditions`
records these constraints. `conditions` separately records the
class spectrum and any determinant equation. Specialization
validates both domains even on an empty formula.

## The GL formula and its normalization

This implementation uses Green's classification and uniform
character formula, [Green, Theorems 12–13 and §8](https://doi.org/10.1090/S0002-9947-1955-0072878-2).
A degree-d dual orbit with partition lambda has rational dual
centralizer $\mathrm{GL}_m(q^d)$, where m is the size of lambda.
Its unipotent row is expanded against the symmetric-group
characters on partitions nu of m. The coefficient is
$\chi^\lambda(\nu)/z_\nu$.
For several dual factors multiply those coefficients and use
the overall sign $(-1)^{n-\sum_i m_i}$.

Here is the resulting deduction in the library's conventions.
For each tuple of partitions $\nu_i$, the ambient torus has cycles
of lengths $d_i\nu_{ij}$. Apply the existing exact torus formula
to the supplied class, using the local induction formula
[Malle–Rotilio, Theorem 2.1](https://arxiv.org/abs/2003.14231).
A cycle of length L can lie on a class
primary of degree E only if E divides L. It uses L/E dimensions
of its multiplicity space and contributes its ordinary Green
factor in GL_m(q^E). Sum over distinct assignments and distinct
Frobenius phases, keeping each formal torus point once.
On cycles belonging to the i-th dual factor, multiply the
norms to its degree-d_i field before applying eta_i.

To justify the formula, the unipotent row of each GL_m is the
symmetric-group torus average. Rational Levi induction is transitive,
so induction of those averages substitutes the length-d_i cycles.
The rational-rank induction sign is n minus the sum of the m_i.
The connected semisimple centralizers of GL are products of
rational GL factors. Thus the local torus formula uses exactly
their ordinary Green functions and has no additional disconnected
component or nonuniform almost-character term. Applying it term
by term proves the stated expression. The degree is

$$
 \frac{\prod_{j=1}^n(q^j-1)}
 {\prod_i\prod_{j=1}^{m_i}(q^{d_i j}-1)}
 \prod_i\chi_{\lambda_i}^{\mathrm{GL}_{m_i}(q^{d_i})}(1).
$$

The positive identity degree, the determinant-character row,
and the elliptic GL₂ cuspidal sign fix the normalization.
There is no lower bound on q.

For formal arguments use the actual containing fields. If x is
in $\mathbb F_{q^E}$, D divides L, and E divides L, put c=gcd(E,D).
Restriction of the norm gives

$$
 N_{L/D}(x)=N_{E/c}(x)^{L/\operatorname{lcm}(E,D)}.
$$

Indeed the powers of q^D run through each of the E/c conjugates
over $\mathbb F_{q^c}$ equally often, with the displayed repetition count.
This proves the identity without selecting q. It explains both
the preserved norm nodes and the combination of equal formal
arguments from different torus cycles. Frobenius on the norm
reduces modulo c.

## Unitary isometry groups

`unitaryCharacterExpression` evaluates actual irreducibles of GU_n(q).
Here GU is the full Hermitian isometry group, constructed by
`rootdatum('u', n)`. Its determinant takes values in the norm-one group
of order q+1. Use `projectiveUnitaryCharacterExpression` for full PGU,
and `specialUnitaryCharacterExpression` for SU rows with a supplied GU lift,
optionally with `descent: 'psu'`. Use `orderedConstituent` when that
restriction splits, with the row and origin convention specified below.

The row uses the same `GeneralLinearJordanCharacter` shape. A degree-d
dual coordinate has modulus $H_d=q^d-(-1)^d$ and a full inverse-Frobenius
orbit. Odd-degree primary marks belong to $\mathbb F_{q^{2d}}$ with
norm one to $\mathbb F_{q^d}$. Even-degree marks belong to
$\mathbb F_{q^d}^{\times}$. Supply these fields and norm constraints
explicitly. They are retained separately from exact orbit conditions.

For example, the following mixed GU₃ formula has two distinct
determinant allocations.

```ts
import { rootdatum, symbolicConstant, symbolicElement, unitaryCharacterExpression } from 'tschevie';

const x = symbolicElement('x', { fieldDegree: 2, norm: symbolicConstant(1) });
const y = symbolicElement('y', { fieldDegree: 2, norm: symbolicConstant(1) });
const formula = unitaryCharacterExpression(
  rootdatum('u', 3),
  {
    factors: [
      { degree: 1, partition: [2], character: 'eta' },
      { degree: 1, partition: [1], character: 'xi' },
    ],
  },
  [
    { degree: 1, partition: [2], element: x },
    { degree: 1, partition: [1], element: y },
  ],
);
console.log(formula.terms.map((t) => String(t.coefficient)).join(', '));
console.log(formula.characterCoordinates.map((c) => String(c.modulus)).join(', '));
```

```text
1, 1
q + 1, q + 1
```

Its terms are $\eta(x^2)\xi(y)+\eta(xy)\xi(x)$.
The separate character conditions require eta and xi to be distinct.
Class conditions require x and y to be distinct norm-one eigenvalues.

### Independent GU₄ mixed check

Consider two perpendicular Hermitian hyperbolic planes, with distinct
norm-one eigenvalues x and y. For the unipotent rows labelled $(2,2)$
and $(2,1,1)$, of degrees $q^2(q^2+1)$ and $q^3(q^2-q+1)$, the values are

$$
 \begin{array}{c|cc}
 & (2,2) & (2,1,1)\\
 xJ_2\oplus yI_2 & 1 & q\\
 xI_2\oplus yI_2 & q^2+1 & 2q-q^2 .
 \end{array}
$$

Here is an independent permutation calculation of the coefficients.
The action on isotropic lines has rank three, degree
$(q^2+1)(q^3+1)$ and character $1+\rho_++\rho_-$.
Its orthogonality adjacency matrix has valency $K=q^2(q+1)$ and
eigenvalues $r=q^2-1$ and $s=-q-1$ on the two nonconstant summands.
Their multiplicities, determined by the dimension and trace of adjacency,
are the two degrees above. The permutation character is induction from
the isotropic-line parabolic, so these are unipotent constituents.
The degrees identify their partition labels.

Let f count fixed lines, and let h count lines moved to a distinct
orthogonal line. Then
$f=1+\rho_+(g)+\rho_-(g)$ and
$h=K+r\rho_+(g)+s\rho_-(g)$.
For the semisimple class f is $2(q+1)$.
A moved orthogonal line has nonzero isotropic components in both planes,
giving $h=(q+1)^2(q^2-1)$.

For the mixed class f is $q+2$. Write the first transvection as
$J_2=1+bE_{12}$ in a hyperbolic basis, with $b^q=-b\ne0$.
For a vector with components v,w, singularity and orthogonality to
its image give
$(x-y)\langle v,v\rangle+xbN(v_2)=0$.
The quotient $c=xb/(x-y)$ satisfies $c-c^q=b\ne0$.
Both norms are in the base field, so $v_2=0$ and
$\langle v,v\rangle=\langle w,w\rangle=0$.
The first component belongs to the unique fixed singular line.
The second has q+1 choices, and the nonzero coordinate ratio has
q²−1 choices. Thus $h=(q+1)(q^2-1)$.
Solving the two trace equations gives the displayed entries,
in every characteristic.

`test/unitary-ordinary.test.ts` asserts these exact coefficients in q
and the formal determinant-twist argument $\eta(x^2y^2)$ through the
public evaluator. Its expected values use these line counts.

### Normalization

Put $m_i=|\lambda_i|$. For each tuple $\nu_i\vdash m_i$, use the
ambient unitary torus with cycle lengths $d_i\nu_{ij}$ and weight
$\prod_i\chi^{\lambda_i}(\nu_i)/z_{\nu_i}$. Multiply the sum by
$(-1)^E$, where

$$
 E=\lfloor n/2\rfloor+
 \sum_{d_i\ {\rm even}}m_i+
 \sum_{d_i\ {\rm odd}}\sum_j\binom{\lambda_{ij}}2 .
$$

This is [Thiem–Vinroot, Theorems 4.1–4.3 and 5.1](https://arxiv.org/pdf/math/0511220v1#page=14)
in the library's convention, with one-row partitions trivial.
Their displayed $R(\lambda)$ has the same symmetric-group partition
as this formula. Substitution of their $\tau'(\lambda)$ gives
$E=\lfloor n/2\rfloor+n+\sum_i m_i+\sum_i d_i n(\lambda_i')$ modulo two,
which simplifies to the displayed expression. Their Green-function
identity applies in every characteristic. Odd primary degrees use
GU return factors and even degrees use GL return factors.
The positive identity degree uses those centralizer order products
and the existing local unipotent degrees.

For a cycle L and a degree-d dual coordinate, d divides L. Its
argument is the signed norm

$$
 N^{U}_{L/d}(t)=\prod_{j=0}^{L/d-1}t^{(-q)^{dj}}.
$$

Here is the conversion to the existing field-norm expression trees.
For even d this is the ordinary norm from degree L to d. For odd d
and odd L it is the ordinary norm from degree 2L to 2d, since
multiplication by two permutes the relevant odd orbit. For odd d
and even L, put $b=N_{L/(2d)}(t)$. Pair consecutive factors to obtain
$b\,b^{-q^d}$. Restrict these norms to the actual containing field
before constructing the expression. This proves the conversion and
explains the inverse-Frobenius nodes in theta, including when d=1
and L=2 gives $t^{1-q}$.

### Central and determinant descent

A scalar z in the order-q+1 center acts with exponent
$\sum_i m_i k_i$ for the actual cyclic residues k_i. Indeed z is
fixed by inverse Frobenius, so a relative cycle of size r contributes
$z^r$ before its degree-d character is applied. PGU descent requires
this exponent to vanish modulo q+1. The expression keeps the
decorated scalar stabilizer and uses one unchanged GU value on
each projective class.

A determinant twist by v adds

$$
 v(-1)^{d_i-1}\frac{H_{d_i}}{q+1}
$$

to the actual residue kᵢ. This follows by putting d=1 in the
signed norm above. Equivalently the geometric dual phase is

$$
 (-1)^{d_i-1}k_i/H_{d_i},
$$

so the twist translates every phase by v/(q+1). This explains both the even-degree sign in
`determinantTwist` and the common scalar-stabilizer calculation.
The cyclic restriction argument in the next sections applies to
GU/SU with q+1 in place of q−1. A trivial decorated stabilizer proves
irreducible restriction. PSU additionally requires central exponent
zero modulo gcd(n,q+1), and preserves the original relative class
labels. Central scalar multiplication uses the same actual unipotent
part, as proved below.

For a nontrivial stabilizer, select a row with `orderedConstituent`.
Give the norm-one determinant self-twist order, its permutation of
the expanded inverse-Frobenius slots, the row index and the Hermitian
cut mark of the chosen class origin. The unselected `specialize` method
continues to require irreducible restriction.

The [ordered SU and PSU trace derivation](unitary-clifford-traces.md)
fixes the regular-datum row convention and the cut origin. The result
uses smaller ordinary GU expressions, polynomial coefficients, a
possible quadratic Gauss sum and a congruence-dependent value of
the determinant character at −1. Each component exposes its smaller
GU expression and signed dual-coordinate transport. `regularScalar`
retains the unevaluated finite-field factors. The PSU central condition
is checked separately at specialization. The [cubic SU₃ label audit](su3-split-labels.md)
identifies the marked Gelfand–Graev rows and distinguishes them from
unmarked published table indices.

### An ordered SU/PSU value

Here is the cubic regular family before choosing q. The primary's
determinant constraint is x³=1. The selected class has relative
determinant mark 1 and row index 1. The zero cut-origin exponent
declares the canonical Hermitian reference, as defined in the trace
guide. To evaluate a supplied matrix convention, replace it by that
matrix origin's cut mark.

```ts
import {
  determinantOneJordanClass,
  q,
  RationalLaurentPolynomial,
  rootdatum,
  specialUnitaryCharacterExpression,
  symbolicConstant,
  symbolicElement,
} from 'tschevie';

const G = rootdatum('su', 3);
const x = symbolicElement('x', { fieldDegree: 2, norm: symbolicConstant(1) });
const selected = determinantOneJordanClass(
  G,
  { kind: 'special-unitary', primary: [{ degree: 1, partition: [3], element: x }] },
  1,
);
const formula = specialUnitaryCharacterExpression(
  G,
  {
    factors: ['eta', 'xi', 'nu'].map((character) => ({
      degree: 1,
      partition: [1],
      character,
    })),
    descent: 'psu',
  },
  selected,
).orderedConstituent({
  order: 3,
  index: 1,
  determinantPermutation: [1, 2, 0],
  originPower: 0,
});
console.log(formula.components.map((c) => c.order).join(', '));
console.log(formula.components[1].coefficient.equals(new RationalLaurentPolynomial(q.mul(2), 3)));
const value = formula.specialize({ fieldSize: 5, character: [0, 2, 4], eigenvalues: { x: 0 } });
console.log(String(value.value));
```

```text
1, 3
true
3
```

## Determinant fibres and the unipotent part

Use `determinantOneJordanClass` on an SL or SU datum and its marked
primary parameter. Its label power is relative to a chosen ambient
representative and one common generator of the determinant group.
The unipotent part uses that representative's actual unipotent part
as its origin. The API does not silently replace it with a separately
chosen Jordan basis.

```ts
import { determinantOneJordanClass, Rational, rootdatum, symbolicElement } from 'tschevie';

const b = symbolicElement('b', { fieldDegree: 2 });
for (const power of [0, 1]) {
  const marked = determinantOneJordanClass(
    rootdatum('sl', 4),
    { kind: 'special-linear', primary: [{ degree: 2, partition: [2], element: b }] },
    power,
  );
  const f = marked.specialize({
    fieldSize: 3,
    eigenvalues: { b: new Rational(1, 4) },
  });
  console.log(marked.unipotentPartition.join(','), f.label.power, f.projectiveLabel.power);
}
```

```text
2,2 0 0
2,2 1 1
```

The label order is gcd(q−1,j₁,...,j_k) in SL and
gcd(q+1,j₁,...,j_k) in SU, using individual Jordan sizes.
The source is [De Franceschi–Liebeck–O'Brien, Theorem 2.3.1
and Proposition 7.1.2(i)](https://arxiv.org/abs/2401.07557).
Their centralizer determinant calculation gives exactly the subgroup
of r-th powers in the cyclic determinant group, where r is this gcd.

The following fibre and scalar assertions are deductions.
Let G be GL or full unitary U, let S be its determinant kernel,
and write g=su. The centralizer C_G(g) is contained in C_G(u).
On the natural space the partition of u repeats each primary
partition according to its orbit degree. Repetition preserves
the gcd of the individual block sizes. Therefore the two
centralizers have equal determinant images by the preceding
calculation. The determinant labels of the S-classes inside a
G-class are the cosets of that image. The induced map from the
g fibre to the u fibre is consequently a bijection, identifying
the same determinant-generator powers. This proof applies to
the norm-one determinant group of U/SU as well.

Multiplication by a central semisimple scalar leaves u unchanged.
If a rational conjugator takes g to zg, it centralizes u. Its
determinant therefore lies in the common centralizer image.
Multiplying it by a suitable element of C_G(g) makes its
determinant one without changing the conjugacy equation.
It follows that such a scalar stabilizer fixes every determinant
label. Passing to PSL or PSU does not fuse distinct labels inside
one ambient class. Across scalar-related ambient classes use the
common u origin to identify the fibres.

The companion of (t²+1)² over F₃ is a direct check. Its invertible
polynomial centralizer has 72 elements, all of determinant one,
so the SL₄ fibre has two labels. The diagonal matrix
diag(1,−1,1,−1) has determinant one and takes g to −g while
fixing u=g⁴. Both labels survive in PSL₄. The tests verify the
matrix equations and enumerate only the 81 elements of F₃[g].

## Descent and the boundary for individual SL rows

For a GL label, put $m_i=|\lambda_i|$ and let $k_i$ be its
multiplicative-character residues. Its central character on zI
has exponent $\sum_i m_i k_i$ modulo q−1.
Indeed the determinant on $\mathrm{GL}_{m_i}(q^{d_i})$ at $zI$ is $z^{m_i}$,
and induction retains this central action. The PGL route imposes
this exponent modulo q−1, preserving each character value once.
It retains the full Jordan-preserving scalar stabilizer and the
rational scalar-orbit key of the supplied PGL class.

Twisting by the v-th determinant character translates k_i by
$v(q^{d_i}-1)/(q-1)$. The decorated dual spectrum computes the
stabilizer of this action without looping over q−1 residues.
For an irreducible GL character chi, Frobenius reciprocity gives

$$
 \langle\operatorname{Res}_S\chi,\operatorname{Res}_S\chi\rangle
 =\#\{\eta:\chi\otimes(\eta\circ\det)=\chi\}.
$$

To prove this identity, induce the restriction back to G.
The result is chi times the regular character of G/S, namely
the sum of all determinant twists. Taking its inner product
with chi gives the right side. In particular a trivial stabilizer
proves that the restriction is one individual irreducible.
This is the explicit `determinant-stabilizer-trivial` condition
in the SL API. All supplied rational SL labels are retained
even when an extending character has equal values on them.
PSL additionally requires central exponent divisible by
gcd(n,q−1). The scalar condition exposes that gcd before q is
chosen through the existing divisibility-count type.

If the stabilizer has order h>1, the GL restriction has h
individual constituents, since G/S is cyclic and Clifford
multiplicities are one. The existing formula supplies their sum.
For an intertwiner A associated to a generator of the stabilizer,
normalized by A^h=1, the ordered constituent formula would be

$$
 \chi_j(g)=\frac1h\sum_{i=0}^{h-1}
 \zeta_h^{-ij}\operatorname{Tr}(A^i\rho(g)).
$$

This follows by applying the h cyclic spectral idempotents.
The i=0 trace is the GL value. The remaining traces and the
choice of A relative to the determinant and character labels
are additional inputs. The [ordered trace proof](split-sl-traces.md)
reduces them to smaller GL rows and a specified Gauss sum.
The implementation uses this formula through `orderedConstituent`.
Calling the unselected base expression retains the split-row guard.

The smallest distinguishing check is SL₂(3) modulo its center,
which is A₄. The two nontrivial characters of A₄/V₄ have values
zeta₃ and zeta₃² on one regular unipotent label, swapped on the
other. Their sum is −1, the restriction of the GL₂ cuspidal
row with degree-two character residue 2 modulo 8.
Thus returning the GL sum as an individual row would lose the
required phase and rational-label distinction.

## Ordered constituents of a splitting restriction

This section uses the split SL/PSL convention. The [SU/PSU example](#an-ordered-supsu-value)
uses the same selection fields with the unitary regular-datum origin.

Select the self-twist action before choosing a field. Expanded dual slots
run through the factors in input order, then through each factor's
q-Frobenius orbit. `determinantPermutation` must act as translation
by 1/h on these slots. Its cycles have length h, preserve partitions
and commute with Frobenius. Specialization verifies this action and
that h is the exact rational stabilizer order.

The constituent index is the exponent of the normalized intertwiner
eigenvalue. Index zero contains the multiplicity-one Whittaker line.
The [cubic SL₃ label audit](sl3-split-labels.md) matches this convention
to Bonnafé's Gelfand–Graev labels and Simpson–Frame's origin row.
The two other printed Simpson–Frame indices remain unassigned.
`whittakerIntervals` exposes its interval lengths. The additive
character is exp(2*pi*i\*Tr(t)/p). The optional
`additiveCharacterSquareClass` selects its scaling square class.

The following is an exact ordered PSL₂(3) value.

```ts
import {
  CyclotomicNumber,
  determinantOneJordanClass,
  rootdatum,
  specialLinearCharacterExpression,
  symbolicConstant,
} from 'tschevie';

const group = rootdatum('sl', 2);
const selected = determinantOneJordanClass(group, {
  kind: 'special-linear',
  primary: [{ degree: 1, partition: [2], element: symbolicConstant(1) }],
});
const formula = specialLinearCharacterExpression(
  group,
  { factors: [{ degree: 2, partition: [1], character: 'theta' }], descent: 'psl' },
  selected,
).orderedConstituent({
  order: 2,
  index: 0,
  determinantPermutation: [1, 0],
  originPower: 0,
});
console.log(formula.whittakerIntervals.join(', '));
const value = formula.specialize({ fieldSize: 3, character: [2], eigenvalues: {} });
console.log(value.value.equals(CyclotomicNumber.rootOfUnity(3)));
```

```text
2
true
```

The formula is constructed with q symbolic. `degree` is the GL degree
divided by h. Each `components` entry contains its smaller GL expression,
the map from original dual coordinates to compressed coordinates,
its Fourier coefficient and its formal Gauss product. The flat `terms`
retain polynomial coefficients and theta arguments on those component
coordinates. At specialization the Gauss products and every theta
argument are evaluated exactly. All class and dual-character conditions
are validated even when a component coefficient vanishes.

`originPower` records the chosen class origin's unipotent Jordan-basis
determinant relative to the same generator as the determinant label.
Supply zero for a model with concatenated standard upper chains.
The companion of (t²+1)² over F₃ requires one. It has the same relative
fibre labels, and this conversion reverses the traces. A matrix's
primary partitions alone do not determine this origin conversion.

All split ranks and both characteristics use the reduction, subject to
the original GL term budget. The same `maximumTerms` budget bounds a
remaining prime-field Gauss sum at exact specialization. Rational Gauss
powers are simplified before this bound is applied. Unsupported or
incorrectly specified self-twist domains, index ranges and origin input
types throw explicit errors. For automatic dual families and their
determinant permutations use the [quotient catalog](central-descent.md#quotient-families-and-representatives)
with `kernelOrder: 1` for SL or SU. For a matrix class, supply the comparison
with the reference Jordan basis or Hermitian cut.

## Coverage

| Route                                | Supplied character and class coverage                                                                                  |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| GL_n, any finite field               | All full dual-primary irreducible labels and all rational Jordan primaries                                             |
| Full PGL_n                           | Scalar-trivial GL pullbacks on the existing marked projective Jordan families                                          |
| SL_n                                 | Individual rows whose supplied GL extension has trivial determinant self-stabilizer                                    |
| Rational image PSL_n                 | The preceding individual SL rows with trivial central character                                                        |
| GU/SU class fibres                   | The same determinant-label and unipotent-part bijection, with q+1                                                      |
| Individual split SL/PSL constituents | Explicit self-twist domain, Whittaker index and origin determinant via `orderedConstituent`                            |
| Ordinary unitary values              | All GU rows and full PGU descent, plus SU/PSU rows with irreducible GU restriction                                     |
| Individual SU/PSU constituents       | Explicit norm-one self-twist action, regular-datum row index and Hermitian cut origin via `orderedConstituent`         |
| Intermediate type A groups           | [Families](central-descent.md#quotient-families-and-representatives), dual orbits and determinant marks on every coset |

Choose the ordinary character label and rational class before evaluation.
The symbolic coefficient tests include GL₂ principal and cuspidal
rows, a GL₃ mixed induction with unequal allocations, norm transport,
and both SL₄/PSL₄ determinant labels.
