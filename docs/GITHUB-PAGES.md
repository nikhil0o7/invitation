# Publish the invitation on GitHub Pages

The invitation is ready for static hosting. The Google Form responder link is already connected. You do not need Render, Vercel, GitHub secrets, or the earlier Apps Script for this setup.

Repository: **https://github.com/nchalla5/Invitation**  
Branch: **master**  
Expected invitation URL: **https://nchalla5.github.io/Invitation/**

## 1. Enable GitHub Pages

1. Sign in to GitHub and open [the repository's Pages settings](https://github.com/nchalla5/Invitation/settings/pages).
2. Under **Build and deployment**, find **Source**.
3. Choose **GitHub Actions**. Do not choose **Deploy from a branch**, and do not select `/docs` or the repository root as a publishing folder.
4. No new workflow template is needed: `.github/workflows/pages.yml` is already prepared locally and will be uploaded in the next step.

GitHub Free includes Pages for public repositories. A private repository needs a plan that supports Pages. If Pages settings report a plan or visibility restriction, resolve that before continuing. The published invitation is visible to visitors, including its venue addresses.

## 2. Upload the local project changes

Open a PowerShell terminal in the project folder, or run:

```powershell
Set-Location 'C:\Users\nithi\Desktop\Projects\Invitation'
```

Check the branch and confirm private files are not tracked:

```powershell
git branch --show-current
git ls-files -- .env google-apps-script/Code.private.gs
```

The first command should print **master**. The second should print **nothing**; both private files are already ignored. Do not upload those private files manually.

Then run these commands one at a time:

```powershell
git add public .github README.md assets docs server.mjs test
git diff --cached --stat
git commit -m "Publish wedding invitation with Google Forms RSVP"
git push origin master
```

Complete GitHub sign-in if prompted. If Git says **nothing to commit**, skip the commit command and continue with the push. If the push is rejected because GitHub contains newer commits, resolve that first; do not force-push over them.

These commands publish your committed project changes to GitHub. This checklist does not execute them automatically.

## 3. Wait for the website deployment

1. Open the repository's [Actions tab](https://github.com/nchalla5/Invitation/actions).
2. Choose **Deploy invitation to GitHub Pages**.
3. A push that changes `public/` or the workflow starts a deployment automatically.
4. If no run starts, select **Run workflow → Branch: master → Run workflow**.
5. Wait for the run and its **deploy** job to show a green check.
6. Open the deployment URL shown in that run, or return to **Settings → Pages** and choose **Visit site**.

The workflow uploads **only public/**. It does not publish server code, private configuration, the old signing key, or Google response data. No install/build command, database, or hosting environment variables are required.

## 4. Test and share

Open **https://nchalla5.github.io/Invitation/** with the capital **I** and trailing slash. If you configure a custom domain, use the URL GitHub shows instead.

Check the following on your phone:

- The invitation opens with the correct names and animations.
- The event addresses and Google Maps buttons work.
- **RSVP** opens **Wedding RSVP** in a new tab.
- A test form submission appears in the private Google Sheet linked to the Form. A working responder page alone does not verify that you linked a Sheet; check **Google Forms → Responses → Link to Sheets** if needed.

Once those checks succeed, share the invitation URL. You can close the local terminal and turn off your laptop; GitHub hosts the invitation, and Google handles RSVPs.

## 5. Publish future edits

Edit public/config.js or other files in public/, save, then run:

```powershell
git add public
git commit -m "Update wedding invitation"
git push origin master
```

The same workflow publishes the update. Wait for the green check before refreshing the live invitation. README-only changes do not automatically deploy; use **Run workflow** if needed.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| The Actions workflow is missing | Push `.github/workflows/pages.yml` to master and reload the Actions tab. |
| GitHub asks you to enable workflows | Enable Actions for this repository, then run the included deployment workflow. |
| Workflow cannot find/configure Pages | Set **Settings → Pages → Source → GitHub Actions**, then rerun the workflow. |
| Deployment is blocked by environment rules | Check **Settings → Environments → github-pages** and allow deployment from master. |
| Site is 404 | Wait for a successful run, then use GitHub's actual deployment URL and the exact `/Invitation/` capitalization. |
| You see the README rather than the invitation | Use the `github.io/Invitation/` site URL, not the GitHub repository URL; verify the Pages source is GitHub Actions. |
| You see an older version | Confirm your changes were pushed to master, wait for deployment, and hard-refresh or try a private browser window. |
| RSVP says coming soon | Check public/config.js contains the Google Form responder URL and that this config change was pushed. |
| The form requests sign-in | Review Google Form responder access and turn off organization restriction, verified email collection, and Limit to 1 response as appropriate. |

Official reference: [GitHub's publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
