"""Profile public/data/incidents.csv. Themes are keyword rules (regex), not a model."""
import csv, re, sys
from collections import Counter

rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))
cols = list(rows[0].keys())
print(f"ROWS: {len(rows)}   COLUMNS ({len(cols)}): {', '.join(cols)}")
print("MISSING per column:", {c: sum(1 for r in rows if not r[c].strip()) for c in cols})
print("LANDLORDS:", dict(Counter(r["landlord"] for r in rows)))
cost = [int(r["cost_ils"]) for r in rows]; hrs = [float(r["hours"]) for r in rows]
print(f"COST: total {sum(cost)}  min {min(cost)}  max {max(cost)}  mean {sum(cost)/len(cost):.0f}")
print(f"HOURS: total {sum(hrs)}  min {min(hrs)}  max {max(hrs)}  mean {sum(hrs)/len(hrs):.2f}")
print("DATES: no date column. Time hints found in text:")
for r in rows:
    t = r["tenant_message"] + " " + r["what_happened"]
    hints = re.findall(r"\d{1,2}:\d{2}|Saturday|Fixed after \d+ days", t)
    if hints: print(f"   #{r['id']}: {hints}")

THEMES = {  # name: (field, regex)
 "A. Landlord/pro slow or unreachable": ("what_happened", r"didn't answer|couldn't be reached|No reply|saw the message at"),
 "B. Tenant ordered the repair himself": ("what_happened", r"tenant (brought|called)"),
 "C. Price not checked / high / weekend": ("what_happened", r"without checking the price|price was high|weekend price"),
 "D. Vague report -> back-and-forth to clarify": ("what_happened", r"\d+ messages|asked for a photo"),
 "E. Pro came unprepared -> second visit": ("what_happened", r"without the right part|needed the model number"),
 "F. Recurring fault, cause not treated": ("both", r"\bagain\b|Third time|twice before|came back after a month"),
 "G. Tenant's job by contract, landlord paid": ("what_happened", r"By the contract"),
 "H. Building committee involved": ("what_happened", r"building committee"),
}
print("\nTHEMES (one incident can be in several), sorted by count")
res = []
for name, (field, rx) in THEMES.items():
    hit = [r for r in rows if re.search(rx, r["what_happened"] if field != "both" else r["tenant_message"] + " " + r["what_happened"])]
    res.append((name, hit))
tagged = set()
for name, hit in sorted(res, key=lambda x: -len(x[1])):
    tagged |= {r["id"] for r in hit}
    c = sum(int(r["cost_ils"]) for r in hit); h = sum(float(r["hours"]) for r in hit)
    print(f"\n{name}: {len(hit)}/15  ids={[int(r['id']) for r in hit]}  cost={c} ({100*c/sum(cost):.0f}%)  hours={h} ({100*h/sum(hrs):.0f}%)")
    for r in hit[:3]:
        print(f"   #{r['id']} {r['landlord']} | \"{r['tenant_message']}\" | {r['what_happened']} | {r['cost_ils']} ILS, {r['hours']}h")
print("\nUNTAGGED ids:", sorted(int(r["id"]) for r in rows if r["id"] not in tagged))
