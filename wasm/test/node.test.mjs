import { test } from 'node:test';
import * as hemobyte from 'hemobyte';
import { cases } from './cases.mjs';

for (const [name, run] of Object.entries(cases(hemobyte))) test(name, run);
