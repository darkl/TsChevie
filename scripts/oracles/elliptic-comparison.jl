# Exact comparison constraints for characteristic-two twisted D.
# Green/Hecke inputs: MIT Chevie.jl, (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Geometric inputs: Lusztig-Xue, arXiv:1103.5172, Theorem 1.3;
# Lusztig, arXiv:1007.5040, Theorem 0.2, and arXiv:1003.0412, Sections 2.3,
# 4.4(b), 5.2. Only the dimension-certified subset of closure exclusions is used.
using LinearAlgebra: I, inv

function etd_signed_word_image(word,m)
  result=collect(1:m)
  for s in word
    1<=s<=m || error("Generator outside B rank")
    if s==1
      result[1]=-result[1]
    else
      result[s-1],result[s]=result[s],result[s-1]
    end
  end
  result
end

function etd_signed_cycles(images)
  m=length(images)
  sort(abs.(images))==collect(1:m) || error("Invalid signed permutation")
  positive=Int[];negative=Int[];visited=falses(m)
  for start in 1:m
    visited[start] && continue
    i=start;count=0;orientation=1
    while !visited[i]
      visited[i]=true;count+=1
      orientation*=sign(images[i]);i=abs(images[i])
    end
    if orientation==1
      push!(positive,count)
    else
      push!(negative,count)
    end
  end
  sort!(positive;rev=true);sort!(negative;rev=true)
  (;positive,negative)
end

function etd_folded_d_image(images)
  m=length(images)
  result=[sign(images[m+1-i])*(m+1-abs(images[m+1-i])) for i in 1:m]
  if isodd(count(x->x<0,images))
    push!(result,-(m+1))
  else
    push!(result,m+1)
  end
  result
end

function etd_absolute_d_length(images)
  result=0
  for i in eachindex(images),j in i+1:length(images)
    if abs(images[i])>abs(images[j])
      result+=1
    elseif images[i]<0
      result+=2
    end
  end
  result
end

function etd_elliptic_words(words,n)
  result=Dict[]
  for (h,word) in enumerate(words)
    relative=etd_signed_word_image(word,n-1);cycles=etd_signed_cycles(relative)
    isempty(cycles.positive) && isodd(length(cycles.negative)) || continue
    images=etd_folded_d_image(relative);absolute=etd_signed_cycles(images)
    isempty(absolute.positive) || error("Elliptic lift has a fixed space")
    iseven(length(absolute.negative)) || error("Lift is not in D")
    parts=absolute.negative
    minimum=n-length(parts)+2*sum((i-1)*part for (i,part) in enumerate(parts))
    actual=etd_absolute_d_length(images)
    actual==length(word)+count(==(1),word) || continue
    actual==minimum || continue
    push!(result,Dict("heckeClass"=>h-1,"word"=>word.-1,"signedImages"=>images,
      "negativeCycles"=>parts,"absoluteLength"=>actual,"minimumLength"=>minimum,
      "phiPartition"=>2 .* parts,"epsilonZeroParts"=>Int[]))
  end
  result
end

function etd_q_coefficients(value)
  p=Pol(Mvp(value))
  iszero(p) && return Rational{BigInt}[]
  v=Int(valuation(p))
  v>=0 || error("Expected a polynomial in q, not a negative Laurent exponent")
  result=vcat(zeros(Rational{BigInt},v),Rational{BigInt}.(coefficients(p)))
  while !isempty(result) && iszero(last(result))
    pop!(result)
  end
  result
end

# Ordinary polynomial division in Q[q], retaining the divisor's q valuation.
function etd_q_remainder(input,divisor)
  isempty(divisor) && error("Zero centralizer divisor")
  result=copy(input)
  while length(result)>=length(divisor)
    factor=last(result)/last(divisor)
    offset=length(result)-length(divisor)
    for i in eachindex(divisor)
      result[offset+i]-=factor*divisor[i]
    end
    while !isempty(result) && iszero(last(result))
      pop!(result)
    end
  end
  result
end

function etd_add_equation!(basis,row,width)
  reduced=copy(row)
  for pivot in sort(collect(keys(basis)))
    factor=reduced[pivot]
    if !iszero(factor)
      reduced.-=factor.*basis[pivot]
    end
  end
  pivot=findfirst(!iszero,reduced[1:width])
  if pivot===nothing
    iszero(reduced[end]) || error("Inconsistent homogeneity equation")
    return false
  end
  basis[pivot]=reduced./reduced[pivot]
  true
