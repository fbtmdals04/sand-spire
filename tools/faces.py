"""순위표의 캐릭터 얼굴(정면 그림)을 그려 data/face*.svg 로 저장한다. 쓰는 법: python3 tools/faces.py
게임 화면 캡처가 아니라 여기 적힌 선과 색으로 그린다. 고치면 js/rank.js 의 ?v= 숫자를 올린다."""
import os
import math,random
def svg(bg,body,defs='',vb='0 0 100 100'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bg[0]}"/><stop offset="1" stop-color="{bg[1]}"/></linearGradient>{defs}</defs><rect width="100" height="100" fill="url(#b)"/>{body}</svg>'
def mir(s):return s+f'<g transform="matrix(-1 0 0 1 100 0)">{s}</g>'
def lg(i,*st,x2=0,y2=1):return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in st)+'</linearGradient>'
# ── IShowSpeed
random.seed(5);L='#1a1210'
def lock(cx,cy,ang,ln,w,col):
    a=math.radians(ang);dx,dy=math.sin(a),-math.cos(a);px,py=-dy,dx;b=random.uniform(-.25,.25)*ln
    tx,ty=cx+dx*ln+px*b,cy+dy*ln+py*b;mx,my=cx+dx*ln*.55-px*b*.6,cy+dy*ln*.55-py*b*.6
    p=lambda x,y:f'{x:.1f} {y:.1f}'
    return f'<path d="M{p(cx-px*w,cy-py*w)}Q{p(mx-px*w*.95,my-py*w*.95)} {p(tx-px*w*.28,ty-py*w*.28)}Q{p(tx+dx*w*.5,ty+dy*w*.5)} {p(tx+px*w*.28,ty+py*w*.28)}Q{p(mx+px*w*.95,my+py*w*.95)} {p(cx+px*w,cy+py*w)}Z" fill="{col}"/>'
hair=''
for k in range(17):
    u=-1+2*k/16;ang=u*82;hair+=lock(50+u*17,33-9*math.cos(u*1.35),ang+random.uniform(-7,7),random.uniform(12.5,16.5),3.5,'#15100f')
for k in range(12):
    u=-1+2*(k+.5)/12;ang=u*66;hair+=lock(50+u*15,33-5*math.cos(u*1.4),ang+random.uniform(-9,9),random.uniform(9.5,13.5),2.7,'#33261f' if k%2 else '#271c18')
for k in range(9):
    u=-1+2*(k+.5)/9;hair+=lock(50+u*16,36.5-3*math.cos(u*1.5),u*40+random.uniform(-14,14),random.uniform(7,9),2.5,'#15100f' if k%2 else '#3d2d25')
