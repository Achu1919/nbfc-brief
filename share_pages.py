#!/usr/bin/env python3
"""Static share pages for each edition, plus sitemap.xml (audit item 9).

    python3 share_pages.py [--site DIR]

Reads DIR/data/latest.json and DIR/data/<id>.json (written by the publish step) and writes
DIR/editions/<id>.html and DIR/sitemap.xml. Each page has a dated title, a short summary,
a canonical URL, Open Graph / Twitter metadata, the edition's top stories with their sources,
and a link to the existing hash route (/#/<id>). Hash links keep working unchanged.

Run it after publish.py in the daily release so new editions get a page. It only reads data/
and never writes data.js, data/ or days/. Output is deterministic for the same input.
"""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path

SITE_URL = "https://nbfc-brief.vercel.app"
DISCLAIMER = "Independent summary of public information; not an official view of Muthoot Fincorp Ltd."


def esc(s) -> str:
    return html.escape(str(s or ""), quote=True)


def summary_of(day: dict) -> str:
    cards = [c for c in day.get("cards") or [] if isinstance(c, dict) and c.get("title")]
    if cards:
        first = cards[0]
        s = first.get("summary") or ""
        t = first["title"].rstrip()
        text = t + ((" " if t.endswith((".", "?", "!")) else ". ") + s if s else "")
    else:
        reps = [r for r in day.get("reports") or [] if not r.get("missing") and r.get("excerpt")]
        text = reps[0]["excerpt"] if reps else "Daily NBFC news, regulation and market numbers."
    text = " ".join(str(text).split())
    return text if len(text) <= 200 else text[:197].rsplit(" ", 1)[0] + "…"


def stories_of(day: dict) -> list:
    out = []
    for c in day.get("cards") or []:
        if isinstance(c, dict) and c.get("title"):
            src = c.get("source") if isinstance(c.get("source"), dict) else {}
            out.append((c["title"], c.get("summary") or "", src.get("name") or "", src.get("url") or ""))
    if not out:
        for s in day.get("stories") or []:
            if isinstance(s, dict) and (s.get("title") or s.get("headline")):
                srcs = s.get("sources") or []
                src = srcs[0] if srcs and isinstance(srcs[0], dict) else {}
                out.append((s.get("title") or s.get("headline"), s.get("dek") or "", src.get("label") or src.get("l") or "", src.get("url") or src.get("u") or ""))
    return out[:8]


def page(day: dict) -> str:
    did = day["id"]
    label = day.get("label") or did
    title = f"NBFC Brief · {label}"
    desc = summary_of(day)
    canon = f"{SITE_URL}/editions/{did}.html"
    items = []
    for t, s, sn, su in stories_of(day):
        src = f' <a href="{esc(su)}" rel="noopener noreferrer">{esc(sn or "source")}</a>' if su.startswith("http") else ""
        items.append(f"<li><b>{esc(t)}</b>{('<p>' + esc(s) + '</p>') if s else ''}{src}</li>")
    reports = [r for r in day.get("reports") or [] if not r.get("missing")]
    reps = "".join(f'<li><a href="/#/{did}/read/{esc(r.get("key"))}">{esc(r.get("section") or r.get("key"))}: {esc(r.get("title"))}</a></li>' for r in reports)
    ld = json.dumps({"@context": "https://schema.org", "@type": "NewsArticle", "headline": title, "datePublished": did,
                     "description": desc, "mainEntityOfPage": canon, "publisher": {"@type": "Organization", "name": "NBFC Brief"}}, ensure_ascii=False)
    return f"""<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{canon}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="NBFC Brief">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE_URL}/icons/icon-512.png">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/icons/favicon-64.png" type="image/png">
<script type="application/ld+json">{ld.replace("</", "<\\/")}</script>
<style>
body{{margin:0;background:#F3F1EC;color:#1B1D22;font:16px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}}
main{{max-width:42em;margin:0 auto;padding:28px 18px 48px}}
h1{{font-size:26px;line-height:1.2;letter-spacing:-.02em;margin:6px 0 10px}}
.k{{font-size:13px;font-weight:600;color:#5C616B;margin:0}}
.card{{background:#fff;border-radius:16px;padding:16px 18px;margin:16px 0;box-shadow:0 1px 2px rgba(0,0,0,.05)}}
ul{{padding-left:20px}}li{{margin:0 0 12px}}li p{{margin:4px 0;color:#3C414A}}
a{{color:#1F4FA3}}.cta{{display:inline-block;margin:6px 10px 6px 0;padding:10px 16px;border-radius:999px;background:#1B1D22;color:#fff;text-decoration:none;font-weight:600}}
footer{{font-size:13px;color:#5C616B;margin-top:24px}}
@media (prefers-color-scheme:dark){{body{{background:#0E0F12;color:#ECEDEF}}.k,footer,li p{{color:#A7ABB4}}.card{{background:#16181C}}a{{color:#8FB4FF}}.cta{{background:#ECEDEF;color:#0E0F12}}}}
</style>
</head>
<body>
<main>
<p class="k">NBFC Brief · daily edition</p>
<h1>{esc(label)}</h1>
<p>{esc(desc)}</p>
<p><a class="cta" href="/#/{did}">Open this edition</a><a href="/#/{did}/read">Read the reports</a> · <a href="/#/archive">Archive</a></p>
{'<section class="card" aria-labelledby="h-top"><h2 id="h-top">Top stories</h2><ul>' + "".join(items) + '</ul></section>' if items else ''}
{'<section class="card" aria-labelledby="h-rep"><h2 id="h-rep">Reports in this edition</h2><ul>' + reps + '</ul></section>' if reps else ''}
<footer><p>{esc(DISCLAIMER)}</p><p>Sources: every figure and story links to the public source its report used. Later editions can correct an earlier figure; the edition date shows which report a figure came from. Nothing here is investment advice.</p></footer>
</main>
</body>
</html>
"""


def build(site: Path) -> int:
    data = site / "data"
    latest = json.loads((data / "latest.json").read_text(encoding="utf-8"))
    ids = [d["id"] for d in latest.get("days") or [] if isinstance(d, dict) and d.get("id")]
    out = site / "editions"
    out.mkdir(exist_ok=True)
    n = 0
    for did in ids:
        f = data / f"{did}.json"
        if not f.exists():
            print(f"share_pages: missing data/{did}.json, skipped")
            continue
        day = json.loads(f.read_text(encoding="utf-8"))
        (out / f"{did}.html").write_text(page(day), encoding="utf-8")
        n += 1
    urls = [f"{SITE_URL}/"] + [f"{SITE_URL}/editions/{d}.html" for d in ids if (out / f"{d}.html").exists()]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"  <url><loc>{u}</loc></url>" for u in urls]
    sm.append("</urlset>")
    (site / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")
    print(f"share_pages: {n} edition page(s) + sitemap.xml")
    return n


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=str(Path(__file__).resolve().parent))
    build(Path(ap.parse_args().site))
