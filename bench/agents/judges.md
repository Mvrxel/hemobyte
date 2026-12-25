# What the second look was told

`tools/first_try.py cases` writes the results that differ from Node's, without the names of the engines. A subagent got that file and this text, with the paths filled in:

> The file is a list of requests that people sent to an assistant. The assistant answered each one through a script, and different runs of the same script gave different results. For each entry you see the `request`, `expect` (what the author of the test case thought a right result contains) and `results`: under a random-looking key the `answer`, which the assistant turns into its reply, and the `changes` it made through tools. The types of the tools are in the directory of the task.
>
> `reference` names the result that counts as right by definition. Say for every other result whether it serves the person as well as the reference does: the same facts, the same records changed in the same way, texts and tables that a person would read as the same. Differences in spacing, in the order of names that are equal in rank, or in an equivalent way to write a date or an amount are fine. A wrong number, a wrong or missing date, a missing row, a wrong name of a weekday, an order that the request asked for and that is broken, or text that a reader would take for a mistake are not.
>
> Where `reference` is null, the run that should decide failed. Judge each result against the request, `expect` and the data in `tools.js`, and work out the right values yourself.
>
> Do not guess where a result comes from, and run none of the scripts. Write a JSON object to the path below: `{"ID": {"right": ["keys that are as good as the reference, without the reference itself"], "why": "one or two sentences"}}`, with every entry of the file.
