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

The private moderation page is available at `/admin`. It supports password-protected sign-in, All/Unread/Read filters, and Show/Hide controls. New wishes remain hidden from the public wishes section until approved with **Show**. Choosing either Show or Hide marks a wish as read.

The password is checked by the API server and is not included in the frontend bundle. Configure these values in the backend hosting provider's environment settings:

- `ADMIN_PASSWORD`: the admin password.
- `ADMIN_SESSION_SECRET`: a long random secret (at least 32 characters) used to sign short-lived admin sessions.
- `DATABASE_URL`: the PostgreSQL connection string.

For the GitHub Pages build, add a repository variable named `VITE_API_URL` containing the HTTPS base URL of the deployed API. The workflow sets `VITE_INVITATION_UID=arslan-wedding` for this invitation. The API database must already contain the matching invitation and the project's existing invitation/wishes schema.

Apply the wish moderation migration to the existing database before using the dashboard:

```bash
psql "$DATABASE_URL" -f src/server/db/migrations/002-add-wish-moderation.sql
```

The API server must be deployed separately from GitHub Pages. GitHub Pages hosts static files only; it cannot run the Hono API or connect directly to PostgreSQL. Use HTTPS for the API URL. Do not put `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, or database credentials in frontend variables or commit them to the repository.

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
