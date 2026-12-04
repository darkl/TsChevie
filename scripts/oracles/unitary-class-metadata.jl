# Exact unitary type-A class metadata from MIT Chevie.jl Ucl.jl/weyl2a.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# The included profiles supply definitions and input-frame builders; this job
# requests only class/component metadata, never Green or ICC matrices.
icc_unitary_definitions_only=true
include(joinpath(@__DIR__,"icc-unitary-a.jl"))
a_class_definitions_only=true
include(joinpath(@__DIR__,"split-a-class-metadata.jl"))

function u_class_cases()
  cases=[(family,[n],p) for family in ["u","su","psu"] for n in [2,3,4,6,8] for p in [0,2,3]]
  append!(cases,[("su",[n],p) for (n,ps) in [(5,[0,5]),(9,[0,3]),(10,[0,2,5]),(12,[0,2,3])] for p in ps])
  append!(cases,[("sumod",args,p) for args in [[4,2],[6,2],[6,3],[8,2],[8,4],[12,3],[12,4],[12,6]] for p in [0,2,3]])
  append!(cases,[("su-shear",[6],p) for p in [0,2,3]])
  append!(cases,[("sumod-shear",[6,3],p) for p in [0,2]])
  append!(cases,[(family,[4,1],p) for family in ["su-torus","su-torus-central-inverse"] for p in [0,3]])
  append!(cases,[("sumod-torus",[4,2,1],p) for p in [0,2]])
  append!(cases,[("su-roots-reordered",[n],p) for n in [4,6] for p in [0,3]])
  cases
end

function u_class_branch(native,geometry)
  result=a_class_rational(native,geometry)
  frames=map(enumerate(native.springerseries)) do (i,s)
    relative=icc_unitary_relative(s[:relgroup])
    record=result["springerSeries"][i]
    record["relativeCartan"]=relative["relativeCartan"]
    phi=relative["relativeFrobenius"]
    if phi!=collect(0:length(phi)-1)
      record["relativeFrobenius"]=phi
    end
    relative
  end
  result["relativeRootFrames"]=frames
  result
end

function u_class_record(family,args,p)
  WF=icc_unitary_group(family,args)
  if !(WF isa Spets) WF=spets(WF) end
  G=Group(WF)
  geometry=UnipotentClasses(G,p);native=UnipotentClasses(WF,p)
  classes=[Dict("partition"=>Int.(c.parameter),"name"=>c.name,
    "dimension"=>2*(nref(G)-c.dimBu),"dimBu"=>c.dimBu,
    "componentGroupOrder"=>Int(order(c.Au)),"componentClassNames"=>classnames(c.Au),
    "componentCharacterNames"=>charnames(c.Au)) for c in geometry.classes]
  fields=[2,3,4,5,7,8,9,25]
  if p!=0
    fields=filter(Q->first(first(factor(Q)))==p,fields)
    if isempty(fields) fields=[p] end
  end
  rational=[merge(Dict("fieldSize"=>Q),u_class_branch(UnipotentClasses(WF,p;q=Q),geometry)) for Q in fields]
  Dict("family"=>family,"parameters"=>args,"characteristic"=>p,
    "rootRank"=>rank(G),"semisimpleRank"=>semisimplerank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(WF.F),"classes"=>classes,
    "closureCovers"=>[sort(row.-1) for row in hasse(native.orderclasses)],
    "formal"=>u_class_branch(native,geometry),"fields"=>rational)
end

function u_class_export(io=stdout)
  println(io,"TSCHEVIE_U_CLASS_SOURCE "*meta_json(Dict("revision"=>metadata_revision,
    "schema"=>"chevie-unitary-class-metadata-v1")));flush(io)
  for (family,args,p) in u_class_cases()
    println(io,"TSCHEVIE_U_CLASS "*meta_json(u_class_record(family,args,p)));flush(io)
  end
end
if !isdefined(Main,:u_class_definitions_only) || !u_class_definitions_only
  u_class_export()
end
