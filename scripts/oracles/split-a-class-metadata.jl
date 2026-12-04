# Split type-A class and Springer metadata from MIT Chevie.jl Ucl.jl/weyla.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
using LinearAlgebra: I

function a_class_cases()
  cases=[(family,[n],p) for family in ["gl","pgl","sl"] for n in [2,3,4,6,8] for p in [0,2,3]]
  append!(cases,[("sl",[n],p) for (n,ps) in [(5,[0,5]),(9,[0,3]),(10,[0,2,5]),(12,[0,2,3])] for p in ps])
  append!(cases,[("slmod",args,p) for args in [[4,2],[6,2],[6,3],[8,2],[8,4],[12,3],[12,4],[12,6]] for p in [0,2,3]])
  append!(cases,[("tgl",[4,k],p) for k in [3] for p in [0,2]])
  append!(cases,[("sl-torus",[3,1],p) for p in [0,3]])
  append!(cases,[("sl-torus-inverse",[4,1],p) for p in [0,3]])
  append!(cases,[("sl-shear",[6],p) for p in [0,2,3]])
  append!(cases,[("sl-roots-reordered",[n],p) for n in [4,6] for p in [0,3]])
  cases
end

function a_class_group(family,args)
  if family in ["sl-torus","sl-torus-inverse"]
    G=rootdatum(:sl,args[1]);padding=zeros(Int,semisimplerank(G),args[2])
    H=rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
    if family=="sl-torus-inverse"
      F=Matrix{Int}(I,rank(H),rank(H));F[end,end]=-1
      return spets(H,F)
    end
    return H
  elseif family=="sl-shear"
    G=rootdatum(:sl,args[1]);U=Matrix{Int}(I,rank(G),rank(G));V=copy(U)
    U[1,2]=1;V[1,2]=-1
    return rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
  elseif family=="sl-roots-reordered"
    G=rootdatum(:sl,args[1]);perm=args[1]==4 ? [2,3,1] : [3,1,5,2,4]
    return rootdatum(simpleroots(G)[perm,:],simplecoroots(G)[perm,:])
  end
  rootdatum(Symbol(family),args...)
end

# Inflating an effective component character and choosing a rational-class
# representative are different operations. Compare exact generator values for
# the former. For C_a/(q-1)C_a, representatives are powers 0,...,gcd(a,q-1)-1,
# whereas stable character exponents are multiples of a/gcd(a,q-1).
a_class_generator(A)=CharTable(A).irr[:,min(2,Int(order(A)))]
function a_class_series(uc,geometric)
  map(enumerate(uc.springerseries)) do (index,s)
    localSystems=map(s[:locsys]) do (c,a)
      phase=a_class_generator(uc.classes[c].Au)[a]
      b=findfirst(==(phase),a_class_generator(geometric.classes[c].Au))
      isnothing(b) && error("Cyclic component character has no geometric pullback")
      [c-1,b-1]
    end
    R=s[:relgroup];H=R isa Spets ? Group(R) : R
    hc=get(s,:hc,index==1 ? 1 : 0)
    Dict("relativeRank"=>semisimplerank(R),"relativeCartan"=>Int.(cartan(H)),
      "levi"=>sort(s[:levi].-1),"defect"=>get(s,:defect,0),
      "centralCharacter"=>meta_phase.(s[:Z]),"harishChandraSeries"=>hc==0 ? nothing : hc-1,
      "localSystems"=>localSystems)
  end
end

function a_class_rational(uc,geometric)
  pairs=Vector{Int}[];names=String[]
  for (i,c) in enumerate(uc.classes)
    a=Int(order(geometric.classes[i].Au));r=Int(order(c.Au))
    a%r==0 || error("Effective cyclic order does not divide the geometric order")
    labels=classnames(c.Au)
    for power in 0:r-1
      push!(pairs,[i-1,power])
      suffix=r==1 ? "" : "("*labels[power+1]*")"
      push!(names,c.name*suffix)
    end
  end
  Dict("rationalClasses"=>pairs,"rationalClassNames"=>names,
    "rationalClassCounts"=>[Int(order(c.Au)) for c in uc.classes],
    "springerSeries"=>a_class_series(uc,geometric))
end

function a_class_record(family,args,p)
  W=a_class_group(family,args);G=W isa Spets ? Group(W) : W
  uc=UnipotentClasses(W,p)
  classes=[Dict("partition"=>Int.(c.parameter),"name"=>c.name,
    "dimension"=>2*(nref(G)-c.dimBu),"dimBu"=>c.dimBu,
    "componentGroupOrder"=>Int(order(c.Au)),"componentClassNames"=>classnames(c.Au),
    "componentCharacterNames"=>charnames(c.Au)) for c in uc.classes]
  fields=[2,3,4,5,7,9]
  if p!=0
    fields=filter(Q->first(first(factor(Q)))==p,fields)
    if isempty(fields) fields=[p] end
  end
  rational=[merge(Dict("fieldSize"=>Q),a_class_rational(UnipotentClasses(W,p;q=Q),uc)) for Q in fields]
  Dict("family"=>family,"parameters"=>args,"characteristic"=>p,
    "rootRank"=>rank(G),"semisimpleRank"=>semisimplerank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>W isa Spets ? Int.(W.F) : Matrix{Int}(I,rank(G),rank(G)),
    "classes"=>classes,"closureCovers"=>[sort(row.-1) for row in hasse(uc.orderclasses)],
    "formal"=>a_class_rational(uc,uc),"fields"=>rational)
end

function a_class_export(io=stdout)
  println(io,"TSCHEVIE_A_CLASS_SOURCE "*meta_json(Dict("revision"=>metadata_revision,
    "schema"=>"chevie-split-a-class-metadata-v1")));flush(io)
  for (family,args,p) in a_class_cases()
    println(io,"TSCHEVIE_A_CLASS "*meta_json(a_class_record(family,args,p)));flush(io)
  end
end
if !isdefined(Main,:a_class_definitions_only) || !a_class_definitions_only
  a_class_export()
end
