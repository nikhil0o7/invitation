# Publish the invitation on Vercel

The invitation can have a free address such as **rishi-weds-nikhil.vercel.app**, subject to availability. Your GitHub username does not need to appear in the URL. This is an example, not a reserved or deployed address.

Vercel hosts the invitation; GitHub can still store the source code. RSVPs continue to open the existing Google Form and save to its linked Google Sheet. No RSVP migration is needed.

## 1. Push your latest files to GitHub

From the project folder, review your changes, then commit and push them using your normal Git workflow. Include **public/**, **vercel.json**, **README.md**, and **docs/VERCEL.md**. Keep `.env` and `google-apps-script/Code.private.gs` private; they are not needed by Vercel.

If you use GitHub Desktop, review the changed files, commit them, and click **Push origin**. Use the repository's production branch (previously `master`).

## 2. Import the repository

1. Go to [vercel.com](https://vercel.com/) and sign up or log in using GitHub.
2. Choose the **Hobby** plan for this personal invitation.
3. Click **Add New → Project**.
4. Connect GitHub if prompted, allow access to the invitation repository, and click **Import** next to it.
5. Set **Project Name** to `rishi-weds-nikhil` (or another couple-only name).
6. Use these settings:

| Setting | Value |
| --- | --- |
| Framework Preset | Other |
| Root Directory | Repository root; leave the default |
| Build Command | Empty; no build step |
| Output Directory | `public` |
| Install Command | Empty; no dependencies to install |
| Environment Variables | None |

The included `vercel.json` sets the framework, build, install, and output settings. Do not use `npm start`, `npm run dev`, or `server.mjs` as a deployment command. This deployment serves the static files directly.

7. Click **Deploy** and wait for the deployment to finish.

## 3. Choose the shareable address

1. Open the Vercel project's **Settings → Domains**.
2. Look for the assigned production `.vercel.app` address. Use that address instead of a preview URL containing your account or branch name.
3. If necessary, use the domain's **Edit** action to choose a couple-only `.vercel.app` address, such as `rishi-weds-nikhil.vercel.app`. Availability determines which names you can use; use the exact address Vercel confirms.
4. If your first choice is unavailable, try `rishitha-and-nikhil`, `rishitha-weds-nikhil`, or `rishitha-nikhil-2026`.

The `vercel.app` address is provided with hosting; you do not need to purchase a domain. An address ending only in `.com`, such as `rishiwedsnikhil.com`, requires a separately registered domain.

## 4. Check before sharing

Open the production address in a private/incognito window while logged out of Vercel. It should open without asking guests to log in. If it does not, review **Settings → Deployment Protection** and ensure the production invitation is publicly accessible.

Check the opening animation, date reveal, all seven event tiles, maps, and RSVP on a phone and laptop. Submit a test through Google Forms and confirm the response arrives in the linked Sheet.

Share the production `.vercel.app` address with the couple. Your computer does not need to stay running.

## Later edits

Edit the site locally, commit, and push to the configured production branch. Vercel automatically redeploys the connected repository. Check **Settings → Environments → Production** if you need to verify the production branch is `master`.

GitHub Pages is optional. After the Vercel site works, you can disable **Deploy invitation to GitHub Pages** from GitHub's Actions tab and unpublish the old Pages site in **Settings → Pages** if desired. Keep the repository for Vercel's automatic updates.

## Troubleshooting

- **404 at the homepage:** keep Root Directory at the repository root and Output Directory at `public`; confirm `public/index.html` is committed.
- **Old content:** verify your latest commit was pushed and the production deployment succeeded.
- **Account name in the URL:** copy the production domain from Settings → Domains, rather than a generated preview URL.
- **RSVP:** keep the existing published Google Form link in `public/config.js`. No Vercel secrets or backend setup are needed.

References: [Vercel Git deployments](https://vercel.com/docs/git), [static build settings](https://vercel.com/docs/builds/configure-a-build), [project configuration](https://vercel.com/docs/project-configuration/vercel-json), and [Hobby plan](https://vercel.com/docs/plans/hobby).
