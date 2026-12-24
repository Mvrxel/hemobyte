function update(x) {
    "use strict";
    x = 2;
    print(arguments[0]);
    arguments[0] = 3;
    print(x);
}
update(1);
