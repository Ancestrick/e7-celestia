import json,re,sys
from pathlib import Path
from bs4 import BeautifulSoup

def parse(html):
    soup=BeautifulSoup(html,'html.parser')
    lines=soup.select('td.line-content')
    if lines: soup=BeautifulSoup('\n'.join(x.get_text() for x in lines),'html.parser')
    rows=[]
    for a in soup.select('a.tile[href^="/heroes/"]'):
        name=a.select_one('.tile__name').get_text(' ',strip=True)
        element,role=[i['alt'] for i in a.select('.tile__icons img')]
        stars=int(a.select_one('.tile__stars')['aria-label'].split()[0])
        path=a.select_one('.tile__medal img')['src']
        if not re.fullmatch(r'/assets/heroes/[^/]+/icon\.webp',path): raise ValueError("Invalid portrait")
        if element not in ['Fire','Ice','Earth','Light','Dark'] or role not in ['Warrior','Knight','Thief','Ranger','Mage','Soul Weaver'] or not 1<=stars<=5: raise ValueError("Invalid attributes")
        rows.append(dict(name=name,element=element,role=role,stars=stars,portrait_url='https://epic7tools.dev'+path,source_url='https://epic7tools.dev'+a['href']))
    if len(rows)<300 or len({r['name'].casefold() for r in rows})!=len(rows): raise ValueError("Incomplete or duplicate catalog")
    return rows
if __name__=='__main__':
    rows=parse(Path(sys.argv[1]).read_text(encoding='utf-8'))
    Path(sys.argv[2]).write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
    print(len(rows))
