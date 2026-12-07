files=['mu1.js','char_data.js','city_data.js','mu0.js','mu2.js','mu3.js','mu4.js','mu5.js','mu6.js','mu8.js','mu9.js','mu10.js','mu7.js']
t=open('src/template.html').read()
three=open('three.min.js').read();game=''.join(open('src/'+f).read()+'\n' for f in files)
for k,v in [('%%THREE%%',three),('%%GAME%%',game)]:
    i=t.index(k);t=t[:i]+v+t[i+len(k):]
open('test/index.html','w').write(t);open('game_all.js','w').write(game);print(len(t)/1e6,'MB')
