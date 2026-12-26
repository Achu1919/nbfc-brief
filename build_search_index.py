#!/usr/bin/env python3
"""Prebuilt search index for NBFC Brief (audit item 8).

    python3 build_search_index.py [--site DIR] [--port N]

Serves DIR locally, opens Search in headless Chrome (Playwright), lets search.js build its index
from the edition files exactly as a browser would, and writes DIR/search-index.json:
    {"v": <index version>, "generated": <latest.json generated>, "days": [edition ids], "docs": [...]}
search.js uses this file only when its "generated" equals the current latest.json "generated",
so a stale file (for example after a daily publish that did not rebuild it) is ignored and the
browser falls back to loading the edition files, with the partial-load recovery still in place.

Needs Python Playwright and Chrome. If they are missing it exits 0 without writing, so it can
never stop a release. It only reads data/ and never writes data.js, data/ or days/.
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import sys
import threading
from pathlib import Path


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=str(Path(__file__).resolve().parent))
    ap.add_argument("--port", type=int, default=8997)
    a = ap.parse_args()
    site = Path(a.site).resolve()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("build_search_index: Playwright not installed, skipped")
        return 0
    latest = json.loads((site / "data" / "latest.json").read_text(encoding="utf-8"))
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(site))
    handler.log_message = lambda *x: None  # type: ignore
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
            ctx = b.new_context(service_workers="block")
            pg = ctx.new_page()
            pg.goto(f"http://127.0.0.1:{a.port}/#/search")
            pg.wait_for_function("window.NBSearch && NBSearch.ix()", timeout=120000)
            pg.wait_for_timeout(500)
            cov = pg.evaluate("NBSearch.coverage ? NBSearch.coverage() : null")
            pack = pg.evaluate("""async () => { const db = await new Promise((res, rej) => { const q = indexedDB.open(window.__NB.ns + '-search', 1); q.onsuccess = () => res(q.result); q.onerror = () => rej(0); });
                return await new Promise(res => { const g = db.transaction('ix').objectStore('ix').get('v'); g.onsuccess = () => res(g.result || null); g.onerror = () => res(null); }); }""")
            b.close()
    finally:
        srv.shutdown()
    if cov:
        print(f"build_search_index: index incomplete ({cov}), not written")
        return 1
    if not pack or not pack.get("complete") or pack.get("gen") != latest.get("generated"):
        print("build_search_index: no complete index for this publish, not written")
        return 1
    out = {"v": pack["v"], "generated": pack["gen"], "days": [d["id"] for d in latest.get("days", [])], "docs": pack["docs"]}
    (site / "search-index.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"build_search_index: {len(out['docs'])} docs from {len(out['days'])} editions -> search-index.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
