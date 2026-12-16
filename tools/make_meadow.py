import bpy, random, math
from pathlib import Path
from math import sin, cos, pi, tau
from mathutils import Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
base = Path(__file__).resolve().parents[1] / 'art' / 'generated'
base.mkdir(parents=True, exist_ok=True)
random.seed(19)
r=random.uniform
materials={}
def mat(c):
    if c not in materials:
        def rgb(v):
            a=int(v,16)/255
            return ((a+.055)/1.055)**2.4 if a>.04045 else a/12.92
        m=bpy.data.materials.new('Color_'+c)
        m.diffuse_color=tuple(rgb(c[i:i+2]) for i in (0,2,4))+(1,)
        m.use_nodes=True
        sh=m.node_tree.nodes.get('Principled BSDF')
        sh.inputs['Base Color'].default_value=m.diffuse_color
        sh.inputs['Roughness'].default_value=.86
        materials[c]=m
    return materials[c]
def put(name,mesh,xyz):
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=xyz
    return obj
class Geometry:
    def __init__(self):
        self.v=[]; self.f=[]; self.colors=[]
    def face(self,f,c):
        self.f.append(tuple(f)); self.colors.append(c)
    def stack(self, rings, cs, caps=True):
        n=len(rings[0]); k=len(self.v)
        if isinstance(cs,str): cs=[cs]*len(rings)
        for ring in rings: self.v.extend(ring)
        if caps: self.face(reversed(range(k,k+n)),cs[0])
        for i in range(len(rings)-1):
            a=k+i*n
            for j in range(n):
                b=a+j; e=a+(j+1)%n
                self.face((b,e,e+n,b+n),cs[i])
        if caps: self.face(range(len(self.v)-n,len(self.v)),cs[-1])
    def round(self, x,y,z,rx,ry,h,c,n=8,rot=0,form=((1,0),(.86,.68),(.45,1))):
        rings=[[(x+rx*s*cos(rot+i*tau/n),y+ry*s*sin(rot+i*tau/n),z+t*h) for i in range(n)] for s,t in form]
        self.stack(rings,c)
    def mesh(self,name):
        m=bpy.data.meshes.new(name)
        m.from_pydata(self.v,[],self.f)
        cs=list(dict.fromkeys(self.colors))
        for c in cs: m.materials.append(mat(c))
        for f,c in zip(m.polygons,self.colors): f.material_index=cs.index(c)
        m.update()
        return m
    def add(self,name,xyz=(0,0,0)): return put(name,self.mesh(name),xyz)
def radius(a,x,y,p=3.4):
    return ((abs(cos(a))/x)**p+(abs(sin(a))/y)**p)**(-1/p)
g=Geometry()
edge=[(a:=i*tau/64,radius(a,7.55,4.78,4)*r(.978,1.018)) for i in range(64)]
g.stack([[(rad*s*cos(a),rad*s*sin(a),z) for a,rad in edge] for s,z in [(.91,-1.12),(.98,-.64),(1,-.27),(1.008,-.11),(.986,0)]],['84624a','b77a46','619548','86b94b','a4cd5c'])
g.add('Island')
g=Geometry()
path=[]
for i in range(72):
    a=tau*i/72; d=radius(a,4.45,2.15,4.5)+.08*sin(5*a)+r(-.07,.07)
    path.append((a,d,r(.4,.58)))
for f,h,c in [(1.15,.009,'bfce6e'),(1,.019,'ebcd85')]:
    rings=[ [((rad+sign*w*f)*cos(a),(rad+sign*w*f)*sin(a),h) for a,rad,w in path] for sign in (1,-1)]
    g.stack(rings,c,False)
for k in range(85):
    a,d,w=random.choice(path); d+=r(-.98,.98)*w
    g.round(cos(a)*d,sin(a)*d,.022,r(.045,.134),r(.025,.064),.009,random.choice(['f5db97','dcbd78']),6,r(0,pi))
