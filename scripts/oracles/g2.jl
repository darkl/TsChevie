# Fixed split G2 oracle; generated results remain temporary comparison artifacts.
using Chevie

g2_escape(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
g2_json(x::AbstractString)="\""*g2_escape(x)*"\""
g2_json(x::Integer)=string(x)
g2_json(x::AbstractVector)="["*join(g2_json.(x),",")*"]"
g2_json(x::AbstractMatrix)=g2_json([collect(row) for row in eachrow(x)])
g2_json(x::Dict)="{"*join([g2_json(string(k))*":"*g2_json(v) for (k,v) in x],",")*"}"
function g2_fraction(x)
  r=convert(Rational{BigInt},x)
  denominator(r)==1 ? string(numerator(r)) : string(numerator(r))*"/"*string(denominator(r))
end
g2_poly(x::Number)=Dict("coefficients"=>iszero(x) ? String[] : [g2_fraction(x)],"valuation"=>0)
g2_poly(x::Mvp)=g2_poly(Pol(x))
g2_poly(x::Pol)=iszero(x) ? g2_poly(0) : Dict("coefficients"=>g2_fraction.(coefficients(x)),"valuation"=>valuation(x))
g2_value(x::Mvp,q)=BigInt(scalar(x(q=BigInt(q))))
g2_value(x::Number,q)=BigInt(x)

function g2_cases()
  W=rootdatum(:G2)
  fields=[(0,BigInt[7,13,19,25,31,49,121,7^16]),(5,BigInt[25]),(7,BigInt[7,49]),(11,BigInt[121])]
  for (p,qs) in fields
    uc=UnipotentClasses(W,p)
    g=GreenTable(uc;q=Mvp(:q),classes=true)
    u=UnipotentValues(uc;q=Mvp(:q),classes=true)
    common=Dict("characteristic"=>p,
      "geometricClasses"=>[Dict("name"=>c.name,"dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,"componentGroupOrder"=>length(c.Au)) for c in uc.classes],
      "classes"=>[c.-1 for c in g.classes],
      "weylClassNames"=>classinfo(W).classnames)
    row=copy(common);row["fieldSize"]="symbolic"
    row["green"]=g2_poly.(g.scalar)
    row["unipotent"]=g2_poly.(u.scalar)
    row["classSizes"]=g2_poly.(g.cardClass)
    println("TSCHEVIE_G2 "*g2_json(row));flush(stdout)
    for q in qs
      row=copy(common);row["fieldSize"]=string(q)
      row["green"]=string.(g2_value.(g.scalar,Ref(q)))
      row["unipotent"]=string.(g2_value.(u.scalar,Ref(q)))
      row["classSizes"]=string.(g2_value.(g.cardClass,Ref(q)))
      println("TSCHEVIE_G2 "*g2_json(row));flush(stdout)
    end
  end
end

g2_cases()
