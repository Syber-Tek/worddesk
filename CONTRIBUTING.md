# Contributing to WordDesk

Thanks for helping. WordDesk is used live during church services, so
correctness and stability matter more than speed.

## Ways to help

- **Report a bug** – open an issue with the bug report template: what happened,
  what you expected, steps to reproduce, your OS and the WordDesk version
  (Settings → About & Updates).
- **Request a feature** – use the feature request template and describe the
  problem, not only the solution.
- **Improve the docs** – the operator manual lives in [`docs/`](docs/README.md).
- **Translate or add content** – see [`bibles/README.txt`](bibles/README.txt)
  and the hymns folder rules.
- **Send code** – fork, branch, PR.

## Security issues

Do **not** open a public issue for a vulnerability – see
[SECURITY.md](SECURITY.md).

## Development setup

Requirements: **Node.js 22** (LTS) and npm.

```bash
git clone https://github.com/Syber-Tek/worddesk.git
cd worddesk
npm install
npm run dev      # app with hot reload
npm test         # test suite - must pass before a PR
```

There is no enforced linter yet (`npm run lint` is a placeholder), so match the
style of the files around your change.

## Pull requests

1. Branch from `main` – never commit directly to `main`.
2. Keep the change scoped: one fix or feature per PR.
3. Run `npm test` and, for UI changes, check the affected screens manually.
4. Describe *what* changed and *why*; attach a screenshot for visual changes.
5. Link the issue it closes, if any.

Commit messages follow the existing style: `feat:`, `fix:`, `chore:`, `docs:`,
`ci:`.

## Things not to commit

- Secrets, tokens or `.env` files.
- `out/`, `release/` build output.
- Bible, hymn or media content you do not have the rights to redistribute.

## Licensing of contributions

WordDesk is licensed under the
[GNU General Public License v3.0](LICENSE). By opening a pull request you agree
that your contribution is licensed under the same terms.
