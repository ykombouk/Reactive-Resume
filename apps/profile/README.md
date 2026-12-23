# Profile

A static profile page and a printable CV, both generated from one file: [`src/data/resume.json`](src/data/resume.json).

- `/` is the profile page.
- `/cv/` is the A4 CV, rendered with the Reactive Resume template named in `metadata.template`.

## Update the content

Edit `resume.json`. It uses the Reactive Resume v4 format, so you can also import it into the app, edit it there and export it again. This repository is public: anything in the file is visible, including fields the page does not show.

`metadata.layout` sets which sections appear on each CV page.

## Commands

```sh
pnpm nx serve profile              # http://localhost:6174
pnpm vitest run apps/profile       # validate resume.json
pnpm nx build profile              # output in dist/apps/profile
```

## Publish

The `Deploy Profile` workflow publishes to GitHub Pages on each push to `main` that changes the profile. It needs **Settings > Pages > Source** set to **GitHub Actions**.
