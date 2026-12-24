function loose() { return this; }
function strict() { "use strict"; return this; }
print(loose() === this, strict() === undefined);