skin,sh,hi,ln='#8a5233','#6b3b23','#a5673f','#3a1d12'
eye=f'''<path d="M33.6 53.4Q39.2 48.600 45.400 54Q39.600 57.400 33.600 53.400Z" fill="#fffaf2"/><circle cx="39.900" cy="53" r="2.900" fill="#2a1710"/><circle cx="40.900" cy="52" r=".95" fill="#fff"/><path d="M32.800 53.400Q39 47.800 46 54" fill="none" stroke="{ln}" stroke-width="1.500" stroke-linecap="round"/>
<path d="M32.200 48.400Q37.500 43.700 45.800 47.600L45.600 50Q38.500 47 33 49.600Z" fill="{L}"/>'''
speed=svg(('#ffd75a','#f58a2b'),f'''<circle cx="50" cy="47" r="40" fill="#fff" opacity=".16"/>
<path d="M4 104C5 88 20 83.500 36 81L64 81C80 83.500 95 88 96 104Z" fill="#e0182d"/><path d="M4 104C5 89 17 84.500 31 82L27 104ZM96 104C95 89 83 84.500 69 82L73 104Z" fill="#1c1517"/>
<path d="M39 70H61V82Q58 92 50 94Q42 92 39 82Z" fill="{sh}"/><path d="M39 76Q50 88 61 76V81Q55 88 50 88Q45 88 39 81Z" fill="#4f2a18" opacity=".7"/><path d="M33.500 80.500L39 79.500Q43 91 50 95.500Q57 91 61 79.500L66.500 80.500Q61 96 50 102Q39 96 33.500 80.500Z" fill="#1c1517"/>
<ellipse cx="28.800" cy="55" rx="4.200" ry="6.800" fill="{sh}"/><ellipse cx="71.200" cy="55" rx="4.200" ry="6.800" fill="{sh}"/><circle cx="28" cy="61.500" r="1.700" fill="#fff"/><circle cx="72" cy="61.500" r="1.700" fill="#fff"/>
<path d="M29.500 38C28.500 52 30 62 34.500 70.500C39 78.500 45 82.500 50 82.500C55 82.500 61 78.500 65.500 70.500C70 62 71.500 52 70.500 38C66 28 34 28 29.500 38Z" fill="url(#s)"/>
<path d="M29.500 38C29 46 29.300 50 30 54L32.500 44Q33 39 36 36ZM70.500 38C71 46 70.700 50 70 54L67.500 44Q67 39 64 36Z" fill="#2a1712" opacity=".75"/>
<path d="M50 82.500C55 82.500 61 78.500 65.500 70.500C70 62 71.500 52 70.500 40C68.500 56 66 68 50 76.500C34 68 31.500 56 29.500 40C28.500 52 30 62 34.500 70.500C39 78.500 45 82.500 50 82.500Z" fill="{sh}" opacity=".55"/>
<ellipse cx="50" cy="43" rx="11" ry="3.600" fill="{hi}" opacity=".28"/><ellipse cx="37.500" cy="61" rx="4.500" ry="2.600" fill="{hi}" opacity=".3"/><ellipse cx="62.500" cy="61" rx="4.500" ry="2.600" fill="{hi}" opacity=".3"/>
{mir(eye)}<path d="M48.600 50Q48.200 57 45.600 61Q45 64 48 63.600Q50 65 52 63.600Q55 64 54.400 61Q51.800 57 51.400 50Z" fill="{hi}" opacity=".55"/><path d="M45 62Q46 64.600 48.300 63.700Q50 65 51.700 63.700Q54 64.600 55 62" fill="none" stroke="{ln}" stroke-width="1.300" stroke-linecap="round"/>
<path d="M40.500 68.800Q50 71 59.500 68.800Q57.500 76.400 50 76.400Q42.500 76.400 40.500 68.800Z" fill="#46140f"/><path d="M42 69.300Q50 71.100 58 69.300Q57.300 72.300 50 72.500Q42.700 72.300 42 69.300Z" fill="#fff"/><path d="M39.800 68.500Q45 67.600 48.300 67.600Q50 68.300 51.700 67.600Q55 67.600 60.200 68.500" fill="none" stroke="#5c2a1d" stroke-width="1.500" stroke-linecap="round"/><path d="M44 76.300Q50 78.400 56 76.300" fill="none" stroke="#b06a50" stroke-width="1.700" stroke-linecap="round"/>
<path d="M28.500 41C27 30 36 22 50 22C64 22 73 30 71.500 41C66 34.500 60 33.500 50 33.500C40 33.500 34 34.500 28.500 41Z" fill="#15100f"/>{hair}''',lg('s',(0,'#94593a'),(.55,skin),(1,'#7a452b')),'7 7 86 86')
# ── 여행자
lens='''<circle cx="36.500" cy="53" r="12" fill="#6e4319"/><circle cx="36.500" cy="52.400" r="11.400" fill="url(#m)"/><circle cx="36.500" cy="52.700" r="8.700" fill="#3c2410"/><circle cx="36.500" cy="53" r="7.900" fill="url(#g)"/>'''
trav=svg(('#ffcf7d','#e0713a'),f'''<circle cx="50" cy="40" r="33" fill="#fff3c9" opacity=".55"/>
<path d="M0 104C2 86 16 80 32 77H68C84 80 98 86 100 104Z" fill="#8f6b41"/><path d="M0 104C2 86 16 80 32 77L40 104ZM100 104C98 86 84 80 68 77L60 104Z" fill="#14565a"/>
<path d="M30 40H70V66Q66 76 50 77Q34 76 30 66Z" fill="url(#f)"/><path d="M30 40H70V48Q50 42 30 48Z" fill="#6b4a2a" opacity=".55"/>
<path d="M24 49.500H76V56H24Z" fill="#3a2415"/>
<path d="M46 50Q50 47.500 54 50V54Q50 52 46 54Z" fill="#b87a2c"/>{mir(lens)}
<path d="M31 49Q33 45.800 37.500 45.600L33 54.500Q30.600 52.500 31 49ZM58 49Q60 45.800 64.500 45.600L60 54.500Q57.600 52.500 58 49Z" fill="#fff" opacity=".5"/>
<path d="M27.500 66Q38 71.500 50 70.500Q62 71.500 72.500 66Q78 74 76 84Q64 95 50 95Q36 95 24 84Q22 74 27.500 66Z" fill="url(#t)"/><path d="M27.500 66Q38 71.500 50 70.500Q62 71.500 72.500 66L73.500 70Q62 76 50 75Q38 76 26.500 70Z" fill="#35c8bb"/><path d="M29 78Q42 86 60 82.500M33 86.500Q46 91.500 66 87" fill="none" stroke="#0a5f60" stroke-width="2" stroke-linecap="round"/>
<path d="M29 30C30 12 34 7 41 7Q46 7 50 9.500Q54 7 59 7C66 7 70 12 71 30Z" fill="url(#h)"/><path d="M28.400 24Q50 31 71.600 24L72 35H28Z" fill="url(#t2)"/><path d="M50 9.500Q49 16 50 21" fill="none" stroke="#3b2413" stroke-width="2" stroke-linecap="round" opacity=".6"/>
<path d="M1 35C14 38 20 31 30 31Q50 36 70 31C80 31 86 38 99 35C97 45 74 48.500 50 48.500C26 48.500 3 45 1 35Z" fill="#4a2d18"/><path d="M1 35C14 38 20 31 30 31Q50 36 70 31C80 31 86 38 99 35C94 41.500 72 43.500 50 43.500C28 43.500 6 41.500 1 35Z" fill="url(#h2)"/>''',
 lg('h',(0,'#9a6a3d'),(1,'#6a4324'))+lg('h2',(0,'#a87445'),(1,'#7a4f2b'))+lg('m',(0,'#ffd98a'),(.5,'#d9963a'),(1,'#8e5a1e'))+lg('g',(0,'#1e5b66'),(1,'#0c1f2b'))+lg('f',(0,'#c99c68'),(1,'#edc998'))+lg('t',(0,'#1fa79d'),(1,'#0d7474'))+lg('t2',(0,'#2bb8ac'),(1,'#128079')),'3 2 94 94')
