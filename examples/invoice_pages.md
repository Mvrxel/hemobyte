# Read 1,000 invoices in ten pages

The [C](c_host/invoice_pages.c) and [Python](stream_host/invoice_pages.py) examples run the [same JavaScript](task_map/invoice_pages.mjs) with the default limits. From the workspace root on Linux:

```sh
mkdir -p build
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so
cc -std=c11 -Ibuild examples/c_host/invoice_pages.c -Lbuild -lhemobyte -Wl,-rpath,'$ORIGIN' -o build/c-invoice-pages
blood build --release stream_host.main -o build/stream-host
build/c-invoice-pages < examples/task_map/invoice_pages.mjs
python3 examples/stream_host/invoice_pages.py
python3 -m unittest discover -s examples/stream_host -p test_invoice_pages.py -v
```

Both produce one report: east 500,000 cents, west 1,006,250 cents, net 1,506,250 cents. Paging is needed because the original Python example returns one JSON string, which at 136 invoices is 8,330 bytes, over the 8,192-byte limit.

## How a page fits

1. `invoicePage(month, cursor)` starts at zero. Each reply contains structured `rows` and the next offset, or `null` at the end.
2. The host checks the exact month and offset.
3. Each page fits 8,192 encoded UTF-8 bytes **including** punctuation and escapes, and at most 512 of the adapter's 1,024 nodes. Three nodes for the envelope plus five per invoice allow 101 rows. A row that cannot fit alone stops the run.

## How the report is saved

JavaScript keeps team totals across pages. The host totals the same rows independently and accepts `saveReport` once, only after the last page and only for the exact sorted report. It waits for a matching successful result before writing to stdout in C or the reports dictionary in Python.

Replayed cursors, early or repeated saves, errors after the save request and exhausted call budgets leave no report. **Reserve one call for the save:** the default Python worker allows 15 reads plus that call.
