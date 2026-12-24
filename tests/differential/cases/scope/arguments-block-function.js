// QuickJS 6daaa0f keeps the object. Annex B block-decl-func-skip-arguments.js expects a function.
function inspect() {
    print(typeof arguments);
    {
        function arguments() {}
        print(typeof arguments);
    }
    print(typeof arguments);
}
inspect();
