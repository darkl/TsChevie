# Split G₂ on rational Jordan classes

[Paper](../../papers/exceptional/g2/g2.pdf) · [TeX](../../papers/exceptional/g2/g2.tex) ·
[Root coordinates](../../papers/exceptional/g2/marks.tex) ·
[Dual parameters](../../papers/exceptional/g2/series.tex) ·
[Ordinary values](../../papers/exceptional/g2/ordinary.tex)

The API references are to TsChevie at `acde7de1`. They specify the inputs
and conventions for an evaluator. The indices below are zero-based except
in the final comparison with Julia.

## When to apply the correction

The **dual** point $x$ determines the series. For $x\ne0$ use (14) alone.
The **primal** element $s$ in $su$ determines which Green functions enter
(15). If $x=0$, the uniform part uses (1) and the first four columns of
(2) within the family. Add the following to native unipotent row $i$.

$$
 \frac{1}{6}\left(F_{i,7}U+F_{i,6}D+F_{i,8}C_1+F_{i,9}C_2\right).
$$

Here $F$ is the integer `fourier` in
[G2Provider.ts](../../src/unipotent/exceptional/G2Provider.ts). The
family order in (2) is `[4,5,3,2,7,6,8,9]`. Rows 0 and 1 are trivial and
Steinberg. On $s=1$, the existing unipotent values already include the
correction. Every entry below is zero away from its stated support.
Use $\omega=\exp(2\pi i/3)$ and $\epsilon=\pm1$ with $q\equiv\epsilon\bmod3$
when $p\ne3$. Marks use $h^{-1}F(h)$ for $h g_0 h^{-1}$.

## Mixed inputs

* **Involution, odd characteristic.** Require both factors regular in
  split SO₄. Match the two upper transvections to
  $x_\beta(A),x_{2\alpha+\beta}(B)$ with the string signs of (9).
  Then $D=q\chi_2(AB)$. The [tensor model](../so4-class-signs.md)
  gives `2,2(11)` for a square and `2,2(2)` otherwise. Use the
  `cuspidal` Green row of `rootdatum('so', 4)`. Either single-factor
  class has $D=0$.
