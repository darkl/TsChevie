# Exact standard-trace type-B/C Schur elements from MIT Chevie.jl.
# B/C tables: Jean Michel & Goetz Pfeiffer (C) 1994--2012.
# Imprimitive character data: (C) 1998- Gunter Malle and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))
hecke_json(::Nothing)="null"

function schur_b_record(name,rank,variables,special,chain;cartanType=2)
  W=coxgroup(:B,rank,cartanType)
  H=hecke(W,vcat([special],[chain for _ in 2:rank]))
  info=charinfo(W);schurs=schur_elements(H);ordinary=CharTable(W)
  group=schur_elements(hecke(W,big(1)))
  words=Vector{Int}[];traces=Any[]
  if name in ["B2-unequal","B2-general","B3-equal","B3-chain-one"]
    native=[word(W,w) for w in elements(W)]
    words=[w.-1 for w in native];vectors=[char_values(H,w) for w in native]
    traces=[[hecke_poly(v[i],variables) for v in vectors] for i in eachindex(schurs)]
  end
  direct=[isnothing(s) ? nothing : hecke_poly(s,variables) for s in schurs]
  values=direct;construction="direct"
  if name=="B2-chain-minus-one"
    Q=Mvp(:Q)*big(1);q=Mvp(:q)*big(1)
    generic=schur_elements(hecke(W,[[Q,-one(Q)],[q,-one(q)]]))
    atminusone(s)=sum((Mvp(:Q)^degree(m,:Q)*c*(isodd(degree(m,:q)) ? -1 : 1) for (m,c) in pairs(Mvp(s)));init=zero(Q))
    values=[hecke_poly(atminusone(s),["Q"]) for s in generic]
    construction="generic-laurent-at-chain-minus-one"
  end
  result=Dict("name"=>name,"family"=>"B","rank"=>rank,"variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(pair,Ref(variables)) for pair in H.para],
    "rowBipartitions"=>first.(info.charparams),"rowLabels"=>info.charnames,
    "schurElements"=>values,"construction"=>construction,
    "traceWords"=>words,"traceValues"=>traces,
    "groupSchurElements"=>fixture_fraction.(group),
    "groupDimensions"=>fixture_fraction.(ordinary.irr[:,1]),"order"=>string(ordinary.order))
  if name=="B2-chain-minus-one" result["directSpecializationElements"]=direct end
  result
end

function schur_b_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weylbc.jl","tbl/cmplximp.jl"]
  println(io,"TSCHEVIE_SCHUR_B_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*file,"sha256"=>bytes2hex(sha256(read(joinpath(dir,file))))) for file in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  Q,q,a,b,c,d,v,w=[Mvp(s)*big(1) for s in [:Q,:q,:a,:b,:c,:d,:v,:w]]
  specs=vcat([(string("B",n,"-unequal"),n,["Q","q"],[Q,-one(Q)],[q,-one(q)]) for n in 2:6],
    [("B2-general",2,["a","b","c","d"],[a,b],[c,d]),
     ("B3-general",3,["a","b","c","d"],[a,b],[c,d]),
     ("B3-normalized",3,["v","w"],[v,-v^-1],[w,-w^-1]),
     ("B3-rational",3,["Q","q"],[Q//2,-one(Q)//3],[q//5,-one(q)//7]),
     ("B3-equal",3,["q"],[q,-one(q)],[q,-one(q)]),
     ("B3-chain-one",3,["Q"],[Q,-one(Q)],[one(q),-one(q)]),
     ("B4-group",4,String[],[one(q),-one(q)],[one(q),-one(q)]),
     ("B2-chain-minus-one",2,["Q"],[Q,-one(Q)],[-one(q),-one(q)])])
  for spec in specs
    println(io,"TSCHEVIE_SCHUR_B "*hecke_json(schur_b_record(spec...)));flush(io);GC.gc()
  end
  println(io,"TSCHEVIE_SCHUR_B "*hecke_json(schur_b_record("C3-unequal",3,["Q","q"],[Q,-one(Q)],[q,-one(q)];cartanType=1)));flush(io)
end
if !isdefined(Main,:schur_b_definitions_only)||!schur_b_definitions_only schur_b_export() end
