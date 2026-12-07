import json,struct,numpy as np,sys
D='/tmp/man/'
g=json.load(open(D+'scene.gltf'));BIN=open(D+'scene.bin','rb').read()
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=g['accessors'][i];bv=g['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);n=NC[a['type']]
    o=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',dt.itemsize*n)
    if st==dt.itemsize*n:return np.frombuffer(BIN,dt,a['count']*n,o).reshape(a['count'],n).copy()
    return np.array([np.frombuffer(BIN,dt,n,o+k*st) for k in range(a['count'])])
def qmat(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def local(n):
    if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
    M=np.eye(4);t=n.get('translation',[0,0,0]);r=n.get('rotation',[0,0,0,1]);s=n.get('scale',[1,1,1])
    R=qmat(r)*np.array(s);M[:3,:3]=R;M[:3,3]=t;return M
par={};
for i,n in enumerate(g['nodes']):
    for c in n.get('children',[]):par[c]=i
W={}
def world(i):
    if i in W:return W[i]
    m=local(g['nodes'][i]);W[i]=(world(par[i])@m) if i in par else m;return W[i]
sk=g['skins'][0];J=sk['joints'];IBM=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
SM=np.array([world(j)@IBM[k] for k,j in enumerate(J)])
parts=[]
for m in g['meshes']:
    p=m['primitives'][0];at=p['attributes']
    P=acc(at['POSITION']);Nn=acc(at['NORMAL']);UV=acc(at['TEXCOORD_0']);JI=acc(at['JOINTS_0']).astype(int);WT=acc(at['WEIGHTS_0']);IX=acc(p['indices']).reshape(-1,3).astype(int)
    M=np.einsum('nk,nkab->nab',WT,SM[JI])
    Pw=np.einsum('nab,nb->na',M[:,:3,:3],P)+M[:,:3,3];Nw=np.einsum('nab,nb->na',M[:,:3,:3],Nn)
    Nw/=np.linalg.norm(Nw,axis=1,keepdims=True)+1e-9
    parts.append(dict(name=m['name'].split('_')[1],mat=p['material'],P=Pw,N=Nw,UV=UV,JI=JI,WT=WT,IX=IX))
allp=np.vstack([p['P'] for p in parts]);print('bounds',allp.min(0),allp.max(0))
bonepos={g['nodes'][j]['name']:(world(j)[:3,3]) for j in J}
for k in ['Hips_01','Head_06','LeftFoot_058','LeftToeBase_059','RightFoot_062','LeftHand_011','RightHand_035','LeftArm_09']:
    print(k,np.round(bonepos['mixamorig9:'+k],3))

# ---------- normalize, decimate, export ----------
H=1.75/allp[:,1].max();S=np.diag([H,H,H,1.0])
def tq(M):
    s=np.linalg.norm(M[:3,:3],axis=0);R=M[:3,:3]/s;t=M[:3,3]
    tr=np.trace(R)
    if tr>0:
        r=np.sqrt(tr+1)*2;w=.25*r;x=(R[2,1]-R[1,2])/r;y=(R[0,2]-R[2,0])/r;z=(R[1,0]-R[0,1])/r
    elif R[0,0]>R[1,1] and R[0,0]>R[2,2]:
        r=np.sqrt(1+R[0,0]-R[1,1]-R[2,2])*2;w=(R[2,1]-R[1,2])/r;x=.25*r;y=(R[0,1]+R[1,0])/r;z=(R[0,2]+R[2,0])/r
    elif R[1,1]>R[2,2]:
        r=np.sqrt(1+R[1,1]-R[0,0]-R[2,2])*2;w=(R[0,2]-R[2,0])/r;x=(R[0,1]+R[1,0])/r;y=.25*r;z=(R[1,2]+R[2,1])/r
    else:
        r=np.sqrt(1+R[2,2]-R[0,0]-R[1,1])*2;w=(R[1,0]-R[0,1])/r;x=(R[0,2]+R[2,0])/r;y=(R[1,2]+R[2,1])/r;z=.25*r
    return t.tolist(),[x,y,z,w],s.tolist()
jw=[S@world(j) for j in J];jidx={j:k for k,j in enumerate(J)}
bones=[];maxs=0
for k,j in enumerate(J):
    pj=par.get(j);pk=jidx.get(pj,-1)
    L=jw[k] if pk<0 else np.linalg.inv(jw[pk])@jw[k]
    t,q,s=tq(L);maxs=max(maxs,abs(max(s)-1))
    bones.append(dict(n=g['nodes'][j]['name'].split(':')[-1],p=pk,t=t,q=q,s=s[0]))
print('bone scale dev',maxs)
ibm=np.array([np.linalg.inv(w) for w in jw])
def decimate(pt,target):
    P=pt['P']*H;N=pt['N'];UV=pt['UV'];JI=pt['JI'];WT=pt['WT'];IX=pt['IX']
    n0=len(P)
    if target>=n0:cell=0
    lo,hi=.0005,.2
    def run(cell):
        key=np.floor(P/cell).astype(np.int64);uvk=np.floor(UV/(cell*1.6)).astype(np.int64)
        K=np.hstack([key,uvk]);_,inv=np.unique(K,axis=0,return_inverse=True);return inv.ravel()
    if target>=n0:inv=np.arange(n0)
    else:
        for _ in range(22):
            mid=(lo*hi)**.5;inv=run(mid);cnt=inv.max()+1
            if cnt>target:lo=mid
            else:hi=mid
        inv=run(hi)
    m=inv.max()+1;cnt=np.bincount(inv,minlength=m).astype(float)
    nP=np.zeros((m,3));np.add.at(nP,inv,P);nP/=cnt[:,None]
    nN=np.zeros((m,3));np.add.at(nN,inv,N);nN/=np.linalg.norm(nN,axis=1,keepdims=True)+1e-9
    nU=np.zeros((m,2));np.add.at(nU,inv,UV);nU/=cnt[:,None]
    nJ=np.zeros((m,4),int);nW=np.zeros((m,4))
    if target>=n0:
        nJ=JI.copy();nW=WT.copy()
    else:
        acc_=[dict() for _ in range(m)]
        for v in range(n0):
            d=acc_[inv[v]]
            for k in range(4):
                if WT[v,k]>0:d[JI[v,k]]=d.get(JI[v,k],0)+WT[v,k]
        for i,d in enumerate(acc_):
            it=sorted(d.items(),key=lambda a:-a[1])[:4];s=sum(w for _,w in it) or 1
            for k,(jj,w) in enumerate(it):nJ[i,k]=jj;nW[i,k]=w/s
    T=inv[IX];ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]);T=T[ok]
    T=np.unique(np.sort(T,axis=1) if False else T,axis=0)
    print(pt['name'],n0,'->',m,'tris',len(IX),'->',len(T))
    return dict(name=pt['name'],mat=pt['mat'],P=nP,N=nN,UV=nU,JI=nJ,WT=nW,IX=T)
