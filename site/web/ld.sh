#!/bin/bash
# 4 MiB of stack, as in the repository's tools/wasm.sh: deep recursion needs up to 1.7.
exec wasm-ld-19 "$@" "$PWD/callbacks.o" --export-memory --strip-all -z stack-size=4194304
