# C-prime and bar oracles from MIT Chevie.jl KL.jl and HeckeAlgebras.jl.
# Original basis work: Andrew Mathas; unequal-parameter algorithms: F. Digne and J. Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit fixture generation only. Ordinary tests use committed coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))
function kl_record(name,family,rank,weights,mode)
  W=coxgroup(family,rank);v=Mvp(:v)*big(1)
  if mode=="standard"
    parameters=[[v^(2*a),-one(v)] for a in weights];roots=[v^a for a in weights]
  else
    parameters=[[v^a,-v^-a] for a in weights];roots=[one(v) for a in weights]
  end
  H=hecke(W,parameters;rootpara=roots);T=Tbasis(H);C=Cpbasis(H)
  elm=collect(elements(W));positions=Dict(w=>i-1 for (i,w) in enumerate(elm));words=[word(W,w).-1 for w in elm]
  encode(h)=sort!([Any[positions[w],hecke_poly(c,["v"])] for (w,c) in h];by=first)
  weight(w)=sum(weights[word(W,w)];init=0)
  refbar(h)=sum(Chevie.bar(c)*inv(T(inv(w))) for (w,c) in h;init=zero(H))
  cp=[T(C(w)) for w in elm]
  for (w,h) in zip(elm,cp)
    refbar(h)==h||error("Native C-prime is not bar invariant")
    for (y,c) in h
      coefficient=c
      if mode=="standard" coefficient*=v^weight(y) end
      if y==w
        coefficient==1||error("Leading normalized coefficient differs")
      elseif !all(m->degree(m,:v)<0,monomials(Mvp(coefficient)))
        error("Native C-prime lower coefficient is not strictly negative")
      end
    end
  end
  Dict("name"=>name*"-"*mode,"family"=>string(family),"rank"=>rank,"mode"=>mode,"variable"=>"v","weights"=>weights,
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],"parameters"=>[hecke_poly.(p,Ref(["v"])) for p in H.para],
    "basisWords"=>words,"wordWeights"=>weight.(elm),"cprime"=>encode.(cp),"barStandard"=>[encode(inv(T(inv(w)))) for w in elm])
end
function kl_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["KL.jl","HeckeAlgebras.jl"]
  println(io,"TSCHEVIE_KL_SOURCE "*hecke_json(Dict("revision"=>revision,"sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],"coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  specs=[("A1-equal",:A,1,[1]),("A2-equal",:A,2,[1,1]),("A3-equal",:A,3,[1,1,1]),
    ("B2-equal",:B,2,[1,1]),("B2-one-two",:B,2,[1,2]),("B2-two-one",:B,2,[2,1]),("B2-one-three",:B,2,[1,3]),
    ("G2-equal",:G,2,[1,1]),("G2-one-two",:G,2,[1,2]),("G2-two-one",:G,2,[2,1]),("G2-one-three",:G,2,[1,3]),("G2-three-one",:G,2,[3,1]),
    ("B3-equal",:B,3,[1,1,1]),("B3-one-two",:B,3,[1,2,2]),("B3-two-one",:B,3,[2,1,1])]
  for (name,family,rank,weights) in specs, mode in ["standard","normalized"]
    println(io,"TSCHEVIE_KL "*hecke_json(kl_record(name,family,rank,weights,mode)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:hecke_kl_definitions_only)||!hecke_kl_definitions_only kl_export() end
