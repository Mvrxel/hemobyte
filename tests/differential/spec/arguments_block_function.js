// ECMA-262 §B.3.2.1: object, function, function. Both QuickJS pins keep the object: object, function, object.
function inspect() {
    print(typeof arguments);
    {
        function arguments() {}
        print(typeof arguments);
    }
    print(typeof arguments);
}
inspect();
