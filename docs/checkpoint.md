# Continue a run from its record

A script fails on line 12 after refunding two orders. Running it again from scratch could refund them twice. **With a checkpoint**, the corrected script starts at the top and reuses the recorded answers for those refunds.

Check for a checkpoint before retrying. The default in-memory record can run out of space at 8 MiB. With a `store`, the host owns the record instead. If you lose it, check the provider's records before you issue another write. For payments, the host should pass a stable idempotency key for each logical refund to the provider, even across process restarts.

There is nothing to switch on. The [npm package](../wasm/README.md#fix-a-script-and-continue), the [C library](../examples/c_host/README.md#continue-a-run-from-its-record) and [sandbox.py](../examples/c_host/sandbox.py) follow the same rules and read each other's checkpoints. [record.blood](../examples/c_host/src/record.blood) implements the rules and [log.blood](../examples/c_host/src/log.blood) the text.

## Reads, writes and approvals

**Every call is a write unless the host says `read`.** A write changes something outside of the sandbox, so it must not happen twice. A call with `approve` goes out only after a person has agreed to exactly this call. The approval lasts until a tool gets the call. The host says it for a whole tool, or for each call: a tool for HTTP can treat `GET` as a read and ask a person about `DELETE`.

| A call in the record | In the next run |
|---|---|
| A write that was made | returns its recorded answer. It is never sent again |
| A write that failed | goes out again. The script may also change it or drop it |
| A call that no tool got | goes out. The script may also change it or drop it |
| A write without an answer | stops the run with `unknown_write` until the host has decided |
| A call that waits for a person | waits again, or goes out once it is approved. The script may change it or drop it |
| A read | returns its recorded answer, if the script made the same writes before it and had the same ones answered. Otherwise it goes out again |

Two calls are the same if the tool and the arguments are equal. The order of the members in an object does not matter. The second of two equal calls gets the second answer.

**A failed call keeps its error if a made or waiting write was called after the error arrived.** The script may have made that write because of the error, so it has to see it again.

**New writes wait until the script has repeated every write that was made.** Then all of them go out. A script that needs the answer of a new write first, or that ends early, stops with `different_write`:

```text
The script called refund({"id":17,"amount":400}), but an earlier attempt already made refund({"id":17,"amount":500}). The new call was not sent. A write that was made cannot be changed or left out. The script runs from the top, so make every earlier write again with the same arguments: it returns its recorded answer and is not sent twice. New writes can follow after that.
```

The message is for the model that corrects the script. The host also gets `made`, a list of the writes that are missing, and `tried`, the new call or `null`. A script that throws an error of its own before that reports this error as usual.

**The host can let a script leave out one write.** It names the write's id in `skip`. **Nothing is undone: the refund of 500 stays made, and it stays in the record.** A script that does make it again still gets the recorded answer. The error explains `skip` in `hint` and not in the message, because a model that reads it might ask for it.

**An unchanged script can end in `different_write` too. Nothing was sent then either.** We know two causes:

- A run in between made a new call, but stopped before it reached all earlier ones. The record then no longer has the calls that failed or never got to a tool. If no write went out since, go on from the checkpoint that this run started from. Otherwise use `skip`, because an older checkpoint does not know the later writes and would send them again.
- A C host answered `Started` for a call above `pending_calls`. The script got an error, but the record has what the tool answered. Use `skip`.

After `skip` the script may take another path and send a write that it did not need before. A script that paid in another way because the first payment failed can now make the first payment as well. So compare `made` with the script first.

`Date.now()` and `Math.random()` give the same values as before until the script has repeated all made and waiting calls. Then the clock moves to the present.

## Plans

`plan` in the npm package and in `sandbox.py` runs a script without its writes. Each write goes into the record as a call that waits for a person, but the script goes on with a made-up answer: `null`, or what the tool's `preview` returns. A C host says `"plan":true` beside the name of a tool and answers its writes itself.

**The next runs from this record send only writes that a person has approved**, whatever the tool says. A new plan takes back earlier approvals, so its list has every write that is still to come. One kind can be missing: a write that failed before, while another call waited for a person. The plan repeats its recorded failure, and the next run asks before it sends the write. Another write waits, also one whose arguments changed because an earlier write now gave a real id. The run then ends as `paused`.

Two rules differ in these runs, so that the script makes the writes of the plan again. Every read returns its recorded answer, also after a write. The clock stands still until the script has made all writes of the plan.

## What tools and hosts have to do

**Throw a `ToolError`, or answer with `hb_fail` or a rejection, only if nothing happened.** The record then says that the write was not made, and the next run sends it again. If a request timed out and the payment may have gone through, let another exception out, or do not answer in C. The write then counts as unknown, and the host is asked.

**Throw a `Pause` in the npm package if a call has done nothing and has no answer yet.** The run then ends as `paused`, and the call counts as not made. The next run sends it, without a question to the host. In C, call `hb_unsend` for each such call and release the run.

**Keep the checkpoint where only the host can write.** Whoever edits it can forge answers and approvals. It holds every argument and answer of the run, so protect it like that data, and do not show it to the model.

**To survive a crash of your process, pass a `store`.** Without one the record is in memory, and a process that dies in the middle takes it along: a run from scratch then repeats the writes. A store gets the text in pieces as the run goes on, and it has each call before the tool starts. Put the pieces together in their order and you have the checkpoint. This also keeps the record of a run that ended well, which hemobyte otherwise drops.

Give a payment its own key against doubles too, if the service has one: `Math.random()` repeats, so a key that the script makes stays the same.

An id names a call by its place and its content, such as `3-09b840c0`. An id from another checkpoint is refused, unless it means the same call. Read `pending` again after each run instead of keeping old ids: a call that waited can turn out to be a write that was already made. It then gets the recorded answer, and its id is gone. If the script makes the same call once more, the person is asked under a new id.

## Limits

**The record is outside of the script's memory.** It does not count toward `memoryBytes`, and a script that runs out of memory still leaves its checkpoint. `checkpointBytes` bounds it, 8 MiB by default. A run that goes beyond that continues, but its record is dropped and no other run can start from it. The error then has a `warning` instead of a checkpoint. A call that would wait for a person fails with `checkpoint_limit`, because nobody could go on after the approval. With a store, `checkpointBytes` does not apply.

A run from a checkpoint repeats the whole script, so it needs the steps of all earlier work again, and repeated calls count toward the highest number of calls.

## The text

A checkpoint has one JSON object per line. A run only appends lines, so a store never has to change what it has. The first line has the `version`, the seed and the clock. Another version is refused, not guessed.

| `step` | Meaning |
|---|---|
| `start` | The first line of the first run. It and `run` have `"plan":true` if no write went out |
| `run` | Another run goes on from here, with the `decisions` of the host |
| `call` | The script calls a tool, and the tool starts |
| `queue`, `wait`, `plan` | The script calls a tool, but the tool has not started. After `wait` and `plan` a person has to agree first |
| `sent`, `queued` | A call has gone to the tool after all, or came back before the tool did anything |
| `answer` | What the tool said: `value`, `reason` or `error` |
| `repeat` | The script makes a call of an earlier run again. `instead` is another call that waited and now gets this answer |
| `given` | The moment at which the script gets a repeated or late answer |

`id` counts the calls through all runs. Treat the text as opaque if you can: `pending` lists the calls that need you.
