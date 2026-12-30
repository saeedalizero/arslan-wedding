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

## Wishes and Admin Dashboard (Supabase)

The wishes section and private `/admin` dashboard use Supabase directly. Guests can submit wishes, but new wishes stay hidden until the admin chooses **Show**. The dashboard has All, Read, and Unread filters plus Show/Hide moderation buttons.

Setup instructions for this invitation:

1. Create a Supabase project.
2. Open the Supabase SQL Editor. Copy `supabase/setup.sql` into it, replace `YOUR_ADMIN_EMAIL@example.com` with the admin account email you will use, then run the script.
3. In Supabase **Authentication → Users**, create one admin user with that exact email and your chosen password. Confirm the user if Supabase offers an auto-confirm option. Do not enable public sign-ups.
4. In Supabase **Project Settings → API Keys**, copy the **Project URL** and **Publishable key**. Never use a secret/service-role key in the browser.
5. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_SUPABASE_URL`: the Supabase Project URL.
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable key.
   - `VITE_SUPABASE_ADMIN_EMAIL`: the same admin email used in the SQL and Auth user.
6. Run **Actions → Build and deploy wedding invitation → Run workflow** on `main`.

The SQL script enables Row Level Security. Public visitors may submit new wishes and read only approved wishes. Only the admin Auth account can read hidden wishes or change their Read/Unread and Show/Hide state. Never publish a Supabase secret/service-role key.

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
