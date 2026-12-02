# Split connected-center type D in odd characteristic, from rank-generic CHEVIE data.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001 (weyld source).
# Copyright (c) 2025 Jean Michel and contributors; MIT, see LICENSES/Chevie.jl.txt.
using Chevie
include(joinpath(@__DIR__, "canonical.jl"))
d_escape(s)=replace(replace(replace(string(s),"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
d_json(x::AbstractString)="\""*d_escape(x)*"\""
d_json(x::Integer)=string(x)
d_json(::Nothing)="null"
d_json(x::AbstractVector)="["*join(d_json.(x),",")*"]"
d_json(x::AbstractMatrix)=d_json([collect(row) for row in eachrow(x)])
d_json(x::Dict)="{"*join([d_json(string(k))*":"*d_json(v) for (k,v) in x],",")*"}"
d_poly(x)=fixture_polynomial(x)
d_value(x::Mvp,q)=BigInt(scalar(x(q=BigInt(q))))
d_value(x::Number,q)=BigInt(x)
function d_cases()
  revision=readchomp(`git -C $(dirname(dirname(pathof(Chevie)))) rev-parse HEAD`)
  if revision!="00aacd4d90da277a3ea1567802c254d94c052cc9" error("Unexpected Chevie.jl revision") end
  println("TSCHEVIE_D_SOURCE "*d_json(Dict("revision"=>revision,"schema"=>"chevie-exact-laurent-v1")))
  for (family,n) in [(:pso,8),(:pso,10),(:pso,12),(:pso,14),(:pso,16),(:cso,8),(:cso,10)]
    W=rootdatum(family,n);uc=UnipotentClasses(W)
    g=GreenTable(uc;q=Mvp(:q),classes=true);u=UnipotentValues(uc;q=Mvp(:q),classes=true)
    params=reduce(vcat,[ss[:defect]==0 ? chevieget(:imp,:classinfo)(2,2,div(n,2))[:classparams] : partition_tuples(semisimplerank(ss[:relgroup]),2) for ss in uc.springerseries])
    common=Dict("family"=>string(family),"dimension"=>n,
      "classPartitions"=>[sort(c.parameter,rev=true) for c in uc.classes],
      "classNames"=>[c.name for c in uc.classes],"dimBu"=>[c.dimBu for c in uc.classes],
      "componentGroupOrders"=>[length(c.Au) for c in uc.classes],
      "rationalClasses"=>[c.-1 for c in g.classes],
      "columnNames"=>[let c=uc.classes[i];length(c.Au)==1 ? c.name : c.name*"("*CharTable(c.Au).classnames[j]*")" end for (i,j) in g.classes],
      "unipotentSymbols"=>[only(s).S for s in UnipotentCharacters(W).charSymbols],
      "symbolDegeneracies"=>[only(s).repeats==2 ? only(s).no : nothing for s in UnipotentCharacters(W).charSymbols],
      "torusBipartitions"=>[p[1:2] for p in params],
      "torusDegeneracies"=>[length(p)==3 ? p[3] : nothing for p in params],
      "springerSeries"=>[Dict("defect"=>ss[:defect],"relativeRank"=>semisimplerank(ss[:relgroup]),"localSystems"=>[p.-1 for p in ss[:locsys]]) for ss in uc.springerseries],
      "greenRows"=>size(g.scalar,1),"unipotentRows"=>size(u.scalar,1))
    row=copy(common);row["fieldSize"]="symbolic";row["green"]=d_poly.(g.scalar);row["unipotent"]=d_poly.(u.scalar);row["classSizes"]=d_poly.(g.cardClass)
    println("TSCHEVIE_D "*d_json(row));flush(stdout)
    for q in [3,5,27,49,125]
      row=copy(common);row["fieldSize"]=string(q);row["green"]=string.(d_value.(g.scalar,Ref(q)));row["unipotent"]=string.(d_value.(u.scalar,Ref(q)));row["classSizes"]=string.(d_value.(g.cardClass,Ref(q)))
      println("TSCHEVIE_D "*d_json(row));flush(stdout)
    end
  end
end
if !isdefined(Main,:fixture_definitions_only) || !fixture_definitions_only
  d_cases()
end
