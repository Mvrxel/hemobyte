#!/usr/bin/env bash
# Fetch the pinned reference sources and build the reference engines. See docs/references.md.
set -euo pipefail
cd "$(dirname "$0")/.."

[[ $# -gt 0 ]] || set -- quickjs quickjs-ng test262 psychoscript
for target; do
    case $target in
        quickjs|quickjs-ng|test262|psychoscript|quickjs-fast|quickjs-ng-fast) ;;
        *) echo "usage: $0 [quickjs] [quickjs-ng] [test262] [psychoscript] [quickjs-fast] [quickjs-ng-fast]" >&2; exit 2 ;;
    esac
done

# Upstream build systems read these, which would make the binaries differ from the recorded flags.
unset CFLAGS CPPFLAGS LDFLAGS EXTRA_LIBS CROSS_PREFIX MAKEFLAGS "${!CONFIG_@}" "${!QJS_@}"
unset BLOOD_CPU BLOOD_LTO BLOOD_NO_LTO BLOOD_TOOLCHAIN
# A damaged checkout must fail instead of resolving to the hemobyte repository above it.
export GIT_CEILING_DIRECTORIES=$PWD/.deps
mkdir -p .deps build
clang_version=$(clang-19 --version | head -n 1)
quickjs=6daaa0f12ac4614ffe81376f6f86cc962d4693e7
quickjs_ng=1be9d97be830a174ac53ff64fa3d819d264c62df

checkout() {
    local dir=.deps/${target%-fast}
    repository=https://github.com/$1 revision=$2
    [[ -d $dir/.git ]] || git init -q "$dir"
    if [[ $(git -C "$dir" rev-parse -q --verify HEAD) != "$revision" ]]; then
        git -C "$dir" fetch -q --depth 1 "$repository" "$revision"
        git -C "$dir" checkout -q --detach "$revision"
    fi
    if [[ -n $(git -C "$dir" status --porcelain --untracked-files=no) ]]; then
        echo "$dir has local changes" >&2
        exit 1
    fi
}

publish() {
    cmp -s "$1" "$2" || install -m 755 "$1" "$2"
}

