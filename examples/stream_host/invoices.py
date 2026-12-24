"""The ledger, authorization and write stay in Python. Only the grouping runs in JS."""
import asyncio
import json
from pathlib import Path

from parent import run

WORKER = Path(__file__).resolve().parents[2] / 'build/stream-host'
SOURCE = Path(__file__).with_suffix('.mjs').read_text()
MONTH = '2026-11'
INVOICES = [
    {'team': 'west', 'paid': True, 'cents': 4200, 'refund': 700},
    {'team': 'east', 'paid': False, 'cents': 12500, 'refund': 0},
    {'team': 'west', 'paid': True, 'cents': 525, 'refund': 0},
    {'team': 'east', 'paid': True, 'cents': 2400, 'refund': 400},
]


async def invoice(month, invoices, reports):
    async def export(requested):
        if requested != month:
            raise PermissionError('wrong month')
        return json.dumps(invoices, allow_nan=False)

    async def save(requested, rows):
        if requested != month or month in reports:
            raise PermissionError('wrong month or duplicate report')
        teams = sorted({row['team'] for row in invoices if row['paid']})
        if not isinstance(rows, list) or len(rows) != len(teams):
            raise PermissionError('unexpected report')
        for team, row in zip(teams, rows):
            if (not isinstance(row, dict) or row.keys() != {'team', 'net'} or
                    row['team'] != team or type(row['net']) is not int):
                raise PermissionError('unexpected row')
        reports[month] = rows
        return len(rows)

    return await run(WORKER, SOURCE, month, {'exportInvoices': export, 'saveReport': save})


if __name__ == '__main__':
    reports = {}
    result = asyncio.run(invoice(MONTH, INVOICES, reports))
    print(json.dumps({'reports': reports, 'result': result}))
