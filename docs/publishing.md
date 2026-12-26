# Publish hemobyte

[Publish packages](https://github.com/Mvrxel/hemobyte/actions/workflows/publish.yml) runs only on a new manual dispatch by `Mvrxel` on the upstream `main` branch. Start a new run instead of using **Re-run jobs**. Pushes, tags, pull requests and GitHub Releases never publish packages.

## Check the archives without publishing

Choose **Run workflow → main → preview** and leave the version blank. Download the `packages` artifact from that run and unzip it. The `.tgz` includes both WebAssembly modules. The Python wheel includes its own native library for Linux x86-64 with glibc 2.36+. The build tests clean installs before uploading either archive. Anyone who can read the public repository can download the artifacts for seven days.

To do the same locally, follow the [build prerequisites](quickstart.md#build-from-source), install `python3-venv`, then run `bash tools/packages.sh` from the root. The archives go in `build/packages/`. Pass `npm` or `pypi` to build just one. The script never publishes.

## Configure the publishers once

1. In [GitHub Environments](https://github.com/Mvrxel/hemobyte/settings/environments), create `pypi` and `npm`. For each, allow only the **branch** `main`, require `Mvrxel` as the only reviewer, allow self-review and disable administrator bypass. Check these protections before linking either registry. Protect the workflow and `main` from unreviewed edits if you grant others write access.
2. In [PyPI Publishing](https://pypi.org/manage/account/publishing/), add a pending GitHub publisher: project `hemobyte`, owner `Mvrxel`, repository `hemobyte`, workflow `publish.yml`, environment `pypi`. This does not reserve the name. The first successful PyPI run creates the project.
3. Just before the next npm release, open [npm package settings](https://www.npmjs.com/package/hemobyte/access) and add a [GitHub Actions trusted publisher](https://docs.npmjs.com/trusted-publishers/) for `Mvrxel`, `hemobyte`, `publish.yml`, environment `npm`. Allow `npm publish` so GitHub approval authorizes a direct upload. Leave `npm dist-tag` disabled. The first successful publish through this connection must happen within two days or the connection expires. Neither registry needs a token in GitHub secrets.

## Release a version

Both archives use the version in [wasm/package.json](../wasm/package.json). Update it together with the CLI version and [release notes](../CHANGELOG.md). Run [Check hemobyte](https://github.com/Mvrxel/hemobyte/actions/workflows/check.yml) manually on that commit before releasing.

Run **Publish packages** on `main`. Choose `both` for a new version or `npm` or `pypi` to release just one archive. Enter the exact version without `v`. For `0.1.0`, choose **`pypi` only** because npm already has that version.

After the build passes, open **Review deployments**, check the commit and archives, and approve the selected environments. This publishes the packages without another terminal login. Only the upload jobs can request short-lived credentials. Neither checks out the repository.

The `verify` job downloads each successful release from its public registry and compares it byte for byte with the tested archive. npm can take several minutes to serve a new version. The workflow retries downloads only. If a job fails, check each registry before starting a new run. Never repeat an upload that succeeded.
