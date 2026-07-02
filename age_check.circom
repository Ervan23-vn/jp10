pragma circom 2.1.6;

include "circomlib/circuits/comparators.circom";

template AgeCheck() {
    signal input age;
    signal input limit;
    signal output isEligible;

    component gte = GreaterEqThan(8);

    gte.in[0] <== age;
    gte.in[1] <== limit;

    isEligible <== gte.out;
    isEligible === 1;
}

component main {public [limit]} = AgeCheck();
