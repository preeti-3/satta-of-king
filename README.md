# Satta of King

Next.js App Router site for published results and historical charts.

## Project structure

- `app/layout.tsx`: document, fonts, and default metadata.
- `app/(site)/layout.tsx`: shared public navigation and footer. The route group does not change public URLs.
- `app/(site)/`: home, live results, charts, and information pages.
- `app/robots.txt` and `app/sitemap.ts`: crawler rules and the sitemap of public pages and valid yearly archives. The sitemap uses the market catalog and current IST year; admin, API, and filter query URLs are omitted.
- `app/admin/` and `app/api/`: administration and server endpoints, outside the public layout.
- `components/`: shared UI, including `site-header`, `site-footer`, `footer-links`, and the information page renderer.
- `content/information-pages.ts`: typed About Us, Contact Us, Privacy Policy, and Disclaimer copy.
- `lib/`: data access, date formatting, metadata, and chart logic.
- `tests/`: result processing and date rollover tests.

## Dates and metadata

Use `{{date}}` for the current IST date and `{{year}}` for the current IST year in editable copy. `resolveLiveCopy` resolves these placeholders for page content and metadata. Public routes render on demand so dates are not frozen at build time.

`createPageMetadata` keeps page titles, descriptions, Open Graph, and Twitter metadata consistent. Home metadata also supports the configured social image and keywords. Previously saved result headings with a dated title are refreshed when read.

Historical chart years and the Privacy Policy's actual revision date remain fixed. Update the policy revision date when its content changes.

## Development and validation

```sh
npm install
npm run dev
npm run test:results
npm run typecheck
npm run build
```

After moving routes, regenerate Next.js route types before running TypeScript on its own:

```sh
npx next typegen
npx tsc --noEmit --incremental false
```

On Windows with PowerShell script restrictions, use `npm.cmd` and `npx.cmd`.
