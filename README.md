# omp-rex-session-start

When [omp](https://github.com/can1357/oh-my-pi) runs in a [Rex](https://www.superlogical.com/rex) pane, this extension sends Rex's session-start text to the main agent. The text tells the agent that it runs in Rex, and which session and pane it is in. With this text, the agent can work with Rex on its own, for example to split its pane or read the output of another tab.

Rex gives Claude Code and Codex this text through their hooks. omp has no Rex hook, so this extension asks Rex for the same text.

## Install

```bash
omp plugin install npm:@webdavis/omp-rex-session-start
```

Restart omp after the install.

## Usage

You do not have to do anything. Inside a Rex pane, the main agent gets the text before its first reply. Subagents do not get the text. Outside Rex, the extension does nothing.

omp's status line shows the status of the extension. These are the default texts, which [Settings](#settings) can change:

| Status                | Meaning                                                  |
| --------------------- | -------------------------------------------------------- |
| `rex → 1st prompt`    | omp sends Rex's session-start text with the first prompt |
| `rex ✓ armed`         | The agent got Rex's session-start text                   |
| `rex ✗ timed out`     | Rex did not answer within a second                       |
| `rex ✗ rex not found` | omp could not find the `rex` command                     |
| `rex ✗ rex failed`    | Rex answered with an error or nothing                    |

`rex ✓ armed` clears itself after 5 minutes, or the time you set. A later success shows nothing. A failure shows again and stays until the next success, which shows `rex ✓ armed` again.

The first word has a muted color. The rest has your theme's success color after a send, and its error color after a failure. Where omp draws statuses in one color, the marks still tell the states apart.

A failure also shows a warning, once per session. The extension asks Rex again a minute later.

Run `/rex-session-start` to see the text that the extension sent to the agent, or the reason it sent no text. It also shows if agents can name sessions.

## Settings

| Setting          | Meaning                                             | Default            |
| ---------------- | --------------------------------------------------- | ------------------ |
| `waitingText`    | The status that shows until your first prompt       | `rex → 1st prompt` |
| `sentText`       | The status that shows after the agent gets the text | `rex ✓ armed`      |
| `failedText`     | The status that shows on a failure, then the reason | `rex ✗`            |
| `sentVisibleFor` | How long the sent status stays on screen            | `5m`               |

```bash
omp plugin config set @webdavis/omp-rex-session-start sentVisibleFor 2m
```

A change applies once you start a new session or restart omp. Write the time as a number and a unit: `30s`, `5m`, `2h` or `1d`. You can join units, as in `1h30m`. A number without a unit is minutes.

A time that omp cannot read this way, or that is not above zero, gives the default. So does a blank status text.

## Session names

Rex can ask agents to name their sessions. This extension follows the Rex app's "Let agents name sessions" setting, so omp agents name sessions only when Claude Code and Codex agents do.

## Limits

- The extension needs omp 19.3 or later.
- It reads the setting for session names from the Rex app's preferences on macOS. On other systems, or when the extension cannot read the setting, agents do not name sessions.
- The extension gets the text once per omp process. A restarted or resumed session asks Rex again.

## Develop

```bash
bun install                # installs the dependencies in package.json
bun test                   # runs all the tests
bun test test/unit         # runs the unit tests, which load nothing from omp
bun test test/integration  # runs the integration tests, which use a fake omp
bun test test/omp          # runs the tests that load omp, with the settings saved in test/fixtures
bun run typechecker        # runs the TypeScript type-checker on src/ and test/
bun run format             # formats the files with Prettier
bun run format:check       # checks the format and changes no file
bun run verify             # runs the CI checks: the tests, the type-checker and the format check
bun run workflows:check    # runs actionlint and zizmor on the GitHub Actions workflows
bun run scripts:check      # runs shellcheck and shfmt on the shell scripts
```

`workflows:check` needs `actionlint` and `zizmor`. They are separate programs, not dependencies. Install them:

```bash
brew install actionlint zizmor
```

`workflows:check` also needs a `gh` login. Then zizmor can do the audits that call the GitHub API, as CI does. Log in:

```bash
gh auth login
```

`scripts:check` needs `shellcheck` and `shfmt`. They are separate programs, not dependencies. Install them:

```bash
brew install shellcheck shfmt
```

## Versions

Every merge to `main` publishes a new version to npm. See [Releases](https://github.com/webdavis/omp-rex-session-start/releases) for
what changed in each one.

For automatic versioning, `git` commits must follow
[Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/) style. This means the `git` commit subject line
needs to be written in one of the following formats:

- `type: summary`
- `type(scope): summary`

The commit type sets the next version number. Here is a breakdown of the different commit types and their corresponding
version bumps:

| Commit            | Type                                                                                       | Raises           | Example            |
| ----------------- | ------------------------------------------------------------------------------------------ | ---------------- | ------------------ |
| A breaking change | Any type followed by `!`, such as `feat!`, or a `BREAKING CHANGE:` line in the commit body | The major number | `1.4.2` to `2.0.0` |
| A new feature     | `feat`                                                                                     | The minor number | `1.4.2` to `1.5.0` |
| Anything else     | `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`                 | The patch number | `1.4.2` to `1.4.3` |
