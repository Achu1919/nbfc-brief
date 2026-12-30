"""30 Dec 2026 build fixes: story archive listing format, and NCD bid source attribution.

    python3 -m unittest tests/test_archive_bidsource.py
Writes nothing inside the repo (fixtures live in a temp dir).
"""
from __future__ import annotations

import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO))
sys.path.insert(0, str(REPO / "tests"))
import content_upgrade as CU  # noqa: E402
import export_json as X  # noqa: E402
import review_checks  # noqa: E402

BSE = "https://beta.bseindia.com/markets/publicIssues/DisplayIPO.aspx?IPONo=8125&id=4969&idtype=1&startdt=07%2F12%2F2026&status=F&type=DPI"
CHIT = "https://www.chittorgarh.com/bond/muthoot-fincorp-tranche-ii-ncd-december-2026/403/"


def big_stories(n=900):
    st = {}
    for i in range(n):
        closed = i % 3 == 0
        st[f"story-{i:04d}"] = {"title": f"Story number {i} with a reasonably long stable title", "category": "results",
                                "companies": [], "topics": ["results"], "regulators": [],
                                "status": "closed" if closed else "open", "opened": "2026-10-23",
                                "last_update": "2026-11-01", "closed": "2026-11-14" if closed else None,
                                "continues": [], "continued_by": [], "next": None,
                                "updates": [{"date": "2026-10-23", "card_id": f"c{i}", "report": "01-daily-watch",
                                             "title": "An update title that takes some space in the file"}]}
    return {"schema_version": 1, "generated": "2026-12-30T00:00:00Z", "aliases": {}, "archives": [], "stories": st}


class ArchiveFormat(unittest.TestCase):
    def split(self):
        obj = big_stories()
        self.assertGreater(len(json.dumps(obj, ensure_ascii=False).encode()), CU.STORIES_MAX_BYTES)
        hot, files = CU.split_stories(obj, "2026-12-30")
        self.assertTrue(files, "fixture must cross the 250 KB split")
        return hot, files

    def test_exporter_lists_archives_as_objects_with_file(self):
        hot, files = self.split()
        for a in hot["archives"]:
            self.assertIsInstance(a, dict, f"archives[] entry should be an object, got {a!r}")
            self.assertIn(a["file"], {"data/" + n for n in files})
            self.assertRegex(a["month"], r"^\d{4}-\d{2}$")
            self.assertEqual(a["count"], len(files[a["file"][5:]]["stories"]))

    def test_review_checks_accept_split_output_and_old_string_form(self):
        hot, files = self.split()
        for form in ("as-exported", "strings", "objects"):
            with self.subTest(form=form), tempfile.TemporaryDirectory() as td:
                root = Path(td)
                d = root / "data"
                (d / "stories").mkdir(parents=True)
                so = dict(hot)
                if form == "strings":
                    so["archives"] = [a["file"] if isinstance(a, dict) else a for a in hot["archives"]]
                elif form == "objects":
                    so["archives"] = [a if isinstance(a, dict) else {"file": a} for a in hot["archives"]]
                (d / "stories.json").write_text(json.dumps(so), encoding="utf-8")
                for n, o in files.items():
                    (d / n).write_text(json.dumps(o), encoding="utf-8")
                (d / "story_map.json").write_text("{}", encoding="utf-8")
                (d / "latest.json").write_text(json.dumps({"generated": so["generated"]}), encoding="utf-8")
                errs = [e for e in review_checks.thread_errors(d) if "archives[]" in e]
                self.assertEqual(errs, [])

    def test_review_checks_still_flag_unlisted_archive(self):
        hot, files = self.split()
        with tempfile.TemporaryDirectory() as td:
            d = Path(td) / "data"
            (d / "stories").mkdir(parents=True)
            (d / "stories.json").write_text(json.dumps(dict(hot, archives=[])), encoding="utf-8")
            for n, o in files.items():
                (d / n).write_text(json.dumps(o), encoding="utf-8")
            (d / "story_map.json").write_text("{}", encoding="utf-8")
            (d / "latest.json").write_text("{}", encoding="utf-8")
            errs = [e for e in review_checks.thread_errors(d) if "archives[]" in e]
            self.assertTrue(errs)


def ncd(bids=None, source=BSE, status="open"):
    b = f"bids={bids}; " if bids else ""
    return (f"<!-- ncd: issue=Tranche II; open=2026-12-07; close=2026-12-18; size_cr=700; {b}"
            f"source={source}; status={status} -->\n")


def md(comment, body="", table_bids=None):
    t = "## \U0001F3E2 Muthoot Fincorp in the market\n" + comment + "\n" + body + "\n"
    if table_bids:
        t += ("\n### Muthoot Fincorp in the market\n\n| Item | Value | As of | Source |\n|---|---|---|---|\n"
              + table_bids + "\n")
    t += "\n## Next section\n"
    return t


