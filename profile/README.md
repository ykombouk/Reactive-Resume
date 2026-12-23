# Profile

A static profile page and a printable CV, both generated from [`resume.json`](resume.json).

- `/` is the profile page.
- `/cv/` is the A4 CV.

This folder has no dependencies and is not part of the pnpm workspace, so syncing the fork with Reactive Resume does not affect it.

## Update the content

Edit `resume.json`. It uses the Reactive Resume v4 JSON format, which the app can still import. This repository is public: anything in the file is visible, including fields the page does not show.

`metadata.layout` sets which sections appear on each CV page.

## Build

```sh
node profile/build.mjs    # output in profile/dist
```

## Publish

The `Deploy Profile` workflow publishes to GitHub Pages on each push to `main` that changes this folder. It needs **Settings > Pages > Source** set to **GitHub Actions**.
