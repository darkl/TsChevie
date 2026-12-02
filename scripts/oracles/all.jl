# Load the pinned CHEVIE reference once, then batch all public-API parity jobs.
include(joinpath(@__DIR__, "chevie.jl"))
include(joinpath(@__DIR__, "green.jl"))
include(joinpath(@__DIR__, "type-a-family.jl"))
include(joinpath(@__DIR__, "classical-bc.jl"))
include(joinpath(@__DIR__, "g2.jl"))
include(joinpath(@__DIR__, "g2-characteristic2.jl"))
include(joinpath(@__DIR__, "g2-characteristic3.jl"))
include(joinpath(@__DIR__, "cyclotomic3.jl"))