g.add('Trail')
g=Geometry()
def tree(x,y,size):
    g.round(x,y,0,.14*size,.14*size,.92*size,'835533',7,0,((1,0),(.68,1)))
    cl=random.choice([['205d44','2e8051','46a35b'],['14645a','1e8266','32a47a'],['3f7c45','589946','79b850']])
    for j in range(3):
        t=(.69-.123*j)*size
        g.round(x,y,(.49+j*.54)*size,t,t,1.14*size,cl[j],8,j*.4,((.83,0),(1,.12),(.05,1)))
for x,y,s in [(-6.42,1.5,.91),(-5.6,2.85,1.1),(-4.5,3.54,.83),(-3.44,3.94,1.15),(-1.95,4,.62),(.83,4.1,.88),(1.88,4.13,1.14),(3.12,3.94,.74),(5.12,3.22,1.05),(6.07,2.43,.81),(6.54,1.07,1.16),(6.51,-1.9,.86),(-6.24,-2.5,.76),(-6.54,-1.45,1.12)]: tree(x,y,s)
for i in range(80):
    a=r(0,tau); d=radius(a,7.44,4.58,4)*r(.84,.98)
    x,y=d*cos(a),d*sin(a)
    if abs(x)<4.8 and y<0 and random.random()<.6: continue
    s=r(.18,.49)
    cl=random.choice(['5ea847','74b548','30916a','87b941','587b75','78938e'])
    g.round(x,y,-.04,s*1.18,s,s*r(.65,1.62),cl,7,r(0,tau))
g.add('Pines_and_stones')
g=Geometry()
for k in range(220):
    x,y=r(-6.7,6.7),r(-4.25,4.25); a=math.atan2(y,x)
    if abs(math.hypot(x,y)-radius(a,4.45,2.15,4.5))<.69 or math.hypot(x,y)>radius(a,7.18,4.51,4):continue
    if random.random()<.27:
        for j in range(3):
            xx=x+r(-.20,.20); yy=y+r(-.16,.16)
            g.round(xx,yy,0,.021,.021,.13,'539549',5)
            g.round(xx,yy,.105,.077,.077,.046,random.choice(['fffce6','ffb75d','fff9de']),6,0,((.68,0),(1,1)))
            g.round(xx,yy,.15,.035,.035,.016,'ffc52f',6)
    else:
        for j in range(3):
            g.round(x+j*.075,y+r(-.055,.055),0,.046,.026,r(.06,.185),random.choice(['76ad42','8bbf43','bad865']),4,r(0,pi),((1,0),(.05,1)))
g.add('Grass_and_flowers')
g=Geometry()
g.round(0,0,-.065,.372,.372,.13,['f9b222','ffce42','ffd548','ffdf54'],24,0,((.85,0),(1,.18),(1,.82),(.85,1)))
for sign in [-1,1]:
    g.round(0,0,sign*.073-.01,.273,.273,.02,'f69c13',24,0,((1,0),(1,1)))
    g.round(0,0,sign*.09-.012,.185,.218,.024,'fff39a',4,0,((1,0),(1,1)))
coin=g.mesh('Sun_token')
coin.transform(Matrix.Rotation(pi/2,4,'X'))
for i,(x,y) in enumerate([(-4.38,-1.66),(-4.38,1.66),(0,2.15),(4.38,1.66),(4.38,-1.66)]):
    put(f'Coin_{i+1:02}',coin,(x,y,.55))
spawn=put('Spawn',None,(0,-2.15,0));spawn.empty_display_type='ARROWS'; spawn.empty_display_size=.56
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        v=area.spaces.active
        v.shading.color_type='MATERIAL'
        v.overlay.show_floor=False
        v.region_3d.view_distance=17
        v.region_3d.view_rotation=Matrix.Rotation(.62,4,'X').to_quaternion()
        v.region_3d.view_perspective='ORTHO'
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Meadow.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(base/'Meadow.glb'), export_format='GLB',export_yup=True,export_animations=False)
