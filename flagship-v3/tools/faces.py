import json,sys
from PIL import Image,ImageDraw
F=json.load(open('flagship-v3/remotion/src/faces.json')); S=Image.new('RGB',(9*220,3*250)); d=ImageDraw.Draw(S)
for i,(k,(x,y)) in enumerate(F.items()):
    im=Image.open(f'asset-pack/sumi/avatars/cards/{k}.webp').convert('RGB'); c=im.crop((x-400,y-440,x+400,y+440)).resize((220,242)); S.paste(c,(i%9*220,i//9*250)); d.text((i%9*220+4,i//9*250+4),k,fill=(255,0,255)); d.line((i%9*220+100,i//9*250+121,i%9*220+120,i//9*250+121),fill=(0,255,0),width=3)
S.save(sys.argv[1])
