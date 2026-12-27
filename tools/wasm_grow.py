#!/usr/bin/env python3
"""Clang driver for wasm only. Share the slow path of Blood's ordinary buffer push."""
import os
import re
import subprocess
import sys
from pathlib import Path


# Match the loads too: reloading the header is sound only if nothing could
# change it on the way to bp_alloc. Leave aligned growth and literals alone.
PUSH = re.compile(r'''^  %bp(\d+)_h = load ptr, ptr (%\w+), align 8
  %bp\1_lp = getelementptr inbounds { ptr, i64, i64 }, ptr \2, i64 0, i32 1
  %bp\1_l = load i64, ptr %bp\1_lp, align 8, !range !{i64 0, i64 281474976710656}
  %bp\1_cp = getelementptr inbounds { ptr, i64, i64 }, ptr \2, i64 0, i32 2
  %bp\1_c = load i64, ptr %bp\1_cp, align 8
  br label %bp_pre_\1
bp_pre_\1:
  %bpfull_\1 = icmp uge i64 %bp\1_l, %bp\1_c
  br i1 %bpfull_\1, label %bp_grow_\1, label %bp_write_\1, !prof !0
bp_grow_\1:
  %bpovf_\1 = icmp eq i64 %bp\1_l, -1
  br i1 %bpovf_\1, label %bp_oom_\1, label %bp_alloc_\1
bp_oom_\1:
  call void @__blood_trap_arena_out_of_memory_id\(i32 -?\d+, i32 -?\d+\) #1
  unreachable
bp_alloc_\1:
  (%rtsite_\d+) = ptrtoint ptr inttoptr \(i32 -?\d+ to ptr\) to i64
  (%rtp2i_\d+) = ptrtoint ptr %bp\1_h to i64
  %bpv_\1 = call fastcc { i64, i64 } (@blood\$std\.rt\.buf_grow_val\$\w+)\(i64 \4, i64 %bp\1_l, i64 %bp\1_c, i64 (\d+), i64 \3\) noinline
  %bpd_\1 = extractvalue { i64, i64 } %bpv_\1, 0
  %bpc_\1 = extractvalue { i64, i64 } %bpv_\1, 1
  %bpgrh_\1 = inttoptr i64 %bpd_\1 to ptr
  store i64 0, ptr \2, align 8
  store ptr %bpgrh_\1, ptr \2, align 4
  %bpcg_\1 = getelementptr inbounds { ptr, i64, i64 }, ptr \2, i64 0, i32 2
  store i64 %bpc_\1, ptr %bpcg_\1, align 8$''', re.M)


def share(ir):
    targets = set()

    def replace(match):
        index, vec, site, address, grow, width = match.groups()
        targets.add(grow)
        prefix = match[0].split('  ' + address + ' =')[0]
        return prefix + f'  %bpgrh_{index} = call fastcc ptr @bytes_grow(ptr {vec}, i64 {width}, i64 {site}) noinline'

    result, count = PUSH.subn(replace, ir)
    # Count calls independently of labels and result names. Vector literals
    # allocate from zero and have no header to reload. Aligned growth is a different callee.
    calls = len(re.findall(r'\bcall\b.*@blood\$std\.rt\.buf_grow_val\b', ir))
    literals = len(re.findall(r'^  %vlv_\d+ = call fastcc { i64, i64 } @blood\$std\.rt\.buf_grow_val\$\w+'
                              r'\(i64 0, i64 \d+, i64 0, i64 \d+, i64 %rtsite_\d+\) noinline$', ir, re.M))
    if count + literals != calls or len(targets) > 1:
        raise ValueError('unexpected Blood buffer growth code')
    if not count:
        return ir
    return result + '''
define linkonce_odr hidden fastcc ptr @bytes_grow(ptr %vec, i64 %width, i64 %site) noinline {
  %h = load ptr, ptr %vec, align 8
  %addr = ptrtoint ptr %h to i64
  %lp = getelementptr inbounds i8, ptr %vec, i32 8
  %len = load i64, ptr %lp, align 8
  %cp = getelementptr inbounds i8, ptr %vec, i32 16
  %cap = load i64, ptr %cp, align 8
  %grown = call fastcc { i64, i64 } GROW(i64 %addr, i64 %len, i64 %cap, i64 %width, i64 %site) noinline
  %a = extractvalue { i64, i64 } %grown, 0
  %c = extractvalue { i64, i64 } %grown, 1
  %data = inttoptr i64 %a to ptr
  store i64 0, ptr %vec, align 8
  store ptr %data, ptr %vec, align 4
  store i64 %c, ptr %cp, align 8
  ret ptr %data
}
'''.replace('GROW', targets.pop())


if __name__ == '__main__':
    args = sys.argv[1:]
    if args == ['--version']:
        os.execvp('clang-19', ['clang-19', *args])
    flags = '''-c -O2 -flto=thin -msimd128 -mbulk-memory -mmutable-globals -msign-ext -mnontrapping-fptoint
               -ffp-contract=off -Wno-override-module -ffunction-sections -fdata-sections -Werror=frame-larger-than
               --target=wasm32-unknown-unknown -o'''.split()
    if args[:-3] != flags or not args[-3] or args[-2] != '--' or not args[-1].endswith('.ll'):
        sys.exit(f'unexpected Blood clang arguments: {args}')
    ir = Path(args[-1]).read_text()
    # The library metadata starts directly with the triple, unlike ordinary units.
    triple = 'target triple = "wasm32-unknown-unknown"\n'
    if not (ir.startswith(triple + '@.fn_') or
            ir.startswith('source_filename = "blood"\n') and '\n' + triple in ir):
        sys.exit('expected Blood wasm32 IR')
    shared = share(ir)
    if shared != ir:
        sys.exit(subprocess.run(['clang-19', *args[:-2], '-x', 'ir', '-'], input=shared.encode()).returncode)
    os.execvp('clang-19', ['clang-19', *args])
