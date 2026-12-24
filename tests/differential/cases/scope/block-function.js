"use strict";
function label() { return "outer"; }
{
    print(label());
    function label() { return "inner"; }
}
print(label());
