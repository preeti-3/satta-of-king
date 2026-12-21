# Live results refresh

`/live-results` displays all games from https://satta-king-fast.com/ with a searchable yesterday/today table. Games are discovered on every sync, so new source games are included automatically. This feed does not alter the homepage, existing feeds, or admin market settings.

The importer stores one snapshot in `live_result_snapshots` in the site's `MONGODB_URI` database. It never writes to the Lucky or extra-games databases. Failed, malformed, substantially incomplete, or older responses do not replace the saved board. Numbers retain their original IST dates across midnight.

## Configure the deployed app

1. Set `MONGODB_URI` to the site's writable database.
2. Set `CRON_SECRET` to a separate long random secret in the deployment environment. Do not use the example value. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
3. Deploy the app with those variables.

## Configure cron-job.org

Create a job in https://console.cron-job.org/:

- Title: `Satta Of King live results`
- URL: `https://YOUR-DOMAIN/api/cron/sync-live-results`
- Schedule: every minute (all day; timezone Asia/Kolkata).
- Request method: `GET` (POST is also supported).
- Under advanced request headers: `Authorization: Bearer YOUR_CRON_SECRET`.
- Enable failure notifications and run a test execution.

Do not put the secret in the URL. A successful response returns `ok`, the discovered game count, the source update timestamp, and whether the snapshot was saved. An overlapping older job returns `saved: false`; errors return a non-2xx status for cron-job.org's monitoring.

The page reads the saved board and refreshes every 10 seconds while visible. The source is fetched once per cron execution, not for every visitor. Before the first successful sync, the page attempts a read from the public source; if it is unreachable, it shows the verified 118-game catalog with waiting placeholders. A saved board older than three minutes is marked delayed. If an upstream redesign changes the HTML format, the importer fails instead of saving guessed results.

The cron job and production environment must be configured in their respective accounts; adding the endpoint does not schedule a job automatically.
