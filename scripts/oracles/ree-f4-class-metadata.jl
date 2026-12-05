# Ree F4 class metadata from MIT Chevie.jl Ucl.jl, Cosets.jl and tbl/weyl2f4.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only; no Green, ICC or actual-value table is constructed.
f4_class_definitions_only=true
include(joinpath(@__DIR__,"f4-class-metadata.jl"))
using LinearAlgebra

function ree_f4_component_frobenius(c)
  A=c.Au;AF=c.AuF;generators=reverse(gens(A))
  cp=map(classreps(A)) do representative
    image=prod((generators[i] for i in word(A,representative));init=one(A))
    position_class(A,image)
  end
  chars=CharTable(A).irr
  hp=[only(findall(j->chars[j,:]==chars[i,cp],axes(chars,1))) for i in axes(chars,1)]
  restrictions=charinfo(AF).charRestrictions
  sort(restrictions)==findall(i->hp[i]==i,eachindex(hp)) || error("Component fixed characters differ")
  Dict("classPermutation"=>cp.-1,"characterPermutation"=>hp.-1,
    "twistedClassNames"=>classnames(AF),"twistedClassSizes"=>Int.(classinfo(AF).classes),
    "stableCharacterIndices"=>restrictions.-1)
end

function ree_f4_metadata(uc)
  rational=Vector{Int}[];labels=String[];counts=Int[]
  for (i,c) in enumerate(uc.classes)
    A=get(c.prop,:AuF,c.Au);names=classnames(A);push!(counts,length(names))
    for (j,name) in enumerate(names)
      push!(rational,[i-1,j-1]);label=f4_class_name(c.name)
      if j!=1
        label*="_("*name*")"
      end
      push!(labels,label)
    end
  end
  Dict("closureCovers"=>[sort(row.-1) for row in hasse(uc.orderclasses)],
    "rationalClasses"=>rational,"rationalClassNames"=>labels,"rationalClassCounts"=>counts)
end

function ree_f4_class_export(io=stdout)
  WF=rootdatum("2F4");uc=UnipotentClasses(WF)
  # Convert the symmetric source frame to crystallographic long,long,short,short.
  D=Diagonal([1,1,root(2),root(2)]);R=simpleroots(Group(WF))
  J=inv(D)*(root(2)*R*WF.F*inv(R))*D
  J=Int.(J)
  J==[0 0 0 2;0 0 2 0;0 1 0 0;1 0 0 0] || error("Integral pullback differs")
  splituc=UnipotentClasses(coxgroup(:F,4),2)
  stable=[only(findall(x->x.name==c.name,splituc.classes))-1 for c in uc.classes]
  classes=map(uc.classes) do c
    record=f4_component_structure(c)
    merge!(record,Dict("partition"=>Int[],"name"=>f4_class_name(c.name),
      "dimension"=>2*(24-c.dimBu),"dimBu"=>c.dimBu))
    if haskey(c,:AuF)
      record["componentFrobenius"]=ree_f4_component_frobenius(c)
    end
    record
  end
  metadata=ree_f4_metadata(uc)
  println(io,"TSCHEVIE_REE_F4_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-ree-f4-class-metadata-v1")));flush(io)
  frames=[("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),("adjoint",[4,3,2,1]),
    ("simply-connected",[1,2,3,4]),("shear",[3,1,4,2])]
  for (frame,permutation) in frames
    W=f4_class_group(frame,permutation);indices=only(refltype(W)).indices
    B=Rational{BigInt}.(simpleroots(W)[indices,:]);ambient=Int.(inv(B)*J*B)
    simplePermutation=zeros(Int,4)
    for i in 1:4
      simplePermutation[indices[i]]=indices[5-i]-1
    end
    fields=map([2,8,32,128]) do Q
      field=UnipotentClasses(WF,2;q=Q)
      Dict("fieldSize"=>Q,"metadata"=>ree_f4_metadata(field),
        "groupOrder"=>string(BigInt(generic_order(WF)(root(big(Q))))))
    end
    pullbacks=map([0,1,2,3,7,31,100]) do m
      t=big(2)^m;Q=2*t^2
      Dict("m"=>m,"fieldSize"=>string(Q),"t"=>string(t),"matrix"=>string.(t.*ambient))
    end
    record=Dict("frame"=>frame,"permutation"=>permutation.-1,"characteristic"=>uc.p,
      "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
      "canonicalRoots"=>indices.-1,"basePullback"=>ambient,"simpleRootPermutation"=>simplePermutation,
      "stableSplitClassIndices"=>stable,"classes"=>classes,"metadata"=>metadata,
      "fields"=>fields,"pullbacks"=>pullbacks)
    println(io,"TSCHEVIE_REE_F4_CLASS "*f4_class_json(record));flush(io)
  end
end

if !isdefined(Main,:ree_f4_class_definitions_only) || !ree_f4_class_definitions_only
  ree_f4_class_export()
end
