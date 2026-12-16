#!/usr/bin/env python3
"""Check prepared artifacts and their local staging links."""
import hashlib,html.parser,json,sys,urllib.parse,xml.etree.ElementTree as ET
from pathlib import Path
release=Path(sys.argv[1]).resolve(); stage=release/'staging'
manifest=json.loads((release/'release.json').read_text())
errors=[]; checked=0
class Links(html.parser.HTMLParser):
 def __init__(self):super().__init__();self.links=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  for key in ('href','src'):
   if key in d:self.links.append(d[key])
for rel,c in manifest['changes'].items():
 f=stage/rel
 if hashlib.sha256(f.read_bytes()).hexdigest()!=c['after']:errors.append('Hash '+rel)
 if f.suffix not in ('.html','.htm'):continue
 site,path=rel.split('/',1);p=Links();p.feed(f.read_text());checked+=1
 for link in p.links:
  if not link or link.startswith(('#','mailto:','tel:','data:','javascript:')):continue
  url=urllib.parse.urlsplit(urllib.parse.urljoin('/'+path,link))
  if url.scheme or url.netloc:continue
  target=stage/site/urllib.parse.unquote(url.path.lstrip('/'))
  if target.is_dir():target=target/'index.html'
  if not target.is_file() and site!='nachtblau-crew.de':errors.append(f'{rel}: {link}')
for site in ('nachtblau-crew.de','nachtblau-interactive.com'):
 root=ET.parse(stage/site/'sitemap.xml').getroot()
 for node in root:
  url=urllib.parse.urlsplit(next(iter(node)).text)
  if url.netloc!=site:errors.append('Sitemap wrong host '+url.netloc)
  target=stage/site/url.path.lstrip('/')
  if target.is_dir():target=target/'index.html'
  if site=='nachtblau-interactive.com' and not target.is_file():errors.append('Sitemap missing '+url.path)
print('Verified',len(manifest['changes']),'files,',checked,'HTML documents,',len(errors),'errors')
if errors:print('\n'.join(errors[:30]));sys.exit(1)
