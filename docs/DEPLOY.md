# Deploying the menu

- **Site:** Cloudflare Workers (Free plan), Worker `rrbmenu`, https://rrbmenu.ricerepublic.workers.dev, built from `main` of `krjeb/rrbmenu`. It serves static files only: `wrangler.jsonc` uploads `app/dist` and there is no Worker script.
- **Studio:** https://rrbmenu.sanity.studio, deployed by hand with `npm run studio:deploy`.
- **Rebuilds:** a push to `main`, or publishing menu content in the Studio (Sanity webhook → Cloudflare deploy hook). Marking dishes sold out does not rebuild.
- **A failed build isn't deployed,** so the previous version stays live. Read the reason in the build log (**Workers & Pages → rrbmenu**).
- **Branch builds:** Cloudflare also builds other branches and runs `npx wrangler preview` (open beta), which needs the `previews` block in `wrangler.jsonc`. A preview is a separate copy of the site. Its sold-out list doesn't load, because its address isn't a CORS origin.
- **Backups:** `.github/workflows/backup.yml`, weekly, kept 90 days, encrypted (the repository is public, so anyone signed in to GitHub can download artifacts).
- **Build variables:** `LAUNCH_CHECKS=1` (on since 2026-12-01; see "Launch checks"). A language in `deepl` mode (every language except English) also uses the secrets in "Switch a language to DeepL". The Sanity project ID and dataset are public (`studio/project.ts`). Cloudflare sets `WORKERS_CI=1`, which blocks `--allow-missing`.

Vercel was the first choice, but its account verification couldn't be completed (2026-11-26).

## First-time setup (in this order)

### 1. Enter the missing text
The build fails while a released language has missing text. In the Studio, enter and publish it. To list what is left, run `npm run content`. For group notes, the list names each note by its editor label (for example "Chow Mein"). Translate the note's **Text**, not the label.

Do this before step 3, or each publish starts a build that fails.

### 2. Create the Cloudflare account and Worker
`wrangler.jsonc` must be on `main` before you connect the repository. Without it, Cloudflare tries to set up the project itself in a pull request.

1. Sign up at https://dash.cloudflare.com/sign-up and verify your email. Stay on the Free plan. If it asks for payment details, stop.
2. In **Workers & Pages**, set **Your subdomain** to `ricerepublic`. It is part of the public address.
3. **Create application → GitHub.** Install the **Cloudflare Workers & Pages** GitHub app on your personal account with **Only select repositories** → `rrbmenu`.
4. Select `rrbmenu` and set:

| Setting | Value |
|---|---|
| Worker (project) name | `rrbmenu` (keep it the same as `name` in `wrangler.jsonc`; if they differ, Wrangler uses the dashboard name and logs a warning) |
| Git branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | the repository root |
| API token | the default |
| Build variables and secrets | none at first (see "Launch checks" and "Switch a language to DeepL") |

5. **Save and Deploy.** If the setup screen doesn't show every setting, check them afterwards under the Worker's **Settings → Build**.