# ── 직접 넣은 캐릭터, 모르는 캐릭터
def man(c,c2,c3,extra=''):return f'''<path d="M6 104C7 86 21 79.500 40 77V64H60V77C79 79.500 93 86 94 104Z" fill="{c2}"/><path d="M40 66Q50 75 60 66V71.500Q55 78 50 78Q45 78 40 71.500Z" fill="{c3}"/><ellipse cx="29.500" cy="47" rx="4.200" ry="6.500" fill="{c3}"/><ellipse cx="70.500" cy="47" rx="4.200" ry="6.500" fill="{c3}"/><path d="M29.500 42C29 25 38 17 50 17C62 17 71 25 70.500 42C70.500 58 61 71 50 71C39 71 29.500 58 29.500 42Z" fill="{c}"/>{extra}'''
star='M50 82.500l3 6.200 6.800.9-5 4.700 1.300 6.700-6.100-3.300-6.100 3.300 1.300-6.700-5-4.700 6.800-.9z'
face=lambda k:f'<path d="M34.5 41Q40 37 45.500 41M54.500 41Q60 37 65.500 41" fill="none" stroke="{k}" stroke-width="2.400" stroke-linecap="round" opacity=".75"/><ellipse cx="40.500" cy="48" rx="2.900" ry="3.500" fill="{k}"/><ellipse cx="59.500" cy="48" rx="2.900" ry="3.500" fill="{k}"/><path d="M42.500 58Q50 64 57.500 58" fill="none" stroke="{k}" stroke-width="2.700" stroke-linecap="round"/>'
own=svg(('#9a86ff','#4f3fc4'),man('#f6f2ff','#cfc3ff','#b5a6f5',face('#43349f')+f'<path d="{star}" fill="#ffd14a" stroke="#43349f" stroke-width="1.200" stroke-linejoin="round" transform="translate(5 5.500) scale(.9)"/>'),vb='3 7 94 94')
none=svg(('#64463d','#4d322a'),man('#9a7f74','#876b60','#775c52'),vb='7 7 86 86')
import re
for n,s in(('0',trav),('1',speed),('99',own),('no',none)):open(os.path.join(os.path.dirname(__file__),'..','data',f'face{n}.svg'),'w').write(re.sub(r'(\.\d)0+(?=\D)',r'\1',s).replace('\n',''))
