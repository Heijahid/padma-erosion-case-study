import sys, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import analysis as A


class TestAnalysis(unittest.TestCase):
    def test_totals_match_the_paper(self):
        p = A.load("padma_published.csv")
        self.assertEqual([r["erosion_ha"] for r in p], [7740.41, 9392.13, 26830.11, 5988.30])
        self.assertAlmostEqual(sum(r["erosion_ha"] for r in p), 49950.95, places=2)
        self.assertAlmostEqual(sum(r["accretion_ha"] for r in p), 83333.21, places=2)

    def test_rates_match_the_paper(self):
        got = [r["erosion_rate"] for r in A.load("padma_published.csv")]
        for g, e in zip(got, [595.41, 1565.35, 2439.10, 598.83]):
            self.assertAlmostEqual(g, e, delta=0.02)

    def test_meghna_total(self):
        self.assertAlmostEqual(sum(r["erosion_ha"] for r in A.load("meghna_chandpur_published.csv")), 1803)

    def test_hindcast_uses_only_the_past(self):
        rows = A.load("padma_published.csv")
        before = A.hindcast(rows)[1]["pred"]
        rows[3]["erosion_rate"] = 9e9
        self.assertEqual(before, A.hindcast(rows)[1]["pred"])

    def test_perfect_trend(self):
        rows = [{"start": 10 * i, "end": 10 * i + 10, "erosion_ha": 100. * (i + 1), "erosion_rate": 10. * (i + 1)} for i in range(4)]
        self.assertAlmostEqual(A.hindcast(rows)[-1]["ratio"]["trend"], 1)


if __name__ == "__main__":
    unittest.main()
