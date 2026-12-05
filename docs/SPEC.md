# RRB Multilingual Menu (MLM): Product Spec

Last updated: 2026-11-26. Source: requirements interview with the developer.
The client's rough PRD is outdated. This spec takes precedence over it.

## 1. Problem and objectives

Rice Republic Bali's (RRB) paper menu shows dish names without descriptions or photos. Customers from different language backgrounds, especially those new to the dishes, rely on the cashier to explain them. This leads to miscommunication and less confidence when ordering.

The product is a simple, visually appealing digital menu on a landscape Android tablet. It should feel like a well-designed restaurant menu, not a complicated app.

Objectives:
1. Let customers browse the menu in their preferred language.
2. Reduce the need for the cashier to explain every dish.
3. Help first-time customers order with confidence.
4. Present RRB's food more appealingly.
5. Improve the menu browsing and ordering experience.

## 2. Context of use

- One tablet at one outlet, fixed at the cashier counter.
- View-only. Customers order by pointing at a dish or saying its canonical English name.
- Customers include tourists, expats, locals, families, solo diners and groups.
- Busy periods work as they do with the paper menu. The paper menu may stay available; it is easy to put back.
- The tablet normally uses reliable Wi-Fi. The menu must also work offline.

## 3. Design reference

Figma: https://www.figma.com/design/sXCLmAohrPS7i3FS2gMgul/ricerepublicbali.com

