// Reference host only. Link separately with each pinned QuickJS library.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <quickjs.h>

int main(int argc, char **argv) {
    int prepared = argc == 3 && !strcmp(argv[1], "--prepared");
    if (argc != 2 && !prepared) return 2;
    FILE *file = fopen(argv[argc - 1], "rb");
    if (!file || fseek(file, 0, SEEK_END)) return 2;
    long len = ftell(file);
    if (len < 0 || fseek(file, 0, SEEK_SET)) return 2;
    char *source = malloc(len + 1);
    if (!source || fread(source, 1, len, file) != (size_t)len) return 2;
    fclose(file);
    source[len] = 0;
    JSRuntime *rt = JS_NewRuntime();
    JSContext *ctx = JS_NewContext(rt);
    const char init[] = "var count = 0; function old(x) { return x + 1 }";
    JSValue result = JS_Eval(ctx, init, sizeof(init)-1, "init.js", JS_EVAL_TYPE_GLOBAL);
    if (JS_IsException(result)) return 1;
    JS_FreeValue(ctx, result);
    JSValue script = JS_UNDEFINED;
    if (prepared) {
        script = JS_Eval(ctx, source, len, "next.js", JS_EVAL_TYPE_GLOBAL | JS_EVAL_FLAG_COMPILE_ONLY);
        if (JS_IsException(script)) return 1;
    }
    int sum = 0, throws = 0, n = len >= 1048576 ? 128 : 20000;
    for (int i = 0; i < n; i++) {
        if (prepared) {
            // JS_EvalFunction takes ownership of its argument.
            result = JS_EvalFunction(ctx, JS_DupValue(ctx, script));
        } else {
            // Give each evaluation a fresh buffer as in the Blood host.
            char *copy = malloc(len + 1);
            if (!copy) return 2;
            memcpy(copy, source, len + 1);
            result = JS_Eval(ctx, copy, len, "next.js", JS_EVAL_TYPE_GLOBAL);
            free(copy);
        }
        if (JS_IsException(result)) {
            result = JS_GetException(ctx);
            throws++;
        }
        if (JS_VALUE_GET_TAG(result) != JS_TAG_INT) return 1;
        sum += JS_VALUE_GET_INT(result);
        JS_FreeValue(ctx, result);
    }
    JS_FreeValue(ctx, script);
    result = JS_Eval(ctx, "old(41)", 7, "last.js", JS_EVAL_TYPE_GLOBAL);
    if (JS_VALUE_GET_TAG(result) != JS_TAG_INT) return 1;
    printf("%d %d %d\n", sum, throws, JS_VALUE_GET_INT(result));
    JS_FreeValue(ctx, result);
    JS_FreeContext(ctx);
    JS_FreeRuntime(rt);
    free(source);
    return 0;
}
