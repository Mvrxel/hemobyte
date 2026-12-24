/*---
description: A real agent sends a report. A plain command line lacks the start hook.
flags: [noStrict]
includes: [atomicsHelper.js]
---*/
$262.agent.start('$262.agent.report("ready"); $262.agent.leaving();');
assert.sameValue($262.agent.getReport(), 'ready');
