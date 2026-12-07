# Exact T-basis oracles from MIT Chevie.jl HeckeAlgebras.jl.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests read committed coefficients.
using Chevie, SHA
include(joinpath(@__DIR__,"canonical.jl"))
hecke_json(x::AbstractString)="\""*replace(replace(replace(x,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")*"\""
hecke_json(x::Integer)=string(x)
hecke_json(x::AbstractVector)="["*join(hecke_json.(x),",")*"]"
hecke_json(x::Dict)="{"*join([hecke_json(string(k))*":"*hecke_json(x[k]) for k in sort(collect(keys(x)))],",")*"}"
function hecke_poly(p,variables)
  result=[Any[Int[degree(m,Symbol(v)) for v in variables],fixture_fraction(c)] for (m,c) in pairs(Mvp(p)) if !iszero(c)]
  sort!(result;by=t->Tuple(first(t)))
end
function hecke_record(name,family,rank,variables,parameters;full=true)
  W=coxgroup(family,rank);H=hecke(W,parameters);T=Tbasis(H);elementsW=collect(elements(W));positions=Dict(w=>i-1 for (i,w) in enumerate(elementsW))
  words=[word(W,w).-1 for w in elementsW]
  encode(h)=sort!([Any[positions[w],hecke_poly(c,variables)] for (w,c) in h];by=first)
  generators=[positions[W(i)] for i in 1:rank];long=positions[longest(W)]
  pairs=full ? [(i,j) for i in eachindex(elementsW) for j in eachindex(elementsW)] : [(i,j) for i in eachindex(elementsW) for j in eachindex(elementsW) if i-1 in vcat([0,long],generators)||j-1 in vcat([0,long],generators)]
  products=[Dict("left"=>i-1,"right"=>j-1,"terms"=>encode(T(elementsW[i])*T(elementsW[j]))) for (i,j) in pairs]
  expressions=[Int[],[0,0],[0,0,0],vcat(collect(0:rank-1),collect(0:rank-1)),vcat(words[long+1],words[long+1])]
  Dict("name"=>name,"family"=>string(family),"rank"=>rank,"cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],"variables"=>variables,
    "parameters"=>[hecke_poly.(pair,Ref(variables)) for pair in H.para],"basisWords"=>words,"completeProducts"=>full,"products"=>products,
    "wordProducts"=>[Dict("word"=>w,"terms"=>encode(T(w.+1))) for w in expressions])
end
function hecke_standard_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  paths=["HeckeAlgebras.jl"]
  println(io,"TSCHEVIE_HECKE_SOURCE "*hecke_json(Dict("revision"=>revision,"sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  q,x,y,a,b,c,d,v,w=[Mvp(s)*big(1) for s in [:q,:x,:y,:a,:b,:c,:d,:v,:w]]
  specs=[("A1-general",:A,1,["a","b"],[[a,b]],true),
    ("A2-equal",:A,2,["q"],[[q,-one(q)],[q,-one(q)]],true),
    ("A2-zero",:A,2,String[],[[zero(q),-one(q)],[zero(q),-one(q)]],true),
    ("B2-unequal",:B,2,["x","y"],[[x,-one(x)],[y,-one(y)]],true),
    ("G2-unequal",:G,2,["x","y"],[[x,-one(x)],[y,-one(y)]],true),
    ("B2-general",:B,2,["a","b","c","d"],[[a,b],[c,d]],true),
    ("B2-laurent",:B,2,["v","w"],[[v,-v^-1],[w,-w^-1]],true),
    ("A2-rational",:A,2,["q"],[[q//2,-one(q)//3],[q//2,-one(q)//3]],true),
    ("A3-equal",:A,3,["q"],[[q,-one(q)] for _ in 1:3],true),
    ("B3-unequal",:B,3,["x","y"],[[x,-one(x)],[y,-one(y)],[y,-one(y)]],false)]
  for (name,family,rank,variables,parameters,full) in specs
    println(io,"TSCHEVIE_HECKE "*hecke_json(hecke_record(name,family,rank,variables,parameters;full)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:hecke_standard_definitions_only)||!hecke_standard_definitions_only hecke_standard_export() end
