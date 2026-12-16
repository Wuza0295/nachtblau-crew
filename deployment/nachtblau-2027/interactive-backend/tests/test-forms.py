import os,subprocess,tempfile,shutil,socket,time,json,urllib.request,urllib.error
from pathlib import Path
root_source=Path(__file__).resolve().parents[1]
src=root_source/'api'
php=os.environ.get('PHP_BIN','php').split()
with tempfile.TemporaryDirectory(prefix='nb-form-test-') as tmp:
 root=Path(tmp);(root/'api').mkdir();(root/'data').mkdir()
 for p in src.glob('*.php'):shutil.copyfile(p,root/'api'/p.name)
 (root/'api/lib.php').write_text("<?php function loadConfig(): array { return json_decode(file_get_contents(__DIR__ . '/../data/config.json'), true); }")
 (root/'data/config.json').write_text(json.dumps({'contact':{'email':'contact@example.test'},'careers':{'email':'jobs@example.test','mailFrom':'sender@example.test'}}))
 send=root/'sendmail';send.write_text('#!/bin/sh\ncat >> "$NB_CAPTURE"\n');send.chmod(0o700)
 with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
 env=os.environ.copy();env['NB_CAPTURE']=str(root/'mail')
 log=open(root/'php.log','w+')
 proc=subprocess.Popen([*php,'-d','sendmail_path='+str(send),'-S',f'127.0.0.1:{port}','-t',str(root)],env=env,stdout=log,stderr=log)
 try:
  for _ in range(100):
   try:
    with socket.create_connection(('127.0.0.1',port),timeout=.2):break
   except OSError:time.sleep(.1)
  base=f'http://127.0.0.1:{port}'
  def call(path,data,origin=None):
   req=urllib.request.Request(base+path,data=json.dumps(data).encode(),headers={'Content-Type':'application/json','Origin':origin or base})
   try:r=urllib.request.urlopen(req,timeout=10)
   except urllib.error.HTTPError as e:r=e
   return r.status,json.loads(r.read())
  def check(ok,name):
   if not ok:raise AssertionError(name)
   print('PASS',name)
  msg={'name':'Test Person','email':'tester@example.test','message':'A controlled local test message only.','privacy':'1'}
  check(call('/api/contact.php',msg)[0]==200,'contact captured locally')
  check(call('/api/apply.php',{**msg,'position':'Test position'})[0]==200,'application captured locally')
  check(call('/api/contact.php',{**msg,'privacy':''})[0]==422,'privacy validation')
  check(call('/api/contact.php',msg,'https://other.example')[0]==403,'cross-origin blocked')
  check(call('/api/contact.php',{**msg,'name':'Bad\nHeader'})[0]==422,'header injection blocked')
  check(call('/api/contact.php',{'website':'bot'})[0]==200,'honeypot')
  check(len((root/'mail').read_text().split('MIME-Version:'))-1==2,'only two local messages')
  statuses=[call('/api/contact.php',msg)[0] for _ in range(5)]
  check(429 in statuses,'rate limit')
 except Exception:
  log.flush();log.seek(0);print(log.read()[-2000:]);raise
 finally:proc.terminate();proc.wait(timeout=5);log.close()