end

function etd_reduced_basis(basis)
  output=Dict(k=>copy(v) for (k,v) in basis)
  for pivot in sort(collect(keys(output));rev=true)
    for other in keys(output)
      other==pivot && continue
      factor=output[other][pivot]
      if !iszero(factor)
        output[other].-=factor.*output[pivot]
      end
    end
  end
  [Dict("pivot"=>k-1,"row"=>fixture_fraction.(output[k])) for k in sort(collect(keys(output)))]
end

function etd_coefficient_at(p,i)
  if i<=length(p)
    return p[i]
  end
  zero(Rational{BigInt})
end

# The regular root product has positive D4 cuspidal-Levi projection and meets
# the folded Coxeter cell. Check the two symbolic traces before using this
# geometric anchor; the comparison kernel itself never guesses a free sign.
function etd_elliptic_regular_anchor(data;centralizers,rationalClasses)
  q=data.q;n=data.r
  regular=findall(c->length(etd_q_coefficients(c))-1==n,centralizers)
  length(regular)==2 || error("Expected two regular rational classes")
  positive=only([c for c in regular if filter(!iszero,data.functions[:,c])==[q^2]])
  negative=only(setdiff(regular,[positive]))
  filter(!iszero,data.functions[:,negative])==[-q^2] || error("Regular local-system signs differ")
  h=only(findall(==(collect(1:n-1)),data.words))
  coefficients=[data.weights[h,k]*data.functions[k,positive] for k in eachindex(data.indices)]
  contribution=sum(coefficients)
  plus=data.base[h,positive]+contribution
  minus=data.base[h,positive]-contribution
  plus==2q^n && iszero(minus) || error("The regular-cell anchor does not separate the global signs")
  Dict("heckeClass"=>h-1,"positiveColumn"=>positive-1,"negativeColumn"=>negative-1,
    "rationalClass"=>rationalClasses[positive].-1,"foldedWord"=>data.words[h].-1,
    "expandedWord"=>collect(0:n-1),"regularFunction"=>higher_polynomial(q^2),
    "base"=>higher_polynomial(data.base[h,positive]),
    "coefficients"=>higher_polynomial.(coefficients),
    "positive"=>higher_polynomial(plus),"negative"=>higher_polynomial(minus))
end

