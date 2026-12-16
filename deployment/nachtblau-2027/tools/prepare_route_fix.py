#!/usr/bin/env python3
"""Prepare a directory-index route correction against the deployed r4 snapshot."""
import hashlib,json,os,shutil,sys
from pathlib import Path
base=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve()
if out.exists():raise SystemExit('Output already exists')
out.mkdir(mode=0o700,parents=True);snapshot=base/'staging';overlay=out/'overlay';overlay.mkdir(mode=0o700)
site='nachtblau-interactive.com'; changes={}
def sha(b):return hashlib.sha256(b).hexdigest()
def write(rel,data):
 p=snapshot/site/rel;before=sha(p.read_bytes()) if p.is_file() else None;data=data.encode()
 if before==sha(data):return
 dest=overlay/site/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data);os.chmod(dest,0o600)
 changes[site+'/'+rel]={'before':before,'after':sha(data),'bytes':len(data)}
old=(snapshot/site/'projekte.html').read_text().replace('https://nachtblau-interactive.com/projekte.html','https://nachtblau-interactive.com/projekte/')
write('projekte/index.html',old)
paths=['index.html','index.htm','karriere.html','symbiose.html','js/shared.js','js/site.js','js/careers.js','js/symbiose.js','sitemap.xml']
paths += ['projekte/'+p.name for p in (snapshot/site/'projekte').glob('*.html')]
for rel in paths:
 s=(snapshot/site/rel).read_text().replace('/projekte.html','/projekte/')
 if rel.endswith('.js') or rel.endswith(('.html','.htm')):
  s=s.replace('20261216','20261216r5')
 write(rel,s)
(out/'release.json').write_text(json.dumps({'snapshot':str(snapshot),'changes':changes},indent=2)+'\n');os.chmod(out/'release.json',0o600)
shutil.copytree(snapshot,out/'staging');shutil.copytree(overlay,out/'staging',dirs_exist_ok=True)
print('Prepared',len(changes),'route corrections')
