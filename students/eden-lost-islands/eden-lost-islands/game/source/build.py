from pathlib import Path as P
import re,base64,hashlib
root=P(__file__).resolve().parent
s=(root/'page.html').read_bytes().decode()
for k in ['game.js','core.js','maps.json','world.js','garden.js','scene.js','polish.js','art.css']:
 s=s.replace('@@'+k+'@@',(root/k).read_bytes().decode() if (root/k).exists() else '')
s=re.sub('%%([a-f0-9]{20})%%',lambda m:base64.b64encode((root/'media'/m[1]).read_bytes()).decode(),s)
assert not re.search(r'@@[\w.]+@@',s)
(root.parent/'index.html').write_bytes(s.encode())
print(hashlib.sha256(s.encode()).hexdigest())
