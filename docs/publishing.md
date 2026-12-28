# Publish hemobyte

[Release CLI binaries](https://github.com/Mvrxel/hemobyte/actions/workflows/binaries.yml) publishes GitHub Releases, and [Publish packages](https://github.com/Mvrxel/hemobyte/actions/workflows/publish.yml) npm and PyPI.

Both require a new manual run by `Mvrxel` on the upstream `main` branch. Use **Run workflow**, not **Re-run jobs**. Pushes, tags and pull requests never publish anything.

## Release the CLI on GitHub

For a dry run, choose **Release CLI binaries → Run workflow → main → preview** and leave the version blank. Within seven days, download the `binaries` artifact: four `.tar.gz` archives and `SHA256SUMS`. Preview works even for an existing version and creates no tag or release.

1. Update the version in [wasm/package.json](../wasm/package.json), [the CLI](../cli/src/shell.blood) and the [release notes](../CHANGELOG.md) together. Get the changes onto `main`.
2. Choose **publish**, enter the exact version without `v`, and start the workflow. **This is the approval to publish.** The workflow builds fresh archives, tests them and runs the full [Check hemobyte](https://github.com/Mvrxel/hemobyte/actions/workflows/check.yml) suite on the same commit. Only the final job has write access, and no personal token is needed.
3. The workflow creates a new `vX.Y.Z` tag and a [GitHub pre-release](https://github.com/Mvrxel/hemobyte/releases). It then downloads each file anonymously and compares it with the tested copy.
4. After verification, [update the download links and deploy the site](../site/README.md#publish-to-cloudflare) separately. The CLI workflow does not change `main`, npm, PyPI or Cloudflare.

The Mac job checks the signature, minimum OS and CLI behavior on Apple silicon; the binary is signed locally, not notarized by Apple. The Debian job runs the CLI suite against the extracted Linux x64, ARM64 (QEMU) and [profile-guided JIT](release.md) builds. All archives include the licenses.

- If `main` moves during the build, start a new run.
- If publication fails, inspect the [tags](https://github.com/Mvrxel/hemobyte/tags) and [releases](https://github.com/Mvrxel/hemobyte/releases) first. A failed upload can leave a tag or draft, and the workflow never replaces either.
- If only the final download check failed, compare the public files with the `binaries` artifact instead of publishing again.

## Check the npm and Python archives without publishing

Choose **Publish packages → Run workflow → main → preview** and leave the version blank. Download the `packages` artifact from that run and unzip it. Anyone who can read the public repository can download the artifacts for seven days.

The `.tgz` includes all three WebAssembly modules, and the Python wheel its own native library for Linux x86-64 with glibc 2.36+. The build tests clean installs before uploading either archive.

To do the same locally, follow the [build prerequisites](quickstart.md#build-from-source), install `python3-venv`, then run `bash tools/packages.sh` from the root. The archives go in `build/packages/`. Pass `npm` or `pypi` to build just one; the script never publishes.

## Configure the publishers once

1. In [GitHub Environments](https://github.com/Mvrxel/hemobyte/settings/environments), create `pypi` and `npm`. For each, allow only the **branch** `main`, require `Mvrxel` as the only reviewer, allow self-review and disable administrator bypass. **Check these protections before linking either registry.** Protect the workflow and `main` from unreviewed edits if you grant others write access.
2. In [PyPI Publishing](https://pypi.org/manage/account/publishing/), add a pending GitHub publisher: project `hemobyte`, owner `Mvrxel`, repository `hemobyte`, workflow `publish.yml`, environment `pypi`. This does not reserve the name; the first successful PyPI run creates the project.
3. Just before the next npm release, open [npm package settings](https://www.npmjs.com/package/hemobyte/access) and add a [GitHub Actions trusted publisher](https://docs.npmjs.com/trusted-publishers/) for `Mvrxel`, `hemobyte`, `publish.yml`, environment `npm`. Allow `npm publish` so GitHub approval authorizes a direct upload, and leave `npm dist-tag` disabled. The first successful publish through this connection must happen within two days or the connection expires.

Neither registry needs a token in GitHub secrets.

## Release to npm and PyPI

1. Both archives use the version in [wasm/package.json](../wasm/package.json); update it with the CLI version and [release notes](../CHANGELOG.md).
2. If the CLI workflow hasn't already run the full checks on that commit, run [Check hemobyte](https://github.com/Mvrxel/hemobyte/actions/workflows/check.yml) manually.
3. Run **Publish packages** on `main`. Choose `both` for a new version, or `npm` or `pypi` to release just one archive. Enter the exact version without `v`. Both registries already have `0.1.0`.
4. After the build passes, open **Review deployments**, check the commit and archives, and approve the selected environments. This publishes the packages without another terminal login.
5. The `verify` job downloads each successful release from its public registry and compares it byte for byte with the tested archive. npm can take several minutes to serve a new version, and the workflow retries downloads only.

Only the upload jobs can request short-lived credentials, and neither checks out the repository.

**If a job fails, check each registry before starting a new run. Never repeat an upload that succeeded.**
