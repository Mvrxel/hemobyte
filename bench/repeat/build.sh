#!/usr/bin/env bash
# Run from the repository root. REVISION picks the engine and its agent host, and "." is this tree.
# usage: build.sh NAME REVISION fresh|prepared|reuse [BLOOD BUILD OPTION...]
set -euo pipefail
[[ $1 =~ ^[a-zA-Z0-9_-]+$ && $3 =~ ^(fresh|prepared|reuse)$ ]]
mkdir -p build/repeat
dir=$(mktemp -d "$PWD/build/repeat/source-XXXXXXXX")
trap 'rm -rf "$dir"' EXIT
if [[ $2 == . ]]; then
    mkdir "$dir/examples"
    cp -R engine "$dir/"
    cp -R examples/agent_host "$dir/examples/"
else
    git archive "$2" engine examples/agent_host | tar x -C "$dir"
fi
src="$dir/examples/agent_host/src"
cp bench/repeat/repeat.blood "bench/repeat/$3.blood" "$src/"
# Hosts from before Vm.snapshot_data bring their own snapshot.
[[ -f "$src/data.blood" ]] || cp bench/repeat/data.blood "$src/"
echo 'Workspace { members: ["engine", "examples/agent_host"] }' > "$dir/workspace.blood"
out="$PWD/build/repeat/$1"
(cd "$dir" && blood build --release "${@:4}" repeat.main -o "$out")
