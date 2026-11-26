# Deploying the menu

- **Site:** Vercel Hobby, project `rrb-menu` (https://rrb-menu.vercel.app), built from `main` of `krjeb/rrb-mlm`. Build settings are in `vercel.json`.
- **Rebuilds:** a push to `main`, or publishing menu content in the Studio (Sanity webhook → Vercel deploy hook). Marking dishes sold out does not rebuild.
- **A failed build changes nothing.** The previous version stays live. Read the reason in the Vercel build log.
- **Backups:** `.github/workflows/backup.yml`, weekly, kept 90 days.
- **Environment variables:** none yet. The Sanity project ID and dataset are public (`studio/project.ts`). M7 adds the DeepL key and M8 adds `LAUNCH_CHECKS=1`.

## First-time setup (in this order)

### 1. Enter the missing text
The build fails while a released language has missing text. In the Studio, enter and publish it. To list what is left, run `npm run content`.

Do this before step 3, or each publish starts a build that fails.

### 2. Create the Vercel project
In the Vercel dashboard, on your personal account: **Add New → Project**, then import `krjeb/rrb-mlm` (allow the Vercel GitHub app to access this repository).

- Project name: `rrb-menu`
- Root directory: the repository root. Leave the build settings as they are; `vercel.json` sets them.

After the first deployment, check that the address is `https://rrb-menu.vercel.app`. If it differs, add the real address in sanity.io/manage → **API → CORS origins** (without credentials), or the tablet can't load the sold-out list.

### 3. Rebuild when content is published
1. Vercel: **Project → Settings → Git → Deploy Hooks**. Name `sanity-publish`, branch `main`. Copy the URL. **Anyone with this URL can start builds:** keep it out of chat and the repository.
2. sanity.io/manage → project `t8samvw2` → **API → Webhooks → Create webhook**:

| Field | Value |
|---|---|
| Name | `Rebuild menu` |
| URL | the deploy hook URL |
| Dataset | `production` |
| Trigger on | Create, Update and Delete |
| Filter | `_type in ["dish", "dishNote", "addOn"]` |
| Projection | empty |
| HTTP method | `POST` |
| Drafts and versions | off |

The filter lists the types the content build reads (`CONTENT_QUERY` in `scripts/content/buildMenu.ts`). Add any new content type to it. "Sold out today" (`availability`) and `translationCache` must stay out.

Test it: publish a small change to a dish and check that Vercel starts a deployment. Then change "Sold out today" and check that it doesn't.

Vercel Hobby allows 100 deployments a day, and each publish uses one.

### 4. Turn on backups
1. sanity.io/manage → **API → Tokens → Add API token**. Name `GitHub backup`, permission **Viewer**.
2. In your own terminal: `gh secret set SANITY_AUTH_TOKEN --repo krjeb/rrb-mlm`, then paste the token at the prompt. Don't paste it in chat.
3. After the workflow is on `main`, run it once: `gh workflow run backup.yml`, then `gh run watch`.

One backup was about 29 MB on 2026-11-26, so 13 weekly copies take about 380 MB. GitHub Free includes 500 MB of artifact storage for private repositories. Replaced photos can make backups grow. If storage runs short, lower `retention-days`.

GitHub emails you if a scheduled run fails.

### 5. Install on the tablet
In Chrome on the tablet, open https://rrb-menu.vercel.app, then **⋮ → Add to Home screen → Install**. Check:

- [ ] It opens from the home screen without browser bars, in landscape.
- [ ] The screen stays awake while the menu is open.
- [ ] Airplane mode: close and reopen the app. The menu and all photos still show.
- [ ] Mark a dish sold out and publish. The change appears on S1 within about a minute, and not while you are browsing.
- [ ] Publish a dish text change. After the build finishes, the tablet shows it the next time it is on S1.

Turn "Sold out today" back and undo the test change afterwards.

## Restoring from a backup
Download the artifact from the workflow run (**Actions → Sanity backup**) and unzip it to get `sanity-production.tar.gz`. From `studio/`:

```sh
npx sanity datasets import <path>/sanity-production.tar.gz --dataset production --missing
```

`--missing` brings back deleted documents and leaves existing ones alone. `--replace` overwrites existing documents with the backup's copies, so back up the current state first (`npx sanity datasets export production <file>.tar.gz`). The export includes drafts.
