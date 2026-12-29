"""Does the past erosion rate predict the next period? A test on published, measured data.

Standard library only.   python analysis.py
"""
import csv, json
from collections import OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITES = OrderedDict([
    ("Padma, both banks, 1975-2015", "padma_published.csv"),
    ("Meghna right bank, Chandpur Sadar, 1990-2020", "meghna_chandpur_published.csv"),
])


def load(name):
    """Sum the banks for each period. Areas in hectares."""
    out = OrderedDict()
    with open(ROOT / "data" / name, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            p = out.setdefault((int(r["start"]), int(r["end"])), {"erosion": 0.0, "accretion": 0.0})
            p["erosion"] += float(r["erosion_ha"])
            p["accretion"] += float(r["accretion_ha"])
    rows = []
    for (a, b), v in out.items():
        n = b - a
        rows.append({"start": a, "end": b, "erosion_ha": round(v["erosion"], 2), "accretion_ha": round(v["accretion"], 2),
                     "erosion_rate": v["erosion"] / n, "accretion_rate": v["accretion"] / n})
    return rows


def ols(x, y):
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    m = sum((a - mx) * (b - my) for a, b in zip(x, y)) / sum((a - mx) ** 2 for a in x)
    return m, my - m * mx


def hindcast(rows):
    """For each period, predict its erosion rate using earlier periods only.

    last  : same rate as the period just before
    mean  : average rate of all earlier periods, weighted by years
    trend : straight line through earlier rates at period midpoints (needs two or more)
    """
    out = []
    for i in range(1, len(rows)):
        past, now = rows[:i], rows[i]
        years = [r["end"] - r["start"] for r in past]
        pred = {"last": past[-1]["erosion_rate"],
                "mean": sum(r["erosion_ha"] for r in past) / sum(years)}
        if i >= 2:
            m, c = ols([(r["start"] + r["end"]) / 2 for r in past], [r["erosion_rate"] for r in past])
            pred["trend"] = max(0.0, m * (now["start"] + now["end"]) / 2 + c)
        out.append({"period": f'{now["start"]}-{now["end"]}', "actual": now["erosion_rate"],
                    "pred": pred, "ratio": {k: v / now["erosion_rate"] for k, v in pred.items()}})
    return out


def run():
    return {name: {"periods": load(f), "hindcast": hindcast(load(f))} for name, f in SITES.items()}


def main():
    res = run()
    for site, r in res.items():
        print("\n" + site)
        print("  period      erosion ha/yr  accretion ha/yr")
        for p in r["periods"]:
            print(f'  {p["start"]}-{p["end"]}   {p["erosion_rate"]:11.0f}  {p["accretion_rate"]:14.0f}')
        print("  Predicted / actual erosion rate (1.0 is perfect)")
        for h in r["hindcast"]:
            print("  " + h["period"] + "   " + "   ".join(f"{k} {v:.2f}x" for k, v in h["ratio"].items()))
    (ROOT / "assets" / "results.js").write_text("window.RESULTS=" + json.dumps(res) + ";\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
