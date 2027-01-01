# Setzt die App-Datei sauber zusammen: "density" nachtragen (kennt das alte Android-Paket nicht), Code dazu, auf 4 Byte ausrichten
import zipfile
q=zipfile.ZipFile('out/a.apk');z=open('out/b.apk','wb');o=zipfile.ZipFile(z,'w')
D={n:q.read(n) for n in q.namelist()};A=bytes.fromhex('f42f0040');assert D['AndroidManifest.xml'].count(A)==1
D['AndroidManifest.xml']=D['AndroidManifest.xml'].replace(A,bytes.fromhex('f43f0040'));D['classes.dex']=open('out/classes.dex','rb').read()
for n,b in D.items():
    i=zipfile.ZipInfo(n,(2027,1,2,0,0,0));roh=n.endswith(('.arsc','.png','.mp3','.mp4'));i.compress_type=0 if roh else 8
    if roh:
        p=-(z.tell()+30+len(n.encode()))%4
        if p:i.extra=b'\0'*p
    o.writestr(i,b)
o.close();z.close()
