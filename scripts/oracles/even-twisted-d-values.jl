# Independent reconstruction from MIT Chevie.jl ordinary Green functions and
# Geck, arXiv:2403.02434v2, Proposition 3.9; Hetz, Appendix 7.1(b), Table 3.
# Chevie.jl inputs: Copyright (c) 2025 Jean Michel and contributors;
# (C) Frank Luebeck 1994-2001. See LICENSES/Chevie.jl.txt.
using LinearAlgebra: I, inv

td_values_definitions_only=true
include(joinpath(@__DIR__,"twisted-d-values.jl"))
td_values_definitions_only=false

# Coefficients refer to actual unipotent-character symbols, not the almost basis.
function etd_nonuniform_symbols(r)
  if r==4
    return [[([[1,2,3],[0]],1),([[0,1,2],[3]],-1),
      ([[0,1,3],[2]],1),([[0,2,3],[1]],-1)]]
  elseif r==5
    return [[([[0,1,4],[2]],1),([[0,1,2],[4]],-1),
      ([[0,2,4],[1]],-1),([[1,2,4],[0]],1)],
      [([[0,1,2,4],[1,3]],1),([[0,1,2,3],[1,4]],-1),
      ([[0,1,3,4],[1,2]],-1),([[1,2,3,4],[0,1]],1)]]
  end
  error("The published reconstruction is verified in ranks four and five")
end

# The positive column is the canonical representative specified in Proposition
# 3.9 / Appendix 7.6. The other component class reverses its sign. No values are
# obtained by calling the unsupported characteristic-two UnipotentValues API.
function etd_nonuniform_value(r,i,name,v)
  sign=1
  if endswith(name,"(2)")
    sign=-1
  end
  if r==4 && startswith(name,"62(")
    return sign*v^4
  elseif r==5 && startswith(name,"82(") && i==1
    return sign*v^4
  elseif r==5 && startswith(name,"6211(")
    if i==1
      return sign*v^6
    end
    return sign*v^8
  end
  zero(v)
end

function etd_value_record(r)
  W=rootdatum("pso-",2r);uc=UnipotentClasses(W,2);v=Mvp(:v)
  uw=UnipotentCharacters(W);symbols=[only(s).S for s in uw.charSymbols]
  g=GreenTable(uc;q=v^2,classes=true)
  gl=GreenTable(uc;q=v^2,classes=false)
  ordinary=Rational{BigInt}.(dlCharTable(W))
  extra=zeros(Rational{BigInt},r-3,length(symbols))
  for (i,terms) in enumerate(etd_nonuniform_symbols(r)),(symbol,sign) in terms
    j=findfirst(==(symbol),symbols)
    j===nothing && error("Missing literal character symbol")
    extra[i,j]=sign//big(2)
  end
  coefficients=vcat(ordinary,extra)
  size(coefficients,1)==size(coefficients,2) || error("Incomplete character basis")
  inverse=inv(coefficients)
  ordinary*transpose(extra)==zeros(Rational{BigInt},size(ordinary,1),size(extra,1)) || error("Nonuniform functions are not orthogonal to ordinary DL characters")
  extra*transpose(extra)==Matrix{Rational{BigInt}}(I,size(extra,1),size(extra,1)) || error("Nonuniform functions are not orthonormal")
  columns=[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in g.classes]
  nonuniform=[etd_nonuniform_value(r,i,name,v) for i in axes(extra,1),name in columns]
  ordinaryGreen=g.scalar[axes(ordinary,1),:]
  values=inverse*vcat(ordinaryGreen,nonuniform)
  coefficients*values==vcat(ordinaryGreen,nonuniform) || error("Exact rational-class recomposition failed")
  # Invert the component-character transform directly. This is a second column
  # convention, not another evaluation or a substitution of the field size.
  localValues=[sum(values[i,j]*CharTable(uc.classes[c].Au).irr[chi,a]/order(uc.classes[c].Au)
    for (j,(support,a)) in enumerate(g.classes) if support==c)
    for i in axes(values,1),(c,chi) in gl.locsys]
  coefficients*localValues==vcat(gl.scalar[axes(ordinary,1),:],extra*localValues) || error("Exact local-system recomposition failed")
  controls=map(["pso-","so-","spin-","cso-","gpin-"]) do family
    C=td_group(family,2r);H=Group(C);cc=UnipotentClasses(C,2)
    cg=GreenTable(cc;q=v^2,classes=true)
    cl=GreenTable(cc;q=v^2,classes=false)
    cg.scalar==g.scalar || error("Isogeny changed Green polynomials")
    cl.scalar==gl.scalar || error("Isogeny changed local Green polynomials")
    cg.classes==g.classes || error("Isogeny changed rational-class order")
    cl.locsys==gl.locsys || error("Isogeny changed local-system order")
    cg.cardClass==g.cardClass || error("Isogeny changed class sizes")
    [c.name for c in cc.classes]==[c.name for c in uc.classes] || error("Isogeny changed geometric labels")
    Dict("family"=>family,"dimension"=>2r,"rootRank"=>Chevie.rank(H),
      "simpleRoots"=>simpleroots(H),"simpleCoroots"=>simplecoroots(H),"frobenius"=>Int.(C.F))
  end
  nonuniformNames=["f1","f2"]
  if r==4
    nonuniformNames=["f0"]
  end
  Dict("rank"=>r,"controls"=>controls,"characteristic"=>2,"family"=>"pso-","dimension"=>2r,
    "columnNames"=>columns,"rationalClasses"=>[p.-1 for p in g.classes],
    "localSystems"=>[p.-1 for p in gl.locsys],
    "localSystemNames"=>[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")" for (c,a) in gl.locsys],
    "unipotentSymbols"=>symbols,
    "unipotentRowNames"=>["("*join(s[1],",")*"|"*join(s[2],",")*")" for s in symbols],
    "ordinaryDecomposition"=>fixture_fraction.(ordinary),
    "nonuniformDecomposition"=>fixture_fraction.(extra),
    "nonuniformNames"=>nonuniformNames,
    "nonuniform"=>fixture_polynomial.(nonuniform),
    "localNonuniform"=>fixture_polynomial.(extra*localValues),
    "unipotent"=>fixture_polynomial.(values),
    "localUnipotent"=>fixture_polynomial.(localValues))
end

function etd_export(io=stdout)
  println(io,"TSCHEVIE_EVEN_TWISTED_D_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-even-twisted-d-reconstruction-v1\"}");flush(io)
  for r in [4,5]
    println(io,"TSCHEVIE_EVEN_TWISTED_D "*meta_json(etd_value_record(r)));flush(io)
    if io!==stdout
      println("EVEN_TD_EXPORT rank=",r);flush(stdout)
    end
    GC.gc()
  end
end

if !isdefined(Main,:etd_definitions_only) || !etd_definitions_only
  etd_export()
end
