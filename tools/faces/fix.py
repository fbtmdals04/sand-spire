import json,sys,numpy as np
from PIL import Image
B=[(a/5,b/5,1-a/5-b/5) for a in range(6) for b in range(6-a)]
def fix(d,tex):
    """가볍게 줄인 모델에서 눈가의 작은 삼각형 몇 개가 그림의 빈 자리를 가리킨다. 그 조각만 가까운 살색 자리를 가리키게 한다"""
    T=np.asarray(Image.open(tex).convert('RGB')).astype(float);n=T.shape[0];P=np.array(d['P']).reshape(-1,3);U=np.array(d['U']).reshape(-1,2);I=np.array(d['I']).reshape(-1,3);c=P[I].mean(1)
    e=lambda A,a,b:np.linalg.norm(A[I[:,a]]-A[I[:,b]],axis=1);q=np.stack([e(U,a,b)/(e(P,a,b)+1e-5) for a,b in((0,1),(1,2),(2,0))],1).max(1)
    lid=np.where((c[:,1]>1.585)&(c[:,1]<1.63)&(c[:,2]>.07)&(abs(c[:,0])<.065)&(q>7))[0];bad=[];good=[]
    for i in lid:
        S=np.array([T[min(n-1,int(y*n)),min(n-1,int(x*n))] for x,y in(sum(w*U[v] for w,v in zip(b,I[i])) for b in B)]);off=(S[:,0]<S[:,1]*1.22)|(S[:,0]>172);(bad if off.mean()>.12 else good).append(i)
    N=dict();V=d['U']
    for i in bad:
        g=min(good,key=lambda j:((c[j]-c[i])**2).sum());u=U[I[g]].mean(0);N[int(i)]=[float(u[0]),float(u[1])]
    return N,len(lid),c
