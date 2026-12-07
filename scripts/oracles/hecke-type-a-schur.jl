# Exact standard-trace type-A Schur elements from MIT Chevie.jl.
# Type-A tables: Jean Michel & Goetz Pfeiffer (C) 1994--2001.
# Imprimitive character data: (C) 1998- Gunter Malle and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests read committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))
hecke_json(::Nothing)="null"

function schur_a_record(name,rank,variables,roots)
  W=coxgroup(:A,rank);H=hecke(W,[roots for _ in 1:rank])
  rows=first.(charinfo(W).charparams);schurs=schur_elements(H)
  ordinary=CharTable(W);group=schur_elements(hecke(W,big(1)))
  words=Vector{Int}[];traces=Any[]
  if rank<=3 && name!="A2-minus-one"
    native=[word(W,w) for w in elements(W)]
    words=[w.-1 for w in native]
    vectors=[char_values(H,w) for w in native]
    traces=[[hecke_poly(v[i],variables) for v in vectors] for i in eachindex(rows)]
  end
  direct=[isnothing(s) ? nothing : hecke_poly(s,variables) for s in schurs]
  values=direct;construction="direct"
  if name=="A2-minus-one"
    generic=schur_elements(hecke(W,Mvp(:q)*big(1)))
    # Negative Laurent powers at -1 are still exact signs; no division or floats.
    atminusone(s)=sum((isodd(degree(m,:q)) ? -c : c for (m,c) in pairs(Mvp(s)));init=big(0))
    values=[hecke_poly(atminusone(s),String[]) for s in generic]
    construction="generic-laurent-at-minus-one"
  end
  result=Dict("name"=>name,"family"=>"A","rank"=>rank,"variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(p,Ref(variables)) for p in H.para],
    "rowPartitions"=>rows,"schurElements"=>values,"construction"=>construction,
    "traceWords"=>words,"traceValues"=>traces,
    "groupSchurElements"=>fixture_fraction.(group),
    "groupDimensions"=>fixture_fraction.(ordinary.irr[:,1]),"order"=>string(ordinary.order))
  if name=="A2-minus-one" result["directSpecializationElements"]=direct end
  result
end

function schur_a_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weyla.jl","tbl/cmplximp.jl"]
  println(io,"TSCHEVIE_SCHUR_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  q,a,b,v=[Mvp(s)*big(1) for s in [:q,:a,:b,:v]]
  specs=vcat([(string("A",n,"-q"),n,["q"],[q,-one(q)]) for n in [1,2,3,4,5,6,9]],
    [("A2-general",2,["a","b"],[a,b]),("A4-general",4,["a","b"],[a,b]),
     ("A3-normalized",3,["v"],[v,-v^-1]),("A3-rational",3,["q"],[q//2,-one(q)//3]),
     ("A3-group",3,String[],[one(q),-one(q)]),("A2-minus-one",2,String[],[-one(q),-one(q)])])
  for spec in specs
    println(io,"TSCHEVIE_SCHUR "*hecke_json(schur_a_record(spec...)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:schur_a_definitions_only)||!schur_a_definitions_only schur_a_export() end
