# Vendored anti-slop

- Source: assets bundled with the `install-anti-slop` agent skill, copied on 2026-12-30.
- Source repository: unknown. The skill does not record it.
- Source commit: unknown.
- Installed path: `tools/oxlint/anti-slop/`, registered in `.oxlintrc.json`.
- Deviations: the `effect/` rules are not included, because this project does not use Effect.

Snapshot digest: `0cf349cd166067381b6e2dd849b7ba3e89a0866bd6e41e46f6bc7d74d6352f93`, computed in this directory with:

```sh
find . -type f ! -path ./UPSTREAM.md | LC_ALL=C sort | xargs sha256sum | sha256sum
```

The nested `vendor/eslint-stylistic/` directory keeps its own `LICENSE` and `UPSTREAM.md`.