# Build a necessary linear system for a fixed symbolic comparison vector.
# Every selected word is checked in the absolute D root system. If Z_c has
# degree above the minimum length, its orbit is too small to contain Phi(C).
# At equal degree it is Phi(C) or a different orbit of equal dimension; in
# either case the trace is divisible by Z_c. Ordinary Q[q] remainders preserve
# the q-adic factor which Laurent division would invert.
#
# The returned minor and row data certify rank for this input. No theorem here
# asserts that the system has corank one at every rank. An incomplete result
# retains its exact row space and supplies no guessed comparison vector.
function etd_elliptic_comparison_record(data;centralizers=data.x.centClass,
    rationalClasses=data.x.classes,regression=nothing)
  n=data.r;width=length(data.indices)
  n>=4 && width>=1 || error("Expected a nonprincipal twisted-D comparison input")
  zcoefficients=etd_q_coefficients.(centralizers)
  candidates=etd_elliptic_words(data.words,n)
  regressionCycles=Int[]
  if regression!==nothing
    length(regression)==n && abs(last(regression))==n || error("The regression is not F-fixed in the stated coordinates")
    cycles=etd_signed_cycles(regression)
    isempty(cycles.positive) && iseven(length(cycles.negative)) || error("The regression is not elliptic in D")
    minimum=n-length(cycles.negative)+2*sum((i-1)*p for (i,p) in enumerate(cycles.negative))
    etd_absolute_d_length(regression)==minimum || error("The regression is not an absolute minimum")
    regressionCycles=cycles.negative
  end
  basis=Dict{Int,Vector{Rational{BigInt}}}()
  regressionBasis=Dict{Int,Vector{Rational{BigInt}}}()
  equations=Dict[];frames=Dict();selected=Dict[]
  originalBasisRows=Vector{Rational{BigInt}}[];basisIndices=Int[]
  for candidate in candidates
    h=candidate["heckeClass"]+1;L=candidate["absoluteLength"]
    for c in axes(data.base,2)
      z=zcoefficients[c];d=length(z)-1
      d<L && continue
      a=etd_q_coefficients(data.base[h,c])
      b=[etd_q_coefficients(data.weights[h,k]*data.functions[k,c]) for k in 1:width]
      polynomials=vcat([a],b)
      mode="vanishing"
      if d==L
        mode="boundary-remainder"
        polynomials=etd_q_remainder.(polynomials,Ref(z))
      end
      for e in 1:maximum(length.(polynomials))
        row=vcat([etd_coefficient_at(p,e) for p in polynomials[2:end]],[-etd_coefficient_at(polynomials[1],e)])
        all(iszero,row) && continue
        key=string(h,":",c)
        if !haskey(frames,key)
          frames[key]=Dict("heckeClass"=>h-1,"column"=>c-1,
            "rationalClass"=>rationalClasses[c].-1,"absoluteLength"=>L,
            "centralizerDimension"=>d,"centralizer"=>higher_polynomial(Pol(z,0)),
            "base"=>higher_polynomial(data.base[h,c]),
            "coefficients"=>[higher_polynomial(data.weights[h,k]*data.functions[k,c]) for k in 1:width])
        end
        equation=Dict("frame"=>key,"mode"=>mode,"exponent"=>e-1,"row"=>fixture_fraction.(row))
        push!(equations,equation)
        fresh=etd_add_equation!(basis,row,width)
        if candidate["negativeCycles"]==regressionCycles
          etd_add_equation!(regressionBasis,row,width)
        end
        if fresh
          push!(selected,equation);push!(originalBasisRows,copy(row))
          push!(basisIndices,length(equations)-1)
        end
      end
    end
  end
  pivots=sort(collect(keys(basis)))
  if isempty(pivots)
    inversePivot=Matrix{Rational{BigInt}}(undef,0,0)
  else
    selectedMatrix=reduce(vcat,transpose.(originalBasisRows))
    pivotMatrix=selectedMatrix[:,pivots]
    inversePivot=inv(pivotMatrix)
    pivotMatrix*inversePivot==Matrix{Rational{BigInt}}(I,length(pivots),length(pivots)) || error("Invalid exact rank minor")
  end
  coequal=length(basis)==width-1 && all(iszero(row[end]) && iszero(sum(row[1:width])) for row in originalBasisRows)
  status="incomplete"
  normalization=nothing
  if coequal
    status="certified-input"
    normalization=ones(Int,width)
  end
  Dict("family"=>"pso-","dimension"=>2n,"characteristic"=>2,"rank"=>n,
    "actualCharacters"=>size(data.uniform,1),"principalCharacters"=>size(data.ht,1),
    "width"=>width,"nonuniformIndices"=>data.indices.-1,"geometryMode"=>"dimension-subset",
    "words"=>candidates,"eligibleWordCount"=>length(candidates),
    "heckeWords"=>[w.-1 for w in data.words],"rationalClasses"=>[c.-1 for c in rationalClasses],
    "centralizers"=>[higher_polynomial(Pol(z,0)) for z in zcoefficients],
    "regressionSignedImages"=>regression,
    "regressionMatches"=>[c["heckeClass"] for c in candidates if c["negativeCycles"]==regressionCycles],
    "regressionConstraintRank"=>length(regressionBasis),
    "nonzeroRows"=>length(equations),"constraintRank"=>length(basis),
    "rref"=>etd_reduced_basis(basis),"selectedRows"=>selected,"frames"=>frames,
    "equations"=>equations,"basisIndices"=>basisIndices,"pivotColumns"=>pivots.-1,
    "inversePivotMatrix"=>fixture_fraction.(inversePivot),
    "regularAnchor"=>etd_elliptic_regular_anchor(data;centralizers,rationalClasses),
    "status"=>status,"normalization"=>normalization)
end

function etd_elliptic_export(io=stdout;data=etd_higher_data(9),
    regression=[2,3,4,5,-1,7,-6,-8,-9],revision=metadata_revision)
  println(io,"TSCHEVIE_ELLIPTIC_SOURCE {\"revision\":\""*revision*"\",\"schema\":\"chevie-elliptic-comparison-v1\"}")
  println(io,"TSCHEVIE_ELLIPTIC "*meta_json(etd_elliptic_comparison_record(data;regression)));flush(io)
end

if !isdefined(Main,:etd_elliptic_definitions_only) || !etd_elliptic_definitions_only
  etd_higher_definitions_only=true
  include(joinpath(@__DIR__,"even-twisted-d-higher.jl"))
  etd_elliptic_export()
end
