"""AI & tech: exporter tagging (ai-tech topic) and the macro section category.

Run: python3 -m unittest tests.test_aitech
Read-only on the repo; the override tests write markdown only into a temporary folder.
"""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO))
import export_json as X  # noqa: E402


def topics(text):
    return X.derive_tags(text)["topics"]


class AiTechKeywords(unittest.TestCase):
    POSITIVE = [
        "RBI issues Guidance on Responsible Adoption of Artificial Intelligence in the financial sector.",
        "Lenders test generative AI tools for collections calls with borrowers.",
        "GenAI pilots spread across NBFC customer service desks this quarter.",
        "The model risk guidance covers third-party and AI models used by regulated entities.",
        "Bajaj's AI-driven disbursals were Rs 2,744 cr, up 112% year on year.",
        "Poonawalla Fincorp plans investment in RFID and AI-based tracking of gold packets.",
        "AI-powered cyberattacks siphoned funds from small NBFCs in two months.",
        "Vegafin raised funds to build an AI-led MSME lender.",
        "Machine learning credit scores are being used for small-ticket personal loans.",
        "The RBI RAAI guidance is open for feedback on an ongoing basis.",
        "A large language model now drafts first responses to borrower complaints at one lender.",
        "Banks pilot LLMs for internal policy search.",
        "Deep learning models flag unusual gold-loan transactions.",
        "The board approved an AI governance policy for model use.",
        "The RBI issued draft amendments and its Guidance on Responsible Adoption of AI on 10 Dec 2026.",
        "RBI AI guidance issued; quantum report open for feedback.",
        "It covers AI strategy, third-party AI and customer protection.",
        "The Q-SAFE committee report on quantum technology is open for feedback until 22 Dec 2026.",
        "SEBI published a Technology Governance framework for subsidiaries of MIIs.",
    ]
    NEGATIVE = [
        "The draft's Annex AI format lists loans against gold and silver collateral as a product row.",
        "Annexure AI sets out the display format for loan-rate disclosure.",
        "Category II AIFs reported commitments of Rs 1,000 cr this quarter.",
        "An AIF invested in the NCD issue of a housing finance company.",
        "AIFIs refinance lending to infrastructure projects.",
        "Air India bonds were subscribed on the exchanges today.",
        "AIR 2026 results were announced by the agency.",
        "The chief financial officer said the company will raise funds in January.",
        "Paisalo Digital (Oct 22): AUM Rs 7,266 cr, PAT Rs 65.6 cr.",
        "Manappuram Finance's Group Chief Technology Officer resigned for personal reasons.",
        "AI Ltd, a small software firm, listed on the SME platform.",
        "Saidabad branch collections improved in November.",
    ]

    def test_label(self):
        self.assertEqual(X.TAG_LABELS.get("ai-tech"), "AI & tech")

    def test_positive_phrases_tag_ai_tech(self):
        for s in self.POSITIVE:
            with self.subTest(s=s):
                self.assertIn("ai-tech", topics(s))

    def test_no_false_positives(self):
        for s in self.NEGATIVE:
            with self.subTest(s=s):
                self.assertNotIn("ai-tech", topics(s))

    def test_url_alone_never_tags(self):
        self.assertNotIn("ai-tech", topics("Gold loan update. https://example.com/artificial-intelligence-story"))

    def test_existing_editions_annex_ai_not_tagged(self):
        raw = REPO / "days" / "2026-12-09"
        if not raw.exists():
            self.skipTest("no 9 Dec edition")
        units = X._units("02-regulation", (raw / "02-regulation.md").read_text(encoding="utf-8"))
        for u in units:
            body = "\n".join(u["_lines"])
            if "Annex AI" in body or "Annex AI" in u["title"]:
                self.assertNotIn("ai-tech", u["tags"]["topics"], u["title"])


NEWS = """# Daily watch

## URGENT / High Impact

**1. RBI issues guidance on responsible AI use by lenders**
The RBI issued its guidance on responsible adoption of artificial intelligence in the financial sector on 10 Dec 2026.
Source: [RBI](https://www.rbi.org.in/)

**2. Spot gold eases as the dollar firms**
Spot gold fell 0.4% to Rs 13,100 per gram as the dollar index firmed in early trade.
Source: [IBJA](https://ibjarates.com/)
{ov}
**3. Lender pilots a chatbot for borrower queries**
<!-- tags: topics=ai-tech -->
The lender started a pilot chatbot for borrower queries in December across its branches.
Source: [ET](https://economictimes.indiatimes.com/)

## Macro & wider market

- CPI inflation eased to 3.1% in November while the rupee held near 89.5 per dollar, dealers said.
"""


def cards_for(news):
    with tempfile.TemporaryDirectory() as td:
        p = Path(td)
        (p / "01-daily-watch.md").write_text(news, encoding="utf-8")
        day = {"id": "2026-12-17", "reports": [{"key": "01-daily-watch", "missing": False}]}
        out = X.cards_day(day, p, False)
        return out.get("cards") or []


def find(cards, needle):
    hits = [c for c in cards if needle in c["title"]]
    assert hits, needle
    return hits[0]


class AiTechOverrides(unittest.TestCase):
    def test_keyword_tags_card(self):
        c = find(cards_for(NEWS.format(ov="")), "responsible AI")
        self.assertIn("ai-tech", c["tags"]["topics"])

    def test_override_adds_ai_tech(self):
        c = find(cards_for(NEWS.format(ov="")), "chatbot")
        self.assertIn("ai-tech", c["tags"]["topics"])

    def test_override_replaces_derived_topics(self):
        c = find(cards_for(NEWS.format(ov="<!-- tags: topics=gold-loan -->\n")), "Spot gold")
        self.assertEqual(c["tags"]["topics"], ["gold-loan"])
        c2 = find(cards_for(NEWS.format(ov="")), "Spot gold")
        self.assertNotIn("ai-tech", c2["tags"]["topics"])

    def test_override_can_remove_ai_tech(self):
        news = NEWS.format(ov="").replace("**1. RBI issues guidance on responsible AI use by lenders**\n",
                                          "**1. RBI issues guidance on responsible AI use by lenders**\n<!-- tags: topics=policy -->\n")
        c = find(cards_for(news), "responsible AI")
        self.assertEqual(c["tags"]["topics"], ["policy"])


class MacroSection(unittest.TestCase):
    def test_macro_wider_market_section_is_markets(self):
        c = find(cards_for(NEWS.format(ov="")), "CPI inflation")
        self.assertEqual(c["section"], "Macro & wider market")
        self.assertEqual(c["category"], "markets")

    def test_section_rule_maps_macro_to_markets(self):
        hits = [cat for rx, cat in X._SEC_CATS if rx.search("Macro & wider market")]
        self.assertEqual(hits[:1], ["markets"])


if __name__ == "__main__":
    unittest.main()
