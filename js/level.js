/* ───────── 맵 데이터: 여기 숫자만 바꿔도 맵이 바뀌어요 ─────────
   시작점에서 물건을 하나씩 이어 붙이며 길을 만들어요. go 로 갈 방향을 정하고 turn 으로 꺾어요.
   [물건 이름, {옵션}]
     s 크기   up 앞 물건보다 높은 정도(m, 그냥 점프 1.6 / 매달리기 2.8까지)   gap 앞 물건과의 틈(m)
     go [x,z] 이 지점을 향해 나아가기(다음 go 까지 계속)   turn 이번만 꺾는 각도   yaw 돌려놓기   out 옆으로 밀기
     on [x,z] 직전 '방(room)' 안의 위치에 놓기, sit 바닥에 붙이기   at 발 디딜 지점   with 함께 놓을 장식
     kind move 왕복 / spin 회전 / fall 밟으면 떨어짐 / bounce 튕김 / ride 타면 출발 / wheel 탑을 도는 고리
     to [x,높이차,z] 타고 갈 곳, t 걸리는 시간   wind {h 높이, r 반지름} 솟는 바람   lane 가로지르는 차들
     새 규칙(하늘 구역)
       tick 초침: 한 박자(BEAT)마다 옆으로 a 만큼 옮기거나 rot 도씩 돌기, ph 1 이면 반대 박자
       swing 줄 길이 L 로 매달려 좌우로 흔들리는 그네(a 각도, t 주기)   orbit 반지름 r 의 대관람차(칸 n 개, t 한 바퀴)
       flip 점프할 때마다 나타났다 사라짐(c 0 또는 1)   launch 올라서면 다음 물건까지 t 초 동안 날려 보냄
       grav 이 높이부터 중력을 이 배수로   goal 마지막 목적지
     lamp 등불 이름과 안내   drop 물방울 [앞뒤, 위, 옆]                                             */
