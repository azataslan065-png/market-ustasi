import json,struct,numpy as np,os,base64,re
K={'c':'/tmp/kc','i':'/tmp/k_industrial','s':'/tmp/k_suburban','r':'/tmp/k_roads','v':'/tmp/k_car'}
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def L(kit):return [os.path.basename(f)[:-4] for f in os.listdir(K[kit]+'/Models/GLB format') if f.endswith('.glb')]
import sys
OUT=sys.argv[2] if len(sys.argv)>2 else '/home/claude/market-ustasi/src/city_data.js'
SEL_K={'c':['building-a','building-b','building-c','building-d','building-e','building-skyscraper-a'],'i':['windmill','water-tower','detail-tank','detail-tank-large','shipping-container-a','shipping-container-b','shipping-container-c','solar-panel-landscape-group','building-h','chimney-medium'],'s':['building-type-a','building-type-b','building-type-c','building-type-d','building-type-e','building-type-f','building-type-g','building-type-h','building-type-i','building-type-k','building-type-l','tree-large','tree-small','fence','fence-low','planter','path-short','driveway-short'],'r':['road-straight','road-crossing','road-end','road-side','light-square','light-curved','road-sign-stop','road-sign-street','construction-cone','construction-barrier','electricity-pole'],'v':['sedan','taxi','suv','van','delivery','truck','police','hatchback-sports','tractor']}
SEL={
 'c':[n for n in L('c') if n not in('building-i','building-j','building-l','building-m','building-n','building-k')],
 'i':['building-d','building-e','building-f','building-g','building-h','building-m','building-t','chimney-basic','chimney-large','chimney-medium','detail-tank','detail-tank-large','shipping-container-a','shipping-container-b','shipping-container-c','solar-panel-landscape-group','solar-panel-portrait-group','water-tower','windmill'],
 's':['building-type-a','building-type-b','building-type-c','building-type-d','building-type-e','building-type-f','building-type-g','building-type-h','building-type-i','building-type-k','tree-large','tree-small','fence','fence-low','planter','path-short','driveway-short'],
 'r':['road-straight','road-side','road-crossing','road-intersection','road-crossroad','road-end','light-square','light-square-double','light-curved','road-sign-stop','road-sign-street','road-sign-warning','construction-cone','construction-barrier','electricity-pole','dumpster','road-bend'],
 'v':['delivery','hatchback-sports','police','sedan','sedan-sports','suv','suv-luxury','taxi','truck','van','tractor'],
}
def tr(n):
    M=np.eye(4)
    if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
    t=n.get('translation',[0,0,0]);q=n.get('rotation',[0,0,0,1]);s=n.get('scale',[1,1,1]);x,y,z,w=q
    R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    M[:3,:3]=R*np.array(s);M[:3,3]=t;return M
buf=bytearray();hdr={'models':{},'tex':{}}
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
SEL_I={'c':['building-a','building-b','building-c','building-d','building-e','building-f','building-g','building-h','building-skyscraper-a','building-skyscraper-b','building-skyscraper-c','building-skyscraper-d','building-skyscraper-e'],'i':['building-d','building-e','building-f','building-g','building-h','building-m','building-t','chimney-large','water-tower','shipping-container-a','shipping-container-b','shipping-container-c','solar-panel-landscape-group'],'s':['tree-large','tree-small'],'r':['light-square','light-square-double','light-curved','construction-cone','construction-barrier','road-sign-stop','road-sign-street','dumpster','electricity-pole'],'v':['truck','delivery','van','tractor','suv','sedan','sedan-sports','taxi','police','hatchback-sports']}
if len(sys.argv)>1 and sys.argv[1]=='koy':SEL=SEL_K
if len(sys.argv)>1 and sys.argv[1]=='insaat':SEL=SEL_I
for kit,names in SEL.items():
    d=K[kit]+'/Models/GLB format/'
    hdr['tex'][kit]=dict(off=put(np.frombuffer(open(d+'Textures/colormap.png','rb').read(),np.uint8)),len=os.path.getsize(d+'Textures/colormap.png'))
    for nm in names:
        b=open(d+nm+'.glb','rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bin_=b[20+l+8:]
        def acc(i):
            a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);n=NC[a['type']]
            o=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',dt.itemsize*n)
            if st==dt.itemsize*n:return np.frombuffer(bin_,dt,a['count']*n,o).reshape(a['count'],n)
            return np.array([np.frombuffer(bin_,dt,n,o+k*st) for k in range(a['count'])])
        par={};
        for i,n in enumerate(j['nodes']):
            for c in n.get('children',[]):par[c]=i
        def world(i):
            m=tr(j['nodes'][i]);return world(par[i])@m if i in par else m
        Ps=[];Ns=[];Us=[];Is=[];base=0
        for i,n in enumerate(j['nodes']):
            if 'mesh' not in n:continue
            Wm=world(i)
            for pr in j['meshes'][n['mesh']]['primitives']:
                at=pr['attributes'];P=acc(at['POSITION']).astype(float);N=acc(at['NORMAL']).astype(float);U=acc(at['TEXCOORD_0']).astype(float);I=acc(pr['indices']).ravel().astype(np.int64)
                Ps.append(P@Wm[:3,:3].T+Wm[:3,3]);Nn=N@np.linalg.inv(Wm[:3,:3]);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9;Ns.append(Nn);Us.append(U);Is.append(I+base);base+=len(P)
        P=np.vstack(Ps);N=np.vstack(Ns);U=np.vstack(Us);I=np.concatenate(Is)
        mn=P.min(0);mx=P.max(0);ext=np.maximum(mx-mn,1e-6)
        q=((P-mn)/ext*65535).round().astype('<u2');uv=(np.clip(U,0,1)*65535).round().astype('<u2')
        hdr['models'][kit+'/'+nm]=dict(nv=len(P),ni=len(I),pos=put(q),nrm=put((N*127).round().astype(np.int8)),uv=put(uv),ix=put(I.astype('<u2')),mn=mn.tolist(),mx=mx.tolist())
hj=json.dumps(hdr,separators=(',',':')).encode()
while len(hj)%4:hj+=b' '
blob=struct.pack('<I',len(hj))+hj+bytes(buf);print(len(blob),len(hdr['models']))
open(OUT,'w').write('const CITY_B64="'+base64.b64encode(blob).decode()+'";\n')
