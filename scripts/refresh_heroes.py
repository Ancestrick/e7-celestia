import os
import requests

URL="https://raw.githubusercontent.com/tsukiyakii4uu/e7-e7-sidekick-resources/main/heroes.json"

def main():
    if os.environ.get("HERO_COLLECTION_AUTHORIZED")!="true":
        raise SystemExit("Collection authorization required")
    response=requests.get(URL,timeout=45)
    response.raise_for_status()
    raw=response.json()
    if not isinstance(raw,list):
        raise ValueError("Unexpected catalog format")
    rows=[]
    seen=set()
    for h in raw:
        if h.get("expiredOn"): continue
        name=h["name"].strip()
        if not name or name.casefold() in seen:
            raise ValueError("Empty or duplicate hero name")
        seen.add(name.casefold())
        rows.append(dict(name=name,element=h["element"],role=h["role"],stars=h["stars"]))
    if len(rows)<300:
        raise ValueError("Incomplete catalog")
    token=os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    response=requests.post(os.environ["SUPABASE_URL"].rstrip("/")+"/rest/v1/rpc/merge_hero_catalog",headers={"apikey":token,"Authorization":"Bearer "+token},json={"p_source":"sidekick","p_rows":rows},timeout=60)
    response.raise_for_status()
    print("Heroes processed:",response.json())

if __name__=="__main__":
    main()
