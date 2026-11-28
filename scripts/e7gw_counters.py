import argparse
import json
from pathlib import Path
from urllib.parse import urlencode
from bs4 import BeautifulSoup

def team(names):
    if len(names)!=3 or len({n.strip().casefold() for n in names})!=3 or not all(n.strip() for n in names):
        raise ValueError("Invalid team")
    return names

def parse(html, expected=None):
    soup=BeautifulSoup(html,"html.parser")
    defense=team([soup.select_one(f'input[name=d{i}]')["value"] for i in range(1,4)])
    if expected and sorted(n.casefold() for n in defense)!=sorted(n.casefold() for n in expected):
        raise ValueError("Unexpected defense")
    rows=[]
    seen=set()
    for row in soup.select('[data-tab-panel=data] tr[data-filter-team]'):
        heroes=team(row["data-filter-team"].split("|"))
        k=tuple(sorted(n.strip().casefold() for n in heroes))
        if k in seen: raise ValueError("Duplicate attack")
        seen.add(k)
        cells=[c.get_text(" ",strip=True) for c in row.select("td")]
        b,w,l=[int(v.replace(",","")) for v in cells[2:5]]
        rate=float(cells[5].rstrip("%"))
        if b<=0 or min(w,l)<0 or w+l!=b or abs(rate-100*w/b)>0.011:
            raise ValueError("Invalid attack metrics")
        rows.append(dict(defense_heroes=defense,attack_heroes=heroes,metric_kind="attack",battles=b,wins=w,losses=l,rate=rate))
    captured=soup.select_one("[data-captured]")
    community=[dict(heroes=team(r["data-filter-team"].split("|")),external_id=r.get("id")) for r in soup.select('[data-tab-panel=community] [data-filter-team]')]
    return dict(source="e7gw",source_url="https://e7gw.xyz/counters?"+urlencode({f"d{i}":n for i,n in enumerate(defense,1)}),report_label=captured.get_text(" ",strip=True) if captured else None,defense=defense,rows=rows,community=community)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("html",type=Path)
    p.add_argument("output",type=Path)
    a=p.parse_args()
    result=parse(a.html.read_text(encoding="utf-8"))
    a.output.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
    print(len(result["rows"]),len(result["community"]))
