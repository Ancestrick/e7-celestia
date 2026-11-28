import argparse
import json
import unicodedata
from pathlib import Path

def normalize(name):
    return " ".join(unicodedata.normalize("NFKC",name).casefold().split())

def load(path):
    rows=json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(rows,list) or not rows:
        raise ValueError("Expected nonempty JSON array")
    result={}
    for row in rows:
        if row.get("expiredOn"): continue
        name=row["name"].strip()
        k=normalize(name)
        if not k or k in result: raise ValueError("Empty or duplicate name: "+name)
        result[k]=row
    return result

def main():
    p=argparse.ArgumentParser()
    p.add_argument("existing",type=Path)
    p.add_argument("reference",type=Path)
    p.add_argument("output",type=Path)
    a=p.parse_args()
    old,new=load(a.existing),load(a.reference)
    missing=[new[k] for k in sorted(new.keys()-old.keys())]
    report={"existing_count":len(old),"reference_count":len(new),
            "missing":missing,"existing_only":[old[k]["name"] for k in sorted(old.keys()-new.keys())]}
    a.output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    print("Missing:",len(missing))
if __name__=="__main__":
    main()
