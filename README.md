# Afif Zakwan · Portfolio

Static portfolio site, served by GitHub Pages from the `docs/` folder on `main`.

- Site: `docs/index.html`, `docs/style.css`
- Resume: `docs/resume/resume.pdf`

## Development

```bash
npm ci
npm run ci   # tests, HTML lint, formatting, rule-based review
```

## Workflow

1. Push a `feature/**` branch. CI opens a PR to `main`.
2. On the PR, three gates run: `test`, `quality` and `review`.
3. If all three pass, the `auto-merge` job squash-merges into `main`.

## GitHub Pages

Settings → Pages → Deploy from a branch → `main` / `/docs`.
