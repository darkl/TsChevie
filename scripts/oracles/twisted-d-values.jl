# Exact order-two D values from MIT Chevie.jl Ucl.jl and tbl/weyl2d.jl.
# (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
sp_values_definitions_only=true
include(joinpath(@__DIR__,"classical-sp.jl"))
sp_values_definitions_only=false

function td_value_cases()
  cases=Tuple{String,Int,Int}[]
  for n in [8,10,12,16],family in ["pso-","so-","cso-","gpin-"]
    push!(cases,(family,n,0))
  end
  for n in [8,10,12],family in ["pso-","so-","spin-","gpin-"]
    push!(cases,(family,n,2))
  end
  cases
end

function td_group(family,n)
  if family=="cso-"
    return spets(rootdatum(:cso,n),Perm(1,2))
  end
  rootdatum(Symbol(family),n)
end

function td_value_record(family,n,p)
  W=td_group(family,n); G=Group(W); r=semisimplerank(W)
  uc=UnipotentClasses(W,p); v=Mvp(:v)
  g=GreenTable(uc;q=v^2,classes=true)
  gl=GreenTable(uc;q=v^2,classes=false)
  uw=UnipotentCharacters(W)
  pairs=Vector[]; names=String[]
  for (i,R) in enumerate(g.relgroups)
    m=semisimplerank(R)
    if i==1
      pp=[only(parameter) for parameter in classinfo(R).classparams]
      prefix="2D"*string(r)
    else
      pp=sp_signed_parameters(R)
      prefix="B"*string(m)
    end
    append!(pairs,pp)
    append!(names,[prefix*":"*join(pair[1],",")*"|"*join(pair[2],",") for pair in pp])
  end
  symbols=[only(s).S for s in uw.charSymbols]
  classes=map(uc.classes) do c
    partition=c.parameter; marked=Int[]
    if p==2
      partition=c.parameter[1];marked=c.parameter[2]
    end
    Dict("partition"=>sort(partition;rev=true),"epsilonZeroParts"=>sort(marked),
      "name"=>c.name,"dimBu"=>c.dimBu,"componentClassNames"=>classnames(c.Au),
      "componentCharacterNames"=>charnames(c.Au),"componentCharacters"=>Int.(CharTable(c.Au).irr))
  end
  columns=[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in g.classes]
  series=map(enumerate(uc.springerseries)) do (i,s)
    hc=get(s,:hc,i==1 ? 1 : 0)
    Dict("relativeRank"=>semisimplerank(s[:relgroup]),"levi"=>s[:levi].-1,
      "hc"=>hc,"localSystems"=>[x.-1 for x in s[:locsys]],
      "almostCharacterRows"=>hc==0 ? Int[] : charnumbers(uw.almostHarishChandra[hc]).-1,
      "scalars"=>get(s,:scalars,ones(Int,length(s[:locsys]))))
  end
  record=Dict{String,Any}("family"=>family,"dimension"=>n,"characteristic"=>p,"rank"=>r,
    "rootRank"=>Chevie.rank(G),"simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),
    "frobenius"=>Int.(W.F),"geometricClasses"=>classes,
    "rationalClasses"=>[x.-1 for x in g.classes],"columnNames"=>columns,
    "localSystems"=>[x.-1 for x in gl.locsys],
    "localSystemNames"=>[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")" for (c,a) in gl.locsys],
    "springerSeries"=>series,"greenRowNames"=>names,"rowBipartitions"=>pairs,
    "sourceGreenClassNames"=>classnames.(g.relgroups),"unipotentSymbols"=>symbols,
    "unipotentRowNames"=>["("*join(s[1],",")*"|"*join(s[2],",")*")" for s in symbols],
    "sourceUnipotentNames"=>charnames(uw),"green"=>fixture_polynomial.(g.scalar),
    "localGreen"=>fixture_polynomial.(gl.scalar),"classSizes"=>fixture_polynomial.(g.cardClass))
  if p==2
    errors=String[]
    for columns in [true,false]
      try
        UnipotentValues(uc;q=v^2,classes=columns)
        error("Even-characteristic UnipotentValues unexpectedly succeeded")
      catch e
        message=sprint(showerror,e)
        message=="unipotent values for 2D require odd characteristic" || rethrow()
        push!(errors,message)
      end
    end
    record["unipotentErrors"]=errors
  else
    u=UnipotentValues(uc;q=v^2,classes=true)
    ul=UnipotentValues(uc;q=v^2,classes=false)
    record["unipotent"]=fixture_polynomial.(u.scalar)
    record["localUnipotent"]=fixture_polynomial.(ul.scalar)
  end
  fields=[(3,1),(5,1),(3,2)]
  if p==2
    fields=[(2,1),(2,2),(2,3)]
  end
  record["specializations"]=map(fields) do (prime,f)
    Q=big(prime)^f;field=UnipotentClasses(W,p;q=Q)
    gq=GreenTable(field;q=Q,classes=true)
    gq.classes==g.classes || error("Field changed rational labels")
    sample=Dict{String,Any}("fieldSize"=>string(Q),"characteristic"=>prime,"frobeniusPower"=>f,
      "green"=>sp_numeric_matrix(g.scalar,gq.scalar,Q,prime,f),"classSizes"=>string.(BigInt.(gq.cardClass)))
    sp_numeric_matrix(gl.scalar,GreenTable(field;q=Q,classes=false).scalar,Q,prime,f)
    if p!=2
      uq=UnipotentValues(field;q=Q,classes=true)
      sample["unipotent"]=sp_numeric_matrix(UnipotentValues(uc;q=v^2,classes=true).scalar,uq.scalar,Q,prime,f)
      sp_numeric_matrix(UnipotentValues(uc;q=v^2,classes=false).scalar,UnipotentValues(field;q=Q,classes=false).scalar,Q,prime,f)
    else
      try
        UnipotentValues(field;q=Q,classes=true)
        error("Even numeric UnipotentValues unexpectedly succeeded")
      catch e
        message=sprint(showerror,e)
        message=="unipotent values for 2D require odd characteristic" || rethrow()
        sample["unipotentError"]=message
      end
    end
    sample
  end
  record
