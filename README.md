# Wedding Invitation Website

A customizable, responsive wedding invitation website built with React and Vite. Fork this repository to create your own invitation, customize its content and appearance, and deploy it as a static website.

## Features

- Responsive invitation cover and wedding landing page
- Event schedule with venue details and map links
- Countdown timer
- Background music with playback controls
- Wishes and prayers section
- Contact section with tap-to-call links
- Customizable fonts, colors, and component styles
- Optional API backend for invitation and wishes functionality
- GitHub Actions workflow for automatic GitHub Pages deployment

## Tech Stack

- React 19
- Vite
- Tailwind CSS
- Motion
- Lucide React
- Hono API (optional backend)
- PostgreSQL (optional backend)

## Fork and Set Up

1. Click **Fork** at the top of this repository.
2. Clone your fork:

   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   cd YOUR-REPOSITORY
   ```

3. Install dependencies:

   ```bash
   npm install --force --legacy-peer-deps --ignore-scripts
   ```

4. Start the frontend development server:

   ```bash
   npm run dev:client
   ```

5. Open the local URL printed by Vite in your terminal.

For the full-stack development command (`npm run dev`), install [Bun](https://bun.sh/) as well. The backend also requires a configured PostgreSQL database.

## Customize Your Invitation

Most invitation content can be changed without editing the React components.

| File | Purpose |
|---|---|
| `src/config/config.js` | Names, invitation text, dates, event schedule, venues, map URLs, contacts, and audio settings |
| `src/config/colors.json` | Brand colors and semantic color tokens |
| `src/config/typography.json` | Google Fonts and typography settings |
| `src/config/components.json` | Shared button, card, input, navigation, and modal styles |
| `public/` | Favicon, audio, and other static assets |
| `src/locales/` | Interface translations |

Update the data in `src/config/config.js` with your own invitation details. Replace or remove any sample content and assets that you do not need.

## Optional API Backend

The website can run as a static invitation using the local configuration. API-backed features such as storing and retrieving guest wishes require the Hono backend and a PostgreSQL database.

Start by copying the example environment file:

```bash
cp .env.example .env
```

Configure the values for your environment:

- `VITE_API_URL`: URL of your deployed or locally running API.
- `DATABASE_URL`: PostgreSQL connection string used by the backend.
- `PORT`: Backend server port (defaults to `3000`).

Do not commit your real `.env` file or database credentials. Keep secrets in your hosting provider's environment-variable settings.

## Admin Wishes Dashboard

The private moderation page is available at \`/admin\`. It supports password-protected sign-in, All/Unread/Read filters, and Show/Hide controls. New wishes remain hidden from the public wishes section until approved with **Show**. Choosing either Show or Hide marks a wish as read.

### 1. Create the database

Create a free PostgreSQL project on [Neon](https://neon.com/). Copy its connection string from the **Connect** dialog. Use the pooled connection string if Neon offers that option.

Open Neon's **SQL Editor** and run these repository SQL files in this exact order:

1. \`src/server/db/migrations/000-initial-wishes-schema.sql\`
2. \`src/server/db/migrations/001-add-unique-wish-constraint.sql\`
3. \`src/server/db/migrations/002-add-wish-moderation.sql\`

The first migration creates the tables and adds the \`arslan-wedding\` invitation record. The later migrations add the one-wish-per-guest rule and moderation fields.

### 2. Deploy the API on Render

1. Create a [Render](https://render.com/) account and choose **New → Web Service**.
2. Connect this GitHub repository, select the \`main\` branch, and choose **Docker** as the runtime.
3. The repository Dockerfile starts the API server. Set the health check path to \`/health\`.
4. In **Environment**, add these variables:
   - \`DATABASE_URL\`: the connection string copied from Neon.
   - \`ADMIN_PASSWORD\`: the admin password you want to use.
   - \`ADMIN_SESSION_SECRET\`: a private random value at least 32 characters long. Do not reuse the admin password.
5. Deploy the service. Open \`https://YOUR-SERVICE.onrender.com/health\`; it should return a JSON success response. Copy the service's HTTPS base URL.

### 3. Connect GitHub Pages to the API

1. Open this GitHub repository's **Settings → Secrets and variables → Actions → Variables**.
2. Create a repository variable named \`VITE_API_URL\`.
3. Set its value to the Render HTTPS base URL, without a trailing slash. This URL is public configuration, not a secret.
4. Open **Actions → Build and deploy wedding invitation → Run workflow** and run it on \`main\`, or push a new commit.

The GitHub Pages build will include the API URL and the fixed invitation ID \`arslan-wedding\`. Open \`/admin\` on the live site to sign in. The password and database connection string must stay only in Render's backend environment settings, never in GitHub Actions variables or frontend code.

Render's free web services spin down after 15 minutes without traffic and can take about a minute to start again. Neon Free also suspends inactive compute after 5 minutes, so the first request can be slower. These free tiers are suitable for trying out a personal project, but are not guaranteed always-on production hosting.

## Build for Production

Create an optimized static build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The generated website is placed in the `dist/` directory.

## Deploy to GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`.

1. Open your fork's **Settings → Pages**.
2. Set **Build and deployment** source to **GitHub Actions**.
3. Keep the deployment branch set to `main`, or update the workflow if you use a different branch.
4. Push your changes to `main`. The workflow builds and deploys the website automatically.

The workflow configures the Vite base path for the repository name, so project-site URLs work when the repository is hosted under GitHub Pages.

## License

This project is provided under the [Apache License 2.0](LICENSE).
