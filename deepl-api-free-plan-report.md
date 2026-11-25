# DeepL API Free-Plan Research: Multilingual Menu Build
 
**Checked:** 2026-11-25 (official DeepL pages read in a browser; search used only to locate pages on official domains)
**Scope:** Build-time translation of a restaurant menu from English into ID, RU, FR, ES, ZH-HANS, KO and JA, using free options only.
 
---
 
## Bottom line
 
- The free option is the **DeepL API Developer** plan. It provides a **one-time** allowance of **1,000,000 characters** that does not reset, with **1 API key** and **1 glossary**.
- The allowance is sufficient for a menu of this size. Build-time translation means the text is translated once and cached, so usage is not repeated on each page load.
- Three terms need a decision before you rely on the plan:
  1. The terms allow DeepL to **store Developer content perpetually**.
  2. The Developer column shows **no "No data training" guarantee**.
  3. Where end users see unmodified output, the terms require **disclosure of DeepL**.
- Custom instructions and Style Rules are documented inconsistently (see Q3 and Q4). The Style Rules API may not be available on Developer.
- Glossaries are the most reliable tool for the brand and dish terms. Use the root code `zh` for ZH-HANS.
- The official way to protect a term from translation is `tag_handling=html` with `translate="no"`.
---
 
## Feature table (DeepL API Developer, free plan)
 
| Language | custom_instructions | Style Rules (`style_id`) | Glossaries (EN→target) | `context` | `model_type` |
|---|---|---|---|---|---|
| ID | Not confirmed ¹ | Not confirmed ² | Yes ³ | Yes ⁴ | Yes ⁵ |
| RU | Not confirmed ¹ | Not confirmed ² | Yes ³ | Yes ⁴ | Yes ⁵ |
| FR | Yes ⁶ | Not confirmed ² | Yes ³ | Yes ⁴ | Yes ⁵ |
| ES | Yes ⁶ | Not confirmed ² | Yes ³ | Yes ⁴ | Yes ⁵ |
| ZH-HANS | Yes ⁶ | Not confirmed ² | Yes ³ ⁷ | Yes ⁴ | Yes ⁵ |
| KO | Yes ⁶ | Not confirmed ² | Yes ³ | Yes ⁴ | Yes ⁵ |
| JA | Yes ⁶ | Not confirmed ² | Yes ³ | Yes ⁴ | Yes ⁵ |
 
**Footnotes**
 
1. The languages page lists ID and RU under "Style Rules & Custom Instructions". The official Python and Node libraries state that custom instructions require a target of `de`, `en`, `es`, `fr`, `it`, `ja`, `ko`, `zh` or their variants. These sources conflict, so the cell is marked "Not confirmed".
2. The Style Rules page says the API is "currently available only to Pro API subscribers". The pricing page lists "1 style rule list" for Developer. It is not confirmed whether Developer counts as Pro API access. All seven target languages are listed as supported.
3. Glossaries are included in Developer (1 glossary, 1,000 entries per language pair). All seven targets are listed with glossary support.
4. No plan or language restriction is documented for `context`. "Yes" is an inference from the statement that the API documentation applies to all API plans.
5. The docs state that all features and language pairs work with all `model_type` values. The same plan-level inference applies as in note 4. The libraries add a caveat (see Q4).
6. The docs and the libraries agree on language support. No plan restriction is documented, so the same inference applies.
7. Glossaries must be created with the root code `zh`, not `zh-Hans`.
---
 
## Q1. API plans
 