export const START=[41,-9];
const tile='floor_tile_small_broken_A',road='road_straight';
export const LEVEL=[
 // ── 1구역: 난파선 언덕. 사막에서 잔해 더미를 지그재그로 넘어 탑으로
 ['cargo_B',{s:2.4,up:1.25,gap:2.5,go:[21,-27]}],
 ['containers_B',{s:4.6,up:.9,gap:.9,turn:38}],
 ['cargo_A_stacked',{s:2,up:1.3,gap:.8,turn:-48}],
 ['spacetruck_trailer',{s:4.2,yaw:90,up:.9,gap:1,turn:42}],
 ['barrel_large',{s:.8,up:1.4,gap:1,turn:-52}],
 ['containers_C',{s:4.6,up:1.2,gap:1.1,turn:20,drop:[0,2.2,1.4]}],
 ['spacetruck_large',{s:4.2,up:1.7,gap:1,turn:-20}],
 ['box_large',{s:.9,up:1.2,gap:1.1,go:[1,-33],turn:55}],
 ['roofmodule_base',{s:2.3,up:1.4,gap:1.4,turn:-35}],
 ['Barrel_A',{s:1.5,up:1.4,gap:1.2,turn:50}],
 ['tunnel_straight_A',{s:2.6,up:1.4,gap:.8}],
 ['cargo_B_stacked',{s:1.9,up:1.4,gap:1.3,turn:-60,drop:[0,2.3,1.6]}],
 ['containers_D',{s:4.4,up:1.4,gap:1.5,turn:35}],
 ['basemodule_D',{s:1.9,up:1.8,gap:1.2,turn:-30}],
 ['landingpad_small',{s:2,up:1.7,gap:1.4,lamp:['부서진 다리','멈추면 떨어져요. 끝까지 달리세요']}],
 // ── 2구역: 부서진 다리(달리기) → 기둥 숲(수직 등반)
 ['floor_tile_large',{s:1,up:.5,gap:1.1,go:[3,-78]}],
 [tile,{s:1.15,up:.2,gap:.9,kind:'fall'}],[tile,{s:1.15,up:.2,gap:.9,kind:'fall',turn:14}],[tile,{s:1.15,up:.2,gap:1.1,kind:'fall',turn:-14}],[tile,{s:1.15,up:.3,gap:1.1,kind:'fall'}],
 ['wall',{s:1.15,up:.9,gap:1.2,drop:[1.2,1.9,0]}],
 ['wall',{s:1.15,up:.3,gap:1.9,turn:10}],
 [tile,{s:1.1,up:.3,gap:1.5,kind:'fall',turn:-18}],[tile,{s:1.1,up:.3,gap:1.4,kind:'fall',turn:18}],[tile,{s:1.1,up:.3,gap:1.6,kind:'fall',turn:-10}],
 ['floor_tile_large',{s:1.35,up:.6,gap:1.3,lamp:['기둥 숲','벽에 매달리며 위로, 또 위로'],name:'shaft',with:[['pillar_decorated',-4.6,-3,3.4,0,1.6],['pillar',4.8,-4,-3.6,20,1.8],['wall_broken',-1,-1.4,-5.4,0,1.2]]}],
 ['column',{s:2.1,up:2,gap:-1.6,go:['shaft',2.6,0]}],
 ['pillar',{s:1.05,up:2.2,gap:1.1,go:['shaft',-2.4,2.6]}],
 ['chest',{s:1.2,up:1.9,gap:1.1,go:['shaft',-2.4,-2.8]}],
 ['shrine',{s:1.15,up:2.2,gap:1.1,go:['shaft',3,0]}],
 ['table_long',{s:.9,up:1.9,gap:1,go:['shaft',-2.4,2.8],drop:[0,2.1,1]}],
 ['pillar_decorated',{s:1,up:2.2,gap:1,go:['shaft',-2.4,-2.8]}],
 ['column',{s:2.1,up:2.1,gap:1.1,go:['shaft',3,0]}],
 ['barrier',{s:1.25,up:1.9,gap:1.1,go:['shaft',-2.4,2.8]}],
 ['floor_wood_large',{s:1.25,up:1.7,gap:1,go:[-3,-90],lamp:['모래가오리 나루','등에 올라타면 날아올라요']}],
 // 모래가오리를 타고 사막을 가로지른다
 ['manta',{s:1,up:.5,gap:.5,go:[-50,-24],kind:'ride',to:[-46,5,-28.5],arc:7,t:15,drop:[0,2.2,0]}],
 // ── 3구역: 거인의 방. 방 안을 가로지르며 가구를 타고 오르기
 ['roomfloor',{up:.4,gap:-.9,go:[-70,-1.5],at:[-.42,0],name:'room',lamp:['거인의 방','침대에서 뛰면 선반까지 닿아요'],with:[['roomwall',10,.3,0,90,1],['roomwall',0,.3,8.2,0,1],['cactus_medium_A',8,.3,-6.4,0,2.6],['lamp_standing',-8.6,.3,6.6,0,2.8],['couch',3.4,.3,-6,0,2],['rug_oval_A',0,.31,-1,0,2.2]]}],
 ['bed_single_A',{s:2.3,on:[-3.6,3.4],yaw:90,sit:true,kind:'bounce',b:14}],
 ['shelf_A_big',{s:2.2,on:[-.8,7.1],up:3.4}],
 ['shelf_A_big',{s:2.2,on:[4.4,7.1],up:1.7}],
 ['book_single',{s:4.4,on:[7.7,4.2],yaw:90,up:1.6,drop:[0,2.2,0]}],
 ['rug_oval_A',{s:1.1,on:[6.2,.9],up:.5,kind:'ride',to:[-13.2,1.6,-3],local:true,arc:.6,t:5}],
 ['cabinet_medium',{s:2,on:[-9.2,-6],up:1.2}],
 ['book_set',{s:4.2,on:[-5,-6.6],up:1.5}],
 ['chair_stool',{s:2.8,on:[-1.6,-4.4],up:1.7}],
 ['pillow_A',{s:4.4,on:[1.8,-3],up:.8,kind:'bounce',b:13.5,drop:[0,3.4,0]}],
 ['lamp_table',{s:2,on:[5.6,-.8],up:3.2}],
 ['table_low',{s:2,on:[9.4,.6],yaw:90,up:1.8,lamp:['하늘 도로','달려오는 차를 조심하세요']}],
 // ── 4구역: 하늘 도로. 차들 사이로 달리고, 차를 얻어 타기
 [road,{s:3,up:.5,gap:1.2,go:[-52,60]}],
 [road,{s:3,up:.3,gap:-.02,lane:{v:9,n:2,car:'car_taxi'}}],
 [road,{s:3,up:.3,gap:-.02}],
 [road,{s:3,up:.3,gap:-.02,lane:{v:-11,n:2,car:'car_police'},drop:[0,1.2,1.6]}],
 [road,{s:3,up:.3,gap:-.02,lane:{v:12,n:2,car:'car_stationwagon'}}],
 [road,{s:3,up:.3,gap:-.02}],
 [road,{s:1.5,up:.7,gap:1.7,kind:'fall',go:[-20,62]}],[road,{s:1.5,up:.7,gap:1.7,kind:'fall'}],[road,{s:1.5,up:.7,gap:1.7,kind:'fall'}],
 ['dumpster',{s:4.6,up:1.2,gap:1.3}],
 ['car_stationwagon',{s:4.6,yaw:90,up:1.2,gap:1.2,go:[6,42],kind:'ride',to:[2,3,41],arc:2.5,t:6.5}],
 ['firehydrant',{s:9,up:1,gap:.7,go:[40,44]}],
 ['watertower',{s:6,up:2,gap:1.1,drop:[0,2.2,1.4]}],
 ['bench',{s:7.5,up:1.1,gap:.8,go:[22,26],turn:-15}],
 ['car_taxi',{s:4.4,yaw:90,up:2,gap:1.5,kind:'move',a:1.6,t:5.4,dir:'up',turn:15}],
 ['building_A',{s:2,up:1.7,gap:1.2,at:[-.2,-.05],lamp:['바람의 고리','솟는 바람에 몸을 맡기세요']}],
 // ── 5구역: 바람을 타고 올라, 도는 황동 고리 위를 걷기
 ['roofmodule_solarpanels',{s:2,up:1.4,gap:1,at:[0,.42],go:[9,10]}],
 ['containers_A',{s:4.4,up:1.5,gap:1.8,kind:'spin',t:7}],
 ['roofmodule_base',{s:2.2,up:1.2,gap:1.4,wind:{h:12,r:1.7}}],
 ['landingpad_small',{s:1.5,up:11.2,gap:.5,drop:[0,2.2,0]}],
 ['wheel',{up:.6,gap:.8,kind:'wheel',tilt:27,t:100}],
 [road,{s:1.5,up:1,gap:1.4,kind:'fall',go:[0,0],turn:10}],
 ['basemodule_C',{s:1.9,up:1.8,gap:1,go:[-12.5,0]}],
 ['roofmodule_base',{s:1.8,up:1.4,gap:1.9,kind:'move',a:1.2,t:4.4,dir:'side',go:[-9.8,4]}],
 ['structure_tall',{s:1.7,up:1.9,gap:1.5,go:[-3.5,9.5]}],
 // 탑의 꼭대기: 여기서부터 하늘 구역
 ['landingpad_large',{s:4.6,up:1.8,top:true,lamp:['거대한 시계','똑딱 소리에 맞춰 뛰세요']}],
 // ── 6구역: 거대한 시계. 톱니, 초침, 그네 추, 대관람차
 ['gear',{s:1,up:1,gap:1.4,kind:'spin',t:18,go:[40,-26]}],
 ['gear',{s:.75,up:1.4,gap:1.1,kind:'spin',t:-11,turn:28}],
 ['hand',{s:1,up:.7,gap:.6,kind:'tick',rot:60,turn:-20,drop:[0,2,0]}],
 ['dial',{s:1,up:1,gap:.7,kind:'tick',a:1.5}],
 ['dial',{s:1,up:1,gap:.9,kind:'tick',a:1.5,ph:1,turn:-15}],
 ['gear',{s:.75,up:1,gap:1,kind:'spin',t:14,turn:15}],
 ['swing',{s:1,up:.9,gap:1.3,kind:'swing',L:9,a:.26,t:5.6,go:[60,20]}],
 ['swing',{s:1,up:.9,gap:1.3,kind:'swing',L:9,a:.26,t:5.6,ph:.2,drop:[0,2,0]}],
 ['gear',{s:.8,up:.9,gap:1.2,kind:'spin',t:-16}],
 ['gondola',{s:1,up:.5,gap:1,kind:'orbit',r:7,n:6,t:34}],
 ['landingpad_small',{s:2,up:.6,gap:1.6,go:[20,60],lamp:['두 색의 길','점프할 때마다 발판의 색이 바뀌어요']}],
 // ── 7구역: 두 색의 길. 점프 한 번에 두 색이 번갈아 나타난다
 ['padB',{up:.8,gap:1.3,kind:'flip',c:1}],
 ['padA',{up:1,gap:1.5,kind:'flip',c:0,turn:20}],
 ['padB',{up:1.1,gap:1.6,kind:'flip',c:1,turn:-20}],
 ['padA',{up:1.2,gap:1.7,kind:'flip',c:0,drop:[0,2,0]}],
 ['roofmodule_base',{s:1.7,up:1.2,gap:1.6,turn:25}],
 ['padA',{up:1.2,gap:1.8,kind:'flip',c:0,go:[-30,40]}],
 ['padB',{up:1.2,gap:1.8,kind:'flip',c:1,turn:-30}],
 ['pillow_A',{s:4.4,up:.4,gap:1.4,kind:'bounce',b:14}],
 ['padA',{up:3.4,gap:1.5,kind:'flip',c:0,turn:30}],
 ['padB',{up:1.3,gap:2.2,kind:'flip',c:1,turn:-25,drop:[0,2.1,0]}],
 ['padA',{up:1.3,gap:2.4,kind:'flip',c:0}],
 ['padB',{up:1.3,gap:2.4,kind:'flip',c:1,turn:20}],
 ['landingpad_small',{s:2,up:1.2,gap:1.6,lamp:['부서진 달','몸이 가벼워졌어요. 멀리 뛰어 보세요']}],
 // ── 8구역: 부서진 달. 중력이 약해서 높고 멀리 뛴다
 ['rock',{s:1.1,up:2.4,gap:4.5,grav:.4,go:[-50,-10]}],
 ['rock',{s:.9,up:2.8,gap:5.5,turn:22,yaw:70}],
 ['rock',{s:1,up:2.8,gap:5.5,turn:-22,kind:'spin',t:9}],
 ['moon',{s:1,up:4.2,gap:-1,drop:[0,2.6,0]}],
 ['rock',{s:.9,up:2.2,gap:2.5,go:[-46,-60],kind:'move',a:3,t:7,dir:'side'}],
 ['rock',{s:.85,up:2.5,gap:4.5,kind:'move',a:2.4,t:7,dir:'side'}],
 ['rock',{s:.85,up:2.3,gap:4.8,kind:'fall',turn:25,yaw:40}],
 ['rock',{s:.75,up:2.6,gap:6,kind:'fall',turn:-25,yaw:110}],
 ['padB',{up:2,gap:4.2,kind:'flip',c:1,go:[10,-60]}],
 ['padA',{up:2.8,gap:6,kind:'flip',c:0,turn:25,drop:[0,2.2,0]}],
 ['padB',{up:2.8,gap:6,kind:'flip',c:1,turn:-25}],
 ['rock',{s:1.2,up:2.4,gap:5,lamp:['별똥별 대포','황동 접시에 가만히 서 있으면 날아가요']}],
 // ── 9구역: 별똥별 대포. 하늘을 가로질러 구조선까지
 ['cannon',{up:1,gap:2,kind:'launch',t:4.2}],
 ['cannon',{up:9,gap:30,go:[66,-6],kind:'launch',t:4.4}],
 ['cannon',{up:9,gap:32,go:[20,58],kind:'launch',t:4.4}],
 ['rock',{s:1.5,up:6,gap:30,go:[-40,30]}],
 ['swing',{s:1,up:2.4,gap:4,kind:'swing',L:9,a:.42,t:6.5,go:[-60,-20]}],
 ['gear',{s:1.1,up:2,gap:3.4,kind:'spin',t:8,drop:[0,2.4,0]}],
 ['padB',{up:2.6,gap:5.5,kind:'flip',c:1,go:[-20,-50]}],
 ['padA',{up:2.8,gap:6,kind:'flip',c:0,turn:20}],
 ['cannon',{up:2.2,gap:5,kind:'launch',t:5}],
 ['rock',{s:1.6,up:14,gap:34,go:[0,0]}],
 // 진짜 정상: 해가 뜨는 하늘 정거장
 ['landingpad_large',{s:5,up:2.2,gap:4,goal:true}]
];
export const BEAT=1.3; // 시계 한 박자(초)
/* 하늘에 떠 있는 장식 [이름, x, 높이, z, 크기, 돌리기, 기울이기] */
export const SKY=[['moon',-78,196,-34,2.1,40,30],['rock',-58,186,12,2.4,20,20],['rock',-66,205,-8,1.6,80,-25],['rock',-34,176,22,1.3,140,12],['rock',-80,176,-70,3,10,30],['rock',-20,214,-84,2.2,60,-18],['rock',18,196,-76,1.7,200,25],['rock',84,222,14,3,50,14],['rock',52,240,52,2,170,-20],['rock',-30,250,58,2.4,30,22],['gear',66,142,-2,2.2,0,78],['gear',30,150,-34,1.6,40,-70],['hand',62,150,-14,1.6,30,60]];
// 배경 소품 [이름, x, z, 크기, 돌리기, 기울이기, 묻힌 깊이]   gnomon·obelisk·arc·block 은 코드로 깎은 유적
export const DECO=[
 ['gnomon',-6,66,1,200,2,3],['arc',44,52,1,35,8,9],['arc',-62,30,.8,110,-14,8],['obelisk',30,38,1,10,7,2],['obelisk',16,44,1.15,40,-3,3],['obelisk',-26,48,.9,0,13,2],['obelisk',46,22,1.2,70,-9,3],['obelisk',-44,-14,1,20,5,2],
 ['block',27,14,1.3,20,9,.8],['block',31,17,.9,70,-16,.5],['block',-24,33,1.2,140,12,.7],['block',-30,-20,1.5,40,-8,1],['block',-14,-36,1,15,14,.5],['block',52,4,1.7,100,6,1.2],
 ['ribcage',64,-34,30,40,-62,3],['bone_C',50,-52,16,70,8,.8],['bone_A',40,-28,10,20,-6,.6],['bone_B',74,-18,14,110,5,1],
 ['lander_A',-44,36,6,30,17,1.6],['containers_C',-31,27,5,15,8,.4],['cargo_A',-28,34,3,40,20,.5],['spacetruck',-26,-31,4.4,130,-5,.6],['car_stationwagon',33,29,4.6,60,14,.8],['containers_D',38,-40,4.6,50,-10,.5],
 ['windturbine_tall',74,66,10,-30,4,1],['windturbine_tall',98,80,10,-30,-3,1],['windturbine_tall',60,96,10,-30,2,1],
 ['tree_dead_large',56,-6,2,30,0,.4],['tree_dead_medium',-46,-10,2,80,0,.4],['tree_dead_large',-60,-40,2.4,150,0,.4]
];
export const RUN=5.6,JUMP=8.3,GRAV=21,REACH=1.45; // 달리기, 점프, 중력, 손이 닿는 높이
