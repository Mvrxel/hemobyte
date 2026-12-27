#!/usr/bin/env python3
"""Clang driver for wasm only. Share buffer growth and avoid temporary COW headers."""
import os
import re
import subprocess
import sys
from collections import Counter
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


# The helper reads only the data pointer. Publish its result *after* all
# retains, at exactly the old copy-back point. Even a retain that observes
# the destination through an alias, or traps, still sees the old header.
COW_BODY = re.compile(r'''^define weak_odr hidden nonnull ptr @__blood_buf_cow_t_Buf_\w+\(ptr nonnull nocapture %p, i64 %alloc_len, i64 %copy_len, ptr %site\) noinline(?: align 64)? #0 comdat {
entry:
  %old_ptr = load ptr, ptr %p, align 8
  %oi = ptrtoint ptr %old_ptr to i64
  %sitei = ptrtoint ptr %site to i64
  %cv = call fastcc { i64, i64, i64 } @blood\$std\.rt\.buf_copy_val_aligned\$\w+\(i64 %oi, i64 %alloc_len, i64 %copy_len, i64 \d+, i64 \d+, i64 %sitei\) cold noinline
  %ni = extractvalue { i64, i64, i64 } %cv, 0
  %nl = extractvalue { i64, i64, i64 } %cv, 1
  %nc = extractvalue { i64, i64, i64 } %cv, 2
  %new_items = inttoptr i64 %ni to ptr
  %nh0 = insertvalue { ptr, i32, i64, i64 } poison, ptr %new_items, 0
  %nh1 = insertvalue { ptr, i32, i64, i64 } %nh0, i32 0, 1
  %nh2 = insertvalue { ptr, i32, i64, i64 } %nh1, i64 %nl, 2
  %nh3 = insertvalue { ptr, i32, i64, i64 } %nh2, i64 %nc, 3
(  store { ptr, i32, i64, i64 } %nh3, ptr %p, align 8
)(  br label %(?:done|rloop
rloop:
%ri = phi i64 \[ 0, %entry \], \[ %rn, %rbody \]
%rcmp = icmp ult i64 %ri, %nl
br i1 %rcmp, label %rbody, label %done
rbody:
%rep = getelementptr inbounds [%\w{}, ]+, ptr %new_items, i64 %ri
call void (?:@__blood_retain_t_\w+\(ptr nonnull %rep|@__blood_schedule_clone\(ptr nonnull %rep, ptr nonnull @__blood_retain_t_\w+)\)
%rn = add nuw i64 %ri, 1
br label %rloop)
done:
)  ret ptr %new_items
}$''', re.M)

# Match from the pointer load through the optional bounds check and
# the shared-buffer test. Nothing on the path can change the pointer.
COW_WRITE = re.compile(r'''^(  %(b[fs])(\d+)_h = load ptr, ptr (%\w+), align [48]
  %\2\3_lp = getelementptr inbounds { ptr, i64, i64 }, ptr \4, i(?:32|64) 0, i32 1
  %\2\3_l = load i64, ptr %\2\3_lp, align 8, !range !{i64 0, i64 \d+}
  %\2\3_cp = getelementptr inbounds { ptr, i64, i64 }, ptr \4, i(?:32|64) 0, i32 2
  %\2\3_c = load i64, ptr %\2\3_cp, align 8
(?:  %(\w+)_\3 = icmp uge i64 (?:%\w+|\d+), %\2\3_l
  br i1 %\5_\3, label %(\w+)_\3, label %(\w+)_\3, !prof !0
\6_\3:
  call void @__blood_trap_bounds_check_id\(i32 -?\d+, i32 -?\d+\) #1
  unreachable
\7_\3:
|  br label %bs_inb_\3
bs_inb_\3:
)?  %\2sh_\3 = icmp eq i64 %\2\3_c, 0
(?:  br label %bf_pre_\3
bf_pre_\3:
)?  br i1 %\2sh_\3, label %\2_cow_\3, label %\2_wr_\3, !prof !0
\2_cow_\3:
)  store i64 0, ptr %\2c_\3ct, align 8
  %\2c_\3ci_v0 = insertvalue { ptr, i64, i64 } poison, ptr %\2\3_h, 0
  %\2c_\3ci_v1 = insertvalue { ptr, i64, i64 } %\2c_\3ci_v0, i64 %\2\3_l, 1
  %\2c_\3ci_v2 = insertvalue { ptr, i64, i64 } %\2c_\3ci_v1, i64 %\2\3_c, 2
  store { ptr, i64, i64 } %\2c_\3ci_v2, ptr %\2c_\3ct, align 8
  %\2c_\3cc = (call ptr @__blood_buf_cow_t_Buf_\w+\(ptr nonnull )%\2c_\3ct(, i64 %\2\3_l, i64 %\2\3_l, ptr inttoptr \(i32 -?\d+ to ptr\)\))
  %\2c_\3cv = load { ptr, i64, i64 }, ptr %\2c_\3ct, align 8
  %\2c_\3cd = extractvalue { ptr, i64, i64 } %\2c_\3cv, 0
  store i64 0, ptr \4, align 8
  store { ptr, i64, i64 } %\2c_\3cv, ptr \4, align 8$''', re.M)


