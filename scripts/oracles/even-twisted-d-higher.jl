# Exact comparison-sign certificates from the shared affine Green reduction.
# MIT Chevie.jl inputs: (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# The character-sheaf comparison is reduced to signs using Shoji, 0712.2296,
# Theorem 1.5. Hetz, 2403.02434v2, Appendix 7.3 gives the Hecke/Bruhat identity.
# No unsupported UnipotentValues output supplies expected coefficients.
using LinearAlgebra: Diagonal, I, inv
etd_definitions_only=true
include(joinpath(@__DIR__,"even-twisted-d-values.jl"))
etd_definitions_only=false

# Work in q, but serialize into the common v=sqrt(q) coefficient schema.
higher_polynomial(x)=[[2e,a,b] for (e,a,b) in fixture_polynomial(x)]

include(joinpath(@__DIR__,"affine-sign-chain.jl"))

function etd_higher_data(r)
  W=rootdatum("pso-",2r);uc=UnipotentClasses(W,2);q=Mvp(:q)
  uw=UnipotentCharacters(W);symbols=[only(s).S for s in uw.charSymbols]
  ordinary=Rational{BigInt}.(dlCharTable(W));principal=size(ordinary,1)
  indices=charnumbers(uw.almostHarishChandra[2])
  extra=Rational{BigInt}.(fourier(uw))[indices,:]
  all(iszero,ordinary*transpose(extra)) || error("Nonuniform basis meets the ordinary span")
  extra*transpose(extra)==Matrix{Rational{BigInt}}(I,length(indices),length(indices)) || error("Nonuniform basis is not orthonormal")
  inverse=inv(vcat(ordinary,extra));free=inverse[:,principal+1:end]
  free==transpose(extra) || error("Nonuniform dual basis differs")
  g=GreenTable(uc;q,classes=true);gl=GreenTable(uc;q,classes=false)
  x=XTable(uc;q,classes=true);xl=XTable(uc;q,classes=false)
  uniform=inverse[:,1:principal]*g.scalar[1:principal,:]
  localUniform=inverse[:,1:principal]*gl.scalar[1:principal,:]
  functions=x.scalar[principal+1:end,:];localFunctions=xl.scalar[principal+1:end,:]
  ordinary*uniform==g.scalar[1:principal,:] || error("Uniform Green reduction failed")
  relative=CharTable(uc.springerseries[2][:relgroup]).irr
  transpose(relative)*functions==g.scalar[principal+1:end,:] || error("Nonprincipal rational Green recomposition failed")
  transpose(relative)*localFunctions==gl.scalar[principal+1:end,:] || error("Nonprincipal local Green recomposition failed")
  all(iszero,extra*uniform) || error("Uniform reduction has a nonuniform part")

  # The certificate applies when all actual characters are in the real
  # principal B_(r-1) Hecke series, with parameters q^2,q,...,q.
  actualHC=only(uw.harishChandra)
  parametersExponents=vcat([2],fill(1,r-2))
  actualHC[:parameterExponents]==parametersExponents || error("Unexpected Hecke parameters")
  actualHC[:charNumbers]==collect(1:size(ordinary,2)) || error("Unexpected principal character order")
  R=coxgroup(:B,r-1);parameters=[only(p) for p in charinfo(R).charparams]
  [Symbol_partition_tuple(p,2) for p in parameters]==only.(uw.charSymbols) || error("Hecke bipartition/symbol association differs")
  H=hecke(R,[q^e for e in parametersExponents]);ht=CharTable(H).irr
  words=classinfo(R).classwords
  trivial=findfirst(i->all(ht[i,j]==q^(length(words[j])+count(==(1),words[j])) for j in axes(ht,2)),axes(ht,1))
  trivial===nothing && error("Missing trivial Hecke character")
  schur=CycPol.(Pol.(schur_elements(H)))
  [schur[trivial]/s for s in schur]==[gendeg(only(s)) for s in uw.charSymbols] || error("Hecke and unipotent character degrees differ")
  base=transpose(ht)*uniform;weights=transpose(ht)*free
  (;r,W,uc,q,uw,symbols,ordinary,principal,indices,extra,inverse,free,g,gl,x,xl,uniform,localUniform,functions,localFunctions,relative,actualHC,parametersExponents,R,parameters,H,ht,words,base,weights)
end

