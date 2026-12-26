# Odd-height exchange for general outer similitude traces

The next basis-level gap is the ordered exchange comparison for
graph-invariant **unipotent** GSO rows on nonsquare outer GO classes.
It would support a general Fourier evaluator, covering many rows at once.
The singular-line, Steinberg, polar and dual polar constructions already
give their individual traces, including their weighted quotient families.
Those constructions do not determine the comparison for an arbitrary
unipotent row.

This note states the missing comparison and its normalization requirements.
It does not assert a new trace formula.

## Input already available

Fix odd q, a vector rank n and either Witt form. Put
$H=\mathrm{GSO}_{2n}^{\epsilon}(q)$ and
$G=\mathrm{GO}_{2n}^{\epsilon}(q)$. On the target component
$\nu=\det/\mu^n=-1$ and the multiplier $\mu$ is nonsquare.
Choose $c\in K=\mathbb F_{q^2}$ with $c^2=\mu$, $c^q=-c$.

The [normalized class data](orthogonal-similitudes.md#nonsquare-outer-go)
give one odd return space of dimension $2r+1$ over K at c, its
opposite at $-c$, and all remaining GL/U primaries with their Jordan
partitions. The supplied native odd SO label retains the rational return
class. The ambient form fixes its discriminant, while scaling the odd
form identifies the underlying odd isometry groups. Any formula must
respect that scaling without discarding local-system marks.

The library already provides the following inputs.

- The marked connected SO/GSO rows and their ordered symbol Fourier
  coefficients, including nonuniform columns.
- The [ordered odd-field O expansion](outer-orthogonal-traces.md#the-ordered-formula)
  on two separately rational odd fixed spaces.
- The shifted odd SO Green functions, with their rational unipotent
  labels, IC shifts and cuspidal masks.
- Exact signed-cycle allocation to repeated GL/U primaries and the
  [even-height exchanged return calculation](orthogonal-similitudes.md#return-green-function-and-its-sign)
  for proper nonsquare GSO.

The relevant existing implementations are
[ordered symbol expansion](../src/unipotent/class-functions/irreducible/orthogonal/OrthogonalPairedExpansion.ts),
[odd-field O localization](../src/unipotent/class-functions/irreducible/full-orthogonal/OddFieldTraces.ts),
[shifted local Green rows](../src/unipotent/class-functions/irreducible/orthogonal/OrthogonalTraceMatches.ts)
and the
[proper GSO exchange signs](../src/unipotent/class-functions/irreducible/gso/GSOExchangeSign.ts).

## Precise comparison to determine

First restrict to one unipotent dual symbol A and an empty negative
symbol. Fix its marked connected GSO lift as in the existing
[GSO convention](orthogonal-similitudes.md#full-connected-gso-at-odd-q),
with no multiplier twist. The desired positive GO extension must restrict
on O to the `extension: 1` ordering of the existing O evaluator.
Compatibility of these two normalizations is part of the statement to prove;
a separate sign choice on each class would not suffice.

In the O expansion write $h=\operatorname{def}(C)/2$ for an output
symbol C. Since the negative symbol is empty, the two local defects
are $(h,h)$. The outer component retains precisely positive odd h.
Each of its two local cuspidal spaces has dimension $h^2$, with seed
partition

$$
 \alpha_h=(2h-1,2h-3,\ldots,1).
$$

At a nonsquare multiplier the two spaces are exchanged by Frobenius.
The expected return calculation therefore has one shifted odd SO Green
function of defect h over K, rather than a product of two separately
rational Green functions over $\mathbb F_q$.

The missing theorem must construct this exchange action on the normalized
height-h almost column and determine its trace, for every positive odd h,
every admissible signed relative torus and every supplied rational return
class. In particular it must settle the following exact comparison.

Let $\mathcal Q_h(w,u;q^2)$ denote the existing shifted odd SO Green
coefficient on the return class u and relative torus w, in the library's
split IC normalization. Determine the complete coefficient and rational-mark
transport relating the exchanged height-h column to $\mathcal Q_h$.
The scalar comparison to test is

$$
 \mathcal X_h(w,u;q)
   =\zeta_h(w;q,\epsilon)\,
      \mathcal Q_h(w,t_h(u);q^2),
$$

where $\mathcal X_h$ is that normalized exchanged column, $t_h$ is the
rational-mark transport to determine, and $\zeta_h$ must be independent of
the unipotent class u. Prove the comparison and compute $\zeta_h$ and
$t_h$, or, if one column does not suffice, specify the exact local-system
basis change with coefficients independent of u. All twist characters
must be accounted for in that basis and its rational marks. No scalar,
sign, or power of q is assumed here.

A complete comparison has these requirements.

1. Fix the seed action at every odd h, including its involution square
   and the phases caused by the chosen Frobenius lift. Height one
   must agree with the ordered O and canonical GO normalizations
   already used for the trivial, Steinberg and polar constructions.
2. Transport arbitrary rational twists on the two spaces by their
   two-step return. Keep the primitive-chain masks and any quadratic
   phases. State the effect of the ambient Witt form and of replacing c
   by $-c$.
3. Prove propagation from the seed by relative induction. On the
   exchanged block a torus cycle has even ambient length and half that
   length over K. Determine its sign, the number of rational transports
   and all component-index factors. GL/U primaries retain their existing
   normalized Green factors.
4. Prove compatibility with the ordered symbol Fourier transform, so
   that its output is the individually normalized extension of each
   graph-invariant unipotent GSO row. A trace of an induced pair or
   a sum of two ordered extensions is insufficient.
5. Establish the identity at every odd q. Any use of a large-field
   character-sheaf comparison must include descent of the same global
   extension sign, with all supplied rational class marks retained.

This is one local comparison problem for all heights, rather than a request
for another family-specific outer character formula. The first new
cuspidal height is h=3, with seed partition $(5,3,1)$ on a nine-dimensional
K-space. Low-rank polar checks see height one and cannot determine it.
They can check a proposed normalization after a proof is supplied.

## Why the proper exchange proof does not settle it

The proper GSO argument uses **even** h. At the split seed the plain
exchange of the two $h^2$-dimensional spaces has matrix

$$
 P=\begin{pmatrix}0&I\\I&0\end{pmatrix},
 \qquad \det P=(-1)^{h^2}.
$$

For even h this is a connected isometry. The existing proof compares its
stalk action to a connected cuspidal-sheaf origin and then determines the
remaining sign by a finite 2-integrality recursion.

For odd h the same exchange has determinant minus one. Its normalization
belongs to a disconnected component. The connected stalk comparison and
its recursion cannot be extended by substituting an odd integer into the
even-height sign function. In particular there is no even-dimensional
return Witt parameter to copy into the odd return without a comparison of
the rational masks and Frobenius action.

[Component duality](orthogonal-polar-duality.md#duality-on-a-semisimple-section)
transports a known semisimple section to its dual. It does not supply the
unknown section of an arbitrary starting row. The proved polar dual
identities and their quotient sums therefore leave this basis-level
normalization open.

## Proof context and implementation handoff

[Waldspurger, `2.1–`2.2, `3.1–`3.3, `3.6–`3.8 and Theorem 5.1](https://www.numdam.org/item/MSMF_2004_2_96__1_0/)
provide the ordered Fourier expansion, odd total height and rational
cuspidal masks for O. The
[all-odd-field extension argument](outer-orthogonal-traces.md#descent-of-the-extension-sign)
records how that O ordering descends beyond the initial field bound.

[Digne–Michel 1994, `3, especially Theorem 3.11 and Proposition 3.14](https://www.numdam.org/article/ASENS_1994_4_27_3_345_0.pdf)
supply component induction, duality and semisimple localization.
[Digne–Michel 2015, Definition 2.11, (2.12) and Proposition 2.13](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf)
fix the canonical disconnected Steinberg normalization. The
[proper return proof](orthogonal-similitudes.md#return-green-function-and-its-sign)
gives a comparison template and explicitly limits its geometric exchange
argument to even height. These results are proof context; none is asserted
here to resolve the odd-height comparison.

After the comparison is proved, an implementation can combine its return
coefficient with the existing ordered Fourier and signed-cycle machinery.
Keep one normalized class dispatcher and one local return calculation.
Use exact coefficient fixtures at h=1 and the first h=3 seed, both Witt
forms, nontrivial rational marks, mixed GL/U primaries and relative tori;
verify the stated global extension normalization through the public API.
Such checks validate the implementation, rather than replace the all-rank
comparison proof.

This first target covers unipotent graph-invariant rows with arbitrary
multiplier twists. Extending it to every ordinary dual series still needs
the corresponding two-symbol and free-primary equivariant transports.
Faithful Spin/half-spin values and split rational-image constituent
correspondence require their own character and class data.
