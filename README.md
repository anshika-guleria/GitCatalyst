# GitCatalyst

GitCatalyst is a React + Vite dashboard with a standalone Express API, PostgreSQL, and Prisma.

## Requirements

- Node.js 20+
- PostgreSQL
- A GitHub OAuth App

## Run the demo

The UI can run without a database or GitHub OAuth setup. Open the dashboard and choose **Try Demo**, or select **Enter Demo Guest Mode** on the sign-in page, to view clearly labeled sample data. Live mode does not silently replace backend errors with sample data:

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite app runs on port 5173 and the Express API on port 4000.

The README card builder renders seven SVG widgets: **Overview Stats**, **Recent Activity**, **Public Activity Streak**, **Primary Languages**, **Top Repository**, **Profile Banner**, and **GitCatalyst Milestones**. Live cards use public GitHub profile data, the latest 100 updated non-fork public repositories, and the recent public events GitHub exposes. They do not include private contribution activity. Repository stars, language shares, and the top-repository selection only cover those fetched repositories. Activity and streak values only reflect events returned by GitHub; the streak is not GitHub's complete contribution streak. Milestones are GitCatalyst-defined thresholds, not GitHub awards.

The SVG designs use theme-aware scrapbook details—gingham and paper-speckle patterns, stitched frames, washi-tape accents, and small data-linked stickers—while keeping metrics readable and the output embeddable.

Each username's widget snapshot is cached in the API process for 15 minutes (up to 256 usernames), and SVG responses are cacheable for 5 minutes. A cache miss makes three GitHub requests; changing card themes or types reuses the same snapshot. The dashboard preview waits 350 ms after an option change before requesting another SVG. The sample-data toggle affects only its preview, not copied embed URLs. The Express API must be running to render SVGs.

Dashboard public insights include all-time merged public pull requests authored by the selected profile and that profile's open and closed public issues. These use GitHub's search API without requesting private-repository permissions and are cached in the API process for 15 minutes. Dashboard data is also cached in the API process for 15 minutes, with concurrent requests for the same username and token sharing one fetch. Both caches hold up to 256 entries. Detailed PR merge timing and coding-hour breakdowns are not shown as live metrics because the available public data does not provide complete history for them.

The API limits each client IP to 100 requests per 15 minutes, with a separate limit of 30 GitHub-data requests per minute and 3 uncached public-insights lookups per minute. Cached insights do not count against the strict lookup limit, and `/api/health` is exempt from the general limit. Responses include standard rate-limit headers and a `Retry-After` header when a limit is exceeded. Rate-limit counters and API caches are process-local; multi-instance deployments need a shared store such as Redis to enforce global limits and share cached data.

## Configure the live backend

Copy `.env.example` to `.env` and set:

- `DATABASE_URL` to your PostgreSQL connection string.
- `AUTH_SECRET` to a random secret of at least 32 characters.
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` from your OAuth App.
- `GITHUB_CALLBACK_URL` to `http://localhost:4000/api/auth/github/callback` for local development.
- `WEB_ORIGIN` to `http://localhost:5173` for local development.

Set the GitHub OAuth App homepage to `http://localhost:5173` and its authorization callback URL to the value of `GITHUB_CALLBACK_URL`.

Then start PostgreSQL and run:

```powershell
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The API health endpoint is `http://localhost:4000/api/health`. Vite proxies `/api` requests to the API during development.

## Production

Build the static frontend with `npm run build`. For the Express API on Render, create a **Web Service** from this GitHub repository using the repository root, build command `npm install && npm run prisma:generate && npm run prisma:deploy`, and start command `npm run start:api`. Set the API's `DATABASE_URL`, `AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL`, and `WEB_ORIGIN` in Render's environment settings. Set `GITHUB_TOKEN` to a GitHub personal access token to avoid unauthenticated GitHub API rate limits for widgets and dashboard requests. The API listens on Render's assigned `PORT`.

For a single Render **Docker Web Service** using the repository's `Dockerfile`, the Express server serves the built frontend and API on the same origin; leave `VITE_API_URL` unset and set `WEB_ORIGIN` to that service's public URL. If the frontend and API are deployed as separate services, set `VITE_API_URL` to the Render API's public origin in the frontend's build environment and set `WEB_ORIGIN` to the frontend's public URL in the API environment. Frontend environment variables are read at build time, so redeploy after changing `VITE_API_URL`.

Alternatively, deploy the frontend's `dist` directory to Vercel. For Vercel, `vercel.json` rewrites client-side routes to `index.html` so React Router pages can be opened or refreshed directly. Set `VITE_API_URL` to the Render API's public origin in Vercel at build time. Set the GitHub OAuth App homepage URL to the frontend URL and its authorization callback URL to the exact API `GITHUB_CALLBACK_URL`. Use HTTPS for both production origins.

## Prisma

- `npm run prisma:generate` generates the Prisma client.
- `npm run prisma:migrate` creates/applies a development migration.
- `npm run prisma:deploy` applies committed migrations in production.
