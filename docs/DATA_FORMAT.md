# NBFC Brief: public data format (schema `nbfc-brief`, version 1)

The app reads two sources and picks the fresher one:

| Source | Path | Written by |
|---|---|---|
| JSON contract (preferred) | `/data/latest.json` and `/data/YYYY-MM-DD.json` | the publisher's daily run, or `export_json.py` |
| Legacy bundle (fallback) | `/data.js` (`window.BRIEFING = {...}`) | `publish.py` from `days/<date>/*.md` |

## Freshness rule (app side)

1. Fetch `/data/latest.json` and read the `generated` stamp from the first bytes of `/data.js` (a Range request).
2. Use the JSON only if `schema == "nbfc-brief"`, `schema_version == 1`, `today` is present, **and** `generated` is the same as or newer than data.js's `generated`.
3. If `/data.js` is absent, a valid JSON is used on its own. If the JSON is absent, invalid or older, the app uses data.js.
4. To force a source for testing, add `?src=json` or `?src=legacy`.

So a stale `data/` folder can never show an old edition. Publish both sources in the same commit, with the same `generated`.

## `data/latest.json`

```json
{
  "schema": "nbfc-brief",
  "schema_version": 1,
  "generated": "2026-10-30T07:15:09",
  "latest": "2026-10-30",
  "days":   [ <index entry>, ... ],
  "series": { "<item key>": { "YYYY-MM-DD": number|null, ... } },
  "today":  <day>
}
```

- `generated` is an IST timestamp without an offset (`YYYY-MM-DDTHH:MM:SS`).
- `days` has one index entry per edition, newest first: `id, label, weekday, is_monday, due, filed, core_found, reports[{key, section, title, missing, expected, words, sources}]`.
- `series` covers up to the last 30 editions. `null` is a gap: the figure was not in that day's report. A gap is never filled from another day.
- `series_seed` (optional) is written only when an optional seed file was merged: `{"file": "data/history.json", "dates": n, "first": "YYYY-MM-DD", "last": "YYYY-MM-DD"}`. See "Optional history seed" below.

## Optional history seed: `data/history.json`

Sparklines draw from `series`. A new edition has one point per figure, so the app shows a quiet "new" placeholder until two editions exist. To start with a history, the publisher may commit a seed of earlier figures:

```json
{ "_meta": "optional note for people, ignored",
  "<item key>": { "YYYY-MM-DD": number|null, ... } }
```

- Numbers keyed by edition date only: no text, labels, sources or notes. Keys starting with `_` are ignored.
- The seed fills only dates that are **not** live editions and are older than the newest one. A live edition always wins, including its gaps (`null`).
- Nothing is carried forward. A date without a figure stays `null` and is drawn as a gap.
- `export_json.py` merges it into `series` (the last 30 dates across seed and live editions) and sets `series_seed`. When the app falls back to `data.js`, it fetches `data/history.json` only if `latest.json` has `series_seed`, with a 2.5 s limit, and merges it with the same rules.
- A missing, malformed or slow seed is ignored: the export still succeeds and the app still renders.
- `?seed=0` disables the app-side seed fetch and `?seed=1` forces it (for testing).

### Sparkline states (app)

| Figures in the 14-date window | Shown | Column header |
|---|---|---|
| 0 | faint dashed baseline and "—" (label: "No figure yet; trend builds as editions accumulate") | Trend |
| 1 | faint dashed baseline, a quiet end dot and "new" (label: "Trend builds as editions accumulate") | Trend |
| 2–13 dates | line with an end dot, coloured by the day's direction; fewer than 4 dates are drawn right-aligned and short | Trend |
| 14 dates | full 14-date sparkline | 14d |
- `today` is the full day for `latest`. Older days load on demand from `data/<id>.json`, which has the same `<day>` shape.

## `<day>`

| Field | Type | Notes |
|---|---|---|
| `id` | `"YYYY-MM-DD"` | edition date (IST) |
| `label`, `weekday`, `is_monday` | string, string, bool | for display |
| `due`, `filed` | int | desks expected and desks filed |
| `reports[]` | object | `key` is one of `01-daily-watch`, `02-regulation`, `03-weekly-analysis` (Mondays). Also `section, kind, title, when, expected, missing, content` (Markdown), `words, sources` |
| `key_numbers` | object | `core_total, core_found, items[]` (see below) |
| `mfl_market[]` | object | "Muthoot Fincorp in the market" (see below) |
| `stories[]` | object, optional | structured news cards; if absent, the app parses them from the news report |
| `rules[]` | object, optional | structured circulars; if absent, the app parses them from the regulation report |
| `rules_note` | string, optional | one line under the circulars, e.g. "No new RBI circular today." |
| `reg_calendar[]` | object, optional | "Regulatory calendar" (see below) |

A desk that has not filed yet has `missing: true` and no `content`. The app shows it as not filed yet (today) or as not arrived (older days). A partial day is valid.

### `key_numbers.items[]`

`{key, label, group, value, change, asof, value_num, sources[{label,url}]}`

- `value_num` is the number used for the sparkline. `null` means ambiguous, so it is plotted as a gap. If `value_num` is omitted, the app parses `value`.
- Peer keys are for listed companies only. **Muthoot Finance (`muthoot`) is a peer and is never Muthoot Fincorp.** Muthoot Fincorp's own items go in `mfl_market`, never in the peer set.

### `mfl_market[]`

`{kind, name, value, asof, asof_label, source{label,url}}`

- `kind` is one of `ncd` | `rating` | `news` | `watch`.
- `asof` is ISO; `asof_label` is the human form.
- Only Muthoot Fincorp Ltd's own public items belong here (NCD issue status, ratings, filings, news).
- No source means no row.

### `stories[]`

`{title, dek, sentiment, tag, mfl_impact, sources[{label,url}]}`

- `sentiment` is read from Muthoot Fincorp's point of view: `positive` | `negative` | `watch` | `neutral`. Leave it out when the report does not say; the app then shows no chip.
- `mfl_impact` is rendered under **"Possible impact on Muthoot Fincorp"**. See the editorial rules below.

### `rules[]`

`{issuer, ref, date, title, tag, effective, applies_to_mfl, url}`

- `issuer` is `RBI` | `SEBI` | `IBBI`.
- `applies_to_mfl` is `true` | `false` | `"unclear"`. "unclear" means the report could not yet tell; it is never guessed.

### `reg_calendar[]`

`{date, issuer, item, applies_to, source}`

