#!/usr/bin/env python3
"""Build a narrowly scoped release overlay from the verified live snapshot."""
import hashlib,json,os,re,shutil,sys,xml.etree.ElementTree as ET
from pathlib import Path
snapshot=Path(sys.argv[1]).resolve()
astro=Path(sys.argv[2]).resolve()
out=Path(sys.argv[3]).resolve()
if out.exists(): raise SystemExit('Release directory already exists')
out.mkdir(parents=True,mode=0o700)
overlay=out/'overlay';overlay.mkdir(mode=0o700)
sites=('nachtblau-crew.de','nachtblau-interactive.com')
changes={}
def digest(b):return hashlib.sha256(b).hexdigest()
def write(site,rel,content):
 if site not in sites or rel.startswith(('/', 'lumina/','../')) or '..' in Path(rel).parts:raise ValueError(rel)
 if rel.startswith(('api/crew/config.local','data/crew-auth')):raise ValueError(rel)
 data=content.encode() if isinstance(content,str) else content
 original=snapshot/site/rel
 before=digest(original.read_bytes()) if original.is_file() else None
 if before==digest(data):return
 dest=overlay/site/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data);os.chmod(dest,0o600)
 changes[site+'/'+rel]={'before':before,'after':digest(data),'bytes':len(data)}
def read(site,rel):return (snapshot/site/rel).read_text()
crew,interactive=sites
# PR #45's domain, sitemap and metadata improvements applied to the live shell.
for name in ('index.html','index.htm'):
 s=read(crew,name)
 assert 'assets/index-' in s and '</head>' in s
 s=s.replace('content="https://nacht-blau.de"','content="https://nachtblau-crew.de/"')
 s=re.sub(r'<script\s+defer\s+src="%VITE_ANALYTICS_ENDPOINT%/umami"[^>]*></script>','',s,flags=re.S)
 s=s.replace('</head>','<link rel="canonical" href="https://nachtblau-crew.de/" />\n<link rel="stylesheet" href="/nachtblau-refinement.css" />\n</head>',1)
 write(crew,name,s)
write(crew,'robots.txt','User-agent: *\nAllow: /\n\nSitemap: https://nachtblau-crew.de/sitemap.xml\n')
routes=['/','/free-games','/news','/forum','/portal','/ueber-uns']
def sitemap(origin,paths):
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+origin+p+'</loc></url>\n' for p in paths)+'</urlset>\n'
write(crew,'sitemap.xml',sitemap('https://nachtblau-crew.de',routes))
write(crew,'nachtblau-refinement.css',"""/* Accessible focus and motion preferences for the existing community app. */
.gradient-text{background-image:linear-gradient(110deg,#b6d3ff 5%,#759cff 52%,#72ded4 100%);-webkit-background-clip:text;background-clip:text}
.dark .bg-card{box-shadow:0 12px 36px -24px #020617bb}
.dark .text-glow{text-shadow:0 0 32px #689cff40}
:focus-visible{outline:2px solid #8eb8ff!important;outline-offset:3px}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
""")
# Preserve the live PHP APIs, site configuration, accounts and game directories.
for name in ('index.html','index.htm'):
 s=read(interactive,name)
 s=re.sub(r'<a href="https://lumina-frontier\.itch\.io" class="([^"]+)" target="_blank" rel="noopener">itch\.io</a>',r'<a href="/lumina/" class="\1">Browserfassung</a>',s)
 # Keep the existing NightScope presentation accessible by its old anchor.
 s=re.sub(r'          <a href="#nightscope" class="title-card title-card-featured">.*?          </a>\n', '', s, count=1, flags=re.S)
 s=s.replace('2 Spiele · 1 Buch · Alpha spielbar','Spiel · Buch · Projektprofile')
 s=s.replace('src="js/site.js"','src="js/site.js?v=20261216"')
 s=s.replace('</head>','<link rel="canonical" href="https://nachtblau-interactive.com/" />\n<link rel="stylesheet" href="/css/refresh-2027.css" />\n</head>',1)
 s=s.replace('<div class="info-list" id="project-grid"></div>','<div class="info-list" id="project-grid"></div>\n            <a class="btn btn-ghost" href="/projekte/">Alle Projektprofile ansehen</a>')
 write(interactive,name,s)
