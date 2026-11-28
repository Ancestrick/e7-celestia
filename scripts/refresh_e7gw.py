import argparse
import hashlib
import json
import os
import re
import time
from urllib.parse import urlencode, urljoin
from e7gw_counters import parse as parse_counters
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import requests
from bs4 import BeautifulSoup

URL = "https://e7gw.xyz/defenses"

def key(names):
    names = [n.strip().lower() for n in names]
    if len(names) != 3 or len(set(names)) != 3 or not all(names):
        raise ValueError("Invalid team")
    return "|".join(sorted(names))

def number(cell):
    return int(cell.get_text(strip=True).replace(",", ""))

def parse(html):
    soup = BeautifulSoup(html, "html.parser")
    subtitle = soup.select_one(".page-sub")
    report = re.search(r"Stats from the (.*?) report\.", subtitle.get_text(" ", strip=True)) if subtitle else None
    if not report:
        raise ValueError("Missing report")
    groups = {"defense": [], "solution_summary": []}
    seen = set()
    for row in soup.select("tr[data-def-team]"):
        names = row["data-def-team"].split("|")
        k = key(names)
        if k in seen:
            raise ValueError("Duplicate defense")
        seen.add(k)
        cells = row.find_all("td", recursive=False)
        link = row.select_one("a.def-names, a.def-view")["href"]
        u = urlparse(urljoin(URL, link))
        if (u.scheme, u.netloc, u.path) != ("https", "e7gw.xyz", "/counters") or key([parse_qs(u.query)[f"d{i}"][0] for i in range(1,4)]) != k:
            raise ValueError("Invalid counter link")
        d = {"defense_heroes": names}
        if len(cells) == 7:
            b,w,l = map(number,cells[2:5])
            rate = float(cells[5]["data-v"])
            n = int(cells[6]["data-v"])
            if b <= 0 or min(w,l,n)<0 or w+l!=b or not 0<=rate<=100:
                raise ValueError("Invalid defense metrics")
            d.update(metric_kind="defense",battles=b,wins=w,losses=l,rate=rate,solution_count=n)
        elif len(cells) == 5:
            n,b = map(number,cells[1:3])
            rate = float(cells[3].get_text(strip=True).rstrip("%"))
            if min(n,b)<0 or not 0<=rate<=100:
                raise ValueError("Invalid solution metrics")
            d.update(metric_kind="solution_summary",battles=b,rate=rate,solution_count=n)
        else:
            raise ValueError("Unexpected table structure")
        groups[d["metric_kind"]].append(d)
    if not all(groups.values()):
        raise ValueError("Missing report section")
    return report.group(1), groups

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--html",type=Path)
    p.add_argument("--publish",action="store_true")
    args = p.parse_args()
    if args.html:
        html = args.html.read_text(encoding="utf-8")
    else:
        if os.environ.get("E7GW_COLLECTION_AUTHORIZED") != "true":
            raise SystemExit("Collection authorization required")
        response = requests.get(URL,timeout=30,allow_redirects=False,headers={"User-Agent":"E7Celestia/1.0"})
        if response.status_code != 200:
            raise SystemExit(f"Source HTTP {response.status_code}")
        html = response.text
    label,groups = parse(html)
    print({k:len(v) for k,v in groups.items()})
    if not args.publish and args.html:
        return
    if os.environ.get("E7GW_COLLECTION_AUTHORIZED") != "true":
        raise SystemExit("Publication authorization required")
    base = os.environ["SUPABASE_URL"].rstrip("/")
    token = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    headers = {"apikey":token,"Authorization":"Bearer "+token}
    def publish(kind, rows, url, report_label):
        digest = hashlib.sha256(json.dumps(sorted(rows,key=lambda r:key(r["defense_heroes"])),sort_keys=True).encode()).hexdigest()
        payload = dict(p_source="e7gw",p_external_key=kind+":"+digest,p_url=url,p_label=report_label,p_published_at=None,p_origin=None,p_rows=rows)
        response = requests.post(base+"/rest/v1/rpc/import_source_report",json=payload,headers=headers,timeout=60)
        response.raise_for_status()
        print(kind,response.json())

    for kind,rows in groups.items():
        publish(kind,rows,URL,label if kind=="defense" else "Observed solutions; report date unspecified")
    if args.html:
        return
    failures=0
    delay=max(5,float(os.environ.get("E7GW_REQUEST_INTERVAL","10")))
    for d in groups["defense"]+groups["solution_summary"]:
        names=d["defense_heroes"]
        url="https://e7gw.xyz/counters?"+urlencode({f"d{i}":n for i,n in enumerate(names,1)})
        time.sleep(delay)
        try:
            response=requests.get(url,timeout=30,allow_redirects=False,headers={"User-Agent":"E7Celestia/1.0"})
            if response.status_code in (401,403,429):
                raise SystemExit(f"Collection stopped: HTTP {response.status_code}")
            if response.status_code!=200:
                raise ValueError(f"HTTP {response.status_code}")
            report=parse_counters(response.text,names)
            if report["rows"]:
                publish("attack:"+key(names),report["rows"],url,report["report_label"])
            else:
                print("No statistical counters:",key(names))
        except (requests.RequestException,ValueError,KeyError,TypeError,IndexError) as exc:
            failures+=1
            print("Counter failed:",key(names),type(exc).__name__)
    if failures:
        raise SystemExit(f"{failures} counter requests or imports failed")

if __name__ == "__main__":
    main()