- `date` is `YYYY-MM-DD` and required.
- `issuer` can be `null`, shown as "issuer not stated".
- `applies_to` is free text or `null`.
- `source` is `{label,url}`, a URL string, or `null` (shown as not linked).
- On the live edition the app hides past dates, sorts by date and labels entries "today", "tomorrow" or "in N days".

## Editorial rules for `mfl_impact` (and any MFL-facing text)

- **Neutral and third person.** Describe the possible effect on Muthoot Fincorp Ltd, for example "Higher gold prices raise the collateral value behind gold loans across lenders, including Muthoot Fincorp." Do not use "we", "our", "you", or instructions to the company or the reader.
- **No NCD or securities solicitation.** Do not use wording such as subscribe, apply now, invest, book your, or limited window. Do not present coupons or yields as an offer, and do not use calls to action. Issue facts (open/close dates, subscription multiples, ratings) may be stated with their source.
- **Not advice.** The footer says the notes are neutral context and not investment or financial advice. Keep the text consistent with that.
- Every figure carries its source. A missing figure is stated as missing and never carried over from another day.
- Muthoot Finance is a separate listed peer and must never be written as, or merged with, Muthoot Fincorp.

## What must never be in the public data

The public files carry only the three desks above. Strip these before publishing:

- lesson or tutorial sections and self-test questions;
- spoken-script fields;
- salutations or names addressed to a specific reader, and "for <person>" preambles;
- internal file paths and agent prompts.

The legacy `data.js` must be cleaned the same way, because the app falls back to it.

## Producing the JSON from data.js

```
python3 export_json.py        (publish.py runs it automatically)
```

This reads `data.js` plus optional `days/<id>/structured.json` sidecars, which may hold `stories`, `rules`, `rules_note`, `reg_calendar`, `mfl_market`, `items_sources` and `items_value_num`. It writes `data/<id>.json` and `data/latest.json` with the same `generated`.

To check the output: `python3 tests/test_contract.py data`.

## Story tags (search and filters; additive)

Every `data/<id>.json` day (and `latest.json` → `today`) carries three additive fields. `data.js` does not carry them, and no existing field changes.

| Field | Where | Notes |
|---|---|---|
| `story_tags[]` | day | one entry per story unit, in report order |
| `tags` | day, and each `latest.json` → `days[]` index entry | union of the day's story tags |
| `tag_labels` | day, and `latest.json` top level | `{slug: display name}` for every slug used in that file (latest.json: all days) |

Stories are not separate objects in the reports (the app parses them from Markdown), so tags sit in a parallel list that points back at the text:

```json
{"n": 1, "report": "01-daily-watch", "section": "URGENT / High Impact", "kind": "story",
 "title": "Muthoot Finance explains its Stage 3 jump: ...",
 "tags": {"companies": ["muthoot-finance"], "regulators": ["rbi"], "topics": ["asset-quality", "gold-loan", "results"]}}
```

- `report` is the report `key`; `section` is the `##` heading without emoji; `title` is the story's bold lead, `###` heading or first sentence (plain text, max ~160 chars).
- `kind`: `story` (numbered items under "URGENT / High Impact"), `circular` (items under "New Regulatory Updates"), `calendar` ("Regulatory calendar" lines), `analysis` (one per `##` section of the Monday weekly), `item` (every other bullet, paragraph or table row in a news section).
- Skipped: the preamble, "Key numbers", source lists and "sources checked" checklists, and "No significant developments" / "No new …" lines.
- `tags` always has all three keys: `companies`, `regulators`, `topics`. Each is a sorted, de-duplicated list of lowercase kebab-case slugs, possibly empty.
- If a day has structured `stories[]`, `rules[]` or `reg_calendar[]` (sidecar), each of those objects also gets the same `tags` object.

**Vocabulary**

- regulators: `rbi`, `sebi`, `ibbi`, `mca`, `nhb`, `irdai`, `govt`
- topics: `gold-loan`, `ncd`, `rating`, `results`, `circular`, `funding`, `rates`, `gold-price`, `markets`, `asset-quality`, `microfinance`, `digital-lending`, `ipo`, `m-and-a`, `enforcement`, `macro`, `housing-finance`, `vehicle-finance`, `policy`, `ai-tech`
- companies: `muthoot-fincorp`, `muthoot-finance`, `muthoot-microfin`, `manappuram`, `bajaj-finance`, `bajaj-housing-finance`, `shriram-finance`, `iifl-finance`, `lic-housing-finance`, `cholamandalam`, `poonawalla-fincorp`, `l-and-t-finance`, `hdb-financial`, `tata-capital`, `aditya-birla-capital`, `piramal-finance`, `mahindra-finance`, `pnb-housing-finance`, `equitas-sfb`, `navi-finserv`, `sbi`, `hdfc-bank`, `icici-bank`, `axis-bank`, `kotak-mahindra-bank`. The list can grow; read display names from `tag_labels`.
- **`muthoot-finance` (listed peer) and `muthoot-fincorp` (Muthoot Fincorp Ltd) are separate slugs and never merged.**

**How tags are derived** (`export_json.py`, `tag_day`)

- Word-boundary keyword regexes over the story title and body, read from the repo's own `days/<id>/<key>.md`. URLs are stripped first, so a link alone never adds a tag.
- "Possible impact on Muthoot Fincorp" / "why it matters" lines are not used for matching, so a story is tagged by what it is about, not by its impact note.
- Companies and topics named in the section heading apply to every item in it (e.g. "Muthoot Fincorp in the market" → `muthoot-fincorp`, "Credit Rating Actions" → `rating`).
- Items under "New Regulatory Updates" that name a regulator also get `circular`.
- `ai-tech` (**AI & tech**, from 17 Dec 2026): added by keyword phrases only, never by a bare "AI". Case-insensitive phrases: "artificial intelligence", "generative AI", "GenAI", "machine learning", "deep learning", "large language model(s)", "agentic AI", "quantum technology / computing / secure / readiness", "Q-SAFE", "technology governance", "cybersecurity". Case-sensitive phrases ("AI" must be capitals): "RAAI", "LLM(s)", "AI-driven / AI-based / AI-powered / AI-led / AI-enabled / AI-generated", "AI model(s) / tool(s) / governance / strategy / guidance / agent(s) / adoption / risk(s) / system(s) / use", "adoption / use / deployment of AI", "third-party AI", "responsible AI", "AI in/for (the) P&L / finance / lending / credit / banking / NBFCs". So "Annex AI" (a roman-numeral annex), "AIF", "AIFI", "AIR" and "said" never tag. An explicit `<!-- tags: topics=... -->` comment replaces the derived topics as for every other tag, so `topics=ai-tech` adds it and a list without `ai-tech` removes it. `ai-tech` does not change a card's `category`; the app picks the AI & tech chip from the tag.
- Failure-safe: if tagging fails for a day, that day is exported without tag fields and publishing continues.

