# Triality ordinary character values

`trialityToralCharacterExpression` starts the ordinary-character API for
Steinberg's triality group. Its cyclic family is the regular toral series
`[14,0]` in [Deriziotis–Michler, Theorem 4.3 and Table 4.4](https://doi.org/10.1090/S0002-9947-1987-0896007-9).
It uses a cyclic torus of order $M=q^4-q^2+1$ and works at every prime
power q, in either triality orientation. Both `3D4` and `3D4sc` retain
their original root datum and full Frobenius.
`trialityJordanClass` supplies marked nonregular semisimple and mixed classes;
`trialityRegularTorusCharacterExpression` evaluates regular toral irreducibles
on this shared class domain with the full character-lattice presentation.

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
zero. Scalar or otherwise nonregular points cannot be specialized through
the regular formula. The following Jordan bridge handles the documented nonregular type-A centralizers.
Other nonregular strata remain unsupported.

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

The coefficient oracles are the mathematical entries of
[GenericCharacterTables.jl](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/3D4)
at revision `7b4e6e01d00786141c33dd44b4b195c7f937d322`:
`3D4.0`, `3D4.11` and `3D4.13`, family `[14,0]`.
The first is the even-characteristic table; the others select
$q\equiv1,3\pmod4$. The current toral row has the same formula in all three.
Tests store coefficients and formal character monomials independently of
the runtime Green and Weyl calculations.

The native `3311(11)` and `3311(2)` marks match published $u_3,u_4$
by their distinct full centralizer orders

$$
 2q^8(q^2+q+1),\qquad 2q^8(q^2-q+1),
$$

respectively. Their values are $1-q^3$ and $1+q^3$. The equal-valued
characteristic-two `62(11)`, `62(2)` pair is retained as two rational
labels. This row alone does not identify its individual published
$u_6,u_7$ matrix representatives.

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
```

```text
21 8
true
0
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

The implemented class bridge further requires a nonempty proper type-A root
centralizer whose root characters are saturated. Its center is then a connected
torus. Unipotent classes descend through this torus by Lang's theorem; their
rational labels agree with the existing adjoint type-A provider, retaining the
full return Frobenius and the embedded lattice. No partition-only identification
between distinct labeled factors is made.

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

## Remaining triality scope

The new bridge covers supported proper nonempty type-A centralizers with
connected center. Disconnected-center strata, including isolated fixed-space
centralizers, need further rational-label transport. The general regular-torus
route requires a certified symbolic ordinary Green lookup; it does not yet
accept ambient unipotent or regular-semisimple inputs. Those inputs remain
available for Phi12 through its existing API.

Nonregular dual characters and the nontoral Lusztig series require their own
ordinary-row reconstruction. Central extensions such as `3gpin8` also require
full central-character transport. Existing Green, unipotent, ICC and Levi
support does not by itself provide those arbitrary ordinary irreducible values.
The equal-valued characteristic-two u6/u7 matrix match and the unmarked ATLAS
generator match remain separate external-label tasks.

See the [classical ordinary-character checklist](coverage.md#remaining-classical-ordinary-character-scope)
for the distinct order-two twisted-D routes and remaining label correspondences.
