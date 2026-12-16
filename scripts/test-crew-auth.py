#!/usr/bin/env python3
"""Isolated PHP/SQLite auth integration test. SMTP is captured on loopback only."""
import os,sys,shlex,tempfile,shutil,subprocess,socket,socketserver,threading,time,json,re,urllib.request,urllib.error,http.cookiejar
from pathlib import Path
src=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()/'client/public/api/crew'
php=shlex.split(os.environ.get('PHP_BIN','php'))
messages=[]
class SMTP(socketserver.StreamRequestHandler):
 def handle(self):
  self.wfile.write(b'220 localhost test\r\n')
  while line:=self.rfile.readline():
   cmd=line.split(b' ',1)[0].strip().upper()
   if cmd==b'DATA':
    self.wfile.write(b'354 go\r\n');body=[]
    while (line:=self.rfile.readline()) not in (b'.\r\n',b'.\n',b''):
     body.append(line)
    messages.append(b''.join(body).decode('utf-8','replace'));self.wfile.write(b'250 accepted\r\n')
   elif cmd==b'QUIT':self.wfile.write(b'221 bye\r\n');return
   else:self.wfile.write(b'250 OK\r\n')
class Server(socketserver.TCPServer):allow_reuse_address=True
smtp=Server(('127.0.0.1',0),SMTP);threading.Thread(target=smtp.serve_forever,daemon=True).start()
def freeport():
 with socket.socket() as s:s.bind(('127.0.0.1',0));return s.getsockname()[1]
port=freeport();base=f'http://127.0.0.1:{port}'
with tempfile.TemporaryDirectory(prefix='nb-auth-test-') as tmp:
 root=Path(tmp);api=root/'api/crew';api.mkdir(parents=True)
 for name in ['auth.php','bootstrap.php','password-reset.php']:shutil.copyfile(src/name,api/name)
 env=os.environ.copy()
 for key in list(env):
  if key.startswith(('CREW_','SMTP_')):env.pop(key)
 env.update(CREW_SQLITE_PATH=str(root/'test.sqlite'),CREW_LOG_PATH=str(root/'test.log'),
  SMTP_HOST='127.0.0.1',SMTP_PORT=str(smtp.server_address[1]),SMTP_FROM='sender@example.test')
 log=open(root/'php.log','w+')
 proc=subprocess.Popen([*php,'-d','session.save_path='+str(root),'-S',f'127.0.0.1:{port}','-t',str(root)],env=env,stdout=log,stderr=log)
 try:
  for _ in range(100):
   try:
    with socket.create_connection(('127.0.0.1',port),timeout=.2):break
   except OSError:time.sleep(.1)
  jar=http.cookiejar.CookieJar();opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
  def call(path,body=None,origin=None):
   headers={'Accept':'application/json'}
   if body is not None:headers['Content-Type']='application/json';headers['Origin']=origin or base
   req=urllib.request.Request(base+path,data=json.dumps(body).encode() if body is not None else None,headers=headers)
   try:r=opener.open(req,timeout=10)
   except urllib.error.HTTPError as e:r=e
   raw=r.read()
   if not raw:
    print('EMPTY RESPONSE',path,'status',r.status,'process',proc.poll(),file=sys.stderr)
   return r.status,json.loads(raw)
  auth='/api/crew/auth.php?action='; reset='/api/crew/password-reset.php'
  def expect(ok,label):
   if not ok:raise AssertionError(label)
   print('PASS',label)
  email='isolated@example.test';pw='local-test-password-1';new='local-test-password-2'
  st,data=call(auth+'register',{'name':'Test Crew','email':email,'password':pw,'passwordConfirm':pw})
  expect(st==201 and data['emailSent'] and len(messages)==1,'registration and loopback SMTP')
  token=re.search(r'token=([A-Za-z0-9_-]+)',messages[-1]).group(1)
  st,_=call(auth+'confirm',{'token':token});expect(st==200,'email confirmation')
  st,_=call(auth+'login',{'email':email,'password':pw});expect(st==200,'login')
  st,data=call(auth+'me');expect(st==200 and data['user']['email']==email,'session')
  st,_=call(reset,{'action':'request','email':email});expect(st==200 and len(messages)==2,'reset request to loopback SMTP')
  token=re.search(r'token=([A-Za-z0-9_-]+)',messages[-1]).group(1)
  st,_=call(reset,{'action':'complete','token':token,'password':new,'passwordConfirm':new});expect(st==200,'reset completion')
  st,data=call(auth+'me');expect(st==200 and data['user'] is None,'old session invalidated')
  st,_=call(reset,{'action':'complete','token':token,'password':new,'passwordConfirm':new});expect(st==400,'token replay rejected')
  st,_=call(auth+'login',{'email':email,'password':pw});expect(st==401,'old password rejected')
  st,_=call(auth+'login',{'email':email,'password':new});expect(st==200,'new password accepted')
  st,_=call(auth+'logout',{});expect(st==200,'logout')
  st,data=call(auth+'me');expect(st==200 and data['user'] is None,'session cleared')
  st,_=call(reset,{'action':'request','email':email},'https://other.example');expect(st==403,'cross-origin request rejected')
  for _ in range(15):call(reset,{'action':'request','email':'missing@example.test'})
  expect(len(messages)==2,'unknown accounts never receive messages')
  st,_=call(auth+'register',{'name':'x','email':'invalid','password':'x'});expect(st==400,'invalid registration rejected')
 except Exception:
  log.flush();log.seek(0);print('PHP test log:',log.read()[-3000:],file=sys.stderr);raise
 finally:
  proc.terminate();proc.wait(timeout=5);log.close();smtp.shutdown();smtp.server_close()
