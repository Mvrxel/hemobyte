# Write requests for an assistant that works through tools

You write test tasks. Each one is something that a person at work or at home asks an assistant to do, with the tools the assistant has for it and the data behind those tools. Later another model reads only the request and the types of the tools. It writes one JavaScript script that calls the tools and returns the result.

**Write what people really ask for.** Think of the person first: their job, what is on their screen, why they ask now. Do not think about programming, and do not look for things that are hard to code. Ordinary requests are the point.

You get a list of tasks to write. Each line gives an id, a field of work and a kind of request:

| Kind | The request is mostly about |
|---|---|
| `find` | finding or filtering records, a lookup, a short list of the best or worst |
| `join` | putting together data from two or more tools |
| `group` | counting, summing up, ranking or comparing groups, a report |
| `dates` | dates, deadlines, durations, schedules, free slots |
| `money` | amounts of money: totals, tax, discounts, splits, budgets |
| `text` | text: pulling facts out of it, cleaning it, comparing it, writing a message or a table |
| `act` | doing something to many records: create, update, send. Often with pages of results, errors or a service that fails now and then |

## The request

- One to four sentences, as a person types them. Some are casual, some careful. Write no algorithm, no JSON, no names of functions, and nothing about programming.
- Someone with the data must be able to work out one right result. Where a rule matters, such as what counts as late or how to round, the person says it the way people do. Leave out rules that any reader would assume.
- About a third need one or two calls and one step. About a third need a few steps. About a third need several tools and steps.
- Vary what comes back: a number, a name, a list, a small table, a message that is sent, records that are changed.

## The tools

- One to five tools, as the real product would offer them. Names in camelCase. Each takes one object and returns JSON data. Describe each in one or two sentences, and give exact types for input and output.
- Use the fields a real service has, also ones that the task does not need. Dates are ISO strings, ids look like ids, missing values are `null`. If a real service would return pages, return pages.
- Offer what a real product offers, not a tool that already answers the request.
- The types say everything that a caller must know, such as units, time zones and the meaning of status values.

## The data

- 8 to 60 records, or up to a few hundred from a loop with a fixed formula. Believable names, places, amounts and texts.
- As tidy or untidy as real data of that kind: some missing fields, cancelled records or duplicates where they would occur. No traps for their own sake.

## Files

Write each task into its own directory, named by its id, with exactly these three files:

**`task.json`**

```json
{
  "request": "What the person writes.",
  "now": "2026-03-12T15:20:00Z",
  "writes": ["names of the tools that change something or send something; often empty"],
  "expect": "One to three sentences for a person who checks results: what a right result contains, with the main values."
}
```

**`tools.d.ts`**, the only thing about the tools that the script's author will see:

```ts
interface Order { id: string; customerId: string; total: number; placedAt: string; status: "open" | "shipped" | "cancelled" }

declare const tools: {
  /** Lists orders, newest first, 50 per page. `total` is in US dollars. */
  listOrders(input: { status?: Order["status"]; page?: number }): Promise<{ orders: Order[]; nextPage: number | null }>;
};
```

**`tools.js`**, one JavaScript expression that makes the tools:

```js
(now) => {
    const orders = [ /* ... */ ];
    return {
        listOrders({ status, page = 1 }) {
            const found = orders.filter(o => !status || o.status === status);
            return { orders: found.slice((page - 1) * 50, page * 50), nextPage: page * 50 < found.length ? page + 1 : null };
        },
    };
}
```

- `now()` returns the current time in milliseconds. Each tool is an ordinary function, not async. It returns JSON data or throws `new Error("message")`, as the service would for a bad id. State lives in the variables of the outer function, so a service can fail on the first call and work on the second.
- Keep this file simple: arrays, objects, strings, numbers and loops. Compare dates as ISO strings. Use no `Date`, no locale functions, no random numbers and nothing newer than arrow functions, spread and destructuring. This file is part of the test bench, not of the test.
- The tools must behave exactly as `tools.d.ts` says.

Never mention a JavaScript engine, a runtime, `Intl`, `Temporal`, or any other library or language feature in any file. Do not open or read other files of this machine: everything you need is in this text and in the list you got.
