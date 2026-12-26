#!/usr/bin/env python3
"""Release guard for NBFC Brief (audit item 10). Does not replace or modify publish.py.

    python3 release_check.py [--site DIR] [--share] [--search-index]

Copies the site's sources into a staging folder, runs publish.py there, and checks the outputs
before anything is published:
  * publish.py and the JSON export both succeed (publish.py only prints "export_json: skipped"
    and still exits 0 when the export fails, so that line is treated as a failure here);
  * data.js, data/latest.json and every data/<id>.json come from the same run: same "generated",
    latest.json "latest" is the newest day, and every day in data.js has its day file;
  * the existing tests pass: tests/test_contract.py, tests/review_checks.py and
    tests/test_{aitech,events,regfix,stamp}.py;
  * build warnings are sorted into known exceptions and new warnings (tests/known_warnings.txt).
With --share it also runs share_pages.py in staging; with --search-index, build_search_index.py.

Exit 0: staging is consistent; the staged outputs are in <site>/.release-staging (not committed).
Exit 1: something failed; nothing in the site folder was changed, so the last good edition stays.
Publishing (committing the staged outputs) stays with the existing release process.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

SKIP = {".git", ".release-staging", "__pycache__", ".vercel", "node_modules"}


def payload_of(datajs: Path) -> dict:
    t = datajs.read_text(encoding="utf-8")
    return json.loads(t[t.index("{"):t.rindex("}") + 1])


def run(cmd, cwd, env=None):
    return subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=str(Path(__file__).resolve().parent))
    ap.add_argument("--share", action="store_true")
    ap.add_argument("--search-index", action="store_true")
    a = ap.parse_args()
    site = Path(a.site).resolve()
    stg = site / ".release-staging"
    if stg.exists():
        shutil.rmtree(stg)
    shutil.copytree(site, stg, ignore=lambda d, names: [n for n in names if n in SKIP])
    problems = []

    p = run([sys.executable, "publish.py"], stg)
    log = p.stdout + p.stderr
    (stg / "publish.log").write_text(log, encoding="utf-8")
    if p.returncode != 0:
        problems.append(f"publish.py exited {p.returncode}")
    if "export_json: skipped" in log or "export_json:" not in log:
        problems.append("JSON export failed or did not run (publish.py hides this and exits 0)")

    try:
        b = payload_of(stg / "data.js")
        latest = json.loads((stg / "data" / "latest.json").read_text(encoding="utf-8"))
        ids = [d["id"] for d in b["days"]]
        if latest.get("generated") != b.get("generated"):
            problems.append(f"mixed generations: data.js {b.get('generated')} vs latest.json {latest.get('generated')}")
        if ids and latest.get("latest") != ids[0]:
            problems.append(f"latest.json latest {latest.get('latest')} != newest day {ids[0]}")
        if sorted(d["id"] for d in latest.get("days", [])) != sorted(ids):
            problems.append("latest.json day list differs from data.js")
        for i in ids:
            f = stg / "data" / f"{i}.json"
            if not f.exists():
                problems.append(f"missing data/{i}.json")
            elif json.loads(f.read_text(encoding="utf-8")).get("id") != i:
                problems.append(f"data/{i}.json has the wrong id")
    except Exception as exc:
        problems.append(f"outputs unreadable: {exc}")

    tests = [("contract", [sys.executable, "tests/test_contract.py"])] + \
            [(s, [sys.executable, f"tests/test_{s}.py"]) for s in ("aitech", "events", "regfix", "stamp")] + \
            [("review", [sys.executable, "tests/review_checks.py"])]
    env = dict(os.environ, PYTHONPATH=str(stg))
    for name, cmd in tests:
        if not (stg / cmd[1]).exists():
            continue
        t = run(cmd, stg, env)
        out = t.stdout + t.stderr
        m = re.search(r"Ran (\d+) tests?", out)
        tail = [l for l in out.strip().splitlines() if l.strip()][-1:] or [""]
        print(f"  test {name}: {'pass' if t.returncode == 0 else 'FAIL'} {m.group(0) if m else tail[0]}")
        if t.returncode != 0:
            problems.append(f"tests/{name} failed")

    known_file = site / "tests" / "known_warnings.txt"
    known = [l.strip() for l in known_file.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")] if known_file.exists() else []
    warns = [l.strip() for l in log.splitlines() if re.search(r"warning|dropped|banned|no stable title|fallback title", l, re.I)]
    new = [w for w in warns if not any(k in w for k in known)]
    print(f"  warnings: {len(warns)} total, {len(warns) - len(new)} known exceptions, {len(new)} new")
    for w in new[:20]:
        print(f"    new: {w}")

    if not problems and a.share and (stg / "share_pages.py").exists():
        s = run([sys.executable, "share_pages.py"], stg)
        print("  " + (s.stdout.strip() or s.stderr.strip()))
        if s.returncode != 0:
            problems.append("share_pages.py failed")
    if not problems and a.search_index and (stg / "build_search_index.py").exists():
        s = run([sys.executable, "build_search_index.py", "--port", "8996"], stg)
        print("  " + (s.stdout.strip().splitlines() or [""])[0])

    if problems:
        print("release_check: STOP. Keep the last good edition.")
        for x in problems:
            print("  - " + x)
        return 1
    print(f"release_check: OK. Staged outputs in {stg}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