# Build with the given options, run the tuning set to record a profile, and build again with that profile and with
# the given link options. A target that links in the function order sets order to a file name and names it there.
# The caller defines compile, which takes the compiler and the link options as one argument each and leaves an engine in $built.
# Without -ffp-contract=off, x86-64-v3 code rounds a * b + c once, and JavaScript has to round it twice.
train() {
    local options="$1 -ffp-contract=off" link=$2 profile=$PWD/build/$target.profile
    rm -rf "$profile" "$profile.merged"
    if [[ $order ]]; then
        # Every run writes its own file, because the function order counts the workloads that use a function.
        mkdir "$profile"
        compile "$options -fprofile-generate" ''
        python3 tools/benchmark.py train "env LLVM_PROFILE_FILE=$profile/%p.profraw $built --script"
        python3 -c 'import sys; sys.path.insert(0, "tools"); import release; print(*release.order(sys.argv[1:]), sep="\n")' \
            "$profile"/*.profraw > "$order"
    else
        # All runs add to one file, which loses the targets of indirect calls, because every run has other addresses.
        # That helps: with one file per run Clang turns those calls into direct ones, and QuickJS is 9% slower.
        compile "$options -fprofile-generate=$profile" ''
        python3 tools/benchmark.py train "$built --script"
    fi
    llvm-profdata-19 merge -o "$profile.merged" "$profile"
    options="$options -fprofile-use=$profile.merged"
    compile "$options" "$link"
    publish "$built" "$fast"
    smoke "$("$fast" -e "$program")"
    record "binary=$fast" "compiler=$clang_version" "options=$options" "link=$link" "suite=$(sha256sum < bench/workloads.json | cut -d' ' -f1)"
}

program='let sum = 0
for (let i = 0; i < 1000; i++) sum += (i % 7) * 0.5
const keys = [...new Map([["b", 2], ["a", 1]]).keys()].sort().join("")
console.log(keys + " " + sum + " " + "x1y22".replace(/\d+/g, (d) => d * 2) + " " + 2n ** 64n)'

smoke() {
    if [[ $1 != 'ab 1498.5 x2y44 18446744073709551616' ]]; then
        echo "$target smoke test printed: $1" >&2
        exit 1
    fi
}

# Arguments are key=value pairs. Other targets' records survive only while the machine is the same.
record() {
    python3 - "$target" "repository=$repository" "revision=$revision" "$@" <<'EOF'
import hashlib
import json
import subprocess
import sys
from pathlib import Path

path = Path('build/references.json')
machine = json.loads(subprocess.check_output([sys.executable, 'tools/machine.py']))
old = json.loads(path.read_text()) if path.exists() else {}
references = old['references'] if old.get('machine') == machine else {}
entry = dict(pair.split('=', 1) for pair in sys.argv[2:])
if 'binary' in entry:
    entry['sha256'] = hashlib.sha256(Path(entry['binary']).read_bytes()).hexdigest()
references[sys.argv[1]] = entry
temporary = path.with_suffix('.tmp')
temporary.write_text(json.dumps({'machine': machine, 'references': references}, indent=2, sort_keys=True) + '\n')
temporary.replace(path)
EOF
}

for target; do
    start=$SECONDS
    case $target in
        quickjs)
            checkout bellard/quickjs "$quickjs"
            make=(make -C .deps/quickjs CONFIG_CLANG=y CC=clang-19 HOST_CC=clang-19 AR=llvm-ar-19)
            "${make[@]}" -s -j"$(nproc)" qjs
            publish .deps/quickjs/qjs build/qjs
            smoke "$(build/qjs -e "$program")"
            commands=$("${make[@]}" -Bn qjs)
            record binary=build/qjs "version=$(< .deps/quickjs/VERSION)" "compiler=$clang_version" \
                "build=${make[*]} qjs" \
                "compile=$(grep -F -- ' -o .obj/quickjs.o ' <<< "$commands")" \
                "link=$(grep -F -- ' -o qjs ' <<< "$commands")"
            ;;
        quickjs-ng)
            checkout quickjs-ng/quickjs "$quickjs_ng"
            configure=(cmake -S .deps/quickjs-ng -B build/quickjs-ng -G Ninja
                -DCMAKE_BUILD_TYPE=Release -DCMAKE_C_COMPILER=clang-19)
            "${configure[@]}" --log-level=WARNING
            ninja -C build/quickjs-ng --quiet qjs_exe
            publish build/quickjs-ng/qjs build/qjs-ng
            smoke "$(build/qjs-ng -e "$program")"
            commands=$(ninja -C build/quickjs-ng -t commands qjs_exe)
            record binary=build/qjs-ng "version=$(build/qjs-ng --version)" "compiler=$clang_version" \
                "build=${configure[*]} && ninja -C build/quickjs-ng qjs_exe" \
                "compile=$(grep -F -- ' -o CMakeFiles/qjs.dir/quickjs.c.o ' <<< "$commands")" \
                "link=$(grep -F -- ' -o qjs ' <<< "$commands")"
            ;;
        quickjs-fast)
            checkout bellard/quickjs "$quickjs"
            built=$PWD/build/quickjs-fast/qjs fast=build/qjs-fast order=
            # The interpreter loop runs fastest when JS_CallInternal starts 16 bytes into a cache line, so the link puts it behind a pad.
            pad=$PWD/build/quickjs-fast.pad
            printf '.section .text.loop_pad,"ax",@progbits\n.p2align 6\nloop_pad:\n.fill 16, 1, 0xcc\n' |
                clang-19 -c -x assembler - -o "$pad.o"
            printf 'loop_pad\nJS_CallInternal\n' > "$pad.order"
            compile() {
                # Upstream's Makefile keeps its objects beside the sources.
                rm -rf build/quickjs-fast
                mkdir build/quickjs-fast
                git -C .deps/quickjs archive HEAD | tar -x -C build/quickjs-fast
                make -C build/quickjs-fast -s -j"$(nproc)" CONFIG_CLANG=y CC=clang-19 HOST_CC=clang-19 AR=llvm-ar-19 \
                    "CFLAGS_OPT=\$(CFLAGS) $1" "LDFLAGS=$1 -fuse-ld=lld-19 $2" qjs
            }
            train '-O3 -march=x86-64-v3 -flto' "$pad.o -Wl,--symbol-ordering-file=$pad.order -Wl,--no-warn-symbol-ordering"
            ;;
        quickjs-ng-fast)
            checkout quickjs-ng/quickjs "$quickjs_ng"
            built=$PWD/build/quickjs-ng-fast/qjs fast=build/qjs-ng-fast order=$PWD/build/quickjs-ng-fast.order
            compile() {
                rm -rf build/quickjs-ng-fast
                cmake -S .deps/quickjs-ng -B build/quickjs-ng-fast -G Ninja --log-level=WARNING \
                    -DCMAKE_BUILD_TYPE=Release -DCMAKE_C_COMPILER=clang-19 -DCMAKE_AR=/usr/bin/llvm-ar-19 \
                    -DCMAKE_RANLIB=/usr/bin/llvm-ranlib-19 "-DCMAKE_C_FLAGS_RELEASE=$1 -DNDEBUG" \
                    "-DCMAKE_EXE_LINKER_FLAGS=-fuse-ld=lld-19 $2"
                ninja -C build/quickjs-ng-fast --quiet qjs_exe
            }
            # LLVM options that keep an interpreter loop's state in registers. They work at the link, which generates the code.
            loop_options=$(printf -- '-Wl,-mllvm,%s ' -disable-constant-hoisting -regalloc-csr-first-time-cost=20 \
                -enable-misched=false -disable-tail-duplicate)
            train '-O2 -march=x86-64-v3 -flto' "-Wl,--symbol-ordering-file=$order -Wl,--no-warn-symbol-ordering $loop_options"
            ;;
        test262)
            checkout tc39/test262 3bdf15a6e251c469fea90cc613486b84272785a7
            tests=$(git -C .deps/test262 ls-files 'test/*.js' | grep -cv _FIXTURE)
            record "tests=$tests"
            ;;
        psychoscript)
            checkout anomalyco/psychoscript 430022e57b26604c9ea329e3c05abd0f8b3e83ba
            # The CLI steps of upstream's blood/build.sh, without its C shared library.
            build=(blood build --release ps_cli.main -o bin/psychoscript-blood)
            (
                cd .deps/psychoscript/blood
                mkdir -p bin
                ./psychoscript/deps.sh
                blood load --stage-only .
                "${build[@]}"
            )
            publish .deps/psychoscript/blood/bin/psychoscript-blood build/psychoscript-blood
            smoke "$(build/psychoscript-blood --eval "$program" |
                python3 -c 'import json, sys; print(*json.load(sys.stdin)["logs"], sep="\n")')"
            record binary=build/psychoscript-blood "compiler=$(blood --version)" "build=${build[*]}" \
                "regex_revision=$(sed -n 's/^pin=//p' .deps/psychoscript/blood/psychoscript/deps.sh)"
            ;;
    esac
    echo "$target ready in $((SECONDS - start))s"
done
