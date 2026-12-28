# Contributing to hemobyte

**We're accepting bug fixes only during the preview.** A fix restores something that's meant to work. A new tool, option, API or platform is a feature, even if the patch is tiny.

Please hold off on feature requests and feature PRs for now.

## Show us what broke

Search [existing reports](https://github.com/Mvrxel/hemobyte/issues) first. If yours is new, [report a bug](https://github.com/Mvrxel/hemobyte/issues/new?template=bug.yml) with the smallest script and host setup that reproduce it. Say what you expected, what happened and which build you ran.

A failing example is useful even without a patch. Use invented inputs. Leave out credentials, customer data, checkpoints and saved sessions; a record can include every tool argument and reply.

## Send one fix

1. Start from `main` and follow the [build instructions](docs/quickstart.md).
2. Add a regression case to the closest existing suite. Show that it fails before the change and passes afterward. For a broken documentation example, include the command and corrected output instead.
3. Keep the patch focused. Leave unrelated formatting, refactors and dependency updates for another time.
4. Link the report or include the reproduction in the PR. Explain the cause, what changed for the caller and which checks you ran. Mention anything you couldn't test.

Run the checks for what you changed:

| Change | Checks |
| --- | --- |
| Engine | `blood test --release` |
| C or Python host | The [C and Python checks](examples/c_host/README.md) |
| Node or workerd host | The [Node and workerd checks](wasm/README.md#build-and-test) |
| CLI | Build the shell, run `tools/references.sh`, then `python3 -m unittest discover -s tests/cli` |
