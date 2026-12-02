# Exact split characteristic-3 G2 oracle; generic coefficients and finite-field values.
using Chevie

g2p3_escape(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
g2p3_json(x::AbstractString)="\""*g2p3_escape(x)*"\""
g2p3_json(x::Integer)=string(x)
g2p3_json(x::AbstractVector)="["*join(g2p3_json.(x),",")*"]"
g2p3_json(x::AbstractMatrix)=g2p3_json([collect(row) for row in eachrow(x)])
g2p3_json(x::Dict)="{"*join([g2p3_json(string(k))*":"*g2p3_json(v) for (k,v) in x],",")*"}"
function g2p3_fraction(x)
  r=convert(Rational{BigInt},x)
  denominator(r)==1 ? string(numerator(r)) : string(numerator(r))*"/"*string(denominator(r))
end
# Canonical Q(zeta3) coordinates: x = a + b*zeta3, zeta3^2 + zeta3 + 1 = 0.
function g2p3_scalar(x::Number)
  z=E(3)
  b=convert(Rational{BigInt},(x-conj(x))/(z-conj(z)))
  a=convert(Rational{BigInt},x-b*z)
  Dict("a"=>g2p3_fraction(a),"b"=>g2p3_fraction(b))
end
g2p3_poly(x::Number)=Dict("coefficients"=>iszero(x) ? Dict[] : [g2p3_scalar(x)],"valuation"=>0)
g2p3_poly(x::Mvp)=g2p3_poly(Pol(x))
g2p3_poly(x::Pol)=iszero(x) ? g2p3_poly(0) : Dict("coefficients"=>g2p3_scalar.(coefficients(x)),"valuation"=>valuation(x))
g2p3_value(x::Number,q)=g2p3_scalar(x)
g2p3_value(x::Mvp,q)=g2p3_scalar(scalar(x(q=BigInt(q))))

function g2p3_cases()
  W=rootdatum(:G2)
  uc=UnipotentClasses(W,3)
  g=GreenTable(uc;q=Mvp(:q),classes=true)
  u=UnipotentValues(uc;q=Mvp(:q),classes=true)
  labels=map(g.classes) do (i,j)
    c=uc.classes[i]
    j==position_class(c.Au,one(c.Au)) ? c.name : c.name*"_("*conjugacy_classes(c.Au)[j].name*")"
  end
  common=Dict("characteristic"=>3,
    "basis"=>["1","zeta3"],"relation"=>"zeta3^2+zeta3+1=0",
    "geometricClasses"=>[Dict("name"=>c.name,"dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,"componentGroupOrder"=>length(c.Au)) for c in uc.classes],
    "classes"=>[c.-1 for c in g.classes],"columnNames"=>labels,
    "springerSeries"=>[Dict("localSystems"=>[p.-1 for p in ss[:locsys]],"relativeRank"=>semisimplerank(ss[:relgroup])) for ss in uc.springerseries])
  row=copy(common);row["fieldSize"]="symbolic"
  row["green"]=g2p3_poly.(g.scalar);row["unipotent"]=g2p3_poly.(u.scalar);row["classSizes"]=g2p3_poly.(g.cardClass)
  println("TSCHEVIE_G2_P3 "*g2p3_json(row));flush(stdout)
  for q in BigInt[3,9,27,81,243,729,3^30]
    row=copy(common);row["fieldSize"]=string(q)
    row["green"]=g2p3_value.(g.scalar,Ref(q));row["unipotent"]=g2p3_value.(u.scalar,Ref(q));row["classSizes"]=g2p3_value.(g.cardClass,Ref(q))
    println("TSCHEVIE_G2_P3 "*g2p3_json(row));flush(stdout)
  end
end

if !isdefined(Main,:fixture_definitions_only) || !fixture_definitions_only
  g2p3_cases()
end