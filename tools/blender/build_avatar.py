"""Construye el personaje original. Las medidas del taller están en mm, Y arriba, +Z al frente."""
import bpy, json, math, random, shutil, struct
from datetime import datetime
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi, exp, radians, sqrt

root = Path(__file__).resolve().parents[2]
blend = root/'art/johan.blend'
glb = root/'public/models/johan.glb'
for target in [blend, glb]:
    target.parent.mkdir(exist_ok=True, parents=True)
    if target.exists():
        backup = root/'art/backups'/datetime.now().strftime('%Y%m%d-%H%M%S')
        backup.mkdir(exist_ok=True, parents=True)
        shutil.copy2(target, backup/target.name)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 40
scene.frame_start, scene.frame_end = 0, 200
random.seed(42)
V = Vector
def world(p): return V((p[0], -p[2], p[1])) * .001
def sat(v): return max(0, min(1,v))
def sp(v,e): return math.copysign(abs(v)**e, v)
def gauss(x,w): return exp(-(x/w)**2)
def spline(values,t):
    i=min(int(t),len(values)-2)
    a,b,c,d=[V(values[max(0,min(i+k,len(values)-1))]) for k in [-1,0,1,2]]
    u=t-i
    return b+(c-a)*(.5*u)+(2*a-5*b+4*c-d)*(.5*u*u)+(3*b-3*c+d-a)*(.5*u**3)

rig=bpy.data.objects.new('Johan',bpy.data.armatures.new('Esqueleto'))
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def bone(name,point,parent=None,length=20):
    bones=rig.data.edit_bones
    b=bones.new(name)
    b.head=world(point)
    b.tail=b.head+V((0,0,length*.001))
    if parent: b.parent=bones[parent]
    return name
hip=bone('Pelvis',(0,510,0),None,75)
body=bone('Spine',(0,605,0),hip,300)
neck=bone('Neck',(0,1030,12),body,76)
head=bone('Head',(0,1140,30),neck,150)
sides=[(-1,'R'),(1,'L')]
for s,n in sides:
    bone('Lid_'+n,(s*53,1260,155),head)
    bone('Eye_'+n,(s*53,1260,127),'Lid_'+n)
    bone('Brow_'+n,(s*53,1300,149),head)
    bone('Arm_'+n,(s*209,982,0),body)
    bone('Elbow_'+n,(s*268,784,107),'Arm_'+n)
    bone('Wrist_'+n,(s*141,804,305),'Elbow_'+n)
    for k in range(5):
        bone('Digit%d_'%k+n,(s*(62+k*18),804,372 if k else 336),'Wrist_'+n,12)
    bone('Thigh_'+n,(s*103,505,0),hip)
    bone('Shin_'+n,(s*144,505,383),'Thigh_'+n)
    bone('Foot_'+n,(s*145,100,383),'Shin_'+n)