function etd_higher_record(r=6;compact=r>=8,data=etd_higher_data(r))
  data.r==r || error("Affine input rank differs")
  (;r,W,uc,q,uw,symbols,ordinary,principal,indices,extra,inverse,free,g,gl,x,xl,uniform,localUniform,functions,localFunctions,relative,actualHC,parametersExponents,R,parameters,H,ht,words,base,weights)=data
  if compact
    certificate=etd_affine_sign_chain(data)
  else
    evaluate2(values)=map(x->convert(Rational{BigInt},x(;q=2)),values)
    base2=evaluate2(base);weights2=evaluate2(weights);functions2=evaluate2(functions)
    witnesses=Dict[]
    for mask in 1:2^length(indices)-2
      signs=[iszero(mask & (1<<(i-1))) ? 1 : -1 for i in eachindex(indices)]
      numeric=base2+weights2*Diagonal(signs)*functions2
      witness=nothing
      for point in sortperm(vec(numeric))
        numeric[point]<0 || break
        a,b=Tuple(CartesianIndices(numeric)[point])
        polynomial=base[a,b]+sum(signs[i]*weights[a,i]*functions[i,b] for i in eachindex(indices))
        shifted=Pol(polynomial(;q=q+2))
        if all(c->c<=0,coefficients(shifted)) && shifted(0)<0
          witness=Dict("mask"=>mask,"signs"=>signs,"heckeClass"=>a-1,"rationalClass"=>b-1,
            "polynomial"=>higher_polynomial(polynomial),"shiftedPolynomial"=>higher_polynomial(shifted))
          break
        end
      end
      witness===nothing && error("Missing exact negative witness")
      push!(witnesses,witness)
    end
  end
  # The remaining global minus gives zero on the canonical regular Bruhat cell.
  # The product of all simple root elements meets that cell (Hetz 7.6's
  # Bruhat criterion); its projection to the standard D4 Levi is the positive
  # representative of Geck Proposition 3.9. This fixes the component label (11).
  coxeter=findfirst(==(collect(1:r-1)),words)
  coxeter===nothing && error("Missing folded Coxeter word")
  regular=findfirst(c->c.dimBu==0,uc.classes)
  positive=findfirst(==([regular,1]),g.classes)
  plus=base[coxeter,positive]+sum(weights[coxeter,i]*functions[i,positive] for i in eachindex(indices))
  minus=base[coxeter,positive]-sum(weights[coxeter,i]*functions[i,positive] for i in eachindex(indices))
  plus==2q^r && iszero(minus) || error("Regular-cell sign separation failed")
  values=uniform+free*functions;localValues=localUniform+free*localFunctions
  ordinary*values==g.scalar[1:principal,:] || error("Rational ordinary recomposition failed")
  ordinary*localValues==gl.scalar[1:principal,:] || error("Local ordinary recomposition failed")
  extra*values==functions || error("Rational nonuniform recomposition failed")
  extra*localValues==localFunctions || error("Local nonuniform recomposition failed")
  sourceErrors=map([true,false]) do classes
    try
      UnipotentValues(uc;q,classes)
      error("The source UnipotentValues path unexpectedly succeeded")
    catch e
      message=sprint(showerror,e)
      message=="unipotent values for 2D require odd characteristic" || rethrow()
      message
    end
  end
  controls=map(["pso-","so-","spin-","cso-","gpin-"]) do family
    C=td_group(family,2r);G=Group(C);cc=UnipotentClasses(C,2)
    cg=GreenTable(cc;q,classes=true);cl=GreenTable(cc;q,classes=false)
    cg.scalar==g.scalar && cl.scalar==gl.scalar || error("Isogeny changed Green coefficients")
    cg.classes==g.classes && cl.locsys==gl.locsys || error("Isogeny changed columns")
    cg.cardClass==g.cardClass || error("Isogeny changed class sizes")
    Dict("family"=>family,"dimension"=>2r,"rootRank"=>Chevie.rank(G),
      "simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),"frobenius"=>Int.(C.F))
  end
  record=Dict("rank"=>r,"dimension"=>2r,"characteristic"=>2,"family"=>"pso-","controls"=>controls,
    "columnNames"=>[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in g.classes],
    "rationalClasses"=>[p.-1 for p in g.classes],"localSystems"=>[p.-1 for p in gl.locsys],
    "localSystemNames"=>[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")" for (c,a) in gl.locsys],
    "unipotentSymbols"=>symbols,"unipotentRowNames"=>["("*join(s[1],",")*"|"*join(s[2],",")*")" for s in symbols],
    "ordinaryDecomposition"=>fixture_fraction.(ordinary),"nonuniformDecomposition"=>fixture_fraction.(extra),
    "nonuniformNames"=>["R["*string(i-1)*"]" for i in indices],
    "nonuniformAlmostSymbols"=>[only(uw.almostCharSymbols[i]).S for i in indices],
    "nonuniformIndices"=>indices.-1,"freeCoefficients"=>fixture_fraction.(free),
    "relativeCharacters"=>fixture_fraction.(relative),"harishChandraCharacterNumbers"=>actualHC[:charNumbers].-1,
    "uniformUnipotent"=>higher_polynomial.(uniform),"localUniformUnipotent"=>higher_polynomial.(localUniform),
    "nonuniform"=>higher_polynomial.(functions),"localNonuniform"=>higher_polynomial.(localFunctions),
    "unipotent"=>higher_polynomial.(values),"localUnipotent"=>higher_polynomial.(localValues),
    "sourceErrors"=>sourceErrors,"heckeParameters"=>parametersExponents,"heckeCharacterParameters"=>parameters,"heckeWords"=>[w.-1 for w in words],
    "heckeCharacters"=>higher_polynomial.(ht),
    "canonicalRegularCell"=>Dict("heckeClass"=>coxeter-1,"rationalClass"=>positive-1,
      "foldedWord"=>collect(0:r-2),"expandedWord"=>collect(0:r-1),
      "positive"=>higher_polynomial(plus),"negative"=>higher_polynomial(minus)))
  if compact
    record["comparisonCertificate"]=certificate
  else
    record["negativeWitnesses"]=witnesses
  end
  record
end

function etd_higher_export(io=stdout;ranks=[6,7],symbolRanks=[7])
  println(io,"TSCHEVIE_EVEN_TD_HIGHER_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-even-twisted-d-higher-v1\"}");flush(io)
  for r in ranks
    println(io,"TSCHEVIE_EVEN_TD_HIGHER "*meta_json(etd_higher_record(r)));flush(io)
    if r>6
      println(io,"TSCHEVIE_EVEN_TD_HIGHER_GREEN "*meta_json(td_value_record("pso-",2r,2)));flush(io)
    end
    if r in symbolRanks
      println(io,"TSCHEVIE_EVEN_TD_HIGHER_SYMBOLS "*meta_json(td_symbol_record(r)));flush(io)
    end
    if io!==stdout println("EVEN_TD_HIGHER_CERTIFICATE_DONE rank=",r);flush(stdout) end
    GC.gc()
  end
end
if !isdefined(Main,:etd_higher_definitions_only) || !etd_higher_definitions_only
  etd_higher_export()
end
