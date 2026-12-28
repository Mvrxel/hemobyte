# hemobyte.dev

Astro builds the landing page at `/` and Starlight builds the guides at `/docs/`. The demos run the engine in a browser worker with mock tools. Pagefind searches the static files. Neither needs a server-side runtime or an API key.

## Build and preview

Use the [repository toolchain](../docs/quickstart.md#build-from-source) and Node 26 with npm. From the repository root:

```sh
npm --prefix site ci
npm --prefix site run build
npm --prefix site run preview
```

Open the local URL Wrangler prints. Check that **Copy** copies exactly the visible setup instruction. When the agent fixes line 5, expect two script runs, four tool requests and one PR comment. Select **Compare a fresh run**: the same two runs should make eight requests and post two comments. **Back to checkpoint demo** should restore the four requests and one comment.

The automatic PR #42 demo should find two new failures, stop worker A and resume in B with one failure remaining. Expect two build reads in A and none in B. Scroll down to check the independent 1,000-test comparison, inspect a benchmark script and switch host examples.

At `/review/`, save and stop A, then approve the local preview in B. Expect two reads in A and one write in B. **Run again** resets the trace. **After fix** returns `[]` without approval. At `/lab/#comments`, select **Show plan**, **Approve comment** and **Fix and retry**. Comments should go from 0 to 1 and stay at 1. Search the docs for `checkpoint` and open a result.

The home page computes the CLI results from `public/benchmarks/0.2.0.json`. Follow `/benchmarks/` to reproduce the measurements with `public/benchmarks/measure.py` from the repository root. Keep every release’s data separate. The old `home/first-*.json` files are historical and do not feed this table.

`web/build.sh` compiles the page's WebAssembly module with a subset of locales and writes `build/page.wasm.gz`. After that, `npm --prefix site run dev` serves the Astro source and `npm --prefix site run render` rebuilds the static site without recompiling the engine. Rebuild the module after changing the engine or C host.

Edit the original Markdown files in the repository. [guides.mjs](guides.mjs) maps them to the sidebar and rewrites links. Restart the development server after editing a guide. The lab reads code samples and the [CLI download table](../README.md#download-the-cli) from the root README.

When publishing CLI binaries, update the release, archive and checksum links in the root README and the [verification example](../docs/quickstart.md#command-line). Check that `/#downloads` lists every archive and that each file matches the release's `SHA256SUMS`.

Astro serves the [project skills](../.agents/skills/) verbatim at `/skill.md`, `/code-mode.md`, `/checkpoints.md` and `/migrate.md`. Edit the corresponding `SKILL.md` and rebuild the site. The same files work with the skills CLI.

## Publish to Cloudflare

Build locally with the commands above. Cloudflare only serves `site/dist/`. The [Wrangler configuration](wrangler.jsonc) attaches `hemobyte.dev` as a [Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/). Cloudflare manages DNS and HTTPS. Use the account that owns the active zone and check for an existing Worker or conflicting DNS records before the first deploy.

```sh
npm --prefix site run deploy -- --dry-run
```

The dry run does not publish anything or check account access. To publish an approved build, sign in using `site/node_modules/.bin/wrangler login` and run `npm --prefix site run deploy`. Verify the landing page, `/docs/`, search and the PR demo over HTTPS. The GitHub checks never deploy.
