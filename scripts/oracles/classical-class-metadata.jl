# Classical unipotent metadata from MIT Chevie.jl Ucl.jl and Symbols.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
using Chevie
metadata_revision=readchomp(`git -C $(dirname(dirname(pathof(Chevie)))) rev-parse HEAD`)
metadata_revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Unexpected metadata reference revision")
meta_escape(s)=replace(replace(replace(string(s),"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
meta_json(x::AbstractString)="\""*meta_escape(x)*"\""
meta_json(x::Integer)=string(x)
meta_json(::Nothing)="null"
meta_json(x::AbstractVector)="["*join(meta_json.(x),",")*"]"
meta_json(x::AbstractMatrix)=meta_json([collect(r) for r in eachrow(x)])
meta_json(x::Dict)="{"*join([meta_json(string(k))*":"*meta_json(x[k]) for k in sort(collect(keys(x)))],",")*"}"
function meta_phase(z)
  for n in 1:64,k in 0:n-1
    E(n,k)==z && return Dict("order"=>n,"exponent"=>k)
  end
  error("Central character outside the fixed metadata job")
end
function meta_record(family,n,p;field=1)
  W=rootdatum(family,n);uc=UnipotentClasses(W,p;q=field)
  group=W isa Spets ? Group(W) : W
  classes=map(uc.classes) do c
    cp=p==2 ? c.parameter[1] : c.parameter
    r=Dict{String,Any}("partition"=>sort(cp;rev=true),"name"=>c.name,
      "dimension"=>2*(nref(group)-c.dimBu),"dimBu"=>c.dimBu,
      "componentGroupOrder"=>Int(order(c.Au)),
      "componentClassNames"=>classnames(c.Au),"componentCharacterNames"=>charnames(c.Au))
    if p==2 r["epsilonZeroParts"]=sort(c.parameter[2]) end
    r
  end
  series=map(enumerate(uc.springerseries)) do (i,s)
    hc=get(s,:hc,i==1 ? 1 : 0)
    Dict("relativeRank"=>semisimplerank(s[:relgroup]),"relativeCartan"=>cartan(s[:relgroup] isa Spets ? Group(s[:relgroup]) : s[:relgroup]),
      "levi"=>collect(s[:levi]).-1,"defect"=>get(s,:defect,nothing),
      "centralCharacter"=>meta_phase.(s[:Z]),
      "harishChandraSeries"=>hc==0 ? nothing : hc-1,
      "localSystems"=>[x.-1 for x in s[:locsys]])
  end
  Dict("family"=>string(family),"dimension"=>n,"characteristic"=>p,"fieldSize"=>field,
    "rootRank"=>rank(group),"semisimpleRank"=>semisimplerank(group),
    "classes"=>classes,"closureCovers"=>[sort(x.-1) for x in hasse(uc.orderclasses)],"springerSeries"=>series)
end
if !isdefined(Main,:metadata_definitions_only) || !metadata_definitions_only
println("TSCHEVIE_CLASS_METADATA_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-classical-class-metadata-v1\"}");flush(stdout)
for n in [5,7,13],family in [:pso,:so,:spin,:gpin]
  println("TSCHEVIE_CLASS_METADATA "*meta_json(meta_record(family,n,2)));flush(stdout)
end
for n in [4,6,12],family in [:sp,:psp,:csp]
  println("TSCHEVIE_CLASS_METADATA "*meta_json(meta_record(family,n,2)));flush(stdout)
end
for n in [8,10,16],family in [:pso,:so,:spin,:cso,:gpin]
  println("TSCHEVIE_CLASS_METADATA "*meta_json(meta_record(family,n,2)));flush(stdout)
end
for n in [8,16]
  println("TSCHEVIE_CLASS_METADATA "*meta_json(meta_record(:halfspin,n,2)));flush(stdout)
end
for (family,n) in [(:pso,5),(:pso,7),(:pso,9),(:pso,13),(:so,9),(:gpin,9),
  (:sp,4),(:psp,4),(:csp,4),(:sp,6),(:psp,6),(:csp,6),(:sp,12),(:psp,12),(:csp,12),
  (:pso,8),(:pso,10),(:pso,16),(:cso,8),(:gpin,8)]
  println("TSCHEVIE_CLASS_METADATA "*meta_json(meta_record(family,n,0)));flush(stdout)
end
end
