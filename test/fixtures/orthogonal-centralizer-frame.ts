// Original exact controls from the Deligne–Lusztig degree formula
// epsilon(G)*epsilon(T)*|G^F|_{p'}/|T^F| (Carter, Finite Groups of Lie Type,
// §7.5; https://encyclopediaofmath.org/wiki/Deligne-Lusztig_characters#Degree).
// SO8+ has p'-part (q^4-1)^2(q^2-1)(q^6-1). SO8- replaces one q^4-1 by q^4+1.
// The torus orders below are q^4-1 and (q^3-1)(q+1), respectively.
export const orthogonalD4FrameFixtures = [
  {
    rationalIndex: 0,
    word: [1, 2, 3],
    thetaWidth: 1,
    // -(q^2-1)(q^4-1)(q^6-1)
    green: [1, 0, -1, 0, -1, 0, 0, 0, 1, 0, 1, 0, -1],
  },
  {
    rationalIndex: 1,
    word: [0, 2, 3],
    thetaWidth: 2,
    // (q^4+1)(q^3+1)(q^4-1)(q-1)
    green: [1, -1, 0, 1, -1, 0, 0, 0, -1, 1, 0, -1, 1],
  },
] as const;
