# Fixed exact arithmetic oracle over Q(zeta3), using the pinned CHEVIE dependencies.
using Chevie

cy3_escape(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
cy3_json(x::AbstractString)="\""*cy3_escape(x)*"\""
cy3_json(x::Integer)=string(x)
cy3_json(x::AbstractVector)="["*join(cy3_json.(x),",")*"]"
cy3_json(x::Dict)="{"*join([cy3_json(string(k))*":"*cy3_json(v) for (k,v) in x],",")*"}"
function cy3_fraction(x)
  r=convert(Rational{BigInt},x)
  denominator(r)==1 ? string(numerator(r)) : string(numerator(r))*"/"*string(denominator(r))
end
function cy3_scalar(x::Number)
  z=E(3)
  b=convert(Rational{BigInt},(x-conj(x))/(z-conj(z)))
  a=convert(Rational{BigInt},x-b*z)
  Dict("a"=>cy3_fraction(a),"b"=>cy3_fraction(b))
end
cy3_poly(x::Number)=Dict("coefficients"=>iszero(x) ? Dict[] : [cy3_scalar(x)],"valuation"=>0)
cy3_poly(x::Mvp)=cy3_poly(Pol(x))
cy3_poly(x::Pol)=iszero(x) ? cy3_poly(0) : Dict("coefficients"=>cy3_scalar.(coefficients(x)),"valuation"=>valuation(x))
function cy3_conjugate(x,q)
  p=Pol(x)
  sum((conj(c)*q^(i-1+valuation(p)) for (i,c) in enumerate(coefficients(p)));init=zero(q))
end
function cy3_cases()
  z=Cyc{Rational{BigInt}}(E(3))
  samples=Cyc{Rational{BigInt}}.([0,1,-1,z,z^2,1//3+(2//5)*z,-7+(11//13)*z,(big(2)^100)//3-((big(2)^80+1)//7)*z])
  for x in samples,y in samples
    row=Dict("kind"=>"scalar","x"=>cy3_scalar(x),"y"=>cy3_scalar(y),
      "sum"=>cy3_scalar(x+y),"difference"=>cy3_scalar(x-y),"product"=>cy3_scalar(x*y),
      "conjugate"=>cy3_scalar(conj(x)),"norm"=>cy3_scalar(x*conj(x)),"power"=>cy3_scalar(x^5))
    if !iszero(y) row["quotient"]=cy3_scalar(x/y) end
    if !iszero(x) row["inversePower"]=cy3_scalar(x^(-3)) end
    println("TSCHEVIE_CYCLOTOMIC3 "*cy3_json(row));flush(stdout)
  end
  q=Mvp(:q)
  pairs=[(zero(q),q-z),(one(q),q),(q^(-2),q+z),(q-z,q-z^2),
    (q^2+q+1,q+1),((1//3+(2//5)*z)*q^2+(2-z)*q^(-1),(1//2)*q-z^2),
    (q^5+z*q-1,3q^2+z),((big(2)^100+z)*q^3+(1//7-z)*q^(-2),q^2+z^2)]
  point=big(3)^30
  for (x,y) in pairs
    product=x*y
    # divrem uses polynomial quotients; remove Laurent units before division.
    p,d=Pol(product),Pol(y)
    quotient,remainder=divrem(Pol(product*q^(-valuation(p))),Pol(y*q^(-valuation(d))))
    @assert iszero(remainder)
    quotient*=Pol(q^(valuation(p)-valuation(d)))
    row=Dict("kind"=>"polynomial","x"=>cy3_poly(x),"y"=>cy3_poly(y),
      "sum"=>cy3_poly(x+y),"difference"=>cy3_poly(x-y),"product"=>cy3_poly(product),
      "quotient"=>cy3_poly(quotient),"conjugate"=>cy3_poly(cy3_conjugate(x,q)),
      "power"=>cy3_poly(x^3),"point"=>string(point),"evaluation"=>cy3_scalar(scalar(x(q=point))))
    println("TSCHEVIE_CYCLOTOMIC3 "*cy3_json(row));flush(stdout)
  end
end

cy3_cases()
