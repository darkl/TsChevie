# Exact connected-central-torus controls for even GSpin.
# Root matrices use the dual of CHEVIE's CSO datum; table serialization follows
# MIT Chevie.jl Ucl.jl and the classical oracle exporters in this directory.
# Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
spin_values_definitions_only=true
include(joinpath(@__DIR__,"spin-values.jl"))
spin_values_definitions_only=false

function gspin_oracle_group(n;twisted=false,invert_center=false)
  cso=rootdatum(:cso,n)
  G=rootdatum(simplecoroots(cso),simpleroots(cso))
  F=Matrix{Int}(I,Chevie.rank(G),Chevie.rank(G))
  if twisted
    F=Int.(spets(G,Perm(1,2)).F)
  end
  if invert_center
    tau=Matrix{Int}(I,Chevie.rank(G),Chevie.rank(G))
    tau[1,:].=-1
    F=F*tau
  end
  spets(G,F)
end

function gspin_oracle_record(n,p;twisted=false,invert_center=false)
  W=gspin_oracle_group(n;twisted,invert_center)
  G=Group(W);r=div(n,2);Q=p==2 ? big(2) : big(3)
  uc=UnipotentClasses(W,p;q=Q);v=Mvp(:v)
  # The pinned exact-X overlay accepts same-record ICC blocks for every row
  # transform and both column modes, keeping fixture generation serial.
  pieces=[ICCTable(uc,i) for i in eachindex(uc.springerseries)]
  g=GreenTable(uc;q=v^2,classes=true,icc=pieces)
  gl=GreenTable(uc;q=v^2,classes=false,icc=pieces)
  names=String[];pairs=Any[];degs=Any[]
  for (i,R) in enumerate(g.relgroups)
    m=semisimplerank(R)
    parameters=sp_signed_parameters(R)
    if i==1
      parameters=[only(parameter) for parameter in classinfo(R).classparams]
    end
    for parameter in parameters
      pair=parameter[1:2];deg=length(parameter)==3 ? parameter[3] : nothing
      prefix=i==1 ? (twisted ? "2D" : "D")*string(r) : "B"*string(m)
      label=prefix*":"*join(pair[1],",")*"|"*join(pair[2],",")
      if deg!==nothing label*="#"*string(deg) end
      push!(names,label);push!(pairs,pair);push!(degs,deg)
    end
  end
  classes=map(uc.classes) do c
    parameter=c.parameter;epsilon=Int[]
    if p==2
      parameter,epsilon=parameter
    end
    Dict("name"=>c.name,"partition"=>sort(parameter;rev=true),"dimBu"=>c.dimBu,
      "epsilonZeroParts"=>sort(epsilon),"componentOrder"=>Int(order(c.Au)),
      "componentClassNames"=>classnames(c.Au),"componentCharacterNames"=>charnames(c.Au),
      "componentCharacters"=>Int.(CharTable(c.Au).irr))
  end
  columns=[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in g.classes]
  symbols,symbolDegeneracies,unipotentNames=spin_symbols(W)
  record=Dict{String,Any}("dimension"=>n,"rank"=>r,"characteristic"=>p,
    "twisted"=>twisted,"invertCenter"=>invert_center,"rootRank"=>Chevie.rank(G),
    "simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),"frobenius"=>Int.(W.F),
    "geometricClasses"=>classes,"rationalClasses"=>[x.-1 for x in g.classes],
    "columnNames"=>columns,"localSystems"=>[x.-1 for x in gl.locsys],
    "localSystemNames"=>[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")" for (c,a) in gl.locsys],
    "greenRowNames"=>names,"rowBipartitions"=>pairs,"rowDegeneracies"=>degs,
    "unipotentRowNames"=>unipotentNames,"unipotentSymbols"=>symbols,"symbolDegeneracies"=>symbolDegeneracies,
    "green"=>fixture_polynomial.(g.scalar),"localGreen"=>fixture_polynomial.(gl.scalar),
    "classSizes"=>fixture_polynomial.(g.cardClass))
  unipotent_supported=!(p==2 && twisted)
  if unipotent_supported
    u=UnipotentValues(uc;q=v^2,classes=true,icc=pieces)
    ul=UnipotentValues(uc;q=v^2,classes=false,icc=pieces)
    record["unipotent"]=fixture_polynomial.(u.scalar)
    record["localUnipotent"]=fixture_polynomial.(ul.scalar)
  else
    errors=String[]
    for rational in [true,false]
      try
        UnipotentValues(uc;q=v^2,classes=rational,icc=pieces)
        error("Even twisted D oracle unexpectedly returned values")
      catch e
        message=sprint(showerror,e)
        message=="unipotent values for 2D require odd characteristic" || rethrow()
        push!(errors,message)
      end
    end
    record["unipotentErrors"]=errors
  end
  fields=p==2 ? [big(2),big(4)] : [big(3),big(5),big(9)]
  record["specializations"]=map(fields) do q
    gq=GreenTable(uc;q=q,classes=true,icc=pieces)
    gq.classes==g.classes || error("Numeric rational class order differs")
    regular=findall(x->uc.classes[x[1]].dimBu==0,g.classes)
    sample=Dict{String,Any}("fieldSize"=>string(q),"classSizes"=>string.(BigInt.(gq.cardClass)),
      "regularCentralizers"=>string.(BigInt.(gq.centClass[regular])),
      "groupOrder"=>string(BigInt(generic_order(W)(q))))
    for (symbolic,numeric) in zip(g.scalar,gq.scalar)
      Pol(symbolic)(root(q))==numeric || error("Numeric Green value differs from the exact polynomial")
    end
    if unipotent_supported
      # Odd-rank graph twists rebuild their numeric field-selected record;
      # its ICC blocks must be constructed for that new record.
      if q==Q
        uq=UnipotentValues(uc;q=q,classes=true,icc=pieces)
      else
        uq=UnipotentValues(uc;q=q,classes=true)
      end
      uq.classes==g.classes || error("Numeric unipotent rational class order differs")
      for (symbolic,numeric) in zip(u.scalar,uq.scalar)
        Pol(symbolic)(root(q))==numeric || error("Numeric unipotent value differs from the exact polynomial")
      end
    end
    sample
  end
  if n==8 && p!=2 && !twisted
    expected=invert_center ? "648" : "324"
    first(record["specializations"])["regularCentralizers"]==fill(expected,2) || error("Regular GSpin centralizer control differs")
  end
  record
end

function gspin_values_export(io=stdout)
  println(io,"TSCHEVIE_GSPIN_SOURCE "*meta_json(Dict("revision"=>metadata_revision,
    "schema"=>"chevie-gspin-values-v1")));flush(io)
  cases=[(n,0,twisted,false) for n in [8,10,12] for twisted in [false,true]]
  append!(cases,[(8,2,false,false),(8,2,true,false),(8,0,false,true)])
  for (n,p,twisted,invert_center) in cases
    record=gspin_oracle_record(n,p;twisted,invert_center)
    println(io,"TSCHEVIE_GSPIN "*meta_json(record));flush(io)
    println("GSPIN_EXPORT dimension=",n," p=",p," twisted=",twisted," central_inversion=",invert_center);flush(stdout)
    GC.gc()
  end
end
if !isdefined(Main,:gspin_values_definitions_only) || !gspin_values_definitions_only
  gspin_values_export()
end