- Key screens are designed, including S1 (language picker), main menu, "Still browsing?" popup, language picker menu and sold-out card.
- Designs are final unless requirements change; they may then be modified or deleted.
- There are no loading or error state designs (see section 10).
- Relevant frames are on the Mock-Ups page (`wf_*`, `mu_*`); "(picked)" marks chosen variants. Design System and Rejected Design are out of scope.
- Main frames checked are 1366×1024 (about 4:3). The layout must adapt to 16:10 and to the counter tablet, which may not match.
- Reference PNG exports are in `docs/design/`.
- Reviewed 2026-11-25. The wireframes were not reviewed. **Where mockups differ from this spec, follow the spec** (the decisions below include the developer's review answers). Known stale mockup content: no "All" filter, old filter order in some frames, "(+15)" in the detail-popup idle frame, and placeholder descriptions and tags.
- Mockup dish text and tags are placeholders. Never use them as menu data (for example, fried rice described as egg noodles, or "Vegetarian" on a dish with chicken).
- The developer has addressed small text on orange with black outlines, and is aware that text can overlap photos.

## 4. Releases

| Release | Languages added |
|---|---|
| V1 | English, Indonesian |
| V2 | Russian, French, Spanish |
| V3 | Simplified Chinese ("Chinese") |
| V4 | Korean |
| V5 | Japanese |

S1 and the language picker show only released languages, with no "coming soon" entries.

**V2 (started 2026-12-01):** Russian, French and Spanish are released in the code, in DeepL mode with no typed text. UI reference: the `mu_*` V2 mockups. Where translations don't fit, text shrinks instead of being cut off or overlapping: all sidebar filter labels together, card dish names (2 lines, down to 28 px) and the popup dish name (1 line, down to 48 px). The popup's allergen message wraps between the language button and the right edge. Card descriptions are still cut off after 5 lines; the popup shows them in full.

**V3 to V5 (started 2026-12-01):** at the developer's request, Chinese, Korean and Japanese are added together instead of one at a time. All three are released in the code, in DeepL mode with no typed text. DeepL translated them on 2026-12-01 (15,888 characters billed) and the results are cached in Sanity. Known wording problems are in section 12. UI reference: the S1 and language menu mockups, and the `mu_*` CH, KR and JP mockups.
- Noto Sans SC, KR and JP (weights 500 and 700) are bundled and saved for offline use. This adds about 15 MB to the first download.
- English dish names beside a CJK translation use that script's Noto font, as in the mockups.
- In CJK card names, a leading long Latin word takes its own line ("Republic / 炒饭"), as in the mockups.
- In headings and other short text, Korean breaks between words and Japanese between phrases. The mockups break inside words. Descriptions wrap as in the mockups.
- DeepL writes Japanese dish names without spaces. Card names break only at spaces, punctuation and before チャーハン, チャウメン, パッタイ, ブロッコリー or a final チキン (`app/src/menu/fitText.ts`). A name that can't fit that way wraps normally. Check this after Japanese wording changes.
- Layout check with DeepL's text at 1366×1024 and 1280×800: no CJK card or popup name was cut off or overflowed. Some Korean and Japanese card descriptions are cut off after 5 lines, as in other languages.

## 5. Customer experience

### S1: language picker
- Shows the RRB logo, the heading "Explore in Your Language" (always English) and each language's endonym (native name).
- Picking a language is the first step. Nothing is preselected: all buttons start as orange rectangles. The yellow rounded style is the pressed state.
- Shows "Last updated … ago" at the top-right: the time of the tablet's last sync.

### Language switching
- A persistent, large, accent-colored button sits at the bottom-left and is understandable at a glance. It also appears on the dish detail popup.
- Changing language keeps the customer where they are. An open detail popup stays open.

### Filters (the categories)
All, Recommended, Spicy, Vegetarian, Fried Rice, Noodles, Chow Mein, Pad Thai, Stir Fry.

- One filter at a time; they cannot be combined. No search box.
- "All" is selected when the menu opens after S1.
- Changing filter returns the list to the top.
- The client has supplied the Recommended, Spicy and Vegetarian dish lists.

### Dish data and order
- 32 dishes. A dish can appear in several filters.
- Each dish belongs to exactly one food type: Fried Rice, Noodles, Chow Mein, Pad Thai or Stir Fry.
- Groups appear in that order. The developer sets the order within each group manually.
- All filters follow this order. Sold-out dishes move to the end of whichever filter is showing.

### Main menu
- Scrolls vertically. Filters are in a left sidebar, in the order listed above, starting with All.
- The heading shows the filter name and dish count, for example "Recommended (5)". The count includes sold-out dishes.
- The allergen disclaimer appears in the sidebar.
- "Rate us 5 stars on Google Reviews" is static, non-clickable text at the top-right. It stays in English in every language.
- Each card shows: photo, English name, translated name (non-English only), description and tag icons.
- Non-English cards: translated name large at the top; canonical English name small and black directly under it (design v1.3: one column of wide cards).
- All of a dish's tag icons sit together at the card's bottom-right. This replaces the mockups' top-left star.

### Dish detail popup
- Full screen. Closes only with the "X" at the top-right.
- Shows: photo, English name, translated name (non-English only), description, recommended add-ons, tags, allergen disclaimer and language picker button.
- Non-English popup: canonical English name smaller, **above** the large translated name.
- A position counter such as "3 / 32" replaces the mockups' dots in every filter. It counts only available dishes, so its total may differ from the heading's.
- The background dimming stays as designed. The developer will decide after live testing whether to dim it further for readability.
- Persistent additional description, shown above the dish description in the popup. It applies to every dish in the group listed. Source: paper menu. It is translated.

| Applies to | Text |
|---|---|
| Fried Rice | Eggs are scrambled directly into the fried rice. |
| Chow Mein | Handmade noodles, eggs, vegetables, protein of your choice. |
| Pad Thai | Eggs, bean sprouts, protein of your choice, lime, ground peanuts, chili flakes on the side. |
| Pad Kra Pao dishes (within Stir Fry) | Fragrant Thai stir-fry with basil, protein of your choice, chopped green beans, fried egg. |
- Customers move between dishes by swiping or with left/right buttons. Navigation stays within the active filter, loops, and skips sold-out dishes. From "All" it covers all dishes.

### Tags
- Recommended, Spicy, Vegetarian, Beef, Chicken, Pork, Shrimp, Tempeh.
- They show what is in a dish, not selectable options. They are display-only.
- Protein versions (for example Chicken Pad Thai and Beef Pad Thai) are separate entries among the 32 dishes, each with its own protein tag. "Protein of your choice" stays as written on the paper menu.
- Custom SVG icons are supplied by the client.
- The client has checked the tag information against the actual recipes.

### Allergen disclaimer
One general message on the main menu sidebar and every detail popup:
> If you have food allergies, please notify our team before placing your order.

Dish cards have no separate allergen text, only tag icons.

### Add-ons
- Text-only suggestions in the detail popup, with translated names and no photos.
- Not browsable or filterable as menu items.
- Omitted when a dish has none.
- No price details such as "(+15)". A suggestion such as "Upgrade to jumbo size" is shown without its price.
- Add-on availability is not shown; the cashier tells the customer.

### Sold-out dishes
- Use the dedicated Figma card: "ban" sign on the photo, dimmed overlay, large "SOLD OUT" at the card's bottom-left.
- "SOLD OUT" is translated. In non-English languages it may cover the canonical English name. In English the dish name stays legible.
- Cannot be opened.
- Stay sold out until someone changes them back.
- Staff set availability before opening, so it is not expected to change while a customer views a dish.

### Idle reset
- After 60 seconds with no touch input, show "Still looking at the menu?" (the "still browsing" popup) in the chosen language, with an 8-second countdown number. Any touch resets the timer, including taps, swipes and scrolling.
- The popup has one button, "Yes, keep browsing". There is no close or "No" button.
- Only that button dismisses the popup. Touching elsewhere does nothing and does not restart the 8-second countdown. This is an exception to touches resetting the idle timer.
- If untouched for 8 seconds, return to S1 and clear the filter, scroll position and any open popup.
- The popup never appears on S1.

### Not in V1
Drinks, desserts, add-ons as menu items, prices, ordering, usage analytics, and anything else not described here.

## 6. Language rules

- English view: English dish name only.
- Other languages: canonical English name above the translated name.
- Indonesian and non-transliterable words are not transliterated; they stay as written. Example: "Republic Fried Rice" becomes "Republic 炒饭" in Chinese.
- Categories, buttons, descriptions, ingredients, add-on names, the allergen disclaimer and all other interface text are translated. The only exception is "Rate us 5 stars on Google Reviews", which stays in English.
- There is no fallback language. Every released language must be complete.
- Proposed safeguard: an automatic check blocks a release if any released language has missing text.

## 7. Translation

The client supplies the English descriptions.

| Stage | How it works |
|---|---|
| Early frontend and prototype | Indonesian typed manually into Sanity ("hardcoded" means this, not text in app code). |
| DeepL tuning (starts in V1) | The DeepL API translates. The developer adjusts its settings per language and uses a carefully prompted Gemini to check sociolinguistics, quality and accuracy. |
| Automated | Once quality is good enough, Gemini checks stop and DeepL translates at build time on its own. |

- **Manual method:** a Gemini model translates and a different Gemini model checks for sociolinguistic issues; results are typed into Sanity. It is kept for prototype checks and as a backup if DeepL has problems.
- DeepL is validated on Indonesian first, then Russian, French and Spanish, then Chinese, Korean and Japanese one at a time.
- DeepL results are cached. Only new or changed text is retranslated.
- Fixed interface text (buttons, idle popup and so on) is not editable in Sanity. DeepL translates it at build time.
- Saving human corrections to DeepL output is out of scope.

### DeepL research findings (2026-11-25)
Sources: **R** = `../../Claude outputs/deepl-api-free-plan-report.md` (official pages, with URLs and quotes). **F** = follow-up research (official docs and DeepL's GitHub repositories); it has no separate report file. Neither used an API key. These were not independently rechecked when added here. Terms and limits can change.

**Plan: DeepL API Developer**

| Finding | Source |
|---|---|
| One-time 1,000,000-character allowance that does not reset. This matches the developer's report. | R |
| 1 API key; 1 glossary (1,000 entries per language pair). F found a two-key limit for "Free API", which may be a different plan. Assume one key. | R, F |
| Key permissions can be restricted. | F |
| When the allowance is used up, translating more requires the paid Growth plan. Under the free-only rule, use the Manual method. | R |
| The former "API Free" plan (500,000 characters a month) can no longer be purchased. | R |
| The developer page says no credit card is required to start. Only the first sign-up step was viewed. | R |
| Docs point free plans to `api-free.deepl.com`; the host for Developer keys is unconfirmed. | R |
| DeepL may change or discontinue the free service at any time (terms 3.3.3). | R, F |

**Features** (targets: ID, RU, FR, ES, ZH-HANS, KO, JA)

| Feature | Finding | Source |
|---|---|---|
| Glossaries | All seven targets. Use root code `ZH` for Chinese. Editable through the API. One glossary can hold a dictionary for each pair; any cap on dictionaries is unconfirmed. | R, F |
| `context` | Not billed. No plan or language restriction documented, so availability on Developer is inferred. | R |
| `model_type` | Docs say all language pairs are compatible. Plan access is inferred. | R |
| `model_type` with other features | A 2026-06-17 changelog entry says `latency_optimized` works with all features. This replaces R's advice to omit it with `custom_instructions`; the library READMEs are outdated. | F |
| `custom_instructions` | Up to 10 per request, 300 characters each. **ID and RU unconfirmed:** sources conflict. Support for the other five is documented; Developer access is inferred. | R, F |
| Style Rules | All seven languages are supported, but the guide says the API is Pro only, while the pricing page lists one style rule list for Developer. **Do not rely on it.** | R, F |
| Protected terms | `tag_handling=html` with `translate="no"`. Tags are not billed. Test brand words in every language. | R, F |

**Terms**
- DeepL may store Developer content permanently (3.3.2). (R, F)
- The no-training promises found are for paid plans or not clearly tied to Developer. No clear statement either way on Developer training. (R, F)
- Developer users must not send personal data (8.3.11). (R, F)
- Use is limited to "internal purposes" (8.1.1), although 8.3 contemplates end-user applications. The research found no explicit permission for commercial use (R); on 2026-11-27 the developer confirmed it is allowed.
- Rights in translated output remain with the customer (7.4). (R)
- Terms 8.3.3 and 8.3.10 call for naming DeepL where end users see unmodified output (R). **A DeepL credit is not a project requirement** (developer decision, 2026-11-27).
- The terms page shows no effective date. (R)

**API key tests (2026-11-27, the developer's Developer key; these replace "unconfirmed" or "inferred" above)**
- Only `api-free.deepl.com` accepts the key (`api.deepl.com` returns 403 "Wrong endpoint").
- `GET /v2/usage` showed a 1,000,000-character limit and no expiry field. The tests used 1,006 characters.
- `custom_instructions` took effect in ID, RU and ZH-HANS (tested with a formatting instruction, not translation quality), including with `latency_optimized`.
- `model_type`: `quality_optimized` and `latency_optimized` were accepted and reported back as `model_type_used`.
- `context` was accepted and not billed. It did not change the one ambiguous phrase tried, so its effect on quality is untested.
- Protected terms: with `tag_handling=html` and `translate="no"`, "Republic", "XO" and "Kway Teow" stayed unchanged in all seven targets. **Neither the tags nor the protected words were billed.** The output keeps the `<span>` tags, so the client must remove them (and escape and unescape HTML characters). Word order and punctuation around the terms still need review.
- Glossary: one glossary with ID and ZH dictionaries was created (`zh` applied to ZH-HANS), used with `quality_optimized` and `custom_instructions`, had its ID dictionary replaced (the new entry was not translated with), and was deleted. The account had none before or after.

**Allowance planning (rough estimate, not measured):** one full menu pass may use about 10,000 source characters per target language, or about 70,000 for all seven. Tuning runs also use the allowance, so test on a few dishes and rely on caching.

## 8. Content management

- CMS: a new Sanity Studio and setup for this menu, separate from the one used by the ricerepublicbali.com blog.
- Branch staff set availability daily on the counter tablet, opening the Studio URL in Chrome. They can also edit everything.
- The client or developer makes other changes, perhaps monthly (an estimate).
- Staff do not need to change availability while offline.
- Changes should appear as soon as possible. They are not made while a customer is browsing.
- The standard Sanity Studio screens are used; no custom admin designs.
- A bulk content import will be planned later.

## 9. Platform and constraints

- Installable PWA. It opens without browser bars, in landscape.
- The screen stays awake while the menu is open.
- The tablet is not locked to the menu; it has other uses.
- Hosting: Cloudflare Workers Free (static files only), address `rrbmenu.ricerepublic.workers.dev`. It replaced Vercel Hobby on 2026-11-26 because Vercel's account verification couldn't be completed. Cloudflare's terms on business use have not been checked.
- All services must be strictly free.
- Counter tablet: Redmi Pad 10.61, in the restaurant. Its Android version is not recorded here.
- Main development tablet: Samsung Galaxy Tab S7 FE (16:10). The Android Studio emulator is a secondary prototyping and test environment.
- Team: the developer with Claude. The developer maintains it after launch.
- No deadline; finish as soon as practical.
- Framework: Vite + React + TypeScript, with `vite-plugin-pwa` for offline support. Build plan: `docs/plans/BUILD-PLAN.md`.
- Architecture: content and translations are baked into each build; only the sold-out list is fetched at runtime. Content edits trigger a rebuild through a Sanity webhook and a Cloudflare deploy hook.

### Free-plan limits (official pages; Sanity checked 2026-11-25, Cloudflare 2026-11-26)
| Service | Limits that matter here |
|---|---|
| Sanity Free | 20 seats; **only Administrator and Viewer roles** (Viewer is read-only); 2 public datasets; 10k documents; 250k API and 1M API CDN requests a month; 100 GB bandwidth; 2 GROQ webhooks; free Studio hosting; draft history 3 days, no complete history. At a limit the public API is blocked (HTTP 402), not billed. |
| Cloudflare Workers Free | 3,000 build minutes a month; 1 concurrent build; 20-minute build limit; deploy hooks limited to 10 builds a minute per Worker and 100 per account; requests for static files are free and unlimited. |

**Staff access decision:** staff use Sanity Studio through one shared staff account (changed 2026-12-01) with the **Administrator** role, the only Free role that can edit. Administrators can also delete content, invite users and change settings. Mitigations: weekly automatic backups (GitHub Actions `sanity dataset export`), a single "Sold out today" document for daily availability, a staff guide (made by the developer in Canva, outside the repository), and signing out after changes.

## 10. Offline, loading and errors

- Keep showing the last saved menu, with no offline warning.
- No other loading or error states are to be designed or proposed.

## 11. Content and launch readiness

Available now: all 32 English dish names, 32 photos, about 1–3 descriptions, tag icons, and the Recommended, Spicy and Vegetarian lists.

Photo files (checked 2026-11-25, in the parent folder):
- `rrb_dish imgs/<group>/NN-Name-transparent.png`: 32 transparent cutouts, the style used in the mockups. The number prefix gives a starting order within each group. (Corrected 2026-11-26: there is no Tofu Chow Mein. Changed 2026-12-01: Shrimp Pad Kra Pao replaced Crispy Pork Belly Rice, and XO Fried Kway Teow got its cutout.)
- `rrb_menu photos_edited/`: 30 rectangular JPGs, not used by the current design.
- Assets: `rrb_dish icons/` (8 tag SVGs), `rrb_logo/` (4 PNGs), `font-family/` (Lazy Dog only; the mockups' other fonts are still to be supplied).

For prototype and development:
- Reuse an existing photo for any missing one.
- Use the available descriptions. Clearly mark any sample or reused text.

Before launch (required):
- All 32 correct photos.
- Real descriptions for all dishes, from the client. **Never launch with invented descriptions.**
- Complete text for every released language.

## 12. Open items

### Design
- [ ] Live test: is the detail popup readable with the current dimming?
- [ ] Live test: long translated descriptions against "SOLD OUT" on cards.

### DeepL (before integration; findings in section 7)
Keep the API key out of chat and out of the repository.
- [x] Account (checked 2026-11-27): the developer was asked for no card or payment, and the account shows no expiry date and no rate limit (none shown doesn't prove there is none). Allowance at the API tests: 1,000,000 characters, 1,006 used.
- [x] API key test: which host accepts the key.
- [x] API key test: `custom_instructions` with ID first (V1), then RU. Check one other target too, to confirm Developer access.
- [x] API key test: glossary, `context` and `model_type` on a few dishes.
- [x] API key test: protected brand words, and that tags are not billed.
- [x] The client consents to sending menu text to DeepL under the storage and training terms (confirmed by the developer, 2026-11-27).
- [x] Commercial use on Developer is allowed (confirmed by the developer, 2026-11-27).

### Planning
Resolved in the build plan (`docs/plans/BUILD-PLAN.md`): free-plan limits, backups, translation preview and caching, keeping the previous version live, availability delivery, and applying updates only on S1.
- [ ] The tablet is unlocked, so a Chrome session left signed in to Sanity could expose editing to customers. Staff sign out after changes (staff guide).
- [x] Fonts: Inter (EN, ID, RU, FR, ES), Noto Sans SC, KR and JP, all under the SIL Open Font License. Type scale in `app/src/styles/tokens.css`.
- [x] PNG exports of S1 and the language menu are in `docs/design/`.
- [ ] Review the Indonesian interface text. Since 2026-12-01 DeepL translates it from English (`app/src/i18n/id.json` is empty); see it with `npm run translate:preview -- --lang id`.
- [ ] V2: review the Russian, French and Spanish text (`npm run translate:preview -- --lang ru`, then `fr` and `es`). DeepL translated all three on 2026-12-01 and the results are cached. With that text, the layout check at 1366×1024 and 1280×800 found one cut-off card name: Russian "Tom Yum Stir Fry". The developer will fix all languages at the end, after Chinese, Korean and Japanese are added (decided 2026-12-01). Known problems (Claude's reading, not a native speaker's check):
  - Food meaning: RU Tofu Fried Rice description turns "Request to make vegan" into "Please prepare a vegan version". Beef & Broccoli description: FR "filet mignon" often means pork, and ES "solomillo" doesn't say beef. ES Szechuan Fried Rice "salsa de pimienta mala" can read as "bad pepper sauce".
  - Names: RU Chicken and Pork Pad Thai lose "Pad Thai"; RU "Tom Yum Stir Fry" is too long (suggested "Том Ям в воке"); RU "по-рецепту" shouldn't be hyphenated. FR and ES Pad Kra Pao names are inconsistent. ES puts Republic and XO before "Kway Teow".
  - Other: RU "с свиной" should be "со свиной" (Pork Chow Mein and Pork Pad Thai). RU filters and tags differ from the mockups (Рекомендуемое, Вегетарианское, Жарка в воке). FR idle prompt takes five lines. ES uses "tú"; the mockups use "usted".
- [ ] V3 to V5: review the Chinese, Korean and Japanese text (`npm run translate:preview -- --lang zh`, then `ko` and `ja`; cached text costs nothing). The developer will fix it with the other languages. Known problems (Claude's reading, not a native speaker's check):
  - **Meat and ingredients, fix first:** ZH "Pork Pad Thai" is 泰式炒河粉, which doesn't say pork (the pork tag and description do). ZH uses 豆豉 (fermented black beans) for tempeh in the tag and the Tempeh Pad Kra Pao name (the mockups use 天贝). KO Beef Pad Kra Pao says 녹두 (mung beans) for green beans; other KO dishes say 풋콩 or 강낭콩.
  - Vegan request: ZH Tofu Fried Rice "请制作纯素版本" and JA "ヴィーガン仕様での提供を希望" don't read as an option the customer can ask for.
  - Names: ZH Chicken, Tofu and Vegetable Pad Thai drop 河粉, so they don't read as Pad Thai. ZH Pad Kra Pao names don't say Kra Pao. ZH uses 炒面 for both Chow Mein and Fried Noodles. JA "XO風 Kway Teow" drops "fried". JA and KO spell Pad Kra Pao inconsistently.
- [ ] V3 to V5: redeploy the Studio (`npm run studio:deploy`), so the three translation fields move out of "Languages not released yet".
- [ ] S1 shows "Last updated … ago" in English, since no language has been chosen yet.
- [ ] Counter tablet specifications and a test on that device. The Android Studio emulator test with the Redmi Pad 10.61 configuration passed (2026-12-01); a test on the physical tablet is not recorded.