In the first build log, check that dependencies installed for all workspaces and that the Node version is 22.12 or later (Cloudflare's default was 24.22.1 on 2026-11-26).

### 3. Let the app load the sold-out list
Add the site to Sanity's CORS origins, without credentials. From `studio/`:

```sh
npx sanity cors add https://rrbmenu.ricerepublic.workers.dev --no-credentials
```

Or use sanity.io/manage → project `t8samvw2` → **API → CORS origins**. Without this, the tablet can't load the sold-out list. If the site's address ever changes, add the new one. The unused `https://rrb-menu.vercel.app` origin can be removed.

### 4. Rebuild when content is published
1. Cloudflare: **Workers & Pages → rrbmenu → Settings → Builds → Deploy Hooks**. Name `sanity-publish`, branch `main`. Create it and copy the URL. **Anyone with this URL can start builds:** keep it out of chat and the repository.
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

Test it: publish a small change to a dish and check that Cloudflare starts a build. Then change "Sold out today" and check that it doesn't.

The Free plan includes 3,000 build minutes a month, one build at a time. A deploy hook accepts up to 10 builds a minute per Worker. A repeat call doesn't add a build while the previous one is still waiting to start.

### 5. Turn on backups
1. sanity.io/manage → **API → Tokens → Add API token**. Name `GitHub backup`, permission **Viewer**.
2. In your own terminal: `gh secret set SANITY_AUTH_TOKEN --repo krjeb/rrbmenu`, then paste the token at the prompt. Don't paste it in chat.
3. Choose a long random passphrase and save it in your password manager first. GitHub can't show a secret again, and without the passphrase the backups can't be read. Then run `gh secret set BACKUP_PASSPHRASE --repo krjeb/rrbmenu` in your own terminal and paste it at the prompt. Don't paste it in chat.
4. After the workflow is on `main`, run it once: `gh workflow run backup.yml`, then `gh run watch`.

One backup was about 29 MB on 2026-11-26, so 13 weekly copies take about 380 MB. GitHub Free includes 500 MB of artifact storage for private repositories; on a public repository artifacts don't count against it. Replaced photos can make backups grow. If storage runs short, lower `retention-days`.

GitHub emails you if a scheduled run fails.

### 6. Install on the tablet
In Chrome on the tablet, open https://rrbmenu.ricerepublic.workers.dev, then **⋮ → Add to Home screen → Install**. The installed app is tied to this address: if it changes, install it again. Check:

- [ ] It opens from the home screen without browser bars, in landscape.
- [ ] The screen stays awake while the menu is open.
- [ ] Airplane mode: close and reopen the app. The menu and all photos still show.
- [ ] Mark a dish sold out and publish. The change appears on S1 within about a minute, and not while you are browsing.
- [ ] Publish a dish text change. After the build finishes, the tablet shows it the next time it is on S1.

Turn "Sold out today" back and undo the test change afterwards.

## Launch checks
In Cloudflare, **Workers & Pages → rrbmenu → Settings → Build → Variables and secrets** has the variable `LAUNCH_CHECKS` set to `1`. The build then also fails if any dish is marked as sample content, or has no photo or English description. While it fails, no newer menu change goes live. Fix the dish in the Studio and publish. Marking dishes sold out still works, because it doesn't build.

## Staff access
Staff sign in to the Studio on the counter tablet with one shared staff account, so they don't use the owner's login. It is a project **Administrator** (the only free role that can edit), so it can also delete content, invite users and change settings.

- Sign out after making changes. The tablet has other uses and stays unlocked. If the account or its password is saved on the tablet, signing out of the Studio alone may not stop someone signing back in.
- The owner keeps a separate Administrator login and can remove the shared account at sanity.io/manage → project `t8samvw2`.

## Switch a language to DeepL
Typed text always wins, so DeepL fills only empty text: Sanity translation fields and keys in `app/src/i18n/<lang>.json`. To use DeepL where text is already typed, empty it (for interface text, delete the key).

1. **Sanity write token:** sanity.io/manage → project `t8samvw2` → **API → Tokens → Add API token**. Name `Translation cache`, permission **Editor**. An Editor token can change all content: keep it out of chat and the repository. If the Free plan offers no such permission, stop.
2. Add it to the repo-root `.env` as `SANITY_WRITE_TOKEN=…`, beside `DEEPL_API_KEY`.
3. Tune in `scripts/translate/settings.ts` and review with `npm run translate:preview -- --lang <lang>` (see `CLAUDE.md`). With the token set, the reviewed translations are saved to Sanity, including ones cached earlier on this computer, and the deploy build reuses them.
4. Cloudflare: **Workers & Pages → rrbmenu → Settings → Build → Variables and secrets**. Add `DEEPL_API_KEY` and `SANITY_WRITE_TOKEN` as **secrets**. Branch builds may need them too.
5. Set the language's `mode` to `'deepl'` in `app/src/config/languages.ts`, run `npm run content`, check the app, then push to `main`.

After this, publishing new or changed English text translates it during the build, **without review**. A deploy build that needs a translation but has no write token fails before calling DeepL, so it can't pay for the same text on every build. Deleting `translationCache` documents makes the next run pay for them again.

If the allowance runs out, the build fails and the previous version stays live. Type the missing translations by hand.

## Testing the hosting locally
After `npm run build`, `npx wrangler dev` serves `app/dist` the way Cloudflare does, without an account (http://localhost:8787). `npx wrangler deploy --dry-run` checks the config and uploads nothing. The sold-out list doesn't load locally, because port 8787 isn't a CORS origin. After stopping `wrangler dev`, check that the port has closed: its child processes can keep running.

## Restoring from a backup
Download the artifact from the workflow run (**Actions → Sanity backup**) and unzip it to get `sanity-production.tar.gz.gpg`. Decrypt it with the `BACKUP_PASSPHRASE` from your password manager (gpg asks for it):

```sh
gpg --output sanity-production.tar.gz --decrypt sanity-production.tar.gz.gpg
```

Then, from `studio/`:

```sh
npx sanity datasets import <path>/sanity-production.tar.gz --dataset production --missing
```

`--missing` brings back deleted documents and leaves existing ones alone. `--replace` overwrites existing documents with the backup's copies, so back up the current state first (`npx sanity datasets export production <file>.tar.gz`). The export includes drafts.
