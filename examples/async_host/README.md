# Run asynchronous host tools

From the workspace root:

```sh
blood run async_host.main
blood test examples/async_host/src/async_host_tests.blood
```

JavaScript calls `findAccount({member: 7})`, then passes the returned ID to `summarize({account: 42})`. Blood workers query a small in-memory order list. The test checks the entire trace:

```text
call findAccount(member=7)
guest ready
call summarize(account=42)
orders 2 total 39
call findAccount(member=99)
missing member 99
call findAccount(member=8)
cancelled: late reply ignored
```

1. `Host.call` copies an integer from the request, keeps the ticket and returns a Promise. Only the query goes to `fork`.
2. The VM owner pumps up to eight independent jobs before joining the worker, so `guest ready` runs before delivery.
3. The owner builds a JS object, settles the ticket and runs the resulting reactions.

This example allows one outstanding request at a time.

Member 99 rejects with `{member: 99}`, which JS catches. For member 8, `cancel_pending()` invalidates the ticket. The host still joins the worker and sees `TicketError.Stale` on delivery.

Neither JS handler runs. Reject a ticket instead if JS needs notification.