* **Order three, $p\ne3$.** Require the long-root A₂ centralizer and
  partition `3`. In (10), $s=\lambda I_3$ and $\lambda=\alpha(s)$.
  With upper entries $A=u_{12}, B=u_{23}$, take
  $\lambda^j=(B/A)^{(\epsilon q-1)/3}$, including the negative
  exponent in SU₃. Then $C_i=q\omega^{ij}$. For a
  [determinant label](../type-a-character-values.md#determinant-fibres-and-the-unipotent-part)
  of power $t$ from mark $j_*$, take $r(j-j_*)=-\epsilon t\bmod3$
  where $\lambda=\delta^{r(q-\epsilon)/3}$ for the chosen determinant
  generator $\delta$ (Corollary 2.3).
* Use `greenTable(H, {exact: true, fieldSize: Q})` with
  `H = rootdatum('sl', 3)` if $\epsilon=1$ or `rootdatum('su', 3)`
  otherwise. Choose a field size $Q\equiv\epsilon\bmod3$ to retain the
  full center with formal $q$. In
  [CyclicTypeAValues.ts](../../src/unipotent/type-a/CyclicTypeAValues.ts)
  the rows `order3^1:cuspidal`, `order3^2:cuspidal` have values
  $q\omega^{ik}$ on `3(1)`, `3(E3)`, `3(E3^2)` in order $k=0,1,2$.
  Identify the origin with the real mixed class and the generator with
  $s$ to use $k=j$. If the component generator is $z$ and $s=z^r$,
  take $k=rj$ and read row exponent $i/r\bmod3$ instead.
  Ordinary type-A unipotent values are constant on this triple.

## Pure unipotent inputs

Use `uc = unipotentClasses(rootdatum('G2'), p)` with 0 for the generic
good-characteristic data. For $p\ne3$ use `greenTable(uc, {qMod3})`
and `unipotentValues(uc, {qMod3})`, with `qMod3` equal to 1 or 2. For
$p=3$ use `cyclotomicGreenTable(uc)` and `cyclotomicUnipotentValues(uc)`.
See [Green values](../green-values.md).

| Support | Native columns in order | Green row and values |
| --- | --- | --- |
| Subregular, $p\ne3$ | `G2(a1)`, `G2(a1)_(21)`, `G2(a1)_(3)` | 6 is $U=\epsilon q^2(1,-1,1)$, centralizer orders $q^4(6,2,3)$ |
| Subregular, $p=3$ | `G2(a1)`, `G2(a1)_(2)` | 6 is $U=q^2(1,-1)$, also $q^2\chi_2(AB)$ in Proposition 2.1 |
| Regular, $p=2$ | `G2`, `G2_(2)` | 7 is $D=q(1,-1)$ |
| Regular, $p=3$ | `G2`, `G2_(zeta3)`, `G2_(zeta3^2)` | 7 is $C_2$, 8 is $C_1$, in mark order **0, 2, 1** |

The last reversal follows from `fourierRows` ending in `[7,9,8]` in
[G2Characteristic3Provider.ts](../../src/unipotent/exceptional/G2Characteristic3Provider.ts).
It assumes `G2[zeta3]` is $G_2[\omega]$. At both bad primes use
$j=\operatorname{Tr}(P-Z)$ from Proposition 2.4 after scaling the two
simple coordinates to one, factoring as $N X_\alpha$ and reading
$Z,P$ at $\beta+\alpha,\beta+p\alpha$ in (9).

## Tori and signs

The paper uses short $\alpha$, long $\beta$. Native `rootdatum('G2')`
uses long, short. Write $S$ for the swap. Store $Sy$ on the primal datum
and $Sx$ on its actual dual. In (13) use $F_T=S B_w^t S$ as the
unscaled character-row matrix. For `subspets(G, [], word)` reverse
the paper's word $w$ and map $a\mapsto1,\ b\mapsto0$. The integral
`options.character` is $(S(qB_w-I)\hat x)^t$. Check
`point.pullback(torus.F).pow(Q)` and use the positive exponential of
`point.evaluate(character)`. The six ordinary G₂ Green rows correspond
to $1,a,b,c,c^2,c^3$, with class sizes $1,3,3,2,2,1$.

In `semisimpleTorusIntersection` and `deligneLusztigMixedValue` the
target of (15) is one term per distinct fixed point, weight one, with
ordinary Green type from `relativeWord`. See the
[mixed value types](../../src/unipotent/class-functions/DeligneLusztigMixedTypes.ts).
The dual sign $(-1)^{\dim\ker(B_d-I)}$ belongs outside (15), once in (14).
For dual unitary A₂ the middle coefficient is $\chi(vw_0)$ and the
Steinberg coefficient is $\operatorname{sgn}(v)$. Section 4.2 gives an
independent formula for every proper primal centralizer.

## Independent symbolic comparison

In the [eight generic tables](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/G2),
multiply one-based rows `[2,3,5,4,6,7,8,9]` by $M$ in (2) on the left.
Identify `X_{19}(1)` with $G_2[\omega]$ for this numerical ordering of
the rows. The last four results were checked over
$\mathbb Q[q,\omega]/(\omega^2+\omega+1)$ on all 234 class-type columns
across the files, giving 936 identities including zeros. Each entry
below is the one-based start of a consecutive block.

| Suffixes | $U$ | $D$ | $C_1,C_2$ |
| --- | --- | --- | --- |
| .01, .02 | 4 | 7 | 11 |
| .101, .103 | 5 | 13 | 7 |
| .111, .113, .121, .123 | 4 | 11 | 15 |

The $U$ blocks have the orders above. The $D$ and $C_i$ blocks have
increasing mark. For literal printed representatives apply
[Section 5](../../papers/exceptional/g2/sources.tex). In particular
Enomoto–Yamada's `B₂(i)` has $j=\epsilon i$, so retaining those
representatives in .02 identifies `X_{19}(1)` with $G_2[\omega^2]$.
Enomoto's `A52` has $j=\operatorname{Tr}(\zeta)$, chosen as 1 for
the comparison. Hiss leaves the first nonreal class free.
