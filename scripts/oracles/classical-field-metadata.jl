# Finite-field ordinary classical metadata from MIT Chevie.jl Ucl.jl and weylbc/weyld.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
using LinearAlgebra: I

function classical_field_cases()
  cases=[(family,n,p) for (family,n) in [("sp",4),("sp",6),("sp",12),
    ("psp",6),("csp",6),("so",7),("pso",7),("so",13),("pso",13),
    ("so",8),("pso",8),("so",12),("pso",12)] for p in [0,2]]
  append!(cases,[(family,n,3) for family in ["so-","pso-"] for n in [8,10]])
  append!(cases,[("sp-identity",6,0),("sp-identity",6,2),
    ("csp-inverse",6,0),("csp-inverse",6,2),("so-torus",8,0),("so-torus",8,2),
    ("sp-reordered",6,3),("so-shear",8,3),("so",16,2),("pso",16,2),
    ("spin",7,2),("spin",8,2),("halfspin",8,2)])
  cases
end

function classical_field_group(family,n)
  name=family
  if family in ["sp-identity","sp-reordered"] name="sp"
  elseif family=="csp-inverse" name="csp"
  elseif family in ["so-torus","so-shear"] name="so" end
  W=rootdatum(Symbol(name),n);G=W isa Spets ? Group(W) : W
  if family=="so-torus"
    padding=zeros(Int,semisimplerank(G),1)
    W=rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
  elseif family=="sp-reordered"
    permutation=vcat(2:semisimplerank(G),[1])
    W=rootdatum(simpleroots(G)[permutation,:],simplecoroots(G)[permutation,:])
  elseif family=="so-shear"
    U=Matrix{Int}(I,rank(G),rank(G));V=copy(U);U[1,2]=1;V[1,2]=-1
    W=rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
  elseif family=="sp-identity"
    W=spets(G)
  elseif family=="csp-inverse"
    F=Matrix{Int}(I,rank(G),rank(G));F[:,1].=-1;W=spets(G,F)
  end
  W
end

function classical_field_branch(W,p,Q,twistedD=false)
  uc=UnipotentClasses(W,p;q=Q)
  classes=map(uc.classes) do c
    partition=p==2 ? c.parameter[1] : c.parameter
    Dict("name"=>c.name,"partition"=>sort(Int.(partition);rev=true),
      "dimension"=>2*((W isa Spets ? nref(Group(W)) : nref(W))-c.dimBu),
      "dimBu"=>c.dimBu,"componentGroupOrder"=>Int(order(c.Au)),
      "componentClassNames"=>classnames(c.Au),"componentCharacterNames"=>charnames(c.Au),
      "epsilonZeroParts"=>p==2 ? sort(Int.(c.parameter[2])) : Int[])
  end
  pairs=[[i-1,j-1] for (i,c) in enumerate(uc.classes) for j in eachindex(classnames(get(c.prop,:AuF,c.Au)))]
  labels=[uc.classes[c+1].name*(order(get(uc.classes[c+1].prop,:AuF,uc.classes[c+1].Au))==1 ? "" : "("*classnames(get(uc.classes[c+1].prop,:AuF,uc.classes[c+1].Au))[a+1]*")") for (c,a) in pairs]
  series=map(enumerate(uc.springerseries)) do (i,s)
    R=s[:relgroup];G=R isa Spets ? Group(R) : R
    hc=get(s,:hc,i==1 ? 1 : 0)
    record=Dict("relativeRank"=>semisimplerank(R),"relativeCartan"=>Int.(cartan(G)),
      "levi"=>Int.(s[:levi]).-1,"defect"=>get(s,:defect,0),
      "centralCharacter"=>meta_phase.(s[:Z]),"harishChandraSeries"=>hc==0 ? nothing : hc-1,
      "localSystems"=>[Int.(pair).-1 for pair in s[:locsys]])
    if twistedD
      record["relativeFrobenius"]=R isa Spets ? [j^R.phi-1 for j in 1:semisimplerank(R)] : collect(0:semisimplerank(R)-1)
    end
    record
  end
  Dict("fieldSize"=>Q,"classes"=>classes,"closureCovers"=>[sort(Int.(row).-1) for row in hasse(uc.orderclasses)],
    "springerSeries"=>series,"rationalClasses"=>pairs,"rationalClassNames"=>labels,
    "rationalClassCounts"=>[count(pair->pair[1]==i-1,pairs) for i in eachindex(uc.classes)])
end

function classical_fields_export(io=stdout)
  println(io,"TSCHEVIE_CLASSICAL_FIELDS_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-classical-fields-v1")));flush(io)
  for (family,n,p) in classical_field_cases()
    W=classical_field_group(family,n);G=W isa Spets ? Group(W) : W
    F=W isa Spets ? Int.(W.F) : Matrix{Int}(I,rank(G),rank(G))
    fields=p==0 ? [3,5,9] : p==2 ? [2,4,8] : [p,p^2]
    record=Dict("family"=>family,"dimension"=>n,"characteristic"=>p,"rootRank"=>rank(G),
      "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>F,"coset"=>W isa Spets,
      "formal"=>classical_field_branch(W,p,1,endswith(family,"-")),"fields"=>[classical_field_branch(W,p,q,endswith(family,"-")) for q in fields])
    println(io,"TSCHEVIE_CLASSICAL_FIELDS "*meta_json(record));flush(io)
  end
end
if !isdefined(Main,:classical_fields_definitions_only) || !classical_fields_definitions_only
  classical_fields_export()
end
