from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math
S=4;N=512*S
im=Image.new('RGBA',(N,N));d=ImageDraw.Draw(im)
for y in range(N):
    t=y/N;d.line([(0,y),(N,y)],fill=(int(255-(255-214)*t),int(154-(154-47)*t),int(60+(75-60)*t),255))
def P(pts,c):d.polygon([(x*S,y*S) for x,y in pts],fill=c)
def R(x0,y0,x1,y1,c,r=0):
    if r:d.rounded_rectangle([x0*S,y0*S,x1*S,y1*S],radius=r*S,fill=c)
    else:d.rectangle([x0*S,y0*S,x1*S,y1*S],fill=c)
def E(cx,cy,rx,ry,c):d.ellipse([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],fill=c)
def L(a,b,c,w):d.line([(a[0]*S,a[1]*S),(b[0]*S,b[1]*S)],fill=c,width=int(w*S))
vp=(256,215)
# zemin (koridor) + fayans çizgileri
P([(0,512),(512,512),(512,300),(0,300)],(255,236,200,255))
P([(0,470),(512,470),(vp[0]+40,250),(vp[0]-40,250)],(255,226,170,255))
for i in range(-6,7):L((256+i*90,512),(vp[0]+i*6,250),(240,196,130,255),2)
for y,w in[(290,1),(330,2),(385,3),(455,4)]:L((vp[0]-40-(y-250)*1.1,y),(vp[0]+40+(y-250)*1.1,y),(240,196,130,255),w)
# raf duvarları (perspektif)
cols=[(230,57,70),(255,209,102),(6,214,160),(17,138,178),(255,255,255),(255,143,0),(155,89,208)]
def shelf(side):
    sx=-1 if side==0 else 1
    x_out=0 if side==0 else 512;x_in=vp[0]+sx*60
    P([(x_out,40),(x_in,170),(x_in,285),(x_out,470)],(92,34,92,255))
    for k in range(4):
        t0=k/4;t1=(k+1)/4
        yo0=40+(470-40)*t0;yo1=40+(470-40)*t1;yi0=170+(285-170)*t0;yi1=170+(285-170)*t1
        # raf tahtası
        P([(x_out,yo1-10),(x_in,yi1-3),(x_in,yi1+2),(x_out,yo1+4)],(255,214,153,255))
        # ürünler
        for j in range(6):
            u0=j/6+.02;u1=(j+1)/6-.02;
            xa=x_out+(x_in-x_out)*u0;xb=x_out+(x_in-x_out)*u1
            ya0=yo0+(yi0-yo0)*u0;ya1=yo0+(yi0-yo0)*u1
            yb0=yo1-10+(yi1-3-(yo1-10))*u0;yb1=yo1-10+(yi1-3-(yo1-10))*u1
            h0=(yb0-ya0)*.62;h1=(yb1-ya1)*.62
            c=cols[(j*3+k*2+side)%len(cols)]
            P([(xa,yb0-h0),(xb,yb1-h1),(xb,yb1),(xa,yb0)],c+(255,))
shelf(0);shelf(1)
# parlayan tavan ışığı
P([(150,0),(362,0),(320,38),(192,38)],(255,248,220,255))
# sepet (ön plan)
def cart(ox,oy,sc):
    def Q(pts,c):P([(ox+x*sc,oy+y*sc) for x,y in pts],c)
    # ürünler
    E(ox+20*sc,oy-18*sc,30*sc,30*sc,(230,57,70,255));L((ox+20*sc,oy-46*sc),(ox+28*sc,oy-62*sc),(70,60,40,255),5*sc)
    E(ox+34*sc,oy-62*sc,16*sc,8*sc,(6,214,160,255))
    R(ox+62*sc,oy-74*sc,ox+112*sc,oy+2*sc,(255,255,255,255),5*sc);R(ox+62*sc,oy-74*sc,ox+112*sc,oy-52*sc,(17,138,178,255),5*sc)
    R(ox+76*sc,oy-40*sc,ox+98*sc,oy-18*sc,(255,209,102,255),3*sc)
    R(ox+118*sc,oy-60*sc,ox+168*sc,oy+4*sc,(255,209,102,255),6*sc);R(ox+126*sc,oy-46*sc,ox+160*sc,oy-20*sc,(230,57,70,255),4*sc)
    E(ox+206*sc,oy-12*sc,38*sc,22*sc,(214,160,96,255));E(ox+206*sc,oy-18*sc,32*sc,15*sc,(232,185,120,255))
    R(ox-40*sc,oy-92*sc,ox-6*sc,oy-12*sc,(6,214,160,255),8*sc);R(ox-34*sc,oy-104*sc,ox-12*sc,oy-90*sc,(255,255,255,255),4*sc)
    # sepet gövdesi
    Q([(-70,0),(260,0),(230,120),(-40,120)],(255,255,255,255))
    Q([(-70,0),(260,0),(255,14),(-65,14)],(230,230,240,255))
    for k in range(1,8):
        xa=-70+(260+70)*k/8;xb=-40+(230+40)*k/8
        L((ox+xa*sc,oy+14*sc),(ox+xb*sc,oy+120*sc),(190,190,205,255),3*sc)
    for k in range(1,3):
        y=14+106*k/3;L((ox+(-70+30*k/3*1.0)*sc,oy+y*sc),(ox+(260-30*k/3)*sc,oy+y*sc),(190,190,205,255),3*sc)
    # sap
    L((ox-70*sc,oy*1),(ox-108*sc,oy-52*sc),(60,40,80,255),11*sc);L((ox-108*sc,oy-52*sc),(ox-150*sc,oy-52*sc),(60,40,80,255),11*sc)
    L((ox-40*sc,oy+120*sc),(ox+230*sc,oy+120*sc),(60,40,80,255),10*sc)
    E(ox-10*sc,oy+148*sc,18*sc,18*sc,(40,28,60,255));E(ox+200*sc,oy+148*sc,18*sc,18*sc,(40,28,60,255))
    E(ox-10*sc,oy+148*sc,7*sc,7*sc,(200,200,215,255));E(ox+200*sc,oy+148*sc,7*sc,7*sc,(200,200,215,255))
    L((ox+20*sc,oy+120*sc),(ox-10*sc,oy+148*sc),(60,40,80,255),6*sc);L((ox+200*sc,oy+120*sc),(ox+200*sc,oy+148*sc),(60,40,80,255),6*sc)
cart(150,330,1.15)
# altın para ₺
E(420,112,70,70,(255,236,160,255));E(420,112,62,62,(255,196,36,255));E(420,112,50,50,(255,214,90,255))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',84*S)
d.text((420*S,116*S),'₺',fill=(168,98,0,255),anchor='mm',font=f)
# yıldız ışıltısı
def star(cx,cy,r,c):
    pts=[]
    for i in range(8):
        a=i*math.pi/4;rr=r if i%2==0 else r*.28;pts.append((cx+math.sin(a)*rr,cy-math.cos(a)*rr))
    P(pts,c)
star(360,60,22,(255,255,255,255));star(480,200,14,(255,255,255,255));star(70,110,16,(255,255,255,235))
im=im.resize((512,512),Image.LANCZOS)
m=Image.new('L',(512,512),0);ImageDraw.Draw(m).rounded_rectangle([0,0,511,511],radius=96,fill=255);im.putalpha(m)
im.save('test/app-icon-512.png');im.resize((192,192),Image.LANCZOS).save('test/app-icon-192.png')
im.resize((144,144),Image.LANCZOS).save('android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png');im.resize((192,192),Image.LANCZOS).save('android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png')
im.save('/tmp/mu_icon512.png')
