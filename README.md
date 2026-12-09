# Rishitha & Nikhil's wedding invitation

A mobile-first Telugu wedding invitation with illustrated event doodles, ceremonial opening doors, petals, scroll animations, event maps, and a Google Forms RSVP.

**Recommended hosting: Vercel with a couple-only address, such as `rishi-weds-nikhil.vercel.app` (subject to availability).** The invitation opens the existing Google Form, which saves RSVPs to its linked private Google Sheet. No Node backend, Apps Script deployment, signing key, or hosting environment variables are needed.

**Ready to publish?** Follow the [Vercel publishing instructions](docs/VERCEL.md). The included `vercel.json` publishes only `public/`, without a build step. GitHub can store the source while Vercel hosts the invitation; your GitHub username does not need to appear in the shareable URL.

## Preview locally

With Node.js 20 or newer installed:

```sh
npm run dev
```

Open the URL printed in the terminal, normally http://localhost:3000. The local Node server is only needed for previewing; Vercel serves the invitation directly. Run `npm test` for checks.

## Personalize the invitation

Edit **public/config.js** for names, dates, venues, maps links, dress notes, travel text, RSVP deadline, and the Google Form link.

- Couple: Rishitha Vanamala and Nikhil Srirangam.
- Pellikuthuru: December 16, 2026, at 7:00 AM, at 20516 80th Avenue West, Edmonds, WA 98026.
- Pellikoduku: December 16, 2026, at 7:00 AM, at 3808 220th Street Southeast, Bothell, WA 98021.
- Mehendi: December 16, 2026, at 5:00 PM, at 20516 80th Avenue West, Edmonds, WA 98026.
- Pellikuthuru: December 17, 2026, at 10:00 AM, at the same Edmonds address.
- Pellikoduku: December 17, 2026, at 10:00 AM, at 3808 220th Street Southeast, Bothell, WA 98021.
- Haldi: December 17, 2026, at 1:00 PM, at 3808 220th Street Southeast, Bothell, WA 98021. Dress note: Traditional Indian - A touch of yellow.
- Wedding: December 18, 2026, with Pooja starting at 6:00 AM and Muhurtham at 8:34 AM, at The Grandeur Banquet Hall, 19400 Bothell Everett Hwy, Bothell, WA 98012.
- All event timings are Pacific Time. Dress notes and the November 25 RSVP deadline are editable draft suggestions.

The countdown uses midnight on the wedding date in America/Los_Angeles. Maps buttons use each event's configured mapsUrl. Motion respects reduced-motion preferences.

## Create the Google RSVP Form

You only need to do this once in your Google account.

