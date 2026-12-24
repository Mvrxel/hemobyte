"""The same guest and refusal cases run through the pipe and the C ABI."""
import json
import subprocess
import unittest

from invoice_pages import TASK, invoice, pages
from invoices import INVOICES, MONTH, WORKER, invoice as single_reply

C_HOST = WORKER.with_name('c-invoice-pages')
ROWS = [{'team': 'east', 'net': 500000}, {'team': 'west', 'net': 1006250}]
EXPECTED = {'pages': 10, 'result': {'saved': 2, 'net': 1506250}, 'reports': {MONTH: ROWS}}


def refused_tasks():
    drain = 'let c=0; do { c=(await invoicePage(m,c)).next } while(c!==null);'
    save = f'await saveReport(m,{json.dumps(ROWS)});'
    result = 'return {saved:2,net:1506250}'
    for body in ["await invoicePage('2026-10',0)", 'await invoicePage(m,1)',
                 'await invoicePage(m,0); await invoicePage(m,0)', 'await saveReport(m,[])',
                 drain + 'await saveReport(m,[])', drain + save + save]:
        yield 'export async function run(m){' + body + ';' + result + '} export default run', ExceptionGroup
    yield 'export async function run(m){' + drain + save + 'throw 1} export default run', RuntimeError
    yield 'export async function run(m){' + drain + save + 'return 0} export default run', PermissionError


class InvoicePages(unittest.IsolatedAsyncioTestCase):
    async def test_thousand_invoices_and_the_single_reply_boundary(self):
        reports = {}
        self.assertEqual(len(json.dumps(INVOICES * 34)), 8330)
        with self.assertRaisesRegex(RuntimeError, '^guest failed$'):
            await single_reply(MONTH, INVOICES * 34, reports)
        self.assertEqual(reports, {})
        self.assertEqual(await invoice(MONTH, INVOICES * 34, {}),
                         {'pages': 2, 'result': {'saved': 2, 'net': 204850}})
        result = await invoice(MONTH, iter(INVOICES * 250), reports)
        self.assertEqual(result | {'reports': reports}, EXPECTED)
        with self.assertRaises(PermissionError):
            await invoice(MONTH, [], reports)
        self.assertEqual(reports, EXPECTED['reports'])

    def test_page_counts_nodes_and_escaped_utf8_bytes(self):
        batches = list(pages(INVOICES * 250))
        self.assertEqual([len(p['rows']) for p in batches], [101] * 9 + [91])
        self.assertEqual([p['next'] for p in batches], list(range(101, 1000, 101)) + [None])
        row = INVOICES[0] | {'team': '界"\n'}
        size = len(json.dumps({'rows': [row], 'next': None}, ensure_ascii=False, separators=(',', ':')).encode())
        row['team'] += 'a' * (8192 - size)
        self.assertEqual(list(pages([row, row])), [{'rows': [row], 'next': 1}, {'rows': [row], 'next': None}])
        row['team'] += 'a'
        with self.assertRaisesRegex(ValueError, 'page budget'):
            next(pages([row]))

    async def test_refusals_never_commit(self):
        reports = {}
        for task, error in refused_tasks():
            with self.subTest(task=task):
                with self.assertRaises(error) as caught:
                    await invoice(MONTH, INVOICES * 250, reports, task)
                if error is ExceptionGroup:
                    self.assertIsInstance(caught.exception.exceptions[0], PermissionError)
                self.assertEqual(reports, {})
        # Sixteen pages use every call in the default worker, leaving none for saveReport.
        with self.assertRaisesRegex(RuntimeError, '^call limit$'):
            await invoice(MONTH, INVOICES * 379, reports)
        self.assertEqual(reports, {})

    @unittest.skipUnless(C_HOST.is_file(), 'build the optional C invoice host')
    def test_c_publishes_one_report_or_nothing(self):
        child = subprocess.run([C_HOST], input=TASK, text=True, capture_output=True, check=True, timeout=5)
        self.assertEqual(json.loads(child.stdout), EXPECTED)
        for task, _ in refused_tasks():
            with self.subTest(task=task):
                child = subprocess.run([C_HOST], input=task, text=True, capture_output=True, timeout=5)
                self.assertEqual((child.returncode, child.stdout), (1, ''))
