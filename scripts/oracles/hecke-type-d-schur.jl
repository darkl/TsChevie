# Exact standard-trace type-D Schur elements from MIT Chevie.jl.
# Type-D tables: (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994--2001.
# B/C tables: Jean Michel & Goetz Pfeiffer (C) 1994--2012.
# Imprimitive data: (C) 1998- Gunter Malle and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed exact coefficients.
hecke_d_definitions_only=true
include(joinpath(@__DIR__,"hecke-type-d-characters.jl"))
hecke_json(::Nothing)="null"

function schur_d_record(name,rank,variables,roots)
  W=coxgroup(:D,rank);H=hecke(W,[roots for _ in 1:rank])
  info=charinfo(W);schurs=schur_elements(H);ordinary=CharTable(W)
  group=schur_elements(hecke(W,big(1)))
  words=Vector{Int}[];traces=Any[]
  if name in ["D4-q","D4-general","D4-group"]
    native=[word(W,w) for w in elements(W)]
    words=[w.-1 for w in native];vectors=[char_values(H,w) for w in native]
    traces=[[hecke_poly(v[i],variables) for v in vectors] for i in eachindex(schurs)]
  end
  direct=[isnothing(s) ? nothing : hecke_poly(s,variables) for s in schurs]
  values=direct;construction="direct"
  if name=="D4-minus-one"
    q=Mvp(:q)*big(1);generic=schur_elements(hecke(W,q))
    atminusone(s)=sum((isodd(degree(m,:q)) ? -c : c for (m,c) in pairs(Mvp(s)));init=big(0))
    values=[hecke_poly(atminusone(s),String[]) for s in generic]
    construction="generic-laurent-at-minus-one"
  end
  result=Dict("name"=>name,"family"=>"D","rank"=>rank,"variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(pair,Ref(variables)) for pair in H.para],
    "rowParameters"=>[hecke_d_parameter(p;character=true) for p in first.(info.charparams)],
    "rowLabels"=>info.charnames,"schurElements"=>values,"construction"=>construction,
    "traceWords"=>words,"traceValues"=>traces,
    "groupSchurElements"=>fixture_fraction.(group),
    "groupDimensions"=>fixture_fraction.(ordinary.irr[:,1]),"order"=>string(ordinary.order))
  if name=="D4-minus-one" result["directSpecializationElements"]=direct end
  result
end

function schur_d_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","Symbols.jl","tbl/weyld.jl","tbl/weylbc.jl","tbl/weyla.jl","tbl/cmplximp.jl","tbl/util.jl"]
  println(io,"TSCHEVIE_SCHUR_D_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  q,a,b,v=[Mvp(s)*big(1) for s in [:q,:a,:b,:v]]
  specs=vcat([(string("D",n,"-q"),n,["q"],[q,-one(q)]) for n in 4:8],
    [("D4-general",4,["a","b"],[a,b]),("D6-general",6,["a","b"],[a,b]),
     ("D4-normalized",4,["v"],[v,-v^-1]),("D4-rational",4,["q"],[q//2,-one(q)//3]),
     ("D4-group",4,String[],[one(q),-one(q)]),
     ("D4-minus-one",4,String[],[-one(q),-one(q)])])
  for spec in specs
    println(io,"TSCHEVIE_SCHUR_D "*hecke_json(schur_d_record(spec...)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:schur_d_definitions_only)||!schur_d_definitions_only schur_d_export() end
