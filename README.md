# Southeast Asia MedTech Monthly Report

Public website:

https://market-insights.github.io/sea-medtech-monthly-report/

## Update the website

Edit the site source or replace `public/report-data.json`, then push the change
to the `main` branch. GitHub Actions automatically rebuilds and republishes the
website.

The `/customer-analysis/` route is a source-linked customer and competitor
dashboard. Its static assets are `public/customer-analysis/report.json` and
`public/customer-analysis/events.json`; the displayed report is labelled as a
draft until an editorially approved issue replaces it.

```bash
npm ci
NEXT_PUBLIC_BASE_PATH=/sea-medtech-monthly-report npm run build:pages
node --test tests/github-pages.test.mjs
```

The site is maintained in its own repository and does not change the separate
report library at https://market-insights.github.io/.
