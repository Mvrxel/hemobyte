"""Read structured pages. Only commit an authorized report after the worker succeeds."""
import asyncio
import json
from itertools import chain, repeat
from pathlib import Path

from invoices import INVOICES, MONTH, WORKER
from parent import encode, run

TASK = (Path(__file__).resolve().parents[1] / 'task_map/invoice_pages.mjs').read_text()
PAGE_BYTES, PAGE_NODES = 8192, 512


def pages(invoices):
    rows, size = [], 0
    for i, row in enumerate(invoices):
        if (not isinstance(row, dict) or row.keys() != {'team', 'paid', 'cents', 'refund'} or
                type(row['team']) is not str or type(row['paid']) is not bool or
                type(row['cents']) is not int or type(row['refund']) is not int):
            raise ValueError('invalid invoice')
        envelope = len(b'{"rows":[],"next":}') + max(4, len(str(i + 1)))  # null or the cursor
        n = len(encode(row)) - 1  # Remove the protocol LF.
        if envelope + n > PAGE_BYTES:
            raise ValueError('invoice exceeds page budget')
        # Object, list and cursor, then one object and four scalar fields per row.
        if rows and (3 + 5 * (len(rows) + 1) > PAGE_NODES or envelope + size + 1 + n > PAGE_BYTES):
            yield {'rows': rows, 'next': i}
            rows, size = [], 0
        size += n + bool(rows)  # Include the separating comma.
        rows.append(row)
    yield {'rows': rows, 'next': None}


async def invoice(month, invoices, reports, task=TASK):
    batches = pages(invoices)
    cursor = count = 0
    totals = {}
    staged = None

    async def read(requested, offset):
        nonlocal cursor, count
        if requested != month or type(offset) is not int or offset != cursor:
            raise PermissionError('wrong month or cursor')
        batch = next(batches)
        cursor = batch['next']
        count += 1
        for row in batch['rows']:
            if row['paid']:
                team = row['team']
                totals[team] = totals.get(team, 0) + row['cents'] - row['refund']
        return batch

    async def save(requested, rows):
        nonlocal staged
        expected = [{'team': team, 'net': totals[team]} for team in sorted(totals)]
        if requested != month or cursor is not None or staged is not None or encode(rows) != encode(expected):
            raise PermissionError('unauthorized report')
        staged = expected
        return len(rows)

    result = await run(WORKER, task, month, {'invoicePage': read, 'saveReport': save})
    if (month in reports or staged is None or
            encode(result) != encode({'saved': len(staged), 'net': sum(totals.values())})):
        raise PermissionError('duplicate or incomplete report')
    reports[month] = staged
    return {'pages': count, 'result': result}


if __name__ == '__main__':
    reports = {}
    summary = asyncio.run(invoice(MONTH, chain.from_iterable(repeat(INVOICES, 250)), reports))
    print(json.dumps(summary | {'reports': reports}))
