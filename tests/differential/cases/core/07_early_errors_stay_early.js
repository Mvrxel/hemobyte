// The error sits in a function that is never called, so a lazy parser would miss it.
print("must not run");
function never() { "use strict"; with (a) {} }
