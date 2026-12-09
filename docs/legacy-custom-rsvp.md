# Archived: previous custom RSVP and hosting setup

**This guide describes the old Apps Script backend.** The current invitation uses Google Forms and can be hosted directly on GitHub Pages. Follow [GITHUB-PAGES.md](GITHUB-PAGES.md) for the current publishing steps and the [main README](../README.md) for the current RSVP setup.

A mobile-first, illustrated Indian wedding invitation with scroll reveals, gentle pavilion parallax, a Seattle-time countdown, event maps, and a Google Sheets RSVP integration. Vanilla HTML/CSS/JavaScript and a dependency-free Node server; no build step.

## Run locally

Install Node.js 20 or newer, then run:

```sh
npm run dev
```

Open the URL printed in your terminal (normally http://localhost:3000). If port 3000 is occupied, the development command automatically tries the next available port. An explicit `PORT` or the production command `npm start` keeps its requested port and prints a clear error on conflict. Run `npm test` for backend validation checks.

## Personalize everything

Edit **`public/config.js`**. This is the central invitation configuration: names, wedding date, timezone, text, events, venue addresses, dress notes, travel information, RSVP deadline, and party size. The invitation uses Rishitha and Nikhil throughout; `groomFullName` and `brideFullName` retain Rishitha Vanamala and Nikhil Srirangam for formal references and page metadata.

The supplied dates are December 16 (Mehendi), December 17 (Pellikuthuru), and December 18 (Wedding), 2026, in the Seattle area. Mehendi and Pellikuthuru are at 20516 80th Avenue West, Edmonds, WA 98026. The wedding is at The Grandeur Banquet Hall, 19400 Bothell Everett Hwy, Bothell, WA 98012. Event timings are pending. Dress notes and the November 25 RSVP deadline are editable draft suggestions. Each event may supply a `mapsUrl` to use an exact Google Maps link instead of the generated address search.

For each event, enter a real `address` and `venue` to activate its specific Google Maps destination. Until then, the map button explicitly opens Seattle. `time` is the human-readable schedule; `startTime` is a flag for whether a schedule is confirmed (e.g. `10:00`). The countdown targets midnight on the wedding date in `timeZone`, not an invented ceremony time.

## Connect RSVP to your private Google Sheet

The guest form submits to the Node backend, which signs the request and sends it to Google Apps Script. Success appears only after Google confirms the matching confirmation ID. The spreadsheet remains private and no guest data is stored on this app's disk.

### One-time Google setup

Quick checklist for the remaining Google authorization and deployment:

1. Create a project in [Google Apps Script](https://script.google.com/home/start).
2. Paste the contents of [`google-apps-script/Code.private.gs`](google-apps-script/Code.private.gs) into the editor, save, and run **setup**.
3. Authorize it, then deploy as **Web app → Execute as: Me → Who has access: Anyone**.
4. Copy the deployment URL ending in **`/exec`**. Send that URL to Codex to connect and verify the live flow, or follow the local connection commands below.

The generated script contains a private signing key. Do not share the script, `.env`, or that key. Keep the Google spreadsheet's sharing set to **Restricted**.

Full instructions, including preparation on a fresh checkout and local verification:

1. Run `npm run setup:rsvp`. Press Enter at the URL prompt if you have not deployed yet. This creates **`google-apps-script/Code.private.gs`**, personalized from `public/config.js`, and a matching secret in **`.env`**. Both private files are ignored by Git. Preparation has already been run in this checkout.
2. Open [Google Apps Script](https://script.google.com/home/start), create a **new standalone project**, and replace the editor's `Code.gs` contents with the entire local **`Code.private.gs`**. Save. Do not paste the template `Code.gs`: it deliberately contains no signing key.
3. For explicit permission scopes, open Project Settings, enable **Show appsscript.json manifest file**, and replace that file with the supplied `google-apps-script/appsscript.json`. The script uses only the Google Sheets scope.
4. Select **setup** in the function dropdown and click **Run**. Complete Google's authorization yourself. It creates **Rishitha & Nikhil — Wedding RSVPs** in your account. Its private URL appears in the execution log. Running setup again reuses the same spreadsheet.
5. Choose **Deploy → New deployment → Web app**. Set **Execute as: Me**, **Who has access: Anyone**, and deploy. The web endpoint is reachable by visitors, but writes require the server's signature. The spreadsheet itself must stay **Restricted**. Some Workspace accounts prohibit anonymous web apps.
6. Copy the deployment URL ending in **`/exec`**. Run `npm run setup:rsvp` again and paste it at the prompt, or send the URL in chat so it can be wired into this checkout. This reuses the existing signing key.
7. Restart `npm run dev`, then run **`npm run check:rsvp`**. This performs a signed readiness check against Google without adding a guest. Finally submit a test through the page and check the response in the Sheet.

Google authorization and deployment require your Google account. Code tests use an in-memory Google service substitute; they do not establish that a live Google deployment is connected.

### What the Sheet contains

- **RSVPs:** the latest confirmation for each household email address, including name, email, and party size. Every new submission means attending.
- **History:** every distinct submission, with confirmation ID and timestamp. Safe retries do not add another row.
- **Summary:** current household and guest totals. The simplified form confirms the wedding only (`rsvp.confirmationEvent` in `public/config.js`); attendance at Mehendi and Pellikuthuru is not collected.

The form collects only **name, email, and party size (including the person submitting)**. It has no decline question, event selection, dietary preference, or note. The existing Google script and Sheet columns remain compatible: the server supplies attendance as Yes, the wedding event, and blank dietary/note values. No Google redeployment is required for this form simplification. Old rows and history remain unchanged.

Guests can update their response after sending or return with the same email. This is a simple household RSVP, not email-verified identity. Use one email per household. If someone changes their email, review the old entry manually; the app cannot know it is the same household. Keep the history tab intact because the other tabs are rebuilt from it.

The frontend locks fields during submission and retains only a request ID and payload digest in session storage for safe retries after a refresh. Without HTTPS (e.g. a phone testing a LAN IP), retries remain in memory instead. Guest data is not written to browser storage. If Google is not configured or cannot be reached, the form gives an explicit error and does not claim success.

Requests use timestamped HMAC-SHA256 signatures; the key is never sent to a visitor. Apps Script validates guests and event IDs, serializes writes, escapes spreadsheet formulas, and rebuilds current totals from history. A short per-IP submission limit helps with accidental floods. If hosting behind a proxy, that limit may apply to multiple guests together. For an invitation this is lightweight protection, not a full public anti-spam system.

When changing event IDs, event names, maximum party size, or timezone, rerun `npm run setup:rsvp` and update the Google code deployment to a **new version**. Keep the same signing key. To change the event structure after collecting real responses, migrate the existing sheet columns first; historical columns use the configured event order.

See Google's [web app deployment guide](https://developers.google.com/apps-script/guides/web), [Content Service documentation](https://developers.google.com/apps-script/guides/content), and [Utilities signing API](https://developers.google.com/apps-script/reference/utilities/utilities).

## Deploy from GitHub and host the invitation

**Use GitHub for the source code and Render to host the complete website.** This keeps the invitation and RSVP API on the same domain and works with the existing Google Sheets connection.

**GitHub Pages alone cannot run this project’s RSVP backend.** Pages hosts static HTML, CSS, and JavaScript; it cannot execute `server.mjs` or keep the signing key on a server. The current site also uses root-relative asset URLs, so publishing it unchanged at `nchalla5.github.io/Invitation/` would break asset paths. Do not enable Pages expecting a working RSVP. A GitHub Pages frontend would require a separate backend, cross-origin request handling, and asset-path changes; those changes are not part of this deployment guide. See [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

### 1. Push the project to your GitHub repository

The existing remote is [nchalla5/Invitation](https://github.com/nchalla5/Invitation). Run these commands from the `Invitation` project folder:

```powershell
git status
git remote -v
git branch --show-current
```

Keep **`.env`** and **`google-apps-script/Code.private.gs`** private. They are already listed in `.gitignore`. Check that neither is tracked:

```powershell
git ls-files -- .env google-apps-script/Code.private.gs
```

That command should print nothing. If it prints either filename, stop before pushing and remove the private file from Git tracking; if a signing key was already pushed, replace it in both the server environment and the deployed Apps Script.

Stage and review the project, then commit and push:

```powershell
git add .gitignore .env.example README.md package.json server.mjs public lib scripts test google-apps-script
git diff --cached --stat
git commit -m "Prepare wedding invitation for hosting"
git push origin HEAD
```

These commands push your current branch. If GitHub asks you to sign in, complete its normal authentication flow. If Git reports that there is nothing to commit, skip the commit command. No need to recreate the existing repository or change its remote. Note the branch name from `git branch --show-current`; select that same branch in Render.

The repository contains the invitation’s event addresses and names. A private GitHub repository keeps the source private; the deployed invitation URL will still be accessible to anyone you share it with.

### 2. Create the hosting service in Render

1. Open [Render](https://dashboard.render.com/) and sign in or create an account.
2. Choose **New → Web Service**. Select a **Web Service**, not a Static Site.
3. Connect GitHub and grant Render access to the **Invitation** repository. You can limit repository access to this project.
4. Select `nchalla5/Invitation` and the branch you pushed above.
5. Enter these settings:

| Setting | Value |
| --- | --- |
| Name | `rishitha-nikhil-invitation` (or another available name) |
| Language / Runtime | `Node` |
| Branch | `master` (the current branch in this checkout; use a different branch only if you pushed there) |
| Root Directory | Leave blank: use the repository root |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/status` |

The app already listens on `0.0.0.0` and uses the host’s `PORT`. Let Render provide `PORT`; do not set it to your local `3000`. There is no frontend build command or publish directory for this Web Service. See [Render’s Node deployment guide](https://render.com/docs/deploy-node-express-app).

### 3. Add the private RSVP settings

Before creating the service, add these **Environment Variables** in Render. If the service already exists, open **Environment → Add Environment Variable**:

| Key | Value |
| --- | --- |
| `GOOGLE_APPS_SCRIPT_URL` | Copy the existing `/exec` URL from your local `.env` |
| `RSVP_SHARED_SECRET` | Copy the exact existing secret from your local `.env` |
| `NODE_VERSION` | `22` (keeps this service on the Node 22 release line) |
| `NODE_ENV` | `production` |

Paste values without surrounding quotes. **Reuse the existing signing key**: it must match the key in the Apps Script already deployed to Google. Do not generate a different key for hosting, add the key to `public/config.js`, or commit `.env`. Render stores these values as server environment variables; you do not need to upload `.env` or `Code.private.gs` to GitHub. See [Render environment settings](https://render.com/docs/configure-environment-variables) and [Node version selection](https://render.com/docs/node-version).

If adding variables to an existing service, choose **Save and deploy** or **Save, rebuild, and deploy** so the running service receives them.

### 4. Choose a plan and deploy

1. Choose a Web Service instance plan in Render. Check its current price before confirming a paid plan.
2. Click **Create Web Service** and wait for the deployment to become **Live**.
3. Open the HTTPS URL Render provides, such as `https://rishitha-nikhil-invitation.onrender.com` (the actual URL depends on your chosen name).

Render’s free web services currently sleep after 15 minutes without traffic and can take about a minute to wake. This can delay the first guest’s visit. An instance without idle spin-down gives a smoother invitation experience. Check [Render’s current free-service limits](https://render.com/docs/free) when choosing a plan.

Once hosted, guests use the Render URL. Your laptop and local `npm run dev` do not need to stay running. Google Sheets keeps the responses, so no Render disk or database is required.

### 5. Verify the live invitation and RSVP

1. Open the HTTPS invitation URL on your phone and laptop. Check the opening animation, event addresses, and Google Maps buttons.
2. Open `https://YOUR-SERVICE.onrender.com/api/status`. It should return `{"rsvpConfigured":true}`. This verifies that the server has a correctly shaped URL and key; it is **not** a live write test.
3. Submit one clearly labelled test RSVP using your own email address. The page should show **RSVP received** and a confirmation ID.
4. Open your private Google Sheet. Verify that **History** contains the submission, **RSVPs** shows the household, and **Summary** includes the correct guests for each selected event.
5. Use **Update your response**, keep the same email, and change the party size. Verify that **RSVPs** and **Summary** update rather than counting the household twice.
6. If you want to remove the test before sharing, remove **all History rows for that test email**, then rerun **setup()** in the same Google Apps Script project to rebuild RSVP and Summary tabs. Do not delete real guest history. A simpler alternative is to use your own household’s real RSVP for the test.
7. Share the invitation URL after the live test succeeds. Guests do not need Google accounts; only the hosts need access to the Sheet.

### 6. Publish later changes

Edit the invitation locally, then commit and push to the same branch connected to Render. With automatic deployment enabled, Render redeploys that branch on each push. Watch the Render deployment log before checking the updated invitation. Do not run `npm run setup:rsvp` as the hosting build command.

Changes to names, copy, addresses, dress notes, and illustrations normally require only a website redeploy. Changes to event IDs/order, party limits, or the shared secret also affect the Google Apps Script; follow the Google setup notes above and deploy a new Google script version as needed.

### Troubleshooting hosting

| Symptom | What to check |
| --- | --- |
| Render says it cannot find `package.json` | Leave Root Directory blank and push the project files to the repository root. |
| The site loads but RSVP says unavailable | Check both private environment variables and redeploy. `/api/status` should return `true`. |
| Status is `true` but submission fails | Confirm the key matches the deployed Google script, the URL ends in `/exec`, `setup()` has run, and web app access is **Anyone**. |
| Google code edits have no effect | Use **Deploy → Manage deployments → Edit → New version → Deploy** in Apps Script. Saving code alone does not update an existing versioned deployment. |
| The first visit takes a long time | The hosting instance may be waking after idle spin-down. |
| Pushes do not update the website | Check Render’s connected branch, automatic deployment setting, and latest deployment logs. |
| You enabled GitHub Pages and get missing assets or a broken RSVP | Use the Render Web Service URL for this implementation. |

This guide documents deployment; it does not push code, create a hosting account, purchase a plan, or publish the site automatically.

## Accessibility and motion

Event pictures use small, casual animated SVG doodles in `public/doodles.js` and `public/doodles.css`. The `image` field in each event selects `doodle:mehendi`, `doodle:pellikuthuru`, or `doodle:wedding`. These are drawn locally and do not download the earlier detailed PNG artwork. The hands sway, the bride gently nods, and the wedding knot and heart move in a small loop, with reduced-motion support.

Semantic sections, labelled controls, keyboard focus styles, readable maps links, status announcements, and a skip link are included. Reduced-motion preferences disable animation and parallax. Content stays visible when animation APIs are unavailable. Layouts adapt from small phones to desktop.

The animation system lives in `public/motion.js` and `public/motion.css`: ceremonial doors open around the couple's seal, petals drift through active scenes, a rangoli rotates with scrolling, headings reveal word by word, and event illustrations draw themselves. Event cards unfold on desktop and form a sticky stack on phones. The Seattle postcard assembles in layers. Scroll remains native, with no forced snapping or scroll locks. Offscreen petal animations pause automatically; the scroll handler schedules at most one update per animation frame.
