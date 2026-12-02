# Higher-degree checks of the rank-generic type A algorithms.
using Chevie

af_escape(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
af_json(x::AbstractString)="\""*af_escape(x)*"\""
af_json(x::Integer)=string(x)
af_json(x::AbstractVector)="["*join(af_json.(x),",")*"]"
af_json(x::AbstractMatrix)=af_json([collect(row) for row in eachrow(x)])
af_json(x::Dict)="{"*join([af_json(string(k))*":"*af_json(v) for (k,v) in x],",")*"}"
af_poly(x::Number)=Dict("coefficients"=>iszero(x) ? String[] : [string(BigInt(x))],"valuation"=>0)
af_poly(x::Mvp)=af_poly(Pol(x))
af_poly(x::Pol)=iszero(x) ? af_poly(0) : Dict("coefficients"=>string.(BigInt.(coefficients(x))),"valuation"=>valuation(x))
af_value(x::Mvp,q)=BigInt(scalar(x(q=BigInt(q))))
af_value(x::Number,q)=BigInt(x)
function af_cases()
  for (family,n) in [(:gl,9),(:pgl,10)]
    W=rootdatum(family,n);uc=UnipotentClasses(W)
    g=GreenTable(uc;q=Mvp(:q),classes=true)
    u=UnipotentValues(uc;q=Mvp(:q),classes=true)
    common=Dict("family"=>string(family),"dimension"=>n,
      "classPartitions"=>[c.parameter for c in uc.classes],
      "characterPartitions"=>first.(charinfo(W).charparams),
      "torusPartitions"=>first.(classinfo(W).classparams),"dimBu"=>[c.dimBu for c in uc.classes])
    row=copy(common);row["fieldSize"]="symbolic"
    row["green"]=af_poly.(g.scalar);row["unipotent"]=af_poly.(u.scalar);row["classSizes"]=af_poly.(g.cardClass)
    println("TSCHEVIE_A_FAMILY "*af_json(row));flush(stdout)
    for q in [2,3]
      row=copy(common);row["fieldSize"]=string(q)
      row["green"]=string.(af_value.(g.scalar,Ref(q)));row["unipotent"]=string.(af_value.(u.scalar,Ref(q)));row["classSizes"]=string.(af_value.(g.cardClass,Ref(q)))
      println("TSCHEVIE_A_FAMILY "*af_json(row));flush(stdout)
    end
  end
end
if !isdefined(Main,:fixture_definitions_only) || !fixture_definitions_only
  af_cases()
end