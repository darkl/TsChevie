# Rational class marks in split SO₄

This audit fixes external matrix representatives for the existing odd-q
split SO₄ evaluator. It separates the two rational regular unipotent
classes and the two very-even connected SO orbits. The default class
and row labels are unchanged. All statements below require odd q;
there is no further field-size bound.

## Published inputs and quadratic form

Take V to be the space of 2×2 matrices over F_q and fix

$$
 Q(X)=\det(X),\qquad B(X,Y)=\frac{Q(X+Y)-Q(X)-Q(Y)}2.
$$

The sources used here are:

- [Cameron, _Notes on Classical Groups_, section 6.1, p. 69,
  Exercise 6.3](https://webspace.maths.qmul.ac.uk/p.j.cameron/class_gps/cg.pdf).
  The determinant model has Witt index two. The determinant-preserving
  left/right actions give SO; transpose is an isometry of determinant −1.
- [Prasad, arXiv:0712.4051v1, Theorem 2.11, Exercise 2.13 and Table 2,
  section 2.5](https://arxiv.org/pdf/0712.4051v1).
  The two marked SL₂ unipotents are the upper transvections t₁ and
  t_ε, with ε a nonsquare. The principal permutation character is
  1+St, and the quadratic principal series has two exceptional halves.
- [Shoji, arXiv:math/0611415v1, section 2.9,
  (2.9.1)–(2.9.3)](https://arxiv.org/pdf/math/0611415v1).
  The ordered split chains supply the origin of the primitive
  quadratic-form marks.

[Ladisch, arXiv:2303.09676v1, Theorems A–B](https://arxiv.org/pdf/2303.09676v1)
gives independently normalized Weil traces, including at the small odd
fields. It supplies the trace input used below.

The fixture records the reviewed PDF hashes. The tensor/class
translation and the coefficient checks below are deductions from these
inputs, rather than a transcription of an ordinary SO character table.
The finite-field checks supplement the all-q argument.

## Tensor action and the ordered fork

Use symplectic bases e,f and e′,f′ with alternating pairing (e,f)=1.
Identify their tensor product with V in the row-major basis

$$
 ee',\quad ef',\quad fe',\quad ff'.
$$

Here B is half the product of the alternating forms. Let

$$
 t_b=\begin{pmatrix}1&b\\0&1\end{pmatrix},\qquad
 g_{b,c}=t_b\otimes t_c .
$$

The action of a pair (A,C) on matrix coordinates is X↦AXCᵗ.
In Cameron's notation ρ(A₀,C₀):X↦A₀⁻¹XC₀ this is
ρ(A⁻¹,Cᵗ). The inverse and transpose are part of this translation;
they cannot be discarded when naming a transvection.

For the diagonal pair diag(s,s⁻¹), diag(t,t⁻¹), the tensor weights
are st,s/t,t/s,(st)⁻¹. Set e₁=s/t and e₂=st in character-lattice
notation. Thus the two upper root groups have weights

$$
 \alpha_0=e_1+e_2 \leftrightarrow s^2,\qquad
 \alpha_1=-e_1+e_2 \leftrightarrow t^2.
$$

This is the native order of the two simple roots of
`rootdatum('so',4)`, namely (1,1),(-1,1).
The public `typeAClassParameters` exposes those root indices;
no permutation is inferred from equal character values.

| Marked representative | Natural Jordan partition | Native label |
| --------------------- | ------------------------ | ------------ |
| I⊗t₁                  | (2,2)                    | `11,2`       |
| t₁⊗I                  | (2,2)                    | `2,11`       |
| t₁⊗t₁                 | (3,1)                    | `2,2(11)`    |
| t₁⊗t_ε                | (3,1)                    | `2,2(2)`     |

This table names explicit matrices in the stated form. It does not
assign unmarked ATLAS or CTblLib column numbers.

## The two very-even SO orbits

For t_b⊗I, b≠0, the image and kernel of g−1 equal e⊗F_q².
For I⊗t_c they equal F_q²⊗e′. These belong to the two different
rulings of maximal totally singular planes

$$
 \{L\otimes\mathbb F_q^2:L\in\mathbb P^1\},\qquad
 \{\mathbb F_q^2\otimes L':L'\in\mathbb P^1\}.
$$

Every left/right SO action preserves both rulings. Transpose swaps them,
has determinant −1 and conjugates the two displayed representatives.
Consequently the two classes fuse in O and remain distinct in SO.
There is no additional square/nonsquare mark inside either one:
diag(a,1)⊗diag(a⁻¹,1) is a determinant-one isometry and scales the
nonzero transvection entry by a when the other factor is identity.

The two ruling permutation characters are 1+St_A and 1+St_C,
where the subscripts refer to the first and second rooted SL₂ factor.
A transvection fixes exactly one projective line; the identity fixes
q+1. Subtracting the trivial constituent gives the independently ordered
symbolic values

| Native class | St_A (`11\otimes 2`) | St_C (`2\otimes 11`) |
| ------------ | -------------------- | -------------------- |
| `11,2`       | q                    | 0                    |
| `2,11`       | 0                    | q                    |

This distinguishes the orientations even though both natural Jordan
partitions and the unordered pair of values agree.

## The rational regular mark

Assume b,c≠0. Write $N=g_{b,c}-1$ and use the same Cayley normalization
as the ordinary guide:

$$
 X=2(g-1)(g+1)^{-1}=N-N^2/2.
$$

For v=ff′, w=b ef′−c fe′, direct multiplication gives

$$
 X^3=0,\quad Xw=0,\quad
 B(v,X^2v)=bc,\quad B(Xv,Xv)=-bc,\quad B(w,w)=bc.
$$

The vectors w,X²v,Xv,v form a basis. The size-one chain and the
size-three chain therefore have Gram matrices bc times the split
chains of Shoji (2.9.1), taken in increasing order 1,3.
In that source δ₁=1 and δ₂=3, so both primitive origin signs are +1.
The nonidentity SO component mark changes both signs. Hence

$$
 \texttt{2,2(11)}\ \Longleftrightarrow\ \kappa(bc)=+1,
 \qquad
 \texttt{2,2(2)}\ \Longleftrightarrow\ \kappa(bc)=-1.        \tag{1}
$$

For a square bc, rescale all four chain vectors by a scalar whose
square is (bc)⁻¹.
The determinant of the resulting chain basis is the same as for b=c=1,
so the comparing isometry can be chosen in SO. For nonsquare bc,
Frobenius negates both primitive orientations, giving the other mark.
This identifies the ordered labels from the split representative,
without using an ordinary character value to choose between them.

There is also a direct rational transport. The determinant-one isometry
diag(ε,1)⊗diag(1,ε⁻¹) conjugates $g_{1,1}$ to $g_{\epsilon,\epsilon}$.
The isometry diag(ε,1)⊗diag(ε⁻¹,1) sends $g_{1,\epsilon}$ to $g_{\epsilon,1}$.
Thus the two individual SL₂ square classes enter only through their
product in (1). The tests verify both conjugations.

The normalization B above matters. Its full polar form is 2B and gives
the raw chain invariant 2bc. The split chain must then also be scaled
by two before its sign is compared with (1).

## Ordered ordinary coefficients

Put δ=κ(−1). In the even Schrödinger models the two exceptional
principal SL₂ traces at t_b are

$$
 \frac{1+\kappa(b)G}{2},\qquad
 \frac{1-\kappa(b)G}{2},\qquad G^2=\delta q.
$$

For the canonical Weil character, t_b has odd order. Ladisch's
Theorem A gives χ(−t_b)=χ(−I); Theorem B gives χ(−I)=δ.
Projection to the central (−I)-eigenspace δ, of degree (q+1)/2,
therefore gives (χ(t_b)+1)/2. This pins the normalization also at q=3.

One may take the shear operator f(x)↦ψ(bx²/2)f(x) and replace ψ
by ψ_ε for the second model. Its even trace is
$(1+\sum_x\psi(bx^2/2))/2$. The quadratic Gauss identity proves
the displayed square for every odd prime power. The delta function at
zero is a Borel eigenvector of quadratic torus character. Its translates
under the Fourier operator and the upper shears span the even functions,
by additive-character orthogonality on the distinct values of x².
Frobenius reciprocity and the dimensions in Prasad section 2.5 therefore
identify this model with one exceptional principal half; the ε-scaled
model is the other. Their individual unnamed signs are unnecessary:
simultaneously exchanging them preserves each of the tensor pairs below.
No choice of a square root is needed in those products.

The rational SO element outside the spin image exchanges both SL₂
exceptional pairs simultaneously. Clifford induction therefore groups
the equal-sign tensor pair and the unequal-sign tensor pair. In the
existing `constituent: '+'`, `'-'` order their values are

$$
 \frac{1+\delta q\kappa(bc)}2,\qquad
 \frac{1-\delta q\kappa(bc)}2.                            \tag{2}
$$

These are two degree-(q+1)²/2 irreducibles. The exact fixtures retain
the constant 1/2, coefficient ±q/2 and separate
`quadraticMinusOne` factor before choosing q. The two very-even
columns both give (q+1)/2 on these rows, so they cannot order those
class orientations. The ruling characters above provide that
independent distinction.

The controls q=3,5,9,25 compute the actual even-model sums with the
absolute trace to the prime field. They test (1), the rational
conjugations, the ruling counts and the public ordinary evaluator.
They are checks of the matrix-to-name translation, not polynomial fits.

## Public use and scope

The following example selects the split-origin regular class. The
quadratic sign stays visible in the symbolic expression.

```ts
import { evenOrthogonalClassTypes, orthogonalCharacterExpression, rootdatum } from 'tschevie';

const G = rootdatum('so', 4);
const selected = evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
  primary: [],
  plusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
}).parameter;
const plane = { rank: 1, form: 'split', characterIndex: 0 } as const;
const formula = orthogonalCharacterExpression(
  G,
  { factors: [], residual: plane, negative: plane, constituent: '+' },
  selected,
);
console.log(formula.terms[1].quadraticMinusOne);
console.log(String(formula.specialize({ fieldSize: 3, eigenvalues: {} }).value));
console.log(String(formula.specialize({ fieldSize: 5, eigenvalues: {} }).value));
```

```text
true
-1
3
```

The result is specific to this explicitly ordered split SO₄ frame.
It supplies a local matrix dictionary for its occurrence inside larger
centralizers; an embedding still needs its existing frame transport.
No general external matrix matcher, higher-rank table numbering,
nonsplit form or characteristic-two label comparison is added here.
