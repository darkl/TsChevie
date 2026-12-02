# Exact symplectic value tables from MIT Chevie.jl Ucl.jl and tbl/weylbc.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false
include(joinpath(@__DIR__,"canonical.jl"))

function sp_signed_parameters(group)
  r=semisimplerank(group)
  if r==0
    return [[Int[],Int[]]]
  elseif r==1
    # CHEVIE identifies B1/C1 with A1; translate its identity/reflection labels.
    parameters=classinfo(group).classparams
    parameters==[[[1,1]],[[2]]] || error("Unexpected rank-one Weyl class order")
    return [[[1],Int[]],[Int[],[1]]]
  end
  [only(parameter) for parameter in classinfo(group).classparams]
end

# The symbolic variable is v=sqrt(q). Its integer exponents encode half-powers
# of the field size without calling a floating-point square root.
function sp_numeric(x,Q,p,f)
  polynomial=Pol(x)
  a=big(0)//1
  b=big(0)//1
  for (i,c) in enumerate(coefficients(polynomial))
    k=i-1+valuation(polynomial)
    term=convert(Rational{BigInt},c)*(BigInt(Q)//1)^fld(k,2)
    if isodd(k)
      b+=term
    else
      a+=term
    end
  end
  square=BigInt(p)^div(f,2)
  d=BigInt(p)
  if isodd(f)
    b*=square
  else
    a+=b*square
    b=big(0)//1
  end
  if iszero(b)
    d=big(1)
  end
  (Dict("a"=>fixture_fraction(a),"b"=>fixture_fraction(b),"radicand"=>string(d)),
   a+b*root(d))
end

function sp_numeric_matrix(symbolic,numeric,Q,p,f)
  size(symbolic)==size(numeric) || error("Numeric table shape changed")
  map(symbolic,numeric) do x,y
    record,exact=sp_numeric(x,Q,p,f)
    exact==y || error("Symbolic and direct numeric Julia tables disagree")
    record
  end
end

function sp_values_record(family,n,p)
  W=rootdatum(family,n)
  uc=UnipotentClasses(W,p)
  v=Mvp(:v)
  g=GreenTable(uc;q=v^2,classes=true)
  u=UnipotentValues(uc;q=v^2,classes=true)
  gl=GreenTable(uc;q=v^2,classes=false)
  ul=UnipotentValues(uc;q=v^2,classes=false)
  pairs=vcat(sp_signed_parameters.(g.relgroups)...)
  green_names=vcat(map(g.relgroups) do group
    r=semisimplerank(group)
    ["C"*string(r)*":"*join(pair[1],",")*"|"*join(pair[2],",")
     for pair in sp_signed_parameters(group)]
  end...)
  symbols=[only(s).S for s in UnipotentCharacters(W).charSymbols]
  unipotent_names=["("*join(s[1],",")*"|"*join(s[2],",")*")" for s in symbols]
  classes=map(uc.classes) do c
    Dict("partition"=>sort(c.parameter;rev=true),"name"=>c.name,
      "componentClassNames"=>classnames(c.Au),"componentCharacterNames"=>charnames(c.Au),
      "componentCharacters"=>Int.(CharTable(c.Au).irr))
  end
  rational_names=map(g.classes) do (c,a)
    if length(uc.classes[c].Au)==1
      return uc.classes[c].name
    end
    uc.classes[c].name*"("*classnames(uc.classes[c].Au)[a]*")"
  end
  local_names=[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")"
               for (c,a) in gl.locsys]
  series=map(enumerate(uc.springerseries)) do (i,s)
    hc=0
    if i==1
      hc=1
    end
    Dict("relativeRank"=>semisimplerank(s[:relgroup]),"levi"=>s[:levi].-1,
         "hc"=>get(s,:hc,hc),"localSystems"=>[x.-1 for x in s[:locsys]])
  end
  specializations=map(filter(x->p==0 || x[1]==p,[(3,1),(5,1),(3,2),(5,2),(3,3),(5,3)])) do (prime,f)
    Q=big(prime)^f
    field=UnipotentClasses(W,p;q=Q)
    gq=GreenTable(field;q=Q,classes=true)
    uq=UnipotentValues(field;q=Q,classes=true)
    gq.classes==g.classes || error("Field branch changed the rational-class order")
    Dict("fieldSize"=>string(Q),"characteristic"=>prime,"frobeniusPower"=>f,
      "green"=>sp_numeric_matrix(g.scalar,gq.scalar,Q,prime,f),
      "unipotent"=>sp_numeric_matrix(u.scalar,uq.scalar,Q,prime,f),
      "classSizes"=>string.(BigInt.(gq.cardClass)))
  end
  Dict("family"=>string(family),"dimension"=>n,"characteristic"=>p,
    "rootRank"=>Chevie.rank(W),"simpleRoots"=>simpleroots(W),"simpleCoroots"=>simplecoroots(W),
    "geometricClasses"=>classes,"rationalClasses"=>[x.-1 for x in g.classes],
    "columnNames"=>rational_names,"localSystems"=>[x.-1 for x in gl.locsys],
    "localSystemNames"=>local_names,"springerSeries"=>series,
    "greenRowNames"=>green_names,"rowBipartitions"=>pairs,
    "sourceGreenClassNames"=>classnames.(g.relgroups),
    "unipotentRowNames"=>unipotent_names,"unipotentSymbols"=>symbols,
    "sourceUnipotentNames"=>charnames(UnipotentCharacters(W)),
    "green"=>fixture_polynomial.(g.scalar),"unipotent"=>fixture_polynomial.(u.scalar),
    "localGreen"=>fixture_polynomial.(gl.scalar),"localUnipotent"=>fixture_polynomial.(ul.scalar),
    "classSizes"=>fixture_polynomial.(g.cardClass),"specializations"=>specializations)
end

function sp_values_cases()
  println("TSCHEVIE_SP_VALUES_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-symplectic-values-v1\"}")
  flush(stdout)
  for n in [4,6,8,12],family in [:sp,:psp,:csp]
    println("TSCHEVIE_SP_VALUES "*meta_json(sp_values_record(family,n,0)));flush(stdout)
  end
  for (n,p) in [(4,3),(4,5),(6,3)]
    println("TSCHEVIE_SP_VALUES "*meta_json(sp_values_record(:sp,n,p)));flush(stdout)
  end
end

if !isdefined(Main,:sp_values_definitions_only) || !sp_values_definitions_only
  sp_values_cases()
end
