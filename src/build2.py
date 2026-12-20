import base64,io,json
from PIL import Image
d='/home/user/work/sprites/';A={}
def enc(im,q=90):
  b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
for c in ['osenik','fatenik','coenik','c2enik','amenik']:
  for v in ['front','side','back']: A[f'{c}_{v}']=enc(Image.open(f'{d}{c}_{v}.png'))
A['yal']=enc(Image.open(d+'yal.png'))
for i in range(1,6): A[f'level{i}']=enc(Image.open(f'/home/user/work/clean/LEVEL_{i}.png').convert('RGB'),92)
A['eatSound']='data:audio/mpeg;base64,'+base64.b64encode(open('/mnt/project-files/game/audio/YAL_EATING_SOUND.mp3','rb').read()).decode()
import glob,os
for f in sorted(glob.glob('/home/user/work/sfx/*.wav')): A['sfx_'+os.path.basename(f)[:-4]]='data:audio/wav;base64,'+base64.b64encode(open(f,'rb').read()).decode()
import json as _j
for f in sorted(glob.glob('/home/user/work/boss/*_idle.png')+glob.glob('/home/user/work/boss/*_atk.png')):
  n=os.path.basename(f)[:-4];A['boss_'+n]=enc(Image.open(f),88)
banc={'boss_'+k:v for k,v in _j.load(open('/home/user/work/boss/meta.json')).items()}
main=open('main_head.js').read()+open('boss.js').read()+open('audio.js').read()+open('client.js').read().replace('/*BOSSDRAW*/',open('bossdraw.js').read().replace('/*BANC*/{}',_j.dumps(banc)))
main=main.replace('/*ING*/',open('ing.js').read()).replace('/*NET*/',open('net.js').read())
s=open('shell.html').read().replace('/*ASSETS*/','window.ASSETS='+json.dumps(A)+';').replace('/*MAIN*/',main)
s=s.replace('</head>','<script>'+open('peerjs.min.js').read()+'</script>\n</head>',1)
open('index.html','w').write(s);print(len(s))