**Plan list.** The pricing page (https://www.deepl.com/en/pro#api, reached from `/en/pro-api`) lists three API plans:
 
- **Developer:** "Test out the API for free." It includes "One-time credit of 1 million characters", 1 API key, 1 glossary, 1 style rule list, 30 days of audit logs and a 1-day analytics period. "No data training" and "Cost control" are not included.
- **Growth:** $26.00 per month billed annually, plus usage. Includes 12 million characters per year. Extra characters cost $27.50 per million.
- **Enterprise:** custom pricing.
**One-time or recurring.** One-time. The DeepL help centre (https://support.deepl.com/hc/en-us/articles/360021200939-DeepL-API-plans) states "total translation limit of 1,000,000 characters" and "it will not reset". The usage-count article (https://support.deepl.com/hc/en-us/articles/360020685720-Usage-count-and-billing-in-DeepL-API) states "1,000,000 characters in total."
 
**Expiry.** No time-based expiry appears on any page read. **Not confirmed.**
 
**When the allowance runs out.** Per the help centre, the allowance does not reset, and you must upgrade to Growth to translate more. The error reference (https://developers.deepl.com/docs/best-practices/error-handling) lists HTTP 456 as a usage limit, and states that retrying will not succeed until the limit is raised, the period resets, or a glossary is deleted.
 
**Card and auto-charge.** The developer landing page (https://www.deepl.com/en/developers) says "Start free, no credit card required." I reached only the first step of sign-up (https://www.deepl.com/en/signup?cta=checkout&is_api=true&productId=api-developer), which shows "Test out the API for free" and a "Continue" button. Whether a later step requests a card is **not confirmed**. The terms (https://www.deepl.com/en/pro-license, section 5.1) say contracts require "payment information" in general. Whether Developer converts to a paid plan automatically is **not documented**. The Growth plan is described as an explicit upgrade.
 
**Older plans.** The help centre states "The DeepL API Free plan can no longer be purchased." The usage-count article describes the former plan as "up to 500,000 characters per month for free". The former API Pro plan had a monthly base price and no free characters. Terms section 3.3.3 lets DeepL "modify the functional scope of the DeepL API Developer at any time or to completely discontinue the free provision of the API at any time."
 
---
 
## Q2. Free-plan terms
 
Source for all points below: https://www.deepl.com/en/pro-license (section numbers as shown). The page shows no effective date, so the version currently in force cannot be dated.
 
- **Business use.** Section 8.1.1 limits use to the customer's "internal purposes". Sections 8.3.3 and 8.3.10 describe applications shown to end users, and section 8.3.10 applies section 8.3 to Developer. The terms therefore contemplate end-user products, but explicit permission for commercial use on Developer is **not confirmed**.
- **Retention.** Section 3.3.2 states that DeepL "reserves the right to perpetually store any Content or Processed Content." Section 3.1.2 (general rule) says only temporary storage is required for service delivery, and Developer is excepted by section 3.3.2.
- **Training.** The Developer column of the pricing page shows no "No data training" feature. Whether submitted text is used for model training on Developer is **not stated**. Section 8.1.1(g) prohibits customers from using DeepL output to "train a machine translation algorithm". This restricts the customer, not DeepL.
- **Personal data.** Section 8.3.11 states that "Customer shall not process any personal data with the API" on Developer. Menu text contains no personal data, so this does not apply.
- **Rate and key limits.** The pricing page lists 1 API key. The Service Specification (section 4) states the API is "designed to process at least 600 characters per minute and per Customer". That section names "DeepL API Pro or DeepL API Free", not Developer, so it may be out of date. A Developer-specific rate limit is **not confirmed**.
- **Ownership of output.** Section 7.4 states that rights in Processed Content "remain with Customer", while DeepL receives a licence to process content to provide the service.
- **Storing and displaying translations.** Permitted in principle, since the customer retains rights in Processed Content (section 7.4). See the attribution point below.
- **Attribution.** Section 8.3.3 requires that, where Processed Content is shown to end users without manual modification, the customer discloses that DeepL created it, "by either displaying the logo or the brand name (including the domain) of DeepL". Section 8.3.10 applies this to Developer. This applies to your menu if translations are displayed unedited.
---
 
## Q3. Feature limits and billing effects
 
- **custom_instructions.** Up to 10 instructions per request, each at most 300 characters. The docs state: "Custom instructions are compatible with all model_type values." Billing effect: none documented. (https://developers.deepl.com/docs/customize/custom-instructions)
- **Style Rules.** A list holds up to 200 custom instructions, each at most 300 characters, with no limit on configured rules. The list language must match the target. A root-language list (`en`) covers its variants. The page states: "The Style Rules API is currently available only to Pro API subscribers." Billing effect: none documented. (https://developers.deepl.com/docs/customize/using-style-rules)
- **Glossaries.** See Q5.
- **context.** "Characters included in the context parameter will not be counted toward billing." It has no size limit beyond the 128 KiB request limit. (https://developers.deepl.com/api-reference/translate; https://developers.deepl.com/docs/learning-how-tos/examples-and-guides/how-to-use-context-parameter)
- **model_type.** Accepts `quality_optimized`, `prefer_quality_optimized` (legacy, identical to `quality_optimized`) and `latency_optimized`. The default, when omitted, is `latency_optimized`. The docs state: "All features and language pairs are compatible with all model_type values." `model_type` applies to text translation only. (https://developers.deepl.com/docs/translate/understanding-model-types)
---
 
## Q4. Custom instructions vs Style Rules
 
**Difference.**
- **Custom instructions** are inline natural-language directives sent with each request in the `custom_instructions` array. Nothing is stored on the account.
- **Style Rules** are stored lists. Each list combines configured rules (dates, numbers, punctuation) with stored custom instructions, and is applied with `style_id`.
**API-only creation.** Both can be used through the API. Style Rules are managed through `/v3/style_rules` endpoints. A UI at deepl.com/custom-rules is also available, but it is not required.
 
**model_type restriction.** The docs state neither feature restricts `model_type`.
 
**Disagreement between docs and libraries.** The Python README (https://github.com/DeepL/deepl-python) states: "Requests combining custom_instructions and model_type: latency_optimized will be rejected." It also states that any request using `custom_instructions` uses `quality_optimized` by default. The Node README (https://github.com/DeepL/deepl-node) states the same restriction. The docs say compatibility with all `model_type` values.
 
Both libraries also state that `quality_optimized` "may be unavailable for some language pairs", whereas the docs state that all language pairs are compatible with all values. I could not determine whether the API enforces these restrictions or whether the libraries are documenting outdated behaviour.
 
**Recommendation.** Send `custom_instructions` with `latency_optimized` omitted, and test rejection behaviour for ID and RU before relying on it.
 
---
 
## Q5. Glossaries
 
- **Count and size.** One glossary on Developer, with 1,000 entries per language pair (pricing page). The docs state: "The number of glossaries per account is limited by your plan." Each dictionary holds up to 10 MB, and a glossary may hold several dictionaries. (https://developers.deepl.com/docs/customize/managing-glossaries)
- **Editable.** Yes. Use `PUT /v3/glossaries/{id}/dictionaries` to replace a dictionary and `PATCH /v3/glossaries/{id}` to merge entries.
- **Language pairs.** All seven EN-to-target pairs are listed as supporting glossaries. One glossary can contain one dictionary per pair, so one glossary can cover the full menu. A cap on dictionaries per glossary is **not confirmed**.
- **Variant codes.** The docs state: "Glossaries must be created with the root code." Use `ZH` (not `ZH-HANS`), `FR`, `ES`, `KO`, `JA`, `ID` and `RU`. (https://developers.deepl.com/docs/customize/customizations-for-variants)
- **Applying.** Pass `glossary_id` with `source_lang=EN` in `/v2/translate`. If `source_lang` is omitted, the glossary must contain a dictionary for the detected pair.
---
 
## Q6. Keeping words untranslated
 
**Official method.** Set `tag_handling=html` and mark the term with `translate="no"` or `class="notranslate"`. The HTML guide states that `translate="no"` "also works for individual terms inside plain text, such as product names that should stay the same in every language." (https://developers.deepl.com/docs/xml-and-html-handling/html)
 
For XML input, use `tag_handling=xml` with the `ignore_tags` parameter. The XML guide notes that v2 parsing is strict, and invalid XML returns "Tag handling parsing failed, please check input." HTML is more forgiving, so it is the better choice for menu strings.
 
**Languages.** The languages page lists "Tag Handling" for all seven targets.
 
**Billing.** The usage-count article states that the characters of HTML or XML tags, "including all their attributes and values", are not counted when `tag_handling` is `xml` or `html`.
 
**Plan.** Tag handling is listed for Developer on the pricing page.
 
**Limitation.** The docs do not state whether a brand word stays untranslated in every target language. Test this (see below).
 
---
 
## Corrections to the earlier summary
 
- The earlier report stated that the Developer API host was unconfirmed. The quickstart (https://developers.deepl.com/docs/getting-started/quickstart) states: "If you chose a free API plan, replace https://api.deepl.com with https://api-free.deepl.com." Which host Developer keys use is still not confirmed, but the docs point to `api-free`.
- The earlier 600-characters-per-minute point is accurate, but the section it comes from names the old "API Pro / API Free" plans, so it may not apply to Developer.
- The earlier report gave fewer quotes than requested. This file adds the verbatim quotes available from the pages read.
---
 
## Not loaded or not confirmed
 
- No page was blocked, and no CAPTCHA or cookie banner appeared.
- Not read in the browser: the data-security page, the payment-methods article, the API-key management page and the Style Rules API reference.
- The Developer "See more features" panel did not open any additional content.
- Whether Developer is charged automatically after the allowance, whether Developer may be used commercially, and whether Developer content is used for training: **not confirmed**.
---
 
## How to confirm the open items yourself
 
1. **Card at checkout.** Start sign-up at https://www.deepl.com/en/signup?cta=checkout&is_api=true&productId=api-developer, see whether a later step asks for a card, and stop before entering any payment details.
2. **Remaining allowance.** In the DeepL account usage page, or with `GET /v2/usage`, confirm the 1,000,000 characters and any expiry.
3. **API host.** Send a test `POST /v2/translate` to `https://api-free.deepl.com` and to `https://api.deepl.com` with your key. The host that accepts the key is the one to use.
4. **Style Rules on Developer.** Call `GET /v3/style_rules` with your key. A 403 or 456 response indicates it is not included.
5. **custom_instructions for ID and RU.** Send `POST /v2/translate` with `target_lang=ID` (then `RU`), one instruction and no `model_type`. Compare the response status against the docs and the libraries.
6. **Glossary dictionaries.** Create one glossary with seven EN dictionaries (targets `ID`, `RU`, `FR`, `ES`, `ZH`, `KO`, `JA`) and read the response for errors.
7. **Protected brand word.** Translate `Nasi <span translate="no">Rice Republic</span> bowl` with `tag_handling=html` into all seven targets. Confirm the brand word is unchanged and the tags are not billed (`show_billed_characters=true`).
 