1. Open [Google Forms](https://forms.google.com/) and create a blank form.
2. Use the title **Rishitha & Nikhil — Wedding RSVP**.
3. Add this description: **We can't wait to celebrate with you on December 18, 2026. Please submit one response for your household. Submitting this form confirms you're coming.**
4. Add exactly these three required questions:

| Question | Type | Settings |
| --- | --- | --- |
| Your full name | Short answer | Required |
| Email address | Short answer | Required; Response validation → Text → Email |
| Guests in your party (including you) | Dropdown | Required; options 1, 2, 3, 4, 5, 6 |

There is no dietary preference, event selection, note, or attendance/decline question. Every response means the household is coming. If you change rsvp.maxGuests in the invitation config, also change the dropdown options in Google Forms; the website cannot edit Google questions automatically.

### Form settings

To match the invitation, upload [the English header with “Together with our families”](assets/google-forms/rishitha-nikhil-form-header-families.png) and follow the [Google Form theme guide](assets/google-forms/THEME.md). It includes the wine accent color, closest font choices, and suggested form copy. Replace the earlier Google Form header image if it still includes Telugu lettering.

5. Under **Settings → Responses**:
   - Keep **Limit to 1 response** off so guests do not have to sign in.
   - Keep automatic **Collect email addresses** off because the form already has a required email question. Do not select verified email collection if you want guests to respond without a Google account.
   - Enable **Allow response editing** if you want guests to revise their RSVP. They should save the edit link Google provides after submission.
   - If your account restricts forms to an organization, turn that restriction off for this invitation.
6. Under **Settings → Presentation**:
   - Set the confirmation message to **You're on the list! We can't wait to celebrate with you.**
   - Keep **View results summary** off so guests cannot view other responses.
7. Open the **Responses** tab and use **Link to Sheets** (or **More → Select destination for responses**). Create a new spreadsheet named **Rishitha & Nikhil — RSVPs**.
8. Keep the response spreadsheet's sharing set to **Restricted**. You can separately share it with the couple.
9. Publish the form and allow **anyone with the link** to respond. Copy the **responder link**, either `https://forms.gle/...` or `https://docs.google.com/forms/d/e/.../viewform`. Do not use the `/edit` link or the old Apps Script `/exec` URL.
10. Open the responder link in a private/incognito browser window. Verify all three fields, submit a test, and confirm it arrives in the linked Sheet without requiring sign-in.

See Google's [sharing and publishing guide](https://support.google.com/docs/answer/2839588?hl=en) and [response spreadsheet guide](https://support.google.com/docs/answer/2917686?hl=en).

### Connect the form to the invitation

Paste the responder link into public/config.js:

```js
rsvp: {
  deadline: '2026-11-25',
  maxGuests: 6,
  googleFormUrl: 'https://forms.gle/YOUR_FORM_LINK',
  note: 'Please respond for your household. We can’t wait to celebrate with you.',
},
```

Save and refresh the invitation. The **RSVP** button opens the actual Google Form in a new tab. Google displays the submission confirmation; the invitation does not guess whether someone submitted or claim an RSVP was saved just because they opened the link.

Your published Google Form responder link is already configured in public/config.js. If you replace it later, use another published responder link. An empty or invalid link shows “Our RSVP form will be available soon.”

Google Forms stores responses directly. It does not perform the old custom backend's automatic household deduplication or per-event totals. Guests should use the edit-response link to update an existing RSVP rather than submit again. Review duplicate emails in the Sheet if needed. To total party size with the questions above, use `=SUM(D2:D)` on the form-response sheet (column A is the timestamp, B name, C email, D party size); check the columns first if you change the form.

## Alternative: host on GitHub Pages

A deployment workflow is included at **.github/workflows/pages.yml**. It publishes only **public/**, so backend files, .env, and the old private script are not part of the hosted website. Asset URLs work at the repository path `/Invitation/`.

### 1. Push the changes

Your existing repository is [nchalla5/Invitation](https://github.com/nchalla5/Invitation), and the current branch is **master**. From this project's folder:

```powershell
git status
git ls-files -- .env google-apps-script/Code.private.gs
```

The second command should print nothing. These private files are already ignored by Git. Then stage, review, commit, and push the invitation and workflow:

```powershell
git add public .github README.md assets docs server.mjs test
git diff --cached --stat
git commit -m "Use Google Forms RSVP and enable GitHub Pages"
git push origin master
```

If Git says there is nothing to commit, skip the commit command. If you use a different branch, update `branches: [master]` in the workflow before pushing. If the first workflow fails because Pages was not enabled yet, enable it below and rerun the workflow.

### 2. Enable Pages

1. Open the GitHub repository's **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab and select **Deploy invitation to GitHub Pages**.
4. If a deployment did not already start, select **Run workflow**, choose **master**, and run it.
5. Wait for a successful deployment. GitHub shows the actual website URL in the workflow and Pages settings.
6. For this repository, the expected address is **https://nchalla5.github.io/Invitation/**, unless you configure a custom domain.

GitHub Pages is available for public repositories on GitHub Free. Private repositories require a plan that includes Pages. Publishing the invitation makes its contents, including event addresses, visible to visitors. Review the content before enabling it.

The workflow uses GitHub's built-in GITHUB_TOKEN; do not create a personal token or add the old RSVP secrets to GitHub Actions. See [GitHub's Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### 3. Check the live page

Open the published HTTPS URL on a phone and laptop. Check the animations, event maps, and the RSVP button. Complete a test Google Form response and verify it in Sheets. Once it works, share the invitation URL. Your laptop does not need to stay running.

To publish later changes, commit and push public/ or the Pages workflow to master. The workflow deploys those changes automatically. README-only edits do not trigger a site deployment.

## Previous custom RSVP implementation

The earlier server, signed Apps Script source, setup helpers, and tests remain in the repository for reference. The invitation no longer calls `/api/status` or `/api/rsvp`. You do not need to run `setup:rsvp` or `check:rsvp`, and no Apps Script redeployment is required for the Google Forms approach.

The previous guide is preserved at [docs/legacy-custom-rsvp.md](docs/legacy-custom-rsvp.md). Its Render/Vercel/custom-backend instructions describe the old approach. Existing Google data has not been deleted or migrated; the new Form writes to its own linked response Sheet. Once you are satisfied with the new flow, you can retire the old Apps Script deployment in your Google account.

The Google Form is connected, and its responder page was verified to open successfully. These local changes have not deployed the site to Vercel. Follow [docs/VERCEL.md](docs/VERCEL.md) to push your changes, import the repository, select a couple-only production address, and check the live invitation.
# invitation
