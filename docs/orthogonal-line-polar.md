# Singular-line induction with ordered polar quotient fibres

`GOWeightedLineCharacter` accepts `row: 'weighted-line-polar-r'` and
`row: 'weighted-line-polar-s'` in
`goNonsquareOuterCharacterExpression` and
`projectiveOrthogonalOuterCharacterExpression`.
These are canonical irreducible extensions of GSO rows to full GO,
evaluated on supplied **nonsquare outer** Jordan classes.
Both Witt forms, every odd q and ambient vector rank $n\ge4$ are supported.
The quotient rank is $n-1\ge3$, the domain of the two
[ordered polar characters](orthogonal-similitudes.md#the-two-polar-constituents-on-nonsquare-outer-classes).
The line character $\lambda$ must be nontrivial; quadratic characters
are included. The multiplier character $\omega$ is independent.

## Definition and irreducibility

Let $G=\mathrm{GO}_{2n}^{\epsilon}(q)$, $H=\mathrm{GSO}_{2n}^{\epsilon}(q)$
and let $P$ stabilize a rational singular line $L_0$.
For $p\in P$ write $a(p)$ for its scalar on $L_0$, $\mu(p)$ for
its multiplier, and $p_W$ for its action on $W=L_0^\perp/L_0$.
The quotient has dimension $2n-2$ and Witt sign $\epsilon$.
Let $\rho_W^+$ be the canonical permutation extension of either
polar constituent $R_W$ or $S_W$, in nonperpendicular-adjacency order.
Define

$$
 \Xi^{\rho}_{\lambda,\omega}
  =\operatorname{Ind}_P^G
      \bigl(\lambda(a(p))\omega(\mu(p))\rho_W^+(p_W)\bigr),
 \qquad \lambda\ne1.
$$

The inducing representation is inflated from the line Levi.
Its actual induced action fixes the positive extension. The negative
extension tensors it by $\nu=\det/\mu^n$. This preserves the distinction
between the two quotient constituents before any numerical field is chosen.

Here is the standard irreducibility criterion in these coordinates.
The connected line Levi is $\mathrm{GL}_1\times\mathrm{GSO}(W)$.
The dual of GSO is GSpin, whose derived group is simply connected;
semisimple centralizers are therefore connected. Use a torus chart
$(a_1,\ldots,a_n,\mu)$ on GSO, with $a_1$ the selected line scalar.
The semisimple dual parameter is the torus character
$\lambda(a_1)\omega(\mu)$. A coroot joining the first slot to a
residual slot has $\mu=1$, $a_1=t$ and the other affected coordinate
$t$ or $t^{-1}$. Its pairing with this parameter is $\lambda(t)$.
All these roots are absent from the dual centralizer when
$\lambda\ne1$, while every residual root remains. Thus the **full**
dual centralizer is precisely the dual line Levi, including when
$\lambda$ is quadratic. The usual centralizer-Levi reduction
([Digne–Michel 1991, Theorem 13.25](https://www.cambridge.org/core/books/representations-of-finite-groups-of-lie-type/3E2A81B39F7BBC7B3B0ECBD0AC0B8E60))
makes Harish–Chandra induction of the selected irreducible unipotent
quotient row irreducible. The split-parabolic induction sign is positive.
This is the same reduction used in the
[ordinary SO calculation](orthogonal-character-values.md#reduction-and-proof).
The connected-centralizer result is recalled in
[Digne–Michel, Chapter 3](https://www.cambridge.org/core/books/representations-of-finite-groups-of-lie-type/9B062C00D7D41F67B0948890A09EFD84/listing).

An improper reflection fixing $L_0$ gives $G=HP$, so restriction of
the displayed induced module to $H$ is exactly this irreducible
Harish–Chandra induction. Hence the full induced module is irreducible
and is one extension of that GSO row. The opposite-line change of
Levi chart sends $(\lambda,\omega)$ to
$(\lambda^{-1},\omega\lambda)$. In particular quadratic $\lambda$
does not introduce an additional stabilizer in GSO: its nontrivial
multiplier twist is retained. No large-field hypothesis is used.

The degree is

$$
 \Xi^{\rho}_{\lambda,\omega}(1)
  =\frac{(q^n-\epsilon)(q^{n-1}+\epsilon)}{q-1}\,\rho_W(1).
$$

The quotient degrees are those of the existing polar rows in rank
$n-1$. Their scalars act trivially.

## General Jordan quotient branching

Let $U$ be a unipotent operator on a base-field space, with normalized
Jordan partition $\alpha$. For each occurring size h put

$$
 b_{\ge h}=\#\{j:\alpha_j\ge h\},\qquad
 b_{>h}=\#\{j:\alpha_j>h\}.
$$

The number of fixed rational lines of height h is

$$
 C_h=\frac{q^{b_{\ge h}}-q^{b_{>h}}}{q-1}
     =q^{b_{>h}}[b_{\ge h}-b_{>h}]_q.
$$

On the quotient by such a line, shorten one part h to h−1 and
remove a zero part. This is the general Jordan line-quotient rule.
Indeed the height filtration is
$\ker(U-I)\cap\operatorname{im}(U-I)^{h-1}$, of dimension $b_{\ge h}$.
Subtract the next filtration step and divide nonzero vectors by q−1.
A Jordan chain basis sends each line in that difference to the
bottom line of a chain of length h; quotienting shortens that chain.
The branch counts sum to $[\ell(\alpha)]_q$. The argument uses $U-I$
and also applies when the characteristic divides a Jordan size.
For example $(3,2,1)$ gives quotient types $(3,2)$, $(3,1,1)$ and
$(2,2,1)$ with counts $q^2,q,1$.
The shared `linearJordanLineQuotients` helper computes these exact
polynomials and frozen quotient partitions.

For a rational eigenline in one half of a split orthogonal primary,
the other half retains its annihilator. Its operator is contragredient
to the quotient on the first half, so **both halves have the same
shortened partition**. Every other primary and the exchanged rational
return label are unchanged. Removing this hyperbolic pair preserves
the ambient Witt sign, multiplier and component character.

## Exact trace on arbitrary nonsquare outer Jordan classes

Use the existing marked primary data for $g=su$ with nonsquare
multiplier $\mu$ and $\nu(g)=-1$. On primary i write
$k_i=\ell(\alpha_i)$ and $h_i=\#\{j:\alpha_{i,j}\ge2\}$.
Set

$$
 P=\sum_{(d_i,\tau_i)=(1,1)}[k_i]_q,\qquad
 U=\sum_{(d_i,\tau_i)=(1,-1)}[k_i]_{-q},
 \qquad T_R=P-U,\quad T_S=P+U-1.
$$

For each split singleton pair $(a_i,\mu/a_i)$ put

$$
 L_i=[k_i]_q,\qquad B_i=[h_i]_q,\qquad
 M_i^{\rho}=L_iT_\rho-q^{k_i-1}(L_i-B_i).
$$

Then the canonical ordered trace is

$$
 \boxed{
 \Xi^{\rho}_{\lambda,\omega}(g)
  =\omega(\mu)\sum_{(d_i,\tau_i)=(1,1)}
     M_i^{\rho}\bigl(\lambda(a_i)+\lambda(\mu/a_i)\bigr).
 }
$$

Apply the supplied extension sign. This expression allows arbitrary
partitions on all primaries and arbitrary rational unipotent labels
on the exchanged odd return space. Longer cycles and return labels
remain part of class validation.

**Proof.** The finite induced-character formula sums over the rational
singular lines fixed by g. These occur exactly in split singleton
pairs, with scalar $a_i$ or $\mu/a_i$. Their number on either half is
$L_i$. Apply the Jordan branching rule and the
[proved mixed polar traces](orthogonal-similitudes.md#polar-traces-on-mixed-nonsquare-outer-classes)
on each quotient. A height-one quotient has one fewer Jordan block,
reducing both polar traces by $q^{k_i-1}$. Every other height preserves
the block count, so its polar trace is $T_\rho$. The height-one count
is $L_i-B_i$. Summing the quotient traces gives $M_i^\rho$ as stated.
The implementation uses the individual general Jordan branches and
the same polar trace function as the direct polar evaluator.

With one split primary of partition $(2,1)$, there are q height-one
lines with quotient $(2)$ and one height-two line with quotient
$(1,1)$. The ordered polar quotient traces are $(1,0)$ and $(q+1,q)$,
so the induced coefficients are $(2q+1,q)$. This identity holds at
every odd q. In contrast, an ambient partition $(3)$ gives $(1,0)$.
A class without a rational eigenline gives an empty formal sum.

## Scalar descent and example

A scalar z acts by $\lambda(z)\omega(z^2)$ because both quotient
polar rows have trivial scalar action. Full rational PGO descent is
therefore the same coupled condition as for the other weighted-line
fibres: $k_\lambda+2k_\omega=0\pmod{q-1}$. The implementation checks
this and line-character nontriviality even when a trace vanishes.
Scalar relifting preserves the quotient partitions and changes every
term by precisely this central character. Quadratic $\lambda$ has
zero trace on this nonsquare locus by cancellation of each retained pair.

```ts
import { rootdatum, symbolicElement, goNonsquareOuterCharacterExpression } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
const x = symbolicElement('x', { fieldDegree: 1 });
for (const row of ['weighted-line-polar-r', 'weighted-line-polar-s'] as const) {
  const f = goNonsquareOuterCharacterExpression(
    rootdatum('so-', 8),
    { row, lineCharacter: 'lambda', multiplierCharacter: 'omega', extension: 1 },
    {
      multiplier: mu,
      scalarRoot: c,
      exchanged: { rank: 0 },
      cycles: [{ length: 1, sign: 1, element: x, multiplicity: 3, unipotentPartition: [2, 1] }],
    },
  );
  console.log(row, f.terms.map((t) => String(t.coefficient)).join(', '));
}
```

```text
weighted-line-polar-r 2q + 1, 2q + 1
weighted-line-polar-s q, q
```

## Checks and remaining boundary

The focused tests compare exact coefficient polynomials, all occurring
line-height branches, primary merging, mixed norm contributions,
exchanged rational labels, both Witt forms and both extension signs.
They include mixed classes in vector rank nineteen, an exchanged
rank-five return and projective scalar relifts. The marked connected
GSO degrees agree through rank ten, including the sum of the two SO
constituents for quadratic line characters. Stored Julia split and
twisted D fixtures pin the quotient polar symbols and degrees in
ranks four, six and nine. These fixtures verify the quotient labels;
the new outer trace follows from the stated finite induction and
Jordan branching reductions.

At trivial line character the centralizer hypothesis changes and the
induction can be reducible. It is excluded from these irreducible
labels. Its individual constituents would require their own ordered
extension intertwiners. The separate task of ordering the two
Alvis–Curtis polar partners in the trivial-line Steinberg induction
remains as described in the [Steinberg guide](orthogonal-line-steinberg.md#independent-checks-and-remaining-scope).