def direct_cow(ir):
    if '@__blood_buf_cow' not in ir:
        return ir

    def publish(m):
        store, retain = m.groups()
        return m[0].replace(store + retain, retain + store)

    # Count the symbols independently of indentation and line breaks. A
    # definition missed by the strict body matcher must never be renamed.
    result, bodies = COW_BODY.subn(publish, ir)
    if bodies != len(re.findall(r'\bdefine\s+[^@]*@__blood_buf_cow', ir)):
        raise ValueError('unexpected Blood buffer copy helper')

    def write(m):
        prefix, op, index, vec, _, _, _, call, args = m.groups()
        return prefix + f'  %{op}c_{index}cd = {call}{vec}{args}'

    calls = 0

    def caller(m):
        nonlocal calls
        fn = m[0]
        if '@__blood_buf_cow' not in fn:
            return fn
        # Each temporary is local to one function. It occurs only in its
        # alloca, two stores, the call and the load, so moving the store in
        # the helper is invisible even at sites we leave alone.
        temp = r'%(?:b[fs]c|bcc|boc|bslc|btc|stbc|cwc)_\d+_?ct\b'
        slots = re.findall('(' + temp + r') = alloca { ptr, i64, i64 }, align 8', fn)
        args = re.findall(r'call ptr @__blood_buf_cow_t_Buf_\w+\(ptr nonnull (' + temp + ')', fn)
        names = set(slots)
        if (len(slots) != len(names) or Counter(args) != Counter(slots) or
                Counter(re.findall(temp, fn)) != Counter(slots * 5)):
            raise ValueError('unexpected Blood buffer copy site')
        calls += len(args)
        changed, writes = COW_WRITE.subn(write, fn)
        if writes != sum(name.startswith(('%bfc_', '%bsc_')) for name in slots):
            raise ValueError('unexpected Blood buffer copy site')
        # Keep the interpreter loop and its inlined typed array store fast
        # even on paths that never copy a buffer.
        if re.match(r'define .*@blood\$hb_hb\.(?:window|Heap\.loop_store)\$', fn):
            return fn
        return changed

    result = re.sub(r'^define .*?^}', caller, result, flags=re.M | re.S)
    declarations = len(re.findall(r'\bdeclare\s+[^@]*@__blood_buf_cow', ir))
    if bodies + declarations + calls != ir.count('@__blood_buf_cow'):
        raise ValueError('unexpected Blood buffer copy site')
    # Rename the comdats too. A stale, unverified helper must not link.
    return re.sub(r'([@$])__blood_buf_cow_t_Buf_', r'\1bytes_cow_', result)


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
    shared = direct_cow(share(ir))
    # Keep loops small in both the original units and those rewritten above.
    args.insert(0, '-fno-unroll-loops')
    if shared != ir:
        sys.exit(subprocess.run(['clang-19', *args[:-2], '-x', 'ir', '-'], input=shared.encode()).returncode)
    os.execvp('clang-19', ['clang-19', *args])