s=read(interactive,'js/shared.js')
s=s.replace('(cfg.navigation || []).filter((n) => n.enabled);','(cfg.navigation || []).filter((n) => n.enabled && n.id !== \'nightscope\');')
s=s.replace('n.enabled && n.id !== \'home\'','n.enabled && n.id !== \'home\' && n.id !== \'nightscope\'')
s=s.replace("}).join('') + `<li><a href=\"${escape(ctaHref)}\"", "}).join('') + `<li><a href=\"/projekte/\">Projekte</a></li><li><a href=\"${escape(ctaHref)}\"")
s=s.replace('    links += `<a href="https://lumina-frontier.itch.io" target="_blank" rel="noopener">itch.io</a>`;','    links += `<a href="/projekte/">Projekte</a>`;')
assert '/projekte/' in s
write(interactive,'js/shared.js',s)
s=read(interactive,'js/site.js').replace("'./shared.js'","'./shared.js?v=20261216'").replace('grid.innerHTML = items.map((p) => `','grid.innerHTML = items.filter((p) => p.active && p.name === "Lumina: Infinite Frontier").map((p) => `')
write(interactive,'js/site.js',s)
for name in ('js/careers.js','js/symbiose.js'):
 s=read(interactive,name).replace("'./shared.js'","'./shared.js?v=20261216'")
 write(interactive,name,s)
for name in ('karriere.html','symbiose.html'):
 s=read(interactive,name)
 for script in ('careers','symbiose'):
  s=s.replace('src="js/'+script+'.js"','src="js/'+script+'.js?v=20261216"')
 write(interactive,name,s)
# Correct the recipient to the address corroborated by the contact and legal pages.
s=read(interactive,'data/config.json')
assert 'hello@nacht-nacht-blau.de' in s and 'hello@nachtblau-interactive.de' in s
s=s.replace('hello@nacht-nacht-blau.de','hello@nachtblau-interactive.de')
cfg=json.loads(s)
for social in cfg.get('contact',{}).get('social',[]):
 if social.get('url')=='https://lumina-frontier.itch.io':social['enabled']=False
# Remove the invalid game-store target from the site-facing configuration.
if cfg['lumina'].get('playUrl')=='https://lumina-frontier.itch.io':
 cfg['lumina']['playUrl']='/lumina/'
 cfg['lumina']['playText']='Browserfassung'
# Retain the original formatting except for the explicitly corrected values.
s=s.replace('"playUrl": "https://lumina-frontier.itch.io"','"playUrl": "/lumina/"').replace('"playText": "itch.io"','"playText": "Browserfassung"')
s=re.sub(r'(\{\s*"label":\s*"itch.io",\s*"url":\s*"https://lumina-frontier.itch.io",\s*"enabled":\s*)true',r'\g<1>false',s)
s=s.replace('"url": "https://lumina-frontier.itch.io"','"url": ""')
for social in cfg['contact']['social']:
 if social.get('url')=='https://lumina-frontier.itch.io':social['url']=''
assert json.loads(s)['contact']['social']==cfg['contact']['social']
write(interactive,'data/config.json',s)
for name in ('datenschutz.html','api/apply.php'):
 s=read(interactive,name).replace('hello@nacht-nacht-blau.de','hello@nachtblau-interactive.de')
 if name=='datenschutz.html':
  s=re.sub(r'Unsere Website verlinkt auf externe Angebote, insbesondere <a href="https://lumina-frontier.itch.io"[^>]*>itch.io</a>\. Nach dem Klick gelten die Datenschutzbestimmungen des jeweiligen Anbieters\.', 'Beim Aufruf externer Angebote gelten die Datenschutzbestimmungen des jeweiligen Anbieters.',s)
 write(interactive,name,s)
write(interactive,'css/refresh-2027.css',"""/* Presentation refinements for the existing Interactive site. */
:focus-visible{outline:3px solid #8eb8ff;outline-offset:3px}
.title-card,.studio-card{border-color:#8eb8ff30}
.title-card:hover,.studio-card-projects:focus-within{border-color:#8eb8ff80}
.section-kicker{letter-spacing:.16em}
.studio-card-projects .btn{margin-top:1rem}
@media(min-width:900px){.studio-card{border-radius:20px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
""")
# Only the catalogue and its generated project pages are deployed from Astro.
for f in [astro/'projekte/index.html',*sorted(p for p in (astro/'projekte').glob('*.html') if p.name!='index.html'),*sorted((astro/'_astro').glob('*'))]:
 if f.is_file():
  if f == astro/'projekte/index.html':
   write(interactive,'projekte/index.html',f.read_text().replace('https://nachtblau-interactive.com/projekte.html','https://nachtblau-interactive.com/projekte/'))
  else:write(interactive,f.relative_to(astro).as_posix(),f.read_bytes())
paths=['/','/karriere.html','/symbiose.html','/impressum.html','/datenschutz.html','/projekte/']+['/projekte/'+f.name for f in sorted((astro/'projekte').glob('*.html')) if f.name!='index.html']
write(interactive,'sitemap.xml',sitemap('https://nachtblau-interactive.com',paths))
write(interactive,'robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin/\nDisallow: /data/\n\nSitemap: https://nachtblau-interactive.com/sitemap.xml\n')
(out/'release.json').write_text(json.dumps({'snapshot':str(snapshot),'changes':changes},indent=2)+'\n')
os.chmod(out/'release.json',0o600)
print('Prepared',len(changes),'files',sum(c['bytes'] for c in changes.values()),'bytes')