def run(days_md):
    days = [{"id": k, "reports": [{"key": "01-daily-watch", "content": v}]} for k, v in sorted(days_md.items())]
    X.ncd_days(days, None)
    return {d["id"]: d["mfl_ncd"] for d in days}


def names(n):
    return [((b.get("source") or {}).get("name")) for b in (n or {}).get("bids") or []]


class BidSource(unittest.TestCase):
    base = {
        "2026-12-08": md(ncd("2026-12-07:0.17")),
        "2026-12-09": md(ncd("2026-12-08:0.30")),
        "2026-12-19": md(ncd("2026-12-18:1.2912", status="closed"),
                         table_bids=f"| Bids | 38,73,600 NCDs, 129.12% of base issue, 5:00 PM 18 Dec 2026 | 2026-12-18 | [BSE bid details]({BSE}) |"),
    }

    def test_prose_citing_chittorgarh_gives_that_source(self):
        days = dict(self.base)
        days["2026-12-30"] = md(ncd(None, status="closed"),
                                f"No new update. The Tranche II NCD issue closed on 18 Dec 2026 ([BSE]({BSE})). "
                                f"Bids stood at 1.29x at 17:00 on 18 Dec 2026 ([Chittorgarh]({CHIT})).")
        out = run(days)
        n = out["2026-12-30"]
        self.assertEqual([(b["date"], b["times_subscribed"]) for b in n["bids"]], [("2026-12-18", 1.29)])
        self.assertEqual(names(n), ["Chittorgarh"])
        self.assertEqual(n["bids"][0]["source"]["url"], CHIT)
        self.assertEqual((n["source"] or {}).get("name"), "Chittorgarh")

    def test_no_bids_in_markdown_carries_nothing_forward(self):
        days = dict(self.base)
        days["2026-12-30"] = md(ncd(None, status="closed"),
                                f"No new update. The Tranche II NCD issue closed on 18 Dec 2026 ([BSE]({BSE})).")
        n = run(days)["2026-12-30"]
        self.assertEqual(n["bids"], [])
        self.assertNotEqual((n.get("source") or {}).get("name"), "BSE")

    def test_carried_points_keep_their_own_cited_source(self):
        out = run(self.base)
        n = out["2026-12-19"]
        self.assertEqual([b["date"] for b in n["bids"]], ["2026-12-07", "2026-12-08", "2026-12-18"])
        self.assertEqual(names(n), ["BSE", "BSE", "BSE"])
        # an earlier point cited with Chittorgarh keeps Chittorgarh when a later day cites BSE
        days = {
            "2026-12-08": md(ncd("2026-12-07:0.17", source=CHIT)),
            "2026-12-09": md(ncd("2026-12-08:0.30")),
        }
        n = run(days)["2026-12-09"]
        self.assertEqual(names(n), ["Chittorgarh", "BSE"])

    def test_bid_without_cited_source_is_left_out(self):
        days = {"2026-12-08": md(ncd("2026-12-07:0.17", source=""))}
        days["2026-12-08"] = days["2026-12-08"].replace("source=; ", "")
        n = run(days)["2026-12-08"]
        self.assertEqual(n["bids"], [])

    def test_committed_history_unchanged_except_sources(self):
        if not (REPO / "days").exists():
            self.skipTest("no days/")
        days = []
        for p in sorted((REPO / "days").iterdir()):
            f = p / "01-daily-watch.md"
            if f.is_dir() or not f.exists():
                continue
            days.append({"id": p.name, "reports": [{"key": "01-daily-watch", "content": f.read_text(encoding="utf-8")}]})
        X.ncd_days(days, REPO / "days")
        for d in days:
            old = REPO / "data" / f"{d['id']}.json"
            if not old.exists() or not d.get("mfl_ncd"):
                continue
            prev = json.loads(old.read_text(encoding="utf-8")).get("mfl_ncd")
            # Tranche I history is filtered later by content_upgrade (bids_keep), so compare Tranche II only
            text = (p / "01-daily-watch.md").read_text(encoding="utf-8")
            # an edition that no longer restates the bid series (30 Dec draft) drops the carried points on purpose
            if not prev or prev.get("issue") != "Tranche II" or not prev.get("bids") or not re.search(r"<!--\s*ncd:[^>]*bids=", text):
                continue
            self.assertEqual([(b["date"], b["times_subscribed"]) for b in d["mfl_ncd"]["bids"]],
                             [(b["date"], b["times_subscribed"]) for b in prev["bids"]], d["id"])


if __name__ == "__main__":
    unittest.main()