bpy.ops.object.mode_set(mode='OBJECT')
for b in rig.pose.bones: b.rotation_mode='XYZ'
# PBR en espacio lineal. El sombreado pintado se guarda en COLOR_0.
mats={}
def mat(name,hexval,rough=.62,metal=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nt=m.node_tree
    p=nt.nodes.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    color=nt.nodes.new('ShaderNodeVertexColor')
    color.layer_name='Color'
    nt.links.new(color.outputs[0],p.inputs['Base Color'])
    col=[(x/255)**2.2 for x in bytes.fromhex(hexval)]
    m.diffuse_color=(*col,1)
    mats[name]=m
    return (name,col)
skin=mat('Piel','ec9868',.56)
ear=mat('Oreja','bc5744')
lips=mat('Labio','bf5d4e')
line=mat('Expresión','522125')
white=mat('Esclerótica','ffede0',.31)
iris=mat('Ámbar','74381b',.25)
pupil=mat('Pupila','120b16',.32)
spark=mat('Reflejo','ffffff',.15)
hair=mat('Cabello','201a26',.48)
lock=mat('Mechón','302536',.47)
brow=mat('Cejas','261821')
cloth=mat('Grafito','343849',.82)
trim=mat('Ribete','171c2b',.78)
pants=mat('Pantalón','252637',.85)
ivory=mat('Marfil','f1e8d5',.87)
blue=mat('Cobalto','508bf8',.49)
silver=mat('Cremallera','9cacc0',.32,.6)
badge=mat('Bordado','b6daff')
parts={}
part='Rostro'
def grid(rows,material,parent,closed=True,rev=False):
    verts,faces,ids,weights,colors=parts.setdefault(part,([],[],[],[],[]))
    name,col=material
    j0=len(verts)
    n=len(rows[0])
    for r,row in enumerate(rows):
        for i,(p,shade) in enumerate(row):
            verts.append(world(p))
            colors.append(tuple(min(1,c*v) for c,v in zip(col,shade if isinstance(shade,tuple) else [shade]*3))+(1,))
            w=parent(p) if callable(parent) else parent
            weights.append(w if isinstance(w,dict) else {w:1})
            if r and (closed or i<n-1):
                a=j0+(r-1)*n+i
                b=j0+(r-1)*n+(i+1)%n
                f=(a,b,b+n,a+n)
                faces.append(f[::-1] if rev else f)
                ids.append(name)

def lathe(profile,m,b,n=32,res=2,e=1,modify=None):
    rows=[]
    for j in range((len(profile)-1)*res+1):
        y,rx,rz,z,x=spline(profile,j/res)
        row=[]
        for i in range(n):
            a=i*2*pi/n
            p=V((x+max(.1,rx)*sp(sin(a),e),y,z+max(.1,rz)*sp(cos(a),e)))
            row.append(modify(p,a) if modify else (p,1))
        rows.append(row)
    grid(rows,m,b)

def oval(center,r,m,b,n=18,k=10,e=1,shade=1):
    x,y,z=center
    rows=[]
    for j in range(k+1):
        t=(j/k-.5)*(pi-.004)
        row=[]
        for i in range(n):
            a=i*2*pi/n
            row.append(((x+r[0]*sp(sin(a)*cos(t),e),y+r[1]*sp(sin(t),e),z+r[2]*sp(cos(a)*cos(t),e)),shade))
        rows.append(row)
    grid(rows,m,b)

def tube(path,r,m,b,n=10,res=3,flat=1,axis=(0,0,1),shade=None):
    rows=[]
    count=(len(path)-1)*res
    for j in range(count+1):
        t=j/res
        p=spline(path,t)
        tangent=(spline(path,min(count/res,t+.01))-spline(path,max(0,t-.01))).normalized()
        u=tangent.cross(V(axis)).normalized()
        v=u.cross(tangent).normalized()
        radius=max(.15,spline([(a,0) for a in r],t).x if isinstance(r,list) else r)
        row=[]
        for i in range(n):
            a=2*pi*i/n
            q=p+radius*(u*cos(a)+v*sin(a)*flat)
            row.append((q,shade(j/count,a) if shade else 1))
        rows.append(row)
    grid(rows,m,b,rev=True)
# Cabeza. Perfil de la mandíbula y relieves de la nariz, cuencas y pómulos.
profile=[
 (1116,2,3,94,0),(1119,29,35,87,0),(1129,54,64,69,0),
 (1153,87,93,48,0),(1187,110,110,37,0),(1220,126,122,31,0),
 (1260,132,129,28,0),(1306,131,131,25,0),(1348,123,125,21,0),
 (1380,100,111,14,0),(1407,53,64,7,0),(1415,1,1,4,0)]
def face(p,a):
    x,y,z=p
    x=abs(x)
    f=sat(cos(a)*2)
    socket=gauss(x-53,34)*gauss(y-1260,21)
    cheek=gauss(x-78,38)*gauss(y-1223,25)
    nose=gauss(x,14)*gauss(y-1243,36)*17+gauss(x,17)*gauss(y-1216,12)*19+gauss(x-16,10)*gauss(y-1211,8)*8
    p.z+=f*(nose-6*socket+5*cheek+6*gauss(y-1293,14)*gauss(x-48,42)+6*gauss(y-1145,18)*gauss(x,36))
    flush=f*(.29*cheek+.34*gauss(y-1215,16)*gauss(x,24))
    beard=sat((1194-y+x*.26)/42)*(.34+.32*sat(x/100))*(1-.78*gauss(x,34)*gauss(y-1174,15))
    ao=(1-f*(.42*socket+.22*gauss(y-1173,8)*gauss(x,38)+.25*gauss(y-1205,5)*gauss(x,23)))*(1-.43*sat((y-1316)/43))*(1-.34*sat((x-102)/28))
    return p,(ao*(1-beard),ao*(1-.83*beard-flush),ao*(1-.48*beard-flush*.55))
lathe(profile,skin,head,112,9,.91,face)
for s,n in sides:
    oval((s*134,1232,24),(26,39,17),skin,head,24,14)
    oval((s*140,1234,36),(14,25,6),ear,head)
    tube([(s*137,1218,42),(s*134,1237,44),(s*144,1247,42),(s*148,1237,40)],[2,5,4,1],skin,head)
    oval((s*13,1209,165),(4.3,1.4,2.6),line,head)
    # El párpado comprime toda la abertura. Los iris giran bajo ese control.
    lid='Lid_'+n
    eye='Eye_'+n
    def edge(t,top):
        arch=sin(pi*t)**.76
        return V((s*(21+65*t),1257+5*t+(16 if top else -12)*arch,155-24*t+6*sin(pi*t)))
    rows=[]
    for j in range(13):
        row=[]
        for i in range(33):
            u=i/32
            p=edge(u,False).lerp(edge(u,True),j/12)
            p.z+=9*sin(j*pi/12)*sin(u*pi)
            row.append((p,1-.4*(j/12)**4-.23*abs(2*u-1)**3))
        rows.append(row)
    grid(rows,white,lid,False,s<0)
    top=[edge(i/8,True) for i in range(9)]
    bottom=[edge(i/8,False) for i in range(9)]
    tube(top,[.5,2,2.5,2.7,2.9,3,3,2,.4],brow,lid)
    tube(bottom,[.2,.7,1,1.2,1.3,1.5,1.5,1,.4],lips,lid)
    tube([p+V((0,5,0)) for p in top],[.1,2,4,4,4,5,4,3,.4],skin,lid)
    tube([p+V((0,-5,-1)) for p in bottom],[.1,2,4,4,4,4,3,2,.4],skin,lid)
    # Iris en discos convexos adaptados a la curvatura del ojo
    for rad,offset,material in [(15.5,0,brow),(13.8,.6,iris),(10.6,1.1,pupil)]:
        rows=[]
        for j in range(6):
            row=[]
            for i in range(32):
                a=i*pi/16
                dx,dy=rad*(j+.01)/5.01*sin(a),rad*(j+.01)/5.01*cos(a)
                row.append(((s*(52+dx),1262+dy,161.2-.34*dx-.013*dx*dx-.026*dy*dy+offset),1-dy/rad*.5))
            rows.append(row)
        grid(rows,material,eye,True,s<0)
    oval((s*52-4,1269,161.8+s*1.2),(3,3,1.7),spark,eye,12,7)
    oval((s*52+5,1257,160.6-s*1.7),(1.35,1.4,1),spark,eye,10,6)
    tube([(s*20,1295,161),(s*31,1299,160),(s*54,1305,153),(s*76,1306,143),(s*98,1296,121)],
         [3,7,7.5,5.5,.6],brow,'Brow_'+n,14,5,.68)
    tube([(s*20,1292,160),(s*32,1296,160),(s*55,1300,153)],[.4,3,.4],brow,'Brow_'+n)
# Sonrisa cerrada
tube([(-38,1179,142),(-20,1177,147),(0,1176,149),(21,1178,147),(39,1183,143)],[.1,3.5,5,3,.2],lips,head)
tube([(-38,1179,143),(-25,1176,148),(0,1174,153),(24,1177,148),(40,1184,142)],[.4,1.6,1.8,1.7,.4],line,head)
tube([(-26,1174,146),(-5,1170,148),(11,1171,148),(30,1179,144)],[1,3.7,3,1],lips,head)
# Montura de acetato, sin vidrio opaco ante los ojos.
part='Gafas'
for s,n in sides:
    frame=[]
    for i in range(65):
        a=i*pi/32
        x=55+45*sp(cos(a),.7)
        y=1258+32*sp(sin(a),.8)+.05*(x-55)
        frame.append((s*x,y,179-.32*(x-55)+.035*(y-1258)))
    tube(frame,[2.65+.72*sin(i*pi/32) for i in range(65)],trim,head,9,1)
    tube([(s*98,1271,166),(s*108,1273,157),(s*141,1273,65),(s*142,1267,20)],[4,4,2.7,2.3],trim,head,8,4,1,(0,1,0))
    tube([(s*101,1271,166),(s*105,1272,163)],1.2,silver,head,8)
    tube(frame[9:23],.55,silver,head,7,1)
tube([(-11,1266,193),(-5,1269,194),(5,1269,194),(11,1266,193)],2.55,trim,head)
part='Pelo'
# Casquete con línea irregular y volumen peinado hacia un lado.
rows=[]
for j in range(18):
    row=[]
    for i in range(64):
        a=2*pi*i/64
        t=j/17
        h=1202+143*sat((cos(a)+.36)/1.25)-18*gauss(abs(sin(a))-.84,.12)+7*sin(5*a)
        start=math.asin((h-1285)/167)
        phi=start+(pi/2-start)*t
        r=cos(phi)*(1+.018*sin(11*a+4*t)+.012*sin(25*a-3*t))
        row.append(((144*r*sin(a)-13*t,1285+167*sin(phi),14+156*r*cos(a)),.62+.38*t))
    rows.append(row)
grid(rows,hair,head)
def strand(path,radius,m=hair,axis=(0,0,1),flat=.73):
    tube(path,radius,m,head,14,4,flat,axis,lambda t,a: (.72+.28*sin(pi*t))*(.92+.11*cos(5*a+t)))
for s,n in sides:
    for k in range(5):
        z=78-k*31
        strand([(s*88,1370,z+12),(s*126,1340,z),(s*135,1296,z-25),(s*128,1226+12*min(3,k),z-42)],[9,33,23,1],hair,(1,0,0))
    for k in range(7):
        z=96-k*27+random.uniform(-4,4)
        strand([(s*30,1416,z-5),(s*91,1404+random.uniform(-9,7),z),(s*(134+random.uniform(-5,6)),1361,z-18),(s*(143+random.uniform(-4,4)),1325+random.uniform(-20,18),z-44)],[5,37,26,1],lock if k%4==0 else hair,(1,0,0))
for k in range(11):
    x=-132+k*26
    z= -sqrt(max(0,144**2-x*x))
    strand([(x*.65,1410,z*.52),(x*.95,1362,z*.85),(x,1301,z),(x+6,1200+abs(x)*.34,z*.78)],[12,26,19,2],hair if k%3 else lock)
for i in range(6):
    y=1390+5*i
    z=110-i*29
    strand([(112,1350,z-21),(77,y+4,z),(15,y+18,z+6),(-66,y,z),(-138,1340+11*i,z-9)],[10,37,42,31,1],hair,(0,0,1),.85)
for path,rad,m in [
 ([(86,1347,88),(59,1373,126),(-12,1371,148),(-84,1340,143),(-111,1300,110)],[10,31,32,21,1],hair),
 ([(98,1340,60),(70,1396,115),(-3,1408,153),(-94,1373,137),(-147,1353,87)],[12,37,39,25,1],hair),
 ([(72,1380,103),(29,1437,127),(-32,1446,132),(-116,1404,115),(-154,1406,63)],[7,25,31,20,1],lock),
 ([(58,1371,106),(42,1414,124),(-15,1427,160),(-82,1392,155),(-144,1365,121)],[8,20,22,15,1],hair),
 ([(96,1352,82),(86,1407,80),(30,1453,88),(-40,1463,69),(-116,1425,62)],[5,26,28,20,.5],hair),
 ([(66,1359,119),(21,1360,157),(-45,1347,165),(-72,1300,146)],[9,17,11,.3],hair),
 ([(69,1375,96),(94,1370,123),(122,1338,104),(133,1294,78)],[7,25,19,1],hair),
 ([(78,1375,74),(126,1375,80),(145,1339,68),(148,1320,44)],[7,24,14,1],lock),
 ([(54,1398,85),(35,1450,111),(-24,1486,77),(-78,1480,48)],[7,17,11,.2],hair),
 ([(23,1401,96),(-44,1431,118),(-112,1412,140),(-162,1379,101)],[6,19,11,.2],hair)]:
    strand(path,rad,m)
part='Torso'
def neck_weights(p):
    w=sat((p.y-1060)/75)
    return {neck:1-w,head:w}
lathe([(979,80,94,15,0),(1030,70,80,15,0),(1110,57,58,15,0),(1174,76,66,20,0)],skin,neck_weights,36,4,1,lambda p,a:(p,.35+.36*gauss(p.y-1062,45)))
def jacket(p,a):
    y=p.y
    p.z+=3*cos(a*8+sin(y/31))+1.4*sin(a*13+y/25)-56*gauss(p.x,61)*sat((y-908)/137)*sat(cos(a)*2)
    return p,(.6+.4*sat((y-570)/400))*(1-.32*gauss(abs(p.x)-166,28))
lathe([(472,30,22,0,0),(490,162,106,0,0),(557,185,124,0,0),(609,180,115,0,0),
       (664,189,125,0,0),(699,181,121,0,0),(807,192,127,1,0),(909,219,140,4,0),
       (980,235,124,0,0),(1024,193,96,0,0),(1050,95,76,0,0),(1053,20,11,0,0)],cloth,body,56,3,.84,jacket)
# Panel de camiseta y costuras sobre el pecho.
zipline=[(0,614,124),(19,728,129),(48,850,146),(70,942,140),(82,1002,109),(79,1042,67),(74,1078,41)]
rows=[]
for j in range(26):
    x,y,z=spline(zipline,j/5)
    row=[]
    for i in range(25):
        f=(i-12)/12
        row.append(((f*x,y-59*(1-f*f)*sat((y-932)/146),z+(12+35*sat((y-964)/113))*(1-f*f)),.6+.37*(1-f*f)))
    rows.append(row)
grid(rows,ivory,body,False)
tube([p for p,c in rows[-1]],4.5,ivory,body,8,1)
for s,n in sides:
    edgepath=[(s*x,y,z+2) for x,y,z in zipline]
    tube(edgepath,[5,7,8,8,10,12,10],trim,body)
    tube([(x-s*3,y,z+8) for x,y,z in edgepath],1.5,silver,body,7)
    tube([(s*78,1013,97),(s*88,1059,61),(s*88,1060,2),(s*68,1059,-59),(0,1061,-91)],[14,22,26,27,24],trim,body,14,4,.5,(1,0,0))
    tube([(s*83,1074,54),(s*94,1082,4),(s*73,1081,-61),(0,1084,-94)],2,blue,body,8,4,1,(0,1,0))
    tube([(s*110,1033,48),(s*179,1018,62),(s*219,979,76),(s*228,937,86)],2.6,trim,body)
    tube([(s*90,1038,48),(s*166,1029,61),(s*214,1005,69),(s*241,976,69)],1.7,blue,body)
tube([(0,500,118),(0,567,129),(0,617,127)],4,trim,body)
oval((0,609,138),(6,14,2),silver,body,10,6,.4)
# Dos trazos del emblema JR, bordados en el costado izquierdo.
for trace in [[(1,16),(3,20),(9,20),(12,16),(16,1),(7,1)],[(16,20),(21,1),(30,1),(34,4),(32,10),(24,11),(31,20)]]:
    tube([(110+1.29*x,954-1.29*y,131-.51*x) for x,y in trace],2.1,badge,body,7,1)
for s,n in sides:
    part='Manga_'+n
    arm,elbow,wrist=['Arm_'+n,'Elbow_'+n,'Wrist_'+n]
    def arm_weight(p):
        w=sat((p.z-75)/90)*sat((925-p.y)/110)
        return {arm:1-w,elbow:w}
    def hand_weight(p):
        w=sat((p.z-290)/38)
        return {elbow:1-w,wrist:w}
    path=[(s*x,y,z) for x,y,z in [(158,990,-24),(207,974,-1),(245,905,33),(264,839,58),(270,789,91),(263,785,134),(221,797,202),(207,796,217),(197,797,239),(174,799,266),(157,798,291)]]
    tube(path,[48,81,73,66,62,61,58,53,54,48,41],cloth,arm_weight,28,4,.98,(1,0,0),
        lambda t,a: (.75+.23*cos(a*3+t*6)**2)*(.78+.21*cos(54*t+.95*sin(a*2)) if t>.29 else 1))
    oval((s*206,966,0),(81,78,78),cloth,arm,28,14)
    tube([(s*174,800,267),(s*163,798,282),(s*146,799,304),(s*144,799,308)],[42,46,43,35],trim,elbow,24,3,.92,(1,0,0))
    tube([(s*154,799,294),(s*152,799,296)],[44,43],blue,elbow,22,1,.93,(1,0,0))
    tube([(s*237,1022,-16),(s*282,985,0),(s*317,903,30),(s*329,843,63),(s*332,805,108),(s*305,802,172),(s*257,808,244),(s*200,804,297)],1.8,blue,arm_weight,8,4,1,(0,1,0))
    part='Mano_'+n
    tube([(s*165,797,272),(s*142,802,307),(s*118,808,343),(s*103,807,365),(s*99,803,378)],[29,33,42,41,34],skin,hand_weight,24,3,.56,(0,1,0))
    for k in range(5):
        finger='Digit%d_'%k+n
        x=62+k*18
        length=[0,69,77,70,54][k]
        if k==0:
            pts=[(93,804,327),(74,803,339),(56,798,352),(43,791,367),(41,789,373)]
        else:
            pts=[(x+7,805,356),(x,810,373),(x-6,808,384+length*.31),(x-10,797,370+length*.83),(x-11,789+(k%2)*2,373+length)]
        path=[(s*a,b,c) for a,b,c in pts]
        tube(path,[11,10.5,9.2,8.4,7.7] if k else [15,13,11,10,9],skin,finger,12,3,.93,(0,1,0))
        oval(path[-1],(7.75,7.4,8.1),skin,finger,12,7)
        x,y,z=path[-1]
        oval((x,y+5,z-1),(5.2,2.4,5),skin,finger,10,5,1,(1.09,1.25,1.38))
    part='Pierna_'+n
    thigh,shin,foot='Thigh_'+n,'Shin_'+n,'Foot_'+n
    tube([(s*95,504,-86),(s*104,504,0),(s*124,506,184),(s*144,506,369),(s*144,506,404)],[43,103,87,76,60],pants,thigh,22,4,1,(0,1,0))
    oval((s*144,503,378),(75,75,76),pants,shin)
    lathe([(85,47,50,381,s*145),(133,52,60,384,s*145),(156,48,52,385,s*144),(310,62,68,375,s*144),(453,71,73,381,s*144),(505,72,72,382,s*144)],pants,shin,24)
    lathe([(13,49,109,433,s*145),(39,58,125,433,s*145),(70,55,112,427,s*145),(94,54,70,394,s*145),(121,52,65,382,s*145)],trim,foot,24,2,.76)
    lathe([(1,51,122,433,s*145),(7,59,129,433,s*145),(29,60,130,433,s*145),(34,57,127,433,s*145)],ivory,foot,24,2,.67)
    for j in range(4):
        tube([(s*145-32,90-j*6,450+j*15),(s*145,98-j*6,453+j*15),(s*145+32,90-j*6,450+j*15)],3,ivory,foot)

for name,(verts,faces,ids,weights,colors) in parts.items():
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.parent=rig
    mod=obj.modifiers.new('Piel','ARMATURE')
    mod.object=rig
    names=list(dict.fromkeys(ids))
    for m in names: mesh.materials.append(mats[m])
    for p,m in zip(mesh.polygons,ids):
        p.material_index=names.index(m)
        p.use_smooth=True
    attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    attr.data.foreach_set('color',[x for col in colors for x in col])
    groups={}
    for i,ws in enumerate(weights):
        assert abs(sum(ws.values())-1)<.0001
        for b,w in ws.items():
            if b not in groups: groups[b]=obj.vertex_groups.new(name=b)
            if w>0: groups[b].add([i],w,'REPLACE')
    mesh.update()
rig.animation_data_create()
def action(name):
    rig.animation_data.action=None
    for pb in rig.pose.bones: pb.matrix_basis.identity()
    a=bpy.data.actions.new(name)
    a.use_fake_user=True
    rig.animation_data.action=a
def key(b,f,axis,value,attr='rotation_euler'):
    pb=rig.pose.bones[b]
    getattr(pb,attr)[axis]=radians(value) if attr=='rotation_euler' else value
    pb.keyframe_insert(data_path=attr,frame=f,group=b)
action('Intro')
for f,pitch,yaw in [(0,23,0),(10,22,0),(26,3,11),(40,-2,29),(48,0,28)]:
    key(head,f,0,pitch)
    key(head,f,1,yaw)
action('Idle')
for f,k in [(0,0),(50,1),(100,0),(150,-1),(200,0)]:
    key(body,f,1,.0025*k,'location')
    key(body,f,0,.43*k)
    key(neck,f,2,.55*k)
action('Blink')
for s,n in sides:
    for f,k in [(0,1),(2,.04),(3,.035),(6,1)]:
        key('Lid_'+n,f,1,k,'scale')
action('BrowRaise')
for f,k in [(0,0),(6,1),(12,.9),(22,0)]:
    key('Brow_L',f,1,k*.009,'location')
    key('Brow_L',f,2,k*-6)
action('Typing')
for side,(s,n) in enumerate(sides):
    for j in range(13):
        key('Wrist_'+n,j*8,0,(j%2-.5)*1.1*s)
    for k in range(5):
        b='Digit%d_'%k+n
        key(b,0,0,0)
        for j,v in enumerate([1,2,3,1,4,2,0,3,2,1,3,2]):
            if side!=j%2 or k!=v: continue
            for shift,angle in [(-4,0),(0,5),(4,0)]: key(b,4+8*j+shift,0,angle)
        key(b,96,0,0)
rig.animation_data.action=None
for pb in rig.pose.bones: pb.matrix_basis.identity()
scene.frame_set(1)
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_force_sampling=False,
    export_animations=True,export_optimize_animation_keep_anim_armature=False,
    export_vertex_color='ACTIVE',export_animation_mode='ACTIONS',export_yup=True)
