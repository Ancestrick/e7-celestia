import os
import requests
from extract_epic7tools import parse

def main():
    if os.getenv("EPIC7TOOLS_COLLECTION_AUTHORIZED") != "true":
        raise SystemExit("Collection authorization required")
    response = requests.get("https://epic7tools.dev/heroes/", timeout=45, headers={"User-Agent":"E7Celestia/1.0"}, allow_redirects=False)
    if response.status_code != 200:
        raise SystemExit("Catalog unavailable: "+str(response.status_code))
    rows = parse(response.text)
    if len(rows) < 392:
        raise ValueError("Catalog below known baseline")
    token = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    response = requests.post(os.environ["SUPABASE_URL"].rstrip("/")+"/rest/v1/rpc/merge_hero_catalog", headers={"apikey":token,"Authorization":"Bearer "+token}, json={"p_source":"epic7tools","p_rows":rows}, timeout=90)
    response.raise_for_status()
    print("Heroes processed:", response.json())

if __name__ == "__main__":
    main()