**Override.** Put an HTML comment on its own line inside the story (right under its first line is clearest):

```
<!-- tags: companies=muthoot-finance,manappuram; regulators=rbi; topics=gold-loan,results -->
```

Each key given replaces the derived list for that story; keys left out keep the derived tags. `publish.py` removes these lines, so they never reach `data.js`, the report `content` or the page.

## Gold and LTV (`gold`, additive)

When the day's `01-daily-watch` report has a `## 🪙 Gold and LTV` table, the day (in `data/<id>.json` and in `latest.json` → `today`) carries a top-level `gold` object. **If the section is missing, there is no `gold` key, and the app hides the card.** Past editions have no table, so `gold` starts with the first edition that has one. Earlier history comes only from the series (see below).

The table uses fixed row labels; the exporter matches them by their start:

| Item (row label starts with) | → field |
|---|---|
| `IBJA 999` | `ibja.rate_999` (Value), `ibja.prev_999` (Previous) |
| `IBJA 916` | `ibja.rate_916`, `ibja.prev_916` |
| `Gold spot US$/oz` | `spot.usd_oz`, `spot.prev_usd_oz` |
| `Gold spot ₹/10g` | `spot.inr_10g` (its Source link → `spot.inr_source`) |
| `AGLOC max LTV 85%` / `80%` / `75%` | `agloc.ltv_85` / `ltv_80` / `ltv_75` (Previous → `agloc.prev.*`) |
| `AGLOC jewellery reference` | `agloc.ref_price` |

Columns are `Item | Value | Previous | Change | Effective | Source`. `Change` is not read: the UI works out the change from the current and previous values.

```json
"gold": {
  "ibja":  {"rate_999": 13752, "rate_916": 12599, "prev_999": 14005, "prev_916": 12829, "session": "PM",
            "date": "2026-11-02", "prev_date": "2026-10-30", "source": "https://ibjarates.com/"},
  "spot":  {"usd_oz": 3990.4, "prev_usd_oz": 4012.1, "inr_10g": null, "as_of": "2026-11-03 07:10 IST",
            "as_of_display": "3 Nov, 07:10 IST",
            "source": "https://www.reuters.com/markets/commodities/", "inr_source": null},
  "agloc": {"ltv_85": 10709, "ltv_80": 10079, "ltv_75": 9449, "ref_price": 12599, "from": "2026-11-03", "to": "2026-11-03",
            "prev": {"ltv_85": 10904, "ltv_80": 10263, "ltv_75": 9621, "ref_price": 12828, "from": "2026-10-31", "to": "2026-11-02"},
            "source": "https://www.agloc.org/"}
}
```

- Numbers: thousands separators (including Indian `1,23,456`), `₹`, `Rs` and `US$` are stripped. `—`, `-`, `n/a` or an empty cell becomes `null`. Any value can be `null`, and nothing is computed or derived.
- `ibja.session` is `AM` or `PM`, read from Effective (e.g. `2026-11-02 PM`). `ibja.date` is the date in Effective. `prev_date` is a date written in the 999 row's Previous cell (e.g. `14,005 (2026-10-30 PM)`), else `null`.
- `agloc.from` and `agloc.to` come from Effective (`2026-10-23 to 2026-10-23`); rows marked `same` share them. `agloc.prev` is `null` when no Previous value is given. Its `from` and `to` come from dates written in a Previous cell, else `null`.
- `spot.as_of` is kept exactly as written (e.g. `2026-11-02 1849 GMT (2026-11-03 00:19 IST)`). `spot.as_of_display` is the
  first date and time in it, formatted for display like `2 Nov, 18:49 GMT` (day, short month, 24-hour time, zone as written);
  `null` when `as_of` is null or has no readable date and time.
- A group (`ibja`, `spot`, `agloc`) is present only if at least one of its rows is in the table.
- Failure-safe: a malformed table means no `gold` key for that day, and publishing continues.

### Gold series

`latest.json` → `series` also has `ibja999`, `ibja916` (₹/g, the latest session, normally PM), `agloc_ltv85`, `agloc_ltv80`, `agloc_ltv75` and `agloc_ref` (₹/g). `goldspot` is unchanged and still comes from Key numbers. The format is the same `{ "YYYY-MM-DD": number|null }`, with these differences:

- **Gold points are keyed by the figure's own date, not the edition date**: the IBJA rate date, and for AGLOC the period start (`from`). AGLOC periods often span days, such as Saturday to Monday. `data/history.json` → `_agloc_periods` maps each period start to its end (keys starting with `_` are notes and are ignored as series).
- Points come from `data/history.json` (the backfill), and an edition's `gold` object wins on the same date. Both the current and `prev` values are used, each on its own date. The series holds only dates up to the newest edition, and the last 30 points per key.
- These keys do not change the date axis of the other series.
- Backfill (committed 3 Nov 2026):
  - AGLOC: every published period from 1 Oct 2026, from the historic LTV table on https://www.agloc.org/. All four columns are published for these periods, and nothing is computed.
  - IBJA: trading days from 1 Oct 2026, from the "Previous 30 Days" PDF on https://ibjarates.com/. These are PM rates per 10 g divided by 10, so a figure may have one decimal.

## Cards (`cards[]`, additive)

Every day file (`data/YYYY-MM-DD.json`) and `latest.json` → `today` carry `cards[]`: one card per story, item, circular,
calendar row or analysis unit, in the same order and with the same `n` as `story_tags[]` (which stays). `data.js` never
has cards. Units with no usable title (for example a bare table header row) get no card.

