# Checkpoint rules

A script posted a comment on a pull request and then failed. Running it again from scratch would post the comment twice. With a checkpoint, the corrected script starts at the top and gets the recorded answer of the comment instead.

With [the npm package](typescript.md) installed, save this as `fix.mjs` and run `node fix.mjs`:

```js
import { Sandbox, ScriptError } from 'hemobyte'

const comments = []
const sandbox = new Sandbox({ tools: {
  getRegressions: { read: () => ['cart'] },
  comment: text => comments.push(text),
} })
const script = `
  const tests = await getRegressions()
  await comment('New regressions: ' + tests.join(', '))
  return tests.lenght.toString()
`
try {
  await sandbox.run(script)
} catch (error) {
  if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error
  console.log(error.message)
  const fixed = script.replace('lenght', 'length')
  const { value } = await sandbox.run(fixed, { checkpoint: error.checkpoint })
  console.log(value, comments)
}
```

```text
TypeError: cannot read property 'toString' of undefined
1 [ 'New regressions: cart' ]
```

The comment went out once: in the second run, the call got its recorded answer.

Every run records its calls, so there is nothing to switch on. The [npm package](typescript.md#fix-a-script-and-continue), the [C library](../examples/c_host/README.md#continue-a-run-from-its-record) and [sandbox.py](../examples/c_host/sandbox.py) follow these rules and read each other's checkpoints. [record.blood](../examples/c_host/src/record.blood) implements the rules and [log.blood](../examples/c_host/src/log.blood) the text.

**Pass a `checkpoint` only when you have one.** In npm and Python, a `checkpoint` that is there but missing or empty is an error, and nothing runs. Leave the option out to start a new run.

Check for a checkpoint before retrying, because the record can [run out of space](#limits). If you lose it, check the provider's records before you issue another write.

For payments, the host should pass the provider a stable idempotency key for each logical payment, even across process restarts.

## What happens to each recorded call

**Every call is a write unless the host says it is a read:** `{ read: fn }` in npm, `Tool(read=fn)` in Python, `"read":true` in C. A write changes something outside of the sandbox, so it must not happen twice.

| A call in the record | In the next run |
|---|---|
| A write that was made | Returns its recorded answer. It is never sent again |
| A write that failed | Goes out again, except for a job with a final answer. The script may also change it or drop it |
| A call that no tool got | Goes out. The script may also change it or drop it |
| An open write with a key | Must be repeated. It keeps its key and any [recorded job](#open-calls) |
| A write without an answer or a key | Stops the run with `unknown_write` until the host gives `answers` or `approve` |
| A call that waits for a person | Waits again, or goes out once it is approved. The script may change it or drop it |
| A read | Returns its recorded answer if the script made the same writes before it and had the same ones answered. Otherwise it goes out again |

Two calls are the same if the tool, the arguments and the mark (read or write) are equal. The order of the members in an object does not matter. The second of two equal calls gets the second answer.

A failed call keeps its error if a made, open or waiting write came after the error arrived. The script may have made that write because of the error, so it has to see the error again.

`Date.now()` and `Math.random()` give the same values as before until the script has repeated all made and waiting calls. Then the clock moves to the present.

## Reads, writes and approvals

A read and a write never take each other's answers or approvals. If you change the mark of a made write to a read, the run ends with `different_write` unless you name the write in `skip`.

### Made writes come first

New writes wait until the script has repeated every made write and every open keyed write. A retry with the same key waits only for made writes, not for other retries. A script that needs the answer of a new write first, or that ends early, stops with `different_write`:

```text
The script called comment("cart and login broke"), but an earlier attempt already sent comment("cart broke"). The new call was not sent. A write that was sent cannot be changed or left out. The script runs from the top, so make every earlier write again with the same arguments: none of them takes effect twice. New writes can follow after that.
```

The message is for the model that corrects the script, and the host also gets `made`, the list of writes that are missing, and `tried`, the new call or `null`. A script that throws an error of its own before that point reports this error as usual.

The host can let a script leave out a write by naming its id in `skip`. **Nothing is undone: the comment stays posted, and it stays in the record.** A script that makes the call again still gets the recorded answer.

The error explains `skip` in `hint` and not in the message, because a model that reads it might ask for it.

After `skip` the script may take another path and send a write that it did not need before. A script that paid in another way because the first payment failed can now make the first payment as well. So compare `made` with the script first.

An unchanged script can end in `different_write` too, and nothing was sent then either. We know two causes:

- A run in between made a new call, but stopped before it reached all earlier ones. The record then no longer has the calls that failed or never got to a tool. If no write went out since, go on from the checkpoint that this run started from; otherwise use `skip`, because an older checkpoint does not know the later writes and would send them again.
- A C host answered `Started` for a call above `pending_calls`. The script got an error, but the record has what the tool answered. Use `skip`.

### Approvals

A call with `approve` goes out only after a person has agreed to exactly this call. The approval lasts until a tool gets the call. The host says it for a whole tool or for each call: a tool for HTTP can treat `GET` as a read and ask a person about `DELETE`.

What a person said about a read outlives the run in which they said it. An approval or a refusal holds until a script makes that call.

A value from `answers` counts only for the attempt that it was given to, because a later attempt may come to the read after other writes. If that attempt ends before the read, the person is asked again.

If a tool that waits changes from read to write or back, the call is another one: it gets a new id and needs its own approval.

An id names a call by its place, tool, arguments and mark. An id from another checkpoint is refused, unless it means the same call.

Read `pending` again after each run instead of keeping old ids. A call that waited can turn out to be a write that was already made; it then gets the recorded answer, and its id is gone. If the script makes the same call once more, the person is asked under a new id.

A run that pauses for a person can leave an approved call for the next run, if the script did not await that call and its `before` or `store` was not done yet. The approval stays.

## Open calls

| What went out without an answer | When the script makes the same call again or resumes |
|---|---|
| A read | Call it again |
| A plain write | Stop with `unknown_write` until the host gives `answers` or `approve` |
| `idempotent` | Call `idempotent` again with the same key |
| `start`, no job recorded | Call `start` again with the same key |
| `start`, job recorded | Call only `wait(job)` |

**The service must remember the key.** It must return the same answer or job for that key without repeating the effect, even if the first request is still in flight.

The key is `<run>:<call>`: a fresh UUID per record (also per session cell) and the call's number in that record. Two equal calls have different keys. A retry keeps its key and needs no new approval.

Changing the tool today cannot give yesterday's write a key.

`store` gets the job as JSON before `wait` starts. `wait` can run many times and must change nothing.

A `ToolError` from `wait` is final: the job failed. `Pause` asks to wait again later. Other errors, and a refusal by `before` on a retry, end the run with `host` and leave the call open.

`pending` lists open keyed calls as `running`, with `job` if known. `skip` lets the script omit one without closing it. The host can give `answers` but not `approve` for it, even if the tool no longer takes a key.

`suspend` waits for `start` but not for `idempotent` or `wait`. Only `signal` asks `cancel(job)` to end an open job, and only once. Cancellation is not an answer: a later run still asks `wait` what happened.

## Plans

`plan` in the npm package and in `sandbox.py` runs a script without its writes. Each write goes into the record as a call that waits for a person, but the script goes on with a made-up answer: `null`, or what the tool's `preview` returns. A C host says `"plan":true` beside the name of a tool and answers its writes itself.

`plan.writes` lists only calls that need approval. Open keyed calls stay in `pending(plan.checkpoint)`.

The next runs from this record send only writes that a person has approved, whatever the tool says. A new plan takes back earlier approvals, so its list has every write that is still to come.

One kind of write can be missing from that list: a write that failed before, while another call waited for a person. The plan repeats its recorded failure, and the next run asks before it sends the write.

A write outside the plan waits, also one whose arguments changed because an earlier write now gave a real id. The run then ends as `paused`.

Two rules differ in these runs, so that the script makes the writes of the plan again. Every read returns its recorded answer, also after a write. The clock stands still until the script has made all writes of the plan.

## Go on in the middle of a script

A `paused` result also has a `state`: the script's variables, promises and place in the code, as bytes. A process on another machine goes on from there and computes nothing again. The checkpoint comes along, because it has the calls with their arguments and answers.

| | Checkpoint | State with its checkpoint |
|---|---|---|
| Starts | At the top | In the middle, where the script waits |
| The script | May be corrected | Is the one that paused |
| Good for | Any run that failed or paused | A run that waits |
| Version of hemobyte | Later ones too, if the script does the same there | Exactly the one that saved it |
| Costs the work of the script | Again | No |

`resume(state, { checkpoint })` in the npm package, `Sandbox.resume` in Python and `hb_resume` in C take both. `approve` and `answers` work as in a run from a checkpoint. If a state is refused, nothing of the script has run, and the checkpoint is still good for a run from the top.

Only a bare [`Vm`](vm.md) can also stand still in a synchronous call of the host or in a loop: `save` and `load` keep `waiting` and the steps left.

**A state is only good with exactly the checkpoint of its moment.** Going on adds a line to the record before anything goes out. So whoever comes later with the same state and the longer record gets `stale`, and the run from the top repeats no write.

This protects you as far as the record does:

- With a `store`, keep one record per run, and let only one process append to it at a time. Read it again right before you go on. Then a crash at any moment leaves either a state that is good, or one that is `stale` and a record that knows every call that went out.
- **Without a `store`, two processes that go on from the same checkpoint know nothing of each other, and both send the next write**, with a state or without. Take the record out of your database in the same step that reads it.
- Between the answer of a service and the line in the store, a crash leaves a write without a key `unknown`. A keyed call follows the [open call rules](#open-calls).

| What was open | When the run goes on |
|---|---|
| A call that no tool had got, or whose tool threw a `Pause` | Goes out |
| A read without an answer | Goes out again |
| One of these, but its tool changed from read to write or back, or needs approval now | Does not go out: the state is refused with `tools`, and a run from the top follows the new rules |
| A write without an answer | Follows the [open call rules](#open-calls). After `unknown_write` the state stays good |
| A call that waits for a person | Goes out if it is approved, and otherwise waits on |

`Math.random()` goes on where it was. The clock never goes back, and it moves to the present with the first answer. Steps and calls that were used stay used, and each limit is the lower one of the old and the new host.

Who can read a state: the same version of hemobyte with the same `Intl` data, whatever the machine and the package. Every other build answers `engine`, and damaged bytes give `damaged`. The bytes start with a number that names the version, its instructions and its built-ins, and end with a hash.

**The hash finds damage, but no forgery.** Someone who can write a state can make the engine do anything that it can do in your process. Keep it where only the host can write, or sign it.

There is no state while a script runs, for a call whose tool gives a plain value, for a plan, for a run that has not yet repeated all writes that were made, or if a script shares memory with another thread.

## What tools and hosts have to do

| After a lost receipt | What hemobyte does | What the host or service must do |
|---|---|---|
| Plain write | Stops with `unknown_write` on the current record | Give the answer if known. Approve a retry only if the first request cannot still take effect and did not already do so |
| Keyed write or job | Retries with the same key, or waits for the recorded job | Remember the key even while the request is in flight. Make `wait` harmless to repeat |
| Session cell | Checks the record against the saved state on resume, not on a run from the top | Keep the latest record, state and decisions together per cell. Equal calls in different sessions can have the same decision id |
| Bare `Vm` | Loading leaves the promise pending. It does not call the tool again | Keep your own record and settle the promise with `deferred(old)` |

**Throw a `ToolError`, or answer with `hb_fail` or a rejection, only if nothing happened or a job has definitely failed.** A failed write can go out again, except for a job with a final answer. If a request timed out and the payment may have gone through, let another exception out, or do not answer in C; the call then stays open.

**Throw a `Pause` in npm or Python only if a call has done nothing and has no answer yet.** If the script needs the answer, the run ends as `paused`, and the call counts as not made. The next run sends it without asking the host.

A script that did not await the paused call can still finish. In C, call `hb_unsend` for each such call, and end the run if the script waits for it.

**Save who a run belongs to beside its checkpoint.** hemobyte compares the names, the order and the marks of tools. It cannot see that a tool now acts for another user or tenant.

**Keep the checkpoint where only the host can write.** Whoever edits it can forge answers and approvals. It holds every argument and answer of the run, so protect it like that data, and do not show it to the model.

**To survive a crash of your process, pass a `store`.** The host then owns the record. Without one the record is in memory, and a process that dies in the middle takes it along: a run from scratch then repeats the writes.

A store gets the text in pieces as the run goes on, and it has each call before the tool starts. Put the pieces together in their order and you have the checkpoint. This also keeps the record of a run that ended well, which hemobyte otherwise drops.

Give a payment its own key against doubles too, if the service has one. `Math.random()` repeats, so a key that the script makes stays the same.

## Limits

The record is outside of the script's memory. It does not count toward `memoryBytes`, and a script that runs out of memory still leaves its checkpoint.

`checkpointBytes` bounds the record, 8 MiB by default. A run that goes beyond that continues, but its record is dropped and no other run can start from it. The error then has a `warning` instead of a checkpoint.

A call that would wait for a person fails with `checkpoint_limit`, because nobody could go on after the approval. With a store, `checkpointBytes` does not apply.

A run from a checkpoint repeats the whole script. It needs the steps of all earlier work again, and repeated calls count toward the highest number of calls.

## The text format

A checkpoint has one JSON object per line. A run only appends lines, so a store never has to change what it has.

The first line has the `version`, the seed, the clock and the run UUID if supplied. An older record can get its UUID when it goes on. Another version is refused, not guessed.

`"keyed":true` on `call` or `sent` means that the tool got a key.

| `step` | Meaning |
|---|---|
| `start` | The first line of the first run. It and `run` have `"plan":true` if no write went out |
| `run` | Another run starts at the top, with the `decisions` of the host |
| `resume` | The same run goes on from its state, with the `decisions` of the host |
| `call` | The script calls a tool, and the tool starts |
| `queue`, `wait`, `plan` | The script calls a tool, but the tool has not started. After `wait` and `plan` a person has to agree first |
| `sent`, `queued` | A call has gone to the tool after all, or came back before the tool did anything |
| `job` | What `start` returned, before `wait` gets it |
| `answer` | What the tool said: `value`, `reason` or `error` |
| `repeat` | The script makes a call of an earlier run again. `instead` is another call that waited and now gets this answer |
| `given` | The moment at which the script gets a repeated or late answer |

`id` counts the calls through all runs. Treat the text as opaque if you can: `pending` lists the calls that need you.
