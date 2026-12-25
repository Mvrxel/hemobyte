# Rules, fixed before the first script ran

1. **Every engine gets the same text**: [`host.js`](host.js) with the clock, the timers and the tools, then the script exactly as its author wrote it. No script is repaired.
2. **The result of a script** is the value that it returns, as JSON, together with the calls that change or send something. The order of those calls does not count. Reading calls and logs do not count either.
3. **Any Unicode space counts as a plain space**, for every engine. Versions of the locale data differ in where they put U+202F or U+00A0.
4. **Node decides what is right**, with all of its globals. It runs each script twice, and both results must be the same.
5. **A [second look](judges.md)** goes to every result that differs from Node's. A model that does not know the engines sees the request, the tools, what the task's author expected, and the different results in a shuffled order. It says which of them the user would accept as the same result as Node's: the same facts, in a form that serves the request as well. Such a result counts as right. The report also gives the number before the second look.
6. **When Node itself has no result**, the second look says whether another result is right. If none is, the script is broken. Broken scripts are listed and count for no engine.
7. **Each run ends in one of four ways.** `right`; `wrong`: it returned something else; `exception`: it threw or did not parse; `limit`: it did not end within 10 seconds, crashed, ran out of memory, or waits for something that never comes.
8. **Each prompt has its own table.** `plan.json` gave 200 tasks the full prompt and 100 the short one before any task existed. The short one does not say "no Node" and does not list the global helpers. The host is the same for both.
9. **The first run on the frozen files is the result.** A later run, for example after a fix, is reported beside it as a second number.
