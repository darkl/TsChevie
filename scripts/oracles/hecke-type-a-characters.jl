# Exact type-A Hecke character tables from MIT Chevie.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994--2001; imprimitive tables
# (C) 1998- Gunter Malle and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

function hecke_a_record(name,rank,variables,roots)
  W=coxgroup(:A,rank);H=hecke(W,[roots for _ in 1:rank])
  ct=CharTable(H);ordinary=CharTable(W);cl=classinfo(W);ch=charinfo(W)
  res=Dict("name"=>name,"family"=>"A","rank"=>rank,"variables"=>variables,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],
    "parameters"=>[hecke_poly.(p,Ref(variables)) for p in H.para],
    "rowPartitions"=>first.(ch.charparams),"columnPartitions"=>first.(cl.classparams),
    "classWords"=>[w.-1 for w in cl.classwords],
    "centralizers"=>string.(ct.centralizers),"classSizes"=>string.(ct.order.÷ct.centralizers),
    "order"=>string(ct.order),
    "values"=>[[hecke_poly(c,variables) for c in row] for row in eachrow(ct.irr)],
    "groupValues"=>[[string(c) for c in row] for row in eachrow(ordinary.irr)])
  res["construction"]="direct"
  if name=="A3-zero"
    # Native Delta divides by q before cancellation at q=0. Retain that
    # direct output separately, and specialize the exact generic polynomial.
    res["directSpecializationValues"]=res["values"]
    generic=CharTable(hecke(W,Mvp(:q)*big(1)))
    function atzero(c)
      terms=hecke_poly(c,["q"])
      all(t->t[1][1]>=0,terms)||error("Unexpected pole at q=0")
      [Any[Int[],t[2]] for t in terms if t[1][1]==0]
    end
    res["values"]=[[atzero(c) for c in row] for row in eachrow(generic.irr)]
    res["construction"]="generic-polynomial-at-q-zero"
  end
  res
end

function hecke_a_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["HeckeAlgebras.jl","tbl/weyla.jl","tbl/cmplximp.jl"]
  println(io,"TSCHEVIE_HECKE_A_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  q,a,b,v=[Mvp(s)*big(1) for s in [:q,:a,:b,:v]]
  specs=vcat([(string("A",n,"-q"),n,["q"],[q,-one(q)]) for n in [1,2,3,4,5,6,9]],
    [("A2-general",2,["a","b"],[a,b]),("A4-general",4,["a","b"],[a,b]),
     ("A3-normalized",3,["v"],[v,-v^-1]),("A3-rational",3,["q"],[q//2,-one(q)//3]),
     ("A3-zero",3,String[],[zero(q),-one(q)]),("A3-group",3,String[],[one(q),-one(q)])])
  for spec in specs
    println(io,"TSCHEVIE_HECKE_A "*hecke_json(hecke_a_record(spec...)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:hecke_a_definitions_only)||!hecke_a_definitions_only hecke_a_export() end