end

function td_symbol_record(r)
  W=rootdatum("pso-",2r); uw=UnipotentCharacters(W)
  Dict("rank"=>r,"symbols"=>[only(s).S for s in uw.charSymbols],
    "almostSymbols"=>[only(s).S for s in uw.almostCharSymbols],
    "almostSeries"=>[charnumbers(s).-1 for s in uw.almostHarishChandra],
    "fourier"=>fixture_fraction.(fourier(uw)),
    "weylCharacters"=>string.(CharTable(W).irr),
    "weylClassSizes"=>string.(classinfo(W).classes),
    "weylClassParameters"=>[only(p) for p in classinfo(W).classparams],
    "weylCharacterParameters"=>[only(p) for p in charinfo(W).charparams])
end

function td_export_symbols(io=stdout)
  for r in [4,5,6,8,9]
    println(io,"TSCHEVIE_TWISTED_D_SYMBOLS "*meta_json(td_symbol_record(r)));flush(io)
  end
end

function td_export_values(io=stdout)
  println(io,"TSCHEVIE_TWISTED_D_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-twisted-d-values-v1\"}");flush(io)
  for (family,n,p) in td_value_cases()
    println(io,"TSCHEVIE_TWISTED_D "*meta_json(td_value_record(family,n,p)));flush(io)
    if io!==stdout
      println("TD_EXPORT ",family," ",n," p=",p);flush(stdout)
    end
    GC.gc()
  end
  td_export_symbols(io)
end
if !isdefined(Main,:td_values_definitions_only) || !td_values_definitions_only
  td_export_values()
end