TG={'Body':7500,'Pants':1500,'Sweater':1800,'Collar':700,'Eyelashes':553,'Shoes':1100,'Hair':3500}
out=[decimate(p,TG[p['name']]) for p in parts]
buf=bytearray();hdr=dict(bones=bones,parts=[],clips={})
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
hdr['ibm']=put(ibm.transpose(0,2,1).astype('<f4').ravel());
for p in out:
    nv=len(p['P']);ni=len(p['IX'])*3
    hdr['parts'].append(dict(name=p['name'],mat=p['mat'],nv=nv,ni=ni,
      pos=put(p['P'].astype('<f4')),nrm=put((np.clip(p['N'],-1,1)*127).round().astype(np.int8)),
      uv=put(p['UV'].astype('<f4')),ji=put(p['JI'].astype(np.uint8)),wt=put((p['WT']*255).round().astype(np.uint8)),
      ix=put(p['IX'].astype('<u2').ravel())))
# textures
for nm,f in [('body','/tmp/man/body1k.jpg'),('hair','/tmp/man/hair512.png')]:
    d=open(f,'rb').read();hdr['tex_'+nm]=dict(off=put(np.frombuffer(d,np.uint8)),len=len(d),mime='image/jpeg' if f.endswith('jpg') else 'image/png')
# sit clip
an=g['animations'][0];tracks=[]
for ch in an['channels']:
    nd=ch['target']['node'];p=ch['target']['path']
    if nd not in jidx or jidx[nd]==0 or p=='scale':continue
    s=an['samplers'][ch['sampler']];t=acc(s['input']).ravel().astype('<f4');v=acc(s['output']).astype('<f4')
    if p=='translation' and g['nodes'][nd]['name'].split(':')[-1]!='Hips_01':continue
    tracks.append(dict(b=jidx[nd],path=p,n=len(t),t=put(t),v=put(v.ravel())))
hdr['clips']['sit']=dict(dur=float(acc(an['samplers'][0]['input']).max()),tracks=tracks)
import base64
hj=json.dumps(hdr,separators=(',',':')).encode()
while len(hj)%4:hj+=b' '
blob=struct.pack('<I',len(hj))+hj+bytes(buf)
open('/tmp/man/char.bin','wb').write(blob);print('char.bin',len(blob),'tracks',len(tracks))