| key | type | notes |
|-----|------|-------|
| `id` | string | `YYYY-MM-DD-<report>-<n>`, e.g. `2026-11-02-news-1`; seed circulars use `seed-<ref-slug>` |
| `n` | int | unit number within the edition; matches `story_tags[].n` |
| `date` | ISO date | edition date |
| `report` | `news` \| `rules` \| `weekly` | |
| `section` | string | the `##` heading the unit sits under |
| `kind` | `story` \| `item` \| `circular` \| `calendar` \| `analysis` | |
| `category` | string | one of `regulation`, `muthoot-fincorp`, `peers`, `gold`, `markets`, `results`, `ratings`, `deals`, `asset-quality` |
| `title` | string | heading or lead sentence, bracket tags (`[NEW]`, `[CIRCULAR]` …) and list numbers removed |
| `summary` | string \| null | at most 2 sentences of plain text; never the impact line |
| `impact` | string \| null | the "Possible impact on Muthoot Fincorp:" line, text only; null when absent |
| `source` | `{name, url}` \| null | first cited link; `name` from a domain map (RBI, SEBI, Economic Times …). Links to exa.ai, stockfin.ai, trackliveprice, makro.live and stockwatch.live are never used |
| `tags` | `{companies, regulators, topics}` | same slugs as `story_tags` |
| `reg` | object | circular cards only, see below |

Category: rules-report units are `regulation`; news sections map by section name (gold, results, ratings,
deals, asset quality, peers, markets, Muthoot Fincorp); anything else falls back to tag priority. A tags comment may set it:
`<!-- tags: category=ratings -->`.

### `reg` (circular cards)

`{ref_no, regulator, applies_to[], issued, effective, status, url}`

- `ref_no`: the reference exactly as published (e.g. `RBI/2026-27/301 DoR.AML.REC.253/14.06.001/2026-27`,
  `HO/(201)2026-DDHS-POD1/I/24467/2026`, `IBBI/CIRP/109/2026`).
- `regulator`: `RBI`, `SEBI`, `IBBI`, `NHB`, `FIU-IND`, …
- `applies_to`: slugs such as `nbfcs`, `banks`, `arcs`, `aifis`, `hfcs`, `debenture-trustees`, `intermediaries`, `fpis`.
- `issued`, `effective`: ISO dates. `status`: `new` \| `draft` \| `in-force` \| `deadline`. `url`: the official page.
- Parsed from the markdown (Reference / Addressed to / effective lines). An override comment under the `### ` heading wins:
  `<!-- reg: ref=RBI/2026-27/301; applies=nbfcs,banks; issued=2026-10-27; effective=2026-10-27; status=new; title=... -->`
- Unknown fields are `null`, never guessed. A circular card gets `reg` only when it has a ref no., an official link or an
  override.
- `<!-- tags: -->`, `<!-- reg: -->` and `<!-- ncd: -->` comments are stripped from `data.js` and from all text fields.

## `latest.json` → `latest_circulars[]`

Circular cards (with `reg`) from the last 10 days of editions (newest edition inclusive), newest `reg.issued` first. The
first coverage of each instrument is kept (dedup by the first token of `ref_no`). Verified entries from
`data/circulars_seed.json` are merged in: they fill unknown `reg` fields of a matching card and add instruments the
editions did not cover.

`data/circulars_seed.json`:

```json
{"circulars": [{"ref_no": "...", "regulator": "RBI", "title": "...", "summary": "...", "issued": "YYYY-MM-DD",
                "effective": null, "applies_to": ["nbfcs"], "status": "new", "url": "https://www.rbi.org.in/..."}],
 "deadlines": [{"date": "YYYY-MM-DD", "title": "...", "regulator": "SEBI", "ref_no": "...", "url": "...", "status": "deadline", "date_text": null}]}
```

Only official sources (rbi.org.in, sebi.gov.in, ibbi.gov.in, nhb.org.in, fiuindia.gov.in). Entries without `url`,
`ref_no` or `issued` are ignored.

## `latest.json` → `deadlines[]`

`{date, title, regulator, ref_no, url, status, date_text}` from calendar, deadline and watchlist sections, circular `effective`
dates and the seed. Upcoming first (ascending), then past items newest first; items more than 30 days before the newest
edition are dropped. Same-date rows that describe the same thing are merged. `regulator`, `ref_no` and `url` may be null.
- A date written as a range (e.g. `2–4 Dec 2026`, `28 Nov–2 Dec 2026`) parses to its **end** date in `date`;
  `date_text` keeps the range as written. `date_text` is `null` for single dates.
- `url` is the exact circular or press release. A bare index page (RBI `NotificationUser.aspx`,
  `BS_CircularIndexDisplay.aspx`, etc. with no `Id`) is not a source and is dropped; a `deadlines` entry in
  `data/circulars_seed.json` (`{date, title, regulator, ref_no, url, status}`) fills the exact URL.
- `title` drops the trailing `(Regulator ref)` and `(link)` text, since those have their own fields.

## `mfl_ncd` (day files and `latest.json`, both levels)

Status of a current Muthoot Fincorp public NCD issue, or `null` when there is none. Never Muthoot Finance. Status only,
no solicitation or rate card.

`{issue, open, close, size_cr, rating, coupon_range, bids: [{date, times_subscribed}], status, source: {name, url}}`

