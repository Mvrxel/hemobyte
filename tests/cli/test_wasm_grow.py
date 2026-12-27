"""The wasm compiler driver must refuse unfamiliar Blood IR before renaming helpers."""
import sys
import unittest
from pathlib import Path


class BufferCopies(unittest.TestCase):
    def setUp(self):
        sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools'))
        self.addCleanup(sys.path.pop, 0)
        import wasm_grow
        self.rewrite = wasm_grow.direct_cow

    def test_indenting_a_helper_cannot_hide_an_unverified_body(self):
        helper = 'define ptr @__blood_buf_cow_t_Buf_u8(ptr %p) {\n  ret ptr %p\n}\n'
        for space in ['', ' ', '\t']:
            with self.assertRaisesRegex(ValueError, 'copy helper'):
                self.rewrite(space + helper)

    def test_temporary_uses_cannot_balance_across_functions(self):
        caller = '''define void @NAME() {
  %bcc_1ct = alloca { ptr, i64, i64 }, align 8
  store i64 0, ptr %bcc_1ct, align 8
  store { ptr, i64, i64 } zeroinitializer, ptr %bcc_1ct, align 8
  %p = call ptr @__blood_buf_cow_t_Buf_u8(ptr nonnull %bcc_1ct, i64 0, i64 0, ptr null)
  %v = load { ptr, i64, i64 }, ptr %bcc_1ct, align 8
  ret void
}
'''
        first, second = caller.replace('NAME', 'a'), caller.replace('NAME', 'b')
        self.assertIn('@bytes_cow_', self.rewrite(first + second))
        store = '  store i64 0, ptr %bcc_1ct, align 8\n'
        with self.assertRaisesRegex(ValueError, 'copy site'):
            self.rewrite(first.replace(store, '') + second.replace(store, store * 2))
