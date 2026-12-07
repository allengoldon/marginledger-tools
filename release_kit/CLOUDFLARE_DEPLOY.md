# Cloudflare Pages `$0/month` Deployment Guide

`dist/` is a 100% static build with zero backend APIs and zero Node.js build dependencies.

## Option A: Direct Upload (2 Minutes)

1. Run `python3 -B scripts/build_site.py` to generate a fresh `dist/` directory.
2. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Direct Upload**.
3. Name the project (e.g. `marginledger-tools`), drag `dist/` into the uploader, and click **Deploy site**.
4. Confirm `_headers` is active (`connect-src 'none'`, `X-Content-Type-Options: nosniff`).

## Option B: GitHub Pages / GitHub Auto-Deploy

1. Push this directory to a dedicated repository, or copy `dist/` contents to the root of a `gh-pages` branch (`.nojekyll` is already included, and all internal links are relative).
2. If deploying under a custom domain or subpath, update `site.base_url` in `config/catalog.json` and re-run `python3 -B scripts/build_site.py` so `canonical`, `hreflang`, and `sitemap.xml` match the live origin.

## Post-Deploy Indexing

1. Submit `https://<your-domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
2. Prioritize indexing for `/de/tools/landed-cost-vat-duty/`, `/jp/tools/landed-cost-vat-duty/`, `/es/tools/marketplace-margin-roas/`, and `/tools/dimensional-weight-calculator/`.
