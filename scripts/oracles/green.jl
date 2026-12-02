# Fixed type A Green/unipotent oracle job; also used by the explicit fixture exporter.
using Chevie

green_escape(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
green_json(x::AbstractString)="\""*green_escape(x)*"\""
green_json(x::Integer)=string(x)
green_json(x::AbstractVector)="["*join(green_json.(x),",")*"]"
green_json(x::AbstractMatrix)=green_json([collect(row) for row in eachrow(x)])
green_json(x::Dict)="{"*join([green_json(string(k))*":"*green_json(v) for (k,v) in x],",")*"}"
green_poly(x::Number)=Dict("coefficients"=>iszero(x) ? String[] : [string(BigInt(x))],"valuation"=>0)
green_poly(x::Mvp)=green_poly(Pol(x))
green_value(x::Mvp,q)=BigInt(scalar(x(q=BigInt(q))))
green_value(x::Number,q)=BigInt(x)
green_poly(x::Pol)=iszero(x) ? green_poly(0) : Dict("coefficients"=>string.(BigInt.(coefficients(x))),"valuation"=>valuation(x))

function green_cases()
  for family in [:gl,:pgl], n in 2:8
    W=rootdatum(family,n)
    uc=UnipotentClasses(W)
    g=GreenTable(uc;q=Mvp(:q),classes=true)
    u=UnipotentValues(uc;q=Mvp(:q),classes=true)
    common=Dict("family"=>string(family),"dimension"=>n,
      "classPartitions"=>[c.parameter for c in uc.classes],
      "characterPartitions"=>first.(charinfo(W).charparams),
      "torusPartitions"=>first.(classinfo(W).classparams),
      "dimBu"=>[c.dimBu for c in uc.classes])
    row=copy(common)
    row["fieldSize"]="symbolic"
    row["green"]=green_poly.(g.scalar)
    row["unipotent"]=green_poly.(u.scalar)
    row["classSizes"]=green_poly.(g.cardClass)
    println("TSCHEVIE_GREEN "*green_json(row));flush(stdout)
    for q in [2,3,4,5,7,8,9]
      row=copy(common);row["fieldSize"]=string(q)
      row["green"]=string.(green_value.(g.scalar,Ref(q)))
      row["unipotent"]=string.(green_value.(u.scalar,Ref(q)))
      row["classSizes"]=string.(green_value.(g.cardClass,Ref(q)))
      println("TSCHEVIE_GREEN "*green_json(row));flush(stdout)
    end
  end
end

if !isdefined(Main,:fixture_definitions_only) || !fixture_definitions_only
  green_cases()
end