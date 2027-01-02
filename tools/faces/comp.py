# 배경 깔기: 머리 뒤가 밝은 사진관 배경
from PIL import Image,ImageFilter
import sys,math,os
def bg(c1,c2,n):
    a=Image.new('RGB',(64,64));p=a.load()
    for y in range(64):
        for x in range(64):
            d=min(1,math.hypot(x-31.5,y-25)/46)**1.25;p[x,y]=tuple(round(u+(v-u)*d) for u,v in zip(c1,c2))
    return a.resize((n,n),Image.BICUBIC)
BG={'speed0':((255,208,92),(214,108,24)),'trav0':((250,222,170),(176,112,62)),'man99':((150,130,246),(58,42,140)),'manno':((118,86,74),(50,33,28))}
# 작은 동그라미에서도 얼굴이 잘 보이게 당겨 자르는 자리(왼쪽, 위, 크기)
CROP={'speed0':(.06,.02,.88),'trav0':(.02,.045,.955),'man99':(.075,.085,.85),'manno':(.075,.085,.85)}
def make(f,n,size):
    a=Image.open(f+'.png').convert('RGBA');b=bg(*BG[n],a.width).convert('RGBA');sh=Image.new('RGBA',a.size,(0,0,0,0));sh.putalpha(a.getchannel('A').filter(ImageFilter.GaussianBlur(a.width/28)).point(lambda v:int(v*.35)));b.alpha_composite(sh);b.alpha_composite(a);b=b.convert('RGB');x,y,w=[v*a.width for v in CROP[n]];return b.resize((size,size),Image.LANCZOS,box=(x,y,x+w,y+w))
if __name__=='__main__':
    for n,k in(('trav0',0),('speed0',1),('man99',99),('manno','no')):make(os.environ['FACES']+'/'+n,n,256).save(f'{sys.argv[1]}/face{k}.jpg',quality=88,optimize=True,subsampling=0)
