# Singular-line induction with a Steinberg quotient

`goNonsquareOuterCharacterExpression` and
`projectiveOrthogonalOuterCharacterExpression` accept
`row: 'weighted-line-steinberg'` in `GOWeightedLineCharacter`.
The two character coordinates are the nontrivial line character
$\lambda$ and an arbitrary multiplier character $\omega$.
Both Witt forms, every odd q and vector rank $n\ge3$ are supported,
with arbitrary supplied Jordan partitions and rational return labels.
This row is the Alvis–Curtis partner of the
[weighted singular-line row](orthogonal-similitudes.md#weighted-singular-line-characters)
on connected GSO. Its GO extension is specified by induction below.
External table numbers and individual SO constituent labels are separate.

## The character and its ordered extension

Let $V$ have dimension $2n$ and Witt sign $\epsilon$, let
$G=\mathrm{GO}(V)$, $H=\mathrm{GSO}(V)$ and let $P$ stabilize a
rational singular line $L_0$. Write $a(p)$ for the scalar on $L_0$,
$\mu(p)$ for the multiplier and $p_W$ for the induced similitude on
$W=L_0^\perp/L_0$. The quotient has dimension $2n-2$ and the same
Witt sign. Let $\operatorname{St}_W^+$ denote the
[canonical Steinberg extension](orthogonal-similitudes.md#nonsquare-outer-go)
on its full orthogonal similitude group. Define

$$
 \Psi_{\lambda,\omega}
 =\operatorname{Ind}_P^G
    \bigl(\lambda(a(p))\omega(\mu(p))\operatorname{St}_W^+(p_W)\bigr),
 \qquad \lambda\ne1.
$$

Here the unipotent radical of $P$ acts trivially on the inducing
module. This is an actual induced representation, fixing the positive
extension without a free intertwiner normalization. `extension: -1`
tensors it by $\nu(g)=\det(g)/\mu(g)^n$.

Its restriction to $H$ is irreducible. To see this, $G=HP$, since
$P$ contains an improper reflection. Restriction is therefore the
Harish–Chandra induction on $H$ from its line Levi. The same induction
with the trivial quotient fibre is the irreducible proved by the
[three-double-coset argument](orthogonal-similitudes.md#weighted-singular-line-characters).
Alvis–Curtis duality commutes with Harish–Chandra induction up to
its rank sign, is an integral isometry, and takes the trivial
quotient character to Steinberg. Linear character twists commute
with it. Consequently the Steinberg-fibre induction is a signed
irreducible; as an actual character of positive degree its sign
is positive. These standard duality results are in
[Digne–Michel, Chapter 7](https://doi.org/10.1017/9781108673655.009).
This argument is valid also for quadratic nontrivial $\lambda$.
It uses duality on connected GSO; no claim about a chosen duality
normalization on the disconnected component is needed.

The degree is the line index times the quotient Steinberg degree:

$$
 \Psi_{\lambda,\omega}(1)
 =q^{(n-1)(n-2)}
     \frac{(q^n-\epsilon)(q^{n-1}+\epsilon)}{q-1}.
$$

## Exact nonsquare outer trace

Let $g=su$ have $\nu(g)=-1$ and nonsquare multiplier $\mu$.
Use the eigenvalues of $s$ on $g$ itself, with the
[existing nonsquare primary convention](orthogonal-similitudes.md#nonsquare-class-marks).
The exchanged space has dimension $2r+1$ over $\mathbb F_{q^2}$.
For every other primary write $(d_i,\tau_i,m_i,\rho_i)$ for its
length, sign, multiplicity and unipotent partition. Put

$$
 R=r+\sum_{\tau_i=1}m_i
       +\sum_{\tau_i=-1}\lfloor m_i/2\rfloor,
 \qquad
 D=2r^2+\sum_i d_i m_i(m_i-1)/2.
$$

For each split singleton $(d_i,\tau_i)=(1,1)$ with pair
$(a_i,\mu/a_i)$, define a polynomial $A_i$ as follows.

| Unipotent data                                                | $A_i$     |
| ------------------------------------------------------------- | --------- |
| Every primary, including the exchanged space, is the identity | $[m_i]_q$ |
| Only primary i is nonidentity, with $\rho_i=(2,1^{m_i-2})$    | $1$       |
| Any other case                                                | $0$       |

As usual $[m]_q=1+q+\cdots+q^{m-1}$. The ordered trace is

$$
 \boxed{
 \Psi_{\lambda,\omega}(g)
 =(-1)^{n-1-R}\omega(\mu)
    \sum_{(d_i,\tau_i)=(1,1)}
       A_i q^{D-m_i+1}
       \bigl(\lambda(a_i)+\lambda(\mu/a_i)\bigr).
 }
$$

Multiply this by the supplied extension sign. All exponents in a
contributing term are nonnegative: the local contribution is
$(m_i-1)(m_i-2)/2$, in addition to the other nonnegative p-part
exponents. The expression retains both formal line-character terms.
For quadratic $\lambda$ they cancel on this nonsquare locus.

## Why the mixed support is exactly this one

Induction gives a sum over the rational singular lines fixed by $g$,
with each line weighted by its scalar and the quotient Steinberg
trace. Nonsquare $\mu$ forces every rational eigenline to be singular:
$(a^2-\mu)Q(v)=0$ and $a^2\ne\mu$. Such eigenlines occur precisely
on the split singleton pairs. An invariant line is fixed by $u$,
since a unipotent operator acts trivially on a one-dimensional space.

Fix a line $L\subset E_{a_i}$ and let $U$ be the unipotent
operator on that half. The induced unipotent on $E_{a_i}/L$ is the
identity exactly when $\operatorname{im}(U-I)\subseteq L$.
On the dual half the quotient retains the annihilator of $L$,
and contragredience gives the same condition. Thus either $U=I$,
when all $[m_i]_q$ lines work, or $U-I$ has rank one and square
zero, when $L$ must be its unique image line. The latter condition
is exactly the partition $(2,1^{m_i-2})$.
Every other primary survives unchanged in $L^\perp/L$, so its
unipotent part must be the identity. This includes the exchanged
return space, all longer cycles and every norm singleton.

At odd characteristic the canonical outer Steinberg trace vanishes
unless its argument is semisimple, by
[Digne–Michel, Proposition 2.13](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf#page=11)
and the semisimplicity criterion in the
[outer Steinberg calculation](orthogonal-similitudes.md#nonsquare-outer-go).
It therefore discards exactly the other lines and classes.
For each remaining line the quotient removes one split hyperbolic
pair from primary i, replacing $m_i$ by $m_i-1$. Its multiplier
and component character are unchanged, since the actions on $L$
and $V/L^\perp$ multiply to $\mu$. Its return data have
$R'=R-1$ and $D'=D-m_i+1$. The canonical Steinberg formula in
rank $n-1$ gives

$$
 (-1)^{n-2-R'}q^{D'}=(-1)^{n-1-R}q^{D-m_i+1}.
$$

Summing the two eigenspaces proves the formula. This image-line
reduction is elementary quotient linear algebra; it requires no
new Green-function comparison or lower bound on q.

## Scalar descent and example

Scalars act trivially on Steinberg. They therefore act on the
induced row by $\lambda(z)\omega(z^2)$, as for the trivial fibre.
Full rational PGO descent is the coupled condition
$k_\lambda+2k_\omega=0\pmod{q-1}$. The typed
`nontrivial-character` and `scalar-trivial` conditions are checked
even when the entire trace is zero. Scalar relifting multiplies
each formal term by this same central character.

```ts
import { rootdatum, symbolicElement, goNonsquareOuterCharacterExpression } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
const x = symbolicElement('x', { fieldDegree: 1 });
const f = goNonsquareOuterCharacterExpression(
  rootdatum('so-', 8),
  {
    row: 'weighted-line-steinberg',
    lineCharacter: 'lambda',
    multiplierCharacter: 'omega',
    extension: 1,
  },
  {
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [{ length: 1, sign: 1, element: x, multiplicity: 3, unipotentPartition: [2, 1] }],
  },
);
console.log(f.terms.map((t) => String(t.coefficient)).join(', '));
console.log(f.characterCoordinates.map((t) => t.name).join(', '));
```

```text
q, q
lambda, omega
```

## Independent checks and remaining scope

`test/nonsquare-go-line-steinberg.test.ts` asserts exact symbolic
coefficients, primary merging, centralizer signs, mixed zeros,
return-field powers, both extension signs and projective descent.
It includes exchanged rank five in vector rank thirteen.
The degrees of the connected residual Steinberg labels are compared
to stored Julia-generated split and twisted D fixtures in ranks
four, six and nine. The resulting induced degree agrees with the
existing public GSO expression through vector rank ten.

A separate exact fixed-flag calculation checks the quotient sign.
In rank three, with an exchanged plane and a split singleton of
multiplicity two, the fixed singular-line, singular-plane and
incident-flag counts are $2(q+1)$, $q+3$ and $4(q+1)$.
The canonical outer Steinberg alternating sum is
$1-2(q+1)-(q+3)+4(q+1)=q$ in both forms. It gives the tested
coefficients $q(q^2+q+1)$ and $q$ for the semisimple and
$(2,1)$ ambient classes. This is a polynomial identity, not an
interpolation from numerical fields. No new live Julia GO oracle
is asserted.

Other graph-invariant GSO rows remain outside this family. In
particular, arbitrary quotient fibres would require their own
ordered outer traces on the quotient Jordan classes. Connected
restriction sums cannot choose those extensions. For the trivial line character the Steinberg-fibre induction has
three connected constituents: Steinberg and the positive
Alvis–Curtis partners of the two polar rows. Its total outer trace
does not separate the two partners; an ordered separation requires
a normalized intertwiner or a disconnected duality comparison.
A different next family can use the existing polar rows as
quotient fibres with nontrivial line character. That route needs
Harish–Chandra irreducibility and the line-quotient Jordan branching
counts, rather than a new general outer Green formula.