# Pose de edición adicional, solo en el .blend.
action('DePie')
key(hip,0,1,.383,'location')
for s,n in sides:
    key('Thigh_'+n,0,0,90)
    key('Shin_'+n,0,0,-90)
    key('Elbow_'+n,0,0,50)
rig.animation_data.action=None
for pb in rig.pose.bones: pb.matrix_basis.identity()
rig.animation_data.action=bpy.data.actions['Idle']
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
data=glb.read_bytes()
gltf=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
clips={a['name']:len(a['channels']) for a in gltf['animations']}
print('CLIPS',clips, 'BYTES',len(data))
assert set(clips)=={'Intro','Blink','Idle','Typing','BrowRaise'}
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(glb))
arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
assert len(arm.data.bones)>=30
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name in parts]
assert len(meshes)==len(parts)
for obj in meshes:
    assert obj.find_armature()==arm
    for v in obj.data.vertices:
        assert abs(sum(w.weight for w in v.groups)-1)<.002
    assert obj.data.shape_keys is None
assert arm.data.bones['Head'].head_local.z>1
assert arm.data.bones['Wrist_L'].head_local.y<-.27
for name in clips:
    a=next(a for a in bpy.data.actions if a.name.startswith(name))
    arm.animation_data.action=a
    for f in [a.frame_range[0],sum(a.frame_range)/2,a.frame_range[1]]:
        bpy.context.scene.frame_set(int(f))
        assert all(math.isfinite(c) for p in arm.pose.bones for c in p.tail)
print('REIMPORT OK',len(arm.data.bones),'bones',sum(len(o.data.vertices) for o in meshes),'vertices')

