# Stable exact fixture coefficients in the basis (1,zeta3), zeta3^2+zeta3+1=0.
using Chevie
function fixture_fraction(x)
  r=convert(Rational{BigInt},x)
  denominator(r)==1 ? string(numerator(r)) : string(numerator(r))*"/"*string(denominator(r))
end
function fixture_coefficient(x::Number)
  z=E(3)
  b=convert(Rational{BigInt},(x-conj(x))/(z-conj(z)))
  a=convert(Rational{BigInt},x-b*z)
  Dict("a"=>fixture_fraction(a),"b"=>fixture_fraction(b))
end
function fixture_polynomial(x::Number)
  if iszero(x) return Any[] end
  c=fixture_coefficient(x);[Any[0,c["a"],c["b"]]]
end
fixture_polynomial(x::Mvp)=fixture_polynomial(Pol(x))
function fixture_polynomial(x::Pol)
  [let t=fixture_coefficient(c);Any[i-1+valuation(x),t["a"],t["b"]] end for (i,c) in enumerate(coefficients(x)) if !iszero(c)]
end
