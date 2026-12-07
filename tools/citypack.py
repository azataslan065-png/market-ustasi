import json,struct,numpy as np,glob,os,base64
D='/tmp/kc/Models/GLB format/'
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
buf=bytearray();hdr={'models':{}}
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
for f in sorted(glob.glob(D+'*.glb')):
    nm=os.path.basename(f)[:-4]
    if nm in ('building-i','building-j','building-l','building-m','building-n','building-k'):continue
    b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bo=20+l;bin_=b[bo+8:]
    def acc(i):
        a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);n=NC[a['type']]
        o=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',dt.itemsize*n)
        if st==dt.itemsize*n:return np.frombuffer(bin_,dt,a['count']*n,o).reshape(a['count'],n)
        return np.array([np.frombuffer(bin_,dt,n,o+k*st) for k in range(a['count'])])
    pr=j['meshes'][0]['primitives'][0];at=pr['attributes']
    P=acc(at['POSITION']).astype('<f4');N=acc(at['NORMAL']);UV=acc(at['TEXCOORD_0']).astype('<f4');IX=acc(pr['indices']).astype('<u2').ravel()
    hdr['models'][nm]=dict(nv=len(P),ni=len(IX),pos=put(P),nrm=put((N*127).round().astype(np.int8)),uv=put(UV),ix=put(IX),
        mn=P.min(0).tolist(),mx=P.max(0).tolist())
d=open(D+'Textures/colormap.png','rb').read();hdr['tex']=dict(off=put(np.frombuffer(d,np.uint8)),len=len(d))
hj=json.dumps(hdr,separators=(',',':')).encode()
while len(hj)%4:hj+=b' '
blob=struct.pack('<I',len(hj))+hj+bytes(buf);print(len(blob),len(hdr['models']))
open('/home/claude/market-ustasi/src/city_data.js','w').write('const CITY_B64="'+base64.b64encode(blob).decode()+'";\n')