- `status`: `open` \| `closed` \| `upcoming`. `bids` accumulate across editions for the same issue, oldest first.
- Each bid may carry `source: {name, url}`: the source the edition markdown cites for that figure (the `source=` beside `bids=` in the `<!-- ncd: -->` override, the Bids row's own link, or the link in a prose sentence that states the figure). A bid with no cited source is left out. Earlier bids are carried forward only into an edition whose markdown restates the bid series (a `bids=` override or a Bids row), and keep the source they were cited with. An edition with no bid series carries nothing forward; it shows only a figure its own prose states with a source link. When bids are shown, `mfl_ncd.source` is their shared cited source, or `null` when they cite different sources.
- Parsed from Muthoot Fincorp NCD lines; sources are the exchange, company IR / offer documents, or Chittorgarh for bids.
- Override: `<!-- ncd: issue=Tranche I; open=2026-10-23; close=2026-11-05; size_cr=500; rating=...; status=open -->`,
  or `<!-- ncd: none -->` to force `null`.
- Fields not in the edition (e.g. `coupon_range`) are `null`.
- Size is the issue size (base + green shoe), never the shelf limit or a minimum subscription.

Public data never has `lessons`, `quiz` or any `teaching` key or category (`tests/test_contract.py` checks this).
## App-side notes: search and gold card (app only; no data change)

These notes describe how the app reads the fields above. They add no fields and change no existing format. `publish.py` and `export_json.py` need no change.

**Search (`search.js`, loaded only when search opens)**

- Index sources: `data/latest.json` (`days[]` list, `tag_labels`) plus every `data/<id>.json` it lists. The index uses only this site's own `data/` files.
- Indexed units: report stories and items (the same Markdown units `story_tags[]` describes), key-numbers glance items, `rules[]` / circulars, `reg_calendar[]`, Monday weekly sections, `mfl_market[]`, and the gold rows when a day has `gold`.
- Tags for each unit, in order: (1) the `story_tags[]` entry with the same `report` + `section` + `title` (a title prefix of 5 or more characters within the same report and section also counts); (2) the same `report` + `n`; (3) app-side keyword heuristics (fallback for editions without `story_tags[]`; such docs are marked internally). Sidecar `stories[]` / `rules[]` / `reg_calendar[]` use their own `tags`.
- The app skips the same lines the exporter skips: "sources checked" checklists, "No new …" / "No significant …" lines, and table header rows. It merges field lines (What / Issuer / Date / Source / Status / Why it matters / MFL impact …) into the item above them.
- Labels: `tag_labels[slug]`. If a slug has no label, the app uses title case with acronyms kept (RBI, NCD, IPO …).
- Cache: IndexedDB `<namespace>-search`, keyed by `latest.json` → `generated`. A new `generated` rebuilds the index. Nothing is written back to `data/`.
- Route: `#/search?q=…&co=…&rg=…&tp=…`. Filter values are comma-separated slugs. Result links open `#/<id>/read/<key>?hl=<item>&sec=<heading id>` (or the matching edition view) and scroll to and highlight the item.

**Gold card (`gold`, see "Gold and LTV")**

- Reads `gold.ibja`, `gold.spot` and `gold.agloc` (with `agloc.prev`) as documented. Day change is `value − prev_*`, shown as absolute and %. A null value or prev shows "—".
- The AGLOC period is shown as `from – to` (for example "Fri 31 Oct – Mon 3 Nov"). AGLOC series are drawn as steps.
- Sparklines use the series keys `ibja999`, `ibja916`, `goldspot`, `agloc_*`. Gold keys keep their own date axis and never add edition dates.
- The card is hidden when the day has no `gold`. The compact card is on Today and the full card on Markets.
- The test fixture is `tests/fixtures/gold-day.json` only. It is never in `data/`.


## App-side notes: Topics hubs, story cards and latest circulars (app only; no data change)

These notes describe how the app reads data that already exists. They add no fields and change no existing format. `publish.py` and the exporter need no change.

- Topics (`hubs.js`, loaded on first visit to `#/topics`): hubs are Regulation, Muthoot Fincorp, Peers, Gold, Markets, AI & tech, Results, Ratings, Deals, Asset quality. Routes: `#/topics`, `#/topic/<slug>`, `#/peer/<slug>`. Each hub is a filter over the search index (see "Search" above), so it uses only this site's own `data/` files.
- Hub membership uses `story_tags[]` (topics, companies, regulators) and the report section. Regulation takes circulars, `reg_calendar[]` items and the units of the rules report; a regulator tag alone does not put a news story in Regulation (it still lights the Archive dot for that day).
- Item titles drop the brief's list numbering ("1. ") and a leading `[CIRCULAR]` / `[DRAFT]` / `[CONTEXT]` label; the label is shown as the kind, and `[DRAFT]` sets the status to draft.
- Latest circulars (Today strip and Regulation hub): `latest.json` → `latest_circulars[]` and `deadlines[]` when present; otherwise derived from the last 10 days of `rules[]` / rules-report items that carry a `[CIRCULAR]`-style label, a regulator reference number or a `reg` object. Sub-headings and one-word table rows of the rules report are not shown as circulars. Empty fields are hidden.
- Story cards on Today: `today.cards[]` when present (with `category`, and `reg` on circular cards); otherwise built from the stories in the reports. The impact line is labelled 'Possible impact on Muthoot Fincorp'. "Read full report" opens `#/<id>/read/<key>?hl=<item>`.
- Muthoot Fincorp hub: `latest.json` → `mfl_ncd` when present, labelled "Status only; not an offer or a recommendation"; otherwise the latest `mfl_market[]` NCD items.
- Archive: the topic picker dims days without that topic (from the day's `tags`, refined by the search index once it is built).
- The search index version is 6 (it rebuilds once after this update).

### AI & tech hub (app only; 17 Dec 2026)

- Route `#/topic/ai-tech`. It lists every indexed item whose `topics` include `ai-tech` or `digital-lending`, newest first, with the plain "Latest" feed (no company list, like Markets). Dated deadline/calendar rows are left out, because the same deadline repeats in every edition; the rule itself is listed as a circular.
- A card whose `tags.topics` include `ai-tech` shows the "AI & tech" chip and the AI & tech slider art (Today cards, lead slider, More stories and hub feed cards), unless it is a Muthoot Fincorp card. Cards tagged only `digital-lending` keep their usual chip.
- Until editions carry `ai-tech` tags (they appear after the next publish with the updated exporter), the hub shows the digital-lending items already in the data, or "Nothing filed under this topic yet."

### Lead stories slider (app only; no data change)

On the latest edition's Today page, `parallax.js` shows the first 5 news cards (after the `dup_of` fold, skipping "no new update" filler) as a Lead stories strip with our own topic art. Each opens its `?card=<id>` report; the last slide and the "News desk →" link open the News desk. Those 5 leave the story list; the next 5 sit under "More stories". The News desk and archived editions are unchanged. No new fields are read.

## Peer intelligence (`peer_intel`, additive; content upgrade step 1, 11 Nov 2026)
Built by `content_upgrade.py` (called from `export_json.export()`), identical in both repos.
- **Inputs:** `data/peer_intel_seed.json` (entries re-read from filings; public-safe, no private fields) plus any
  `### <Peer> Q2 FY27 results` unit in `01-daily-watch.md` carrying `<!-- peer: id=pi-<company>-q2fy27; company=<slug>;
  period=Q2 FY27; basis=consolidated|standalone; results=YYYY-MM-DD:<url> -->` (block format: plan §8).
- **Outputs:** `data/peer_intel.json` = `{schema_version, generated, entries: {<id>: PeerIntel}}` (all entries; same
  `generated` as `latest.json`); `latest.json → peer_intel[]` = entries whose newest event is within 21 days of the
  newest edition; a day file gets `peer_intel[]` only for entries its own markdown created; a card announcing the
  results gets `peer_intel_id`.
- **Companies:** only `muthoot-finance`, `manappuram`, `iifl-finance`, `shriram-finance`, `bajaj-finance`.
  Muthoot Fincorp is never a peer entry; Muthoot Microfin (group company) gets none.
- **PeerIntel:** `{id, story_id, company, company_name, period, basis, events[], metrics[], guidance[]?, quotes[]?,
  non_disclosures[]?, mfl_compare[]?, impact?, impact_label?, updated}`; private adds `blind_spots[]?`, `impact_deep?`.
  Absent optional keys are omitted.
  - `events[]`: `{type: results|investor-deck|call-transcript|call-recording|rating-rationale|annual-report, date, source}`.
    At least one Tier-1 filing is required; press alone never creates an entry.
  - `metrics[]`: `{key, label, unit, value, prev_value, prev_period?, qoq_pct, yoy_pct, computed, disclosed, note?,
    last_disclosed_period?, source{name,url,page?}}`. Keys: `aum, gold_aum, disbursements, yield, cof, nim, spread,
    opex_ratio, credit_cost, gnpa, nnpa, pcr, crar, roa, roe, pat, branches, gold_tonnes, avg_ticket` (`gold_book`
    is dropped). `prev_period` says what `prev_value` is (Q1 FY27 for QoQ, Q2 FY26 for YoY). `qoq_pct` is the
    company's own figure; when absent it is computed only for amounts (never `%` ratios) with both values on the
    same basis, and then `computed: true`. Yield, CoF and NIM are as the company defines them (see `note`).
    `page` is the PDF page number.
  - `quotes[]`: ≤25 words, ≤3 per entry, with `speaker`, `role` and a source link.
  - `mfl_compare[]` (both editions, facts only): `{key, label, unit, peer_value, peer_period, mfl_value, mfl_period,
    same_basis, source, note?}`. `source` is required whenever `mfl_value` is set (else the value is removed). A null
    `mfl_value` carries `note: "Not yet published for <mfl_period>"`. `note` passes the public voice check.
- **Sources:** `tier` 1 (regulators, exchanges, rating agencies, company IR), 2 (trusted press, SOURCES.md §2),
  3 (any other host). Banned hosts (exa.ai, stockfin.ai, trackliveprice.com, makro.live, stockwatch.live, hdfcsky.com,
  alphastreet) are dropped.

## Story threads, sources and regulation lifecycle (content upgrade)

Written by `content_upgrade.py` from `export_json.export()`. `data/latest.json`, `data/stories.json` and `data/peer_intel.json` carry the same `generated`. A key that does not apply is omitted, never null-filled, unless listed below as nullable.

### Card additions (every edition)
- `sources[]`: `{name, url, tier}`. Tier 1 = regulator, exchange, rating agency or company IR; 2 = press; 3 = other. Deduplicated by URL, tier-sorted, at most 6. Banned hosts (aggregators) are dropped and reported. `source` is always `{name, url}` of `sources[0]`.
- `sources_ok`: true when a story or circular has 2+ sources, or 1 Tier-1 source with `single_source=official`.
- `impact_label`: `"Possible impact on Muthoot Fincorp"` on every card with `impact`.
- Private only: `impact_deep` (from a `MFL view:` line). It never appears in the public edition.

### Card additions (editions from 2026-10-01)
- `story_id` (`[a-z0-9-]`, ≤60), `thread_seq` (1-based), `prev_card` (nullable), `is_update`, `dup_of` (nullable; a second card on the same story in one edition), `continues[]`.
- Id order: `<!-- story: id=… -->` override → `data/story_map.json` (`{card_id: {story_id, title_hash}}`, `_aliases`) → `reg-<regulator>-<ref>` for circulars → auto `<date>-<slug>` with title auto-join (Jaccard ≥ 0.5 within 21 days).
- Override flags: `continues=a,b`, `milestone=…`, `next=YYYY-MM-DD:what` or `next=:what`, `status=closed`, `dup`, `single_source=official`. Peer overrides use `<!-- peer: … -->`.
- Analysis cards are threaded only when they carry an override.

### `reg` additions
`lifecycle` (draft | final | effective | superseded | withdrawn), `comments_due` (nullable), `first_covered {date, card_id, report, title}`, `story_id`, `deadline {date, date_text, kind}` (nullable; kind comments | effective | compliance | other), `deadline_near` (≤14 days), optional `superseded_by`. Lifecycle and deadline are computed as at the card's edition. The older `status` field is unchanged.

### `data/stories.json`
`{schema_version, generated, aliases, archives[], archived{id: "YYYY-MM"}, stories{id: {...}}}`. Each story has `title, category, companies, regulators, topics, status (open ≤7 days since the last update | dormant ≤21 | closed), opened, last_update, closed (nullable), card_count, editions, updates[], next (nullable {date, date_text, what}), continues, continued_by`. `updates[]` is oldest first: `{date, card_id, report, title, milestone?, source {name, tier}}`, and a status-only entry carries `kind: "status"`, and `reg` with `lifecycle_history` for circular threads. A status-only change counts as an update with `kind: "status"`, shown as "Status". When the file exceeds 250 KB, closed stories move to `data/stories/archive-YYYY-MM.json`. `archives[]` then lists each archive as `{file, month, count, bytes}` (for example `{file: "data/stories/archive-2026-11.json", month: "2026-11", count: 2, bytes: 1511}`). Older exports listed a plain path string; readers and checks accept both forms.

### `latest.json` additions
- `story_index {file, generated, open, refs{id: {title, status, last_update, update_count}}}`: refs cover every id referenced by latest, plus one hop.
- `continuing_stories[]` (≤8, newest first; evergreen threads excluded): `{story_id, title, status, last_update, update_count, latest {card_id, date, report, kind, summary}, next, deadline_near}`. Day files carry it from 2026-11-11 onwards.
- `deadlines[]` and `latest_circulars[]` gain `story_id` and `kind`.

### Weekly review (`week_review`, Mondays)
- Under a `##` section of `03-weekly-analysis.md`, `<!-- stories: ids=a,b -->` sets `stories_ref[]` on that `analysis` card. Unknown ids are dropped and reported. The 1 Oct–9 Nov Mondays were backfilled through `data/story_map.json` entries `{stories_ref, title_hash}`.
- A weekly edition's day file carries `week_review`: `{id (= week_start; route #/week/<id>), published (the Monday), week_start, week_end, report_card_prefix, story_ids[], sections[{card_id, title, story_ids[]}], week_threads[{story_id, cards_in_week, mentioned_in_review}]}`. `week_threads` lists every non-evergreen thread with an update in the week, so false means the weekly skipped it.
- `latest.json` carries the newest `week_review` for 7 days after its Monday.

### Follow-up additions (11 Nov 2026)
- `latest.json → peer_intel_index {file: "data/peer_intel.json", generated, count}`. `latest.json`, `stories.json`, `peer_intel.json`, `story_index.generated` and `peer_intel_index.generated` always carry one `generated` value.
- `mfl_compare[]` rows always have `peer_value`, `peer_period` and `peer_source {name, url, page?}`, all taken from the entry's own sourced metric. A row whose metric isn't in `metrics[]` is dropped and reported.
- `impact_label` ("Possible impact on Muthoot Fincorp") is on every card with `impact` and on every `circular` card, and also on `latest_circulars[]`. The text is the same in both editions.
- Summaries of table-bodied cards: any prose written before the table is used; otherwise each row becomes "Label: value." Header, separator, `#`, "As of" and "Source" columns are dropped. A summary never contains flattened header cells.
- `sources[]`: URLs are compared without scheme, `www.`, fragment, `utm_*` or a trailing slash. Two different documents from the same publisher get different names (the writer's link text, else "BSE (2)").
- `deadlines[].date_text` is filled whenever the row is a window ("23 Oct – 5 Nov 2026"; "90-day window from 7 Nov 2026" becomes "7 Nov 2026 – 5 Feb 2027").
- Status-only updates: a card counts as status-only when its story comment or `story_map.json` entry has `kind=status`, or its title is a status block ("… status", "Status: …"). Its `stories.json` update has `kind: "status"`, and `continuing_stories[].latest` gets `kind: "status"` with its `card_id`. `lifecycle_change` is set only for regulation lifecycle moves.
- Private edition only: `impact_deep` on cards (from `MFL view:` lines) and on peer entries, and peer `blind_spots[] {text, basis, source}`. Peer deep fields live in the private-only `data/peer_intel_private.json` (`{entries: {id: {blind_spots, impact_deep}}}`), merged at export; the shared `peer_intel_seed.json` stays public-safe and the public repo must never contain the private file. Neither key ever appears in public files, and the leak tests enforce this.

## Review fixes (11 Nov 2026, CoS + Site Builder)

- **No aggregator sources.** `content_upgrade.BANNED_HOSTS` / `BANNED_PAGES` / `BANNED_NAMES` (SOURCES.md excluded list plus
  chittorgarh, ipocentral, ipowatch, investorgain, ipopremium, ipoplatform, ipoji, groww IPO/bond/quote pages and Moneycontrol
  IPO/quote/market-stats pages; Moneycontrol news stays tier 2) are never cited in any source field of any file.
  `scrub_aggregators` runs first at export: a banned-source key-number / watchlist / `mfl_market` row is kept only when
  `data/source_replacements.json` carries a verified official replacement (NSE bhavcopy or NSE index close file values
  checked to the paisa, or the Tranche I prospectus wording); otherwise the row is dropped. A card whose only sources are
  aggregators is dropped unless the same file lists a verified replacement. Aggregator names are removed from card text.
  `mfl_ncd.bids` keeps only exchange-verified figures (`bids_keep`); `mfl_ncd.source` is BSE bid data when bids are present,
  else the prospectus. `source_replacements.json` is the audit record (built by a one-off script; never hand-edit a value).
  Raw report markdown (`reports[].content`) is the published archive text and is not rewritten.
- **Stable thread titles.** `story_map.json` `_threads[story_id] = {title, regulators, next?}`. `stories.json` and
  `continuing_stories[]` use `title` (≤ 60 chars, neutral, never a dated headline). A thread with no entry is reported.
- **Regulator tags.** `_threads[id].regulators` is the audited list (a regulator appears only when its action or
  publication is the news). Without an entry, a non-regulation thread only takes regulator tags from circular / reg cards.
- **`next`.** `{date, date_text, what, source: {name, url, tier}}`: `_threads[id].next` (with `known_from`, shown from that
  edition up to its date) or the thread's earliest upcoming sourced deadline row. Never guessed; `null` otherwise.
- **Milestones are not status-only.** A card whose milestone is open / closed / allotment / listing / listed / results /
  effective / final / … is a news update (`kind` absent), whatever its title or map says.
- **Table-row summaries.** A card that is one table row gets labelled values from the table header
  (`Value: 13,752.4; Previous: …; Change: −253.0 (−1.81%); Effective: …`), source columns left to `sources[]`, empty / '—'
  cells skipped (`summary: null` if nothing is left). Key-figure tables list every row as `Label: value.` and keep
  `>`, `<`, `≤` and signs.

## Step 3 fixes (11 Nov 2026, Site Builder notes)

- **No "Update:" prefix.** Card titles (day files, `stories.json` updates, `continuing_stories[].latest`, week_review)
  drop a leading `Update:` / `Update N:`. Card ids are unchanged; the published markdown keeps the heading as written.
- **Comparison signs kept.** `>` is removed only as a line-start blockquote marker; `>`, `<`, `≤`, `≥` and a leading
  `−` / `+` before a figure stay in titles, summaries and impacts ("(≤₹2.5 lakh, ₹2.5–5 lakh, >₹5 lakh)").
- **Multi-row tables.** A table whose `|---|` line is not in the card unit is still read with its header (checked against
  the report text). Comparison / status tables label every value with its column
  ("NPA trigger: NBFC-ML/UL (post Oct 2024): 90 days overdue; Old NBFC Norm: 360 days overdue.").
- **`next` expiry.** A thread's `next` is cleared once its date is before the edition date, and for the newest edition
  (`stories.json`, `latest.json`) before the build date (`generated`). The cleared step is kept as
  `next_passed {date, date_text?, what, source, covered_by?}`; `covered_by` is the card id of the update that reported it,
  when there is one. Older day files keep the `next` they had on that day.
- **Chittorgarh (SOURCES.md, 11 Nov 2026).** Allowed only for NCD bid / subscription data, on its `/bond/` NCD pages
  (tier 2), from the 12 Nov 2026 edition. Anywhere else it is dropped like any excluded site. Editions up to 11 Nov keep
  the audited BSE / prospectus sourcing; dropped history is not restored.
- **Thread titles.** A thread without a `_threads` entry falls back to its first card's title, clipped to 60 chars;
  `tests/review_checks.py` warns about it instead of failing.

## Events calendar (`data/events.json`, additive; 14 Nov 2026)

Dated events for the Calendar page, the Today "Coming up" strip, event detail pages and company pages. Written by `content_upgrade.py` in the same run as `latest.json`, with the same `generated` stamp. `events.json` is the system of record for dates; the markdown Deadlines section stays the human checklist and `deadlines[]` is unchanged.

```json
{"schema": "nbfc-events", "schema_version": 1, "generated": "2026-11-14T07:08:35", "events": {"<id>": { /* Event */ }}}
```

Event fields (always present unless marked optional):

| Field | Notes |
|---|---|
| `id` | Stable, `evt-` + lowercase-hyphenated, ≤80 chars (`evt-iifl-egm-2026-12-04`, `evt-rbi-mpc-2026-12`, `evt-mfl-ncd-t1-close-2026-11-05`). Never reused. |
| `title` | Neutral; no "today", "your", advice or solicitation. |
| `type` | `board-meeting` `results` `agm` `egm` `record-date` `dividend` `fundraising` `ncd-open` `ncd-close` `ncd-allotment` `ncd-listing` `coupon` `redemption` `rating-review` `mpc` `comments-due` `circular-effective` `compliance-deadline` `results-window` `other` (an earnings call is `other`). |
| `group` | `company` `debt` `regulation` `market` (the Calendar type filter). |
| `date` | `YYYY-MM-DD`, IST. For a range, the start. |
| `date_end` | Optional. End of a range (MPC 2–4 Dec: `date` 2026-12-02, `date_end` 2026-12-04; the MPC decision is on `date_end`). Never equal to `date`. |
| `time`, `time_text` | Optional. `HH:MM` 24-hour IST and a display string (`11:00`, `11 AM IST`). |
| `status` | `upcoming` `done` `cancelled` `rescheduled`. |
| `status_note` | Optional. Why cancelled, where a rescheduled event moved, or the rule that fixes a date ("45 days from the end of the quarter…"). |
| `supersedes` | Optional. On the new row of a rescheduled event: the old id. The old row becomes `rescheduled`, gets the new id in `related_ids` and a `status_note` "Moved to YYYY-MM-DD". Find the new row as the event whose `supersedes` equals the old id. |
| `entity`, `entity_name` | Hub slug and display name. Slugs: `muthoot-fincorp`, `muthoot-finance`, `manappuram`, `iifl-finance`, `shriram-finance`, `bajaj-finance`, `muthoot-microfin`, `rbi`, `sebi`, `ibbi`. No other slug is used. |
| `agenda` | Optional. Only as announced in the filing. |
| `special` | Optional, added 15 Nov 2026. `true` only on a `board-meeting` that is not the routine quarterly-results meeting (fund raising, a dividend-only meeting, capital, NCD or bond approvals, a committee of the board meeting on an issue, audited accounts for another purpose), or one the filing itself calls special or unscheduled. Absent otherwise (never `false`). The exporter appends "(special)" to the title when missing, and `agenda` must carry the announced agenda. `type` stays `board-meeting`, so existing type filters keep working; a UI may show a "Special" badge from this field. Routine results meetings keep `type: results`. Postal ballots use `type: other`, dated on the last day of remote e-voting, with the e-voting window, cut-off date and results date in `agenda`. |
| `source`, `sources[]` | `{name, url, tier}`; `source` is `sources[0]`. Every public event has at least one Tier-1 source (sorted first). Chittorgarh, Moneycontrol and Trendlyne are never date sources. |
| `story_id`, `card_id`, `reg_ref` | Optional links: a thread in this edition's `stories.json`, a card in this edition's day files, a circular reference number. Links that do not resolve in the edition are dropped. |
| `outcome` | `null`, or `{date, summary, story_id, card_id, source}` (any of them may be null) once the result is published. Only on `done` events. |
| `related_ids` | Other events of the same issue or series (NCD open / close / listing; the year's MPC meetings). Always resolve within the file. |
| `conditional` | `true` only when the source itself is conditional ("if finalised"). Show a quiet "if finalised" note. |
| `public` | `true` on both editions. `false` rows are private-only and never appear in the public file. |
| `first_seen`, `updated` | Edition dates; stable across runs (`updated` changes only when the row changes). |

Inputs, later wins on the same id: the previous `data/events.json` (persistence) → `data/events_seed.json` (audited backfill and standing schedules such as the RBI MPC year) → rows derived from `deadlines[]`, `mfl_ncd` open/close, circular `effective` / `comments_due` and sourced story `next` (a derived row that matches an existing event on date + entity and a shared source, story, reference or title is not added again) → `<!-- event: … -->` comments in the day's markdown.

Status: a regulatory or market event whose date (or `date_end`) is before the newest edition becomes `done`; a company or debt event stays `upcoming` until an outcome or an explicit status is recorded. Events dated on the newest edition's day stay `upcoming`.

Markdown override (own line; `publish.py` strips it like `story:` / `reg:`):

```
<!-- event: id=evt-iifl-egm-2026-12-04; date=2026-12-04; time=11:00; time_text=11 AM IST; type=egm; entity=iifl-finance; title=IIFL Finance EGM on the preferential issue; source=https://nsearchives.nseindia.com/corporate/IIFL_12112026004505_SE_Intimation.pdf; status=upcoming -->
```

Keys: `id` (required), `title`, `type`, `group`, `date`, `date_end`/`end`, `time`, `time_text`, `status`, `status_note`/`note`, `supersedes`, `entity`, `entity_name`, `agenda`, `special` (bare flag or `special=true`), `source` (+ `source_name`), `story`/`story_id`, `card`/`card_id`, `ref`/`reg_ref`, `related` (comma list), `conditional`, `public`, `outcome_card`, `outcome_story`, `outcome_summary`, `outcome_source`, `outcome_date`. A new id needs `title`, `date`, `type`, `entity` and a Tier-1 `source`, or it is dropped (and logged).

### `latest.json` additions

- `events_index`: `{file: "data/events.json", generated, upcoming, refs: {id: {title, date, status, entity, type}}}`. `upcoming` counts `upcoming` events whose `date_end`/`date` is on or after the newest edition. `refs` covers every event in the file.
- `upcoming_events[]`: full event objects (same as in `events.json`) with `status` `upcoming` whose `date` or `date_end` falls between the newest edition and 7 days after it, inclusive, sorted by date and time. Public edition: `public: true` only. Empty list when nothing is due: hide the strip.
- `deadlines[]` is unchanged.

Checks: `tests/review_checks.py` `event_errors()` (shared; part of `all_errors()`, so the public `test_contract.py` runs it) and `tests/test_events.py` (same file in both repos).
