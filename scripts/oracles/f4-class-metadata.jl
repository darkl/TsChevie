# Split F4 class and Springer data from MIT Chevie.jl Ucl.jl and tbl/weylf4.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit fixture export only. No Green, ICC or value matrices are constructed.
using Chevie
f4_class_revision=readchomp(`git -C $(dirname(dirname(pathof(Chevie)))) rev-parse HEAD`)
f4_class_revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Unexpected F4 reference revision")
f4_class_escape(s)=replace(replace(replace(string(s),"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
f4_class_json(x::AbstractString)="\""*f4_class_escape(x)*"\""
f4_class_json(x::Integer)=string(x)
f4_class_json(::Nothing)="null"
f4_class_json(x::AbstractVector)="["*join(f4_class_json.(x),",")*"]"
f4_class_json(x::AbstractMatrix)=f4_class_json([collect(row) for row in eachrow(x)])
f4_class_json(x::Dict)="{"*join([f4_class_json(string(k))*":"*f4_class_json(x[k]) for k in sort(collect(keys(x)))],",")*"}"
f4_class_name(s)=replace(replace(replace(replace(string(s),"\\tilde "=>"~"),"_"=>""),"{"=>""),"}"=>"")

function f4_class_group(frame,permutation)
  W=coxgroup(:F,4;sc=frame=="simply-connected")
  R=Int.(simpleroots(W));CR=Int.(simplecoroots(W))
  if frame=="central-torus"
    R=hcat(R,zeros(Int,4));CR=hcat(CR,zeros(Int,4))
  elseif frame=="shear"
    # An integral paired ambient basis change, followed by the declared row order.
    S=[1 1 0 0;0 1 0 0;0 0 1 1;0 0 0 1]
    Si=[1 -1 0 0;0 1 0 0;0 0 1 -1;0 0 0 1]
    R=R*S;CR=CR*transpose(Si)
  end
  rootdatum(R[permutation,:],CR[permutation,:])
end

function f4_class_metadata(uc)
  series=map(enumerate(uc.springerseries)) do (i,s)
    hc=get(s,:hc,i==1 ? 1 : 0)
    Dict("relativeRank"=>semisimplerank(s[:relgroup]),"relativeCartan"=>Int.(cartan(s[:relgroup])),
      "levi"=>sort(collect(s[:levi]).-1),"defect"=>get(s,:defect,0),
      "centralCharacter"=>Int[],"harishChandraSeries"=>hc==0 ? nothing : hc-1,
      "characterNames"=>i==1 ? charinfo(s[:relgroup]).kondo : charnames(s[:relgroup]),
      "localSystems"=>[pair.-1 for pair in s[:locsys]])
  end
  rational=[[i-1,j-1] for (i,c) in enumerate(uc.classes) for j in 1:nconjugacy_classes(c.Au)]
  labels=map(rational) do (i,j)
    c=uc.classes[i+1];suffix=j+1==position_class(c.Au,one(c.Au)) ? "" : "_("*classnames(c.Au)[j+1]*")"
    f4_class_name(c.name)*suffix
  end
  Dict("springerSeries"=>series,"closureCovers"=>[sort(row.-1) for row in hasse(uc.orderclasses)],
    "rationalClasses"=>rational,"rationalClassNames"=>labels,
    "rationalClassCounts"=>[nconjugacy_classes(c.Au) for c in uc.classes])
end

# All component groups here have cyclic centers. Check that from exact class
# sizes/orders rather than inferring the center from the group order alone.
function f4_component_structure(c)
  A=c.Au;componentOrder=Int(order(A));info=classinfo(A)
  abelian=componentOrder==nconjugacy_classes(A)
  centerOrders=Int.(info.orders[findall(==(1),info.classes)])
  centerOrder=length(centerOrders)
  maximum(centerOrders)==centerOrder || error("Noncyclic component center needs another schema")
  centerFactors=Int[]
  if centerOrder>1 centerFactors=[centerOrder] end
  record=Dict{String,Any}("componentGroupOrder"=>componentOrder,
    "componentClassNames"=>classnames(A),"componentCharacterNames"=>charnames(A),
    "componentGroupIsAbelian"=>abelian,"componentGroupCenterInvariantFactors"=>centerFactors)
  if abelian
    maximum(info.orders)==componentOrder || error("Noncyclic abelian component needs another schema")
    factors=Int[]
    if componentOrder>1 factors=[componentOrder] end
    record["componentGroupInvariantFactors"]=factors
  end
  record
end

function f4_component_record(c,coefficient,diagnostics)
  A=c.Au
  record=Dict{String,Any}("characters"=>coefficient.(CharTable(A).irr),
    "classSizes"=>Int.(classinfo(A).classes),"identityClass"=>position_class(A,one(A))-1,
    "trivialCharacter"=>charinfo(A).positionId-1)
  if diagnostics
    orders=Int.(classinfo(A).orders);sizes=Int.(classinfo(A).classes)
    record["elementOrderCounts"]=[[n,sum(sizes[findall(==(n),orders)])] for n in sort(unique(orders))]
    if Int(order(A))==nconjugacy_classes(A) && !isempty(gens(A))
      g=first(gens(A))
      Int(order(g))==Int(order(A)) || error("Declared cyclic generator differs")
      record["generatorPowers"]=[position_class(A,g^k)-1 for k in 0:Int(order(A))-1]
    end
  end
  record
end

function f4_class_record(frame,permutation,p;coefficient=string,fields=nothing,diagnostics=false)
  W=f4_class_group(frame,permutation);uc=UnipotentClasses(W,p)
  canonical=only(refltype(W)).indices
  classes=map(uc.classes) do c
    record=f4_component_structure(c)
    merge!(record,Dict("partition"=>Int[],"name"=>f4_class_name(c.name),"dimension"=>2*(nref(W)-c.dimBu),
      "dimBu"=>c.dimBu))
    record
  end
  components=[f4_component_record(c,coefficient,diagnostics) for c in uc.classes]
  info=charinfo(W);table=CharTable(W).irr
  columns=[position_class(W,g) for g in gens(W)]
  weyl=[Dict("kondo"=>info.kondo[i],"carter"=>charnames(W)[i],
    "degree"=>Int(table[i,position_class(W,one(W))]),"simpleReflectionTraces"=>string.(table[i,columns])) for i in axes(table,1)]
  if fields===nothing fields=p==0 ? [5,7,25,49] : [p,p^2] end
  Dict("frame"=>frame,"permutation"=>permutation.-1,"characteristic"=>p,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
    "canonicalRoots"=>canonical.-1,"rootRank"=>rank(W),"semisimpleRank"=>semisimplerank(W),
    "classes"=>classes,"components"=>components,"sourceClassNames"=>[c.name for c in uc.classes],
    "weightedDynkin"=>[haskey(c,:dynkin) ? Int.(c.dynkin) : nothing for c in uc.classes],"weylCharacters"=>weyl,
    "metadata"=>f4_class_metadata(uc),
    "fields"=>[Dict("fieldSize"=>Q,"metadata"=>f4_class_metadata(UnipotentClasses(W,p;q=Q))) for Q in fields])
end

function f4_class_export(io=stdout)
  println(io,"TSCHEVIE_F4_CLASS_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-f4-class-metadata-v1")));flush(io)
  cases=[("adjoint",[1,2,3,4],p) for p in [0,5,7,11]]
  append!(cases,[("adjoint",[4,2,1,3],5),("adjoint",[4,3,2,1],5),
    ("simply-connected",[1,2,3,4],5),("central-torus",[2,1,4,3],7),("shear",[3,1,4,2],11)])
  for (frame,permutation,p) in cases
    println(io,"TSCHEVIE_F4_CLASS "*f4_class_json(f4_class_record(frame,permutation,p)));flush(io)
    if io!==stdout println("F4_CLASS_EXPORT ",frame," ",permutation," p=",p);flush(stdout) end
  end
end

if !isdefined(Main,:f4_class_definitions_only) || !f4_class_definitions_only
  f4_class_export()
end
