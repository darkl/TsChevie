# Triality ordinary character values

`trialityToralCharacterExpression` starts the ordinary-character API for
Steinberg's triality group. The current family is the regular toral series
`[14,0]` in [Deriziotis–Michler, Theorem 4.3 and Table 4.4](https://doi.org/10.1090/S0002-9947-1987-0896007-9).
It uses a cyclic torus of order $M=q^4-q^2+1$ and works at every prime
power q, in either triality orientation. Both `3D4` and `3D4sc` retain
their original root datum and full Frobenius.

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

Three class inputs are available:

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
the regular formula. Nonregular nonunipotent mixed classes have no public
label bridge in this first slice.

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

## Remaining triality scope

The other six rational torus types, the nontoral Lusztig series, and
arbitrary nonregular nonunipotent mixed-class labels need further ordinary
routes. The published formulas provide their next inputs. Central
extensions such as `3gpin8` also require their full central-character
transport. Existing Green, unipotent, ICC and Levi support for those data
does not by itself provide arbitrary ordinary irreducible values.

A first missing class-side input is published $[4,1]$, the split A2
centralizer with partition (2,1). At q=2 its semisimple part can be
represented in the untwisted torus by phases
$(1/7,4/7,0,2/7)$ in the standard adjoint X basis. Its value on the
current Phi12 family is zero, as the published row also records.
The regular input deliberately rejects this point: a nonregular mixed
rational-label bridge is still needed. This is an implementation gap,
with a known value formula.

See the [classical ordinary-character checklist](coverage.md#remaining-classical-ordinary-character-scope)
for the distinct order-two twisted-D routes and the remaining external
label correspondences.
