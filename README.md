# Epicserve

[epicserve.com](https://epicserve.com/) is the company site and technical writing archive. It builds static HTML with Astro, TypeScript and Bun. Product signups, payments, support and apps live on the product sites.

## Development

Use Node 26 and Bun 1.5.0 to match CI.

```sh
bun install
bun run dev       # Local development with hot reload
bun run check     # Astro and TypeScript diagnostics
bun run build     # Generate dist/ and test the published URLs, feeds and sitemap
bun run preview   # Serve the production build locally
```

## Editing the site

- Update the company details in `src/site.ts`. Keep `name` as the public brand. Set `legalName` when the exact registered name is confirmed.
- Add products to the `products` array in that file. Each entry needs a name, description, public URL, light and dark logos, an illustration and two background colors. Store the assets under `public/` and use root-relative paths. The landscape illustration is decorative. The Pager Hound logos and Max come from the oncall brand guide.
- The homepage and About page are in `src/pages/`. The shared palette and typography are in `src/styles/global.css`.

## Writing

Add a Markdown file to `src/writing/` named `YYYY-MM-DD-short-title.md` with frontmatter like this.

```yaml
---
title: "A short title"
date: 2027-01-01
kind: post
draft: true
---
```

Use `kind: til` for a Today I Learned note. Remove `draft: true` to publish. Draft sources are still visible in the public repository. Keep private material out of the repo.

The filename sets the date and slug in the URL. An article defaults to `/writing/YYYY/MM/DD/short-title.html`. The optional `section` field keeps older paths such as `django/node/docker`. Notes live at `/til/YYYY/MM/DD/short-title/`. Keep published filenames and sections stable. The combined archive, note index and both Atom feeds update during the build.

## Publishing

GitHub Pages uses **GitHub Actions** as its source. Pull requests run checks and build the site. Pushes to `main` also deploy the tested `dist/` artifact. The Pages workflow can be run manually on `main` to republish. GitHub's Pages settings hold the custom domain `epicserve.com` with HTTPS enforced. The root CNAME file records the domain for the legacy branch setup.

For a routine rollback, revert the faulty change on main and let the workflow publish again. The last Jekyll revision is `c010ecc`. If restoring that site, restore its files before switching Pages back to publishing from the root of main, and retain the custom domain and HTTPS settings.

## Contact

The form posts to the Cloudflare Worker at `https://contact.epicserve.com/`. Its source and domain are managed in the private epicserve-ops repository. Keep the destination in the Worker secret. The Worker only accepts the production origin, so mock the endpoint when testing the form locally. The form needs JavaScript for its Cloudflare Turnstile check. `bun run dev` uses Cloudflare's test key, which always passes. The real sitekey is `turnstileSitekey` in `src/site.ts`, and the build's tests fail without it.
