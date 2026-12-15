# Ordinary character values for special orthogonal groups

`orthogonalCharacterExpression` constructs exact values of ordinary
irreducibles on supplied rational Jordan classes, with q and the
determinant characters left formal. The current domain consists of the
vector forms SO(2n+1), SO(2n) and SO⁻(2n) at odd prime powers. It includes
type-A Levi series with nonfixed dual primaries, together with a
residual unipotent row when its torus projection has exact norm one.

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

## Character and class parameters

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
even core is GL₁ or U₁. The algorithm accepts the row only after
certifying that the norm of its complete torus projection is one.
In odd SO this row labels the corresponding unipotent of the dual
symplectic factor through the common classical symbols.

The residual rank plus the sum of d\*m must equal the vector rank.
In even SO its residual Witt sign times the product of sign^m
must be the ambient Witt sign. With no residual factor its Witt
sign is +1.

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

## Reduction and proof

Let G be one of these connected algebraic groups with its specified
Frobenius. Write epsilon_K = (−1)^(rational split rank of K).
Assume a rational semisimple element s* in the dual group has full
centralizer a Levi L*. In the implemented domain L\* consists of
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

The type-A unipotents are uniform. Their c*rho are the symmetric
partition centralizers z_rho. In a residual classical factor the
exact norm is sum a*{j,rho}²/c_rho. Since psi_j is irreducible of
norm one, this sum equals one exactly when psi_j equals its
projection. This proves the certificate used by the implementation.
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

Expand all accepted factors by this identity and apply transitivity
of Deligne–Lusztig induction. Each relative length l in a degree-d
factor produces length d\*l and sign sign^l in G. The coefficient is
the product of a/z and the sign epsilon_G epsilon_L. Its value at g
is the existing exact torus formula with all its individual component
transports and rational Green terms. The local character formula is
[Malle–Rotilio, Theorem 2.1](https://arxiv.org/pdf/2003.14231#page=2).
Linearity and transitivity prove that the sum is the actual ordinary
irreducible. They impose no lower bound on odd q.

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

## Independent checks and first missing trace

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

The first unimplemented core is the cuspidal row B2 of SO₅.
Its torus-projection norm is 3/4. Take s=−1 on a split four-space
and +1 on its perpendicular line, and let u be regular on the
four-space. The two rational labels in the class catalog are
`minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' }`
and the same with `'2,2(2)'`, with `plusOne: { rank: 0 }`.
Every torus expression agrees on these two labels. A difference
of actual values therefore needs the nonuniform almost character.

The B₂=C₂ isomorphism and the symplectic
[four-row calculation](symplectic-character-formulas.md#four-ordinary-unipotent-characters-on-every-rational-jordan-class)
give the unordered target pair (q−1)/2 and −(q+1)/2.
Their common uniform value is −1/2. In the symplectic lift the
missing almost column is q times the product of the two rational
transvection signs. Identifying its normalized orthogonal local
system, transporting the two labels, and extending this comparison
uniformly in B and D is the precise missing input. The regression
checks that this core is rejected and that the rational labels
remain separate. It makes no assignment of those two ordinary
values to an orthogonal label before that normalization is proved.

Published starting formulas are available in
[Waldspurger, §§3.8, 3.10 and Theorem 5.1](https://www.numdam.org/item/10.24033/msmf.409.pdf).
The unverified step is their comparison with the library's split IC
basis and component indices, followed by normalization over every odd
field. The local IC matrices, rational component characters, family
Fourier matrices and ordinary unipotent values are available inputs.
The required additional datum is the normalized nonuniform local trace
on the disconnected orthogonal involution centralizer, retaining its
component action. The guard records this comparison gap.

Even SO also has isolated fixed dual planes with toral centralizer.
The free-factor interface currently requires a full reciprocal orbit,
so those additional plane parameters need explicit labeling support.
That is an implementation extension of the toral route.

Other remaining series include a nonuniform residual core,
a noncentral dual involution core with both fixed signs, and
disconnected even-orthogonal dual centralizers. Central dual
twists and characteristic-two orthogonal classes are also outside
this entry point. A central twist needs a spinor-norm character
transport. The characteristic-two class parametrization needs a
separate provider. These are separate implementation prerequisites.
The missing nonuniform local trace is the mathematical obstruction
to extending the present reduction to every row.
