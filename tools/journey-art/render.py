import bpy, math, os, sys
from pathlib import Path
from mathutils import Vector

assets = Path(__file__).resolve().parent
output = Path(os.environ.get('JOURNEY_RENDER_DIR', 'journey-frames')).resolve()
output.mkdir(parents=True, exist_ok=True)
scenes=[
('loopy','LOOPY','PHP / MYSQL','phone',0x43e0eb),
('university','NWU','SELF-STUDY','books',0x8399ff),
('music-player','LOOPY MUSIC','PLAYING','music',0xd982fa),
('frontend-apis','REST API','200 OK','api',0x56dfd0),
('student','DEV UNITY','GKSS / NWU','team',0x8994ff),
('hackathons','HACKATHON','BUILD / TEST','hack',0xffb477),
('mentoring','GEEKULCHA','MENTOR','mentor',0x86b8ff),
('backend','C# + JAVA','SPRING BOOT','api',0x62d5de),
('degree','BSc IT','NWU','cap',0xbb9fff),
('graduate','C# / ABP','SOFTWARE ENG','work',0x65b8ff)]
def C(h):
 def f(x):
  c=x/255
  return c/12.92 if c<0.04045 else ((c+.055)/1.055)**2.4
 return tuple(f((h>>n)&255) for n in [16,8,0])
def mat(name,h,metal=0,rough=.48,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*C(h),1);m.use_nodes=True
 b=m.node_tree.nodes.get('Principled BSDF')
 b.inputs['Base Color'].default_value=(*C(h),1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
 b.inputs['Emission Color'].default_value=(*C(h),1);b.inputs['Emission Strength'].default_value=emit
 return m
def use(o,m):
 o.data.materials.append(m)
 return o
def cube(loc,dims,m,b=.05,ang=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object
 o.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.z=ang
 if b:
  v=o.modifiers.new('Soft edges','BEVEL');v.width=b;v.segments=3
  o.modifiers.new('Flat faces','WEIGHTED_NORMAL')
 return use(o,m)
def ball(loc,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc);o=bpy.context.object;o.scale=scale
 for p in o.data.polygons:p.use_smooth=True
 return use(o,m)
def tube(a,b,r1,r2,m):
 a,b=Vector(a),Vector(b);d=b-a
 bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=r1,radius2=r2,depth=d.length,location=(a+b)/2)
 o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return use(o,m)
def slab(loc,rad,depth,m,vertices=96):
 a=Vector(loc);return tube(a-Vector((0,0,depth/2)),a+Vector((0,0,depth/2)),rad,rad,m) if vertices==24 else ringdisk(loc,rad,depth,m,vertices)
def ringdisk(loc,r,d,m,n):
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=loc);o=bpy.context.object
 v=o.modifiers.new('Rounded edge','BEVEL');v.width=min(.04,d*.22);v.segments=3;o.modifiers.new('Weighted','WEIGHTED_NORMAL');return use(o,m)
def torus(loc,major,minor,m,vertical=False):
 bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=72,minor_segments=10,location=loc,rotation=(math.pi/2 if vertical else 0,0,0));return use(bpy.context.object,m)
def lettering(txt,loc,size,m,vertical=True):
 bpy.ops.object.text_add(location=loc,rotation=(math.pi/2 if vertical else 0,0,0));o=bpy.context.object
 o.data.body=txt;o.data.size=size;o.data.extrude=.001;o.data.align_x='CENTER';return use(o,m)
def light(name,loc,power,color,size,look):
 t=bpy.data.lights.new(name,'AREA');t.energy=power;t.color=color;t.shape='DISK';t.size=size
 o=bpy.data.objects.new(name,t);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(look)-o.location).to_track_quat('-Z','Y').to_euler()
def figure(x,y,size,skin,jacket,trousers,hair,face,mode='normal'):
 def p(a,b,c):return (x+a*size,y+b*size,.19+c*size)
 def ballp(a,b,c,w,d,h,m):return ball(p(a,b,c),(w*size,d*size,h*size),m)
 for side in [-1,1]:
  tube(p(side*.18,0,.82),p(side*.20,0,.15),.135*size,.105*size,trousers)
  ballp(side*.20,-.08,.105,.145,.23,.10,face)
 ballp(0,0,1.13,.38,.23,.47,jacket)
 ballp(0,-.01,1.54,.10,.105,.15,skin)
 ballp(0,-.045,1.83,.255,.218,.31,skin)
 ballp(0,.005,1.966,.256,.206,.205,hair)
 ballp(0,.115,1.83,.22,.12,.22,hair)
 for side in [-1,1]:
  ballp(side*.236,-.035,1.79,.057,.05,.077,skin)
  ballp(side*.083,-.241,1.845,.024,.014,.025,hair)
 ballp(0,-.256,1.79,.049,.027,.038,skin)
 ballp(0,-.239,1.708,.049,.012,.010,hair)
 for side in [-1,1]:
  elbow=p(side*.42,-.12,1.08)
  hand=p(side*.26 if mode=='phone' else side*.47,-.34 if mode=='phone' else -.25,1.36 if mode=='phone' else .93)
  if mode=='point' and side==1: elbow=p(.49,-.06,1.30);hand=p(.68,-.24,1.43)
  tube(p(side*.283,0,1.36),elbow,.13*size,.105*size,jacket)
  tube(elbow,hand,.1*size,.079*size,jacket)
  ball(hand,(.089*size,.084*size,.083*size),skin)
 return p
def display(x,y,z,title,sub,frame,screen,signal,w=1.26,h=.85):
 cube((x,y,z),(w,.13,h),frame,.06)
 cube((x,y-.071,z),(w*.87,.012,h*.79),screen,.016)
 lettering(title,(x,y-.083,z+.045),min(.13,w/max(7,len(title)*.69)),signal)
 lettering(sub,(x,y-.085,z-.125),min(.073,w/max(8,len(sub)*.76)),signal)
def desk(x,y,frame,top):
 cube((x,y,.91),(1.64,.85,.12),top,.045)
 for a in [-.66,.66]:
  for b in [-.30,.30]:
   cube((x+a,y+b,.54),(.09,.085,.69),frame,.02)
def kenney_laptop(center):
 before=set(bpy.data.objects)
 bpy.ops.import_scene.gltf(filepath=str(assets / 'kenney-laptop.glb'))
 created=set(bpy.data.objects)-before
 points=[o.matrix_world @ Vector(corner) for o in created if o.type=='MESH' for corner in o.bound_box]
 lo=Vector(tuple(min(p[i] for p in points) for i in range(3)))
 hi=Vector(tuple(max(p[i] for p in points) for i in range(3)))
 root=bpy.data.objects.new('Kenney Furniture Kit laptop (CC0)',None);bpy.context.collection.objects.link(root)
 for o in created:
  if o.parent not in created:
   world=o.matrix_world.copy();o.parent=root;o.matrix_world=world
 factor=.65/max((hi-lo).x,(hi-lo).y)
 root.scale=(factor,)*3
 origin=Vector(((hi.x+lo.x)/2,(hi.y+lo.y)/2,lo.z))
 root.location=Vector(center)-origin*factor
def scene(data):
 key,title,sub,mode,accent=data
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=72;s.cycles.use_denoising=False;s.cycles.max_bounces=4
 s.render.resolution_x=560;s.render.resolution_y=490;s.render.resolution_percentage=100
 s.render.threads_mode='FIXED';s.render.threads=10
 s.render.image_settings.file_format='PNG'
 s.view_settings.view_transform='AgX'
 s.world.color=(.18,.18,.18)
 signal=mat('Signal',accent,.2,.35,.75);glow=mat('Filament',accent,.05,.4,2.1)
 floor=mat('Cyclorama',0x283753); frame=mat('Graphite',0x1c2b47,.29,.29)
 topo=mat('Platform',0x344866,.42,.43); surf=mat('Desk surface',0x48617e,.26,.37)
 screen=mat('Screen',0x071830,.15,.31)
 skin=mat('Warm clay',0x9b5d3d,.01,.48);hair=mat('Hair',0x181629)
 hood=mat('Jersey',0x446ae8 if key!='graduate' else 0x2b8f9c,.13,.47)
 jeans=mat('Trousers',0x172f69);white=mat('Ceramic',0xcde1fa,.03,.38)
 cube((0,0,-.21),(200,200,.20),floor,0)
 slab((0,0,.02),2.15,.23,frame)
 slab((0,0,.13),2.04,.10,topo)
 torus((0,0,.102),2.12,.014,glow)
 torus((0,0,.184),1.78,.009,signal)
 for i in range(12):
  a=math.pi*2*i/12; x,y=1.94*math.cos(a),1.94*math.sin(a)
  cube((x,y,.184),(.11,.035,.012),signal,.004,a)
 pos=(-.62,.07)
 if mode=='phone':pos=(-.43,.12)
 if mode=='cap':pos=(-.37,.05)
 size=.91 if mode=='phone' else 1.03 if key in ('university','music-player') else 1.09
 p=figure(*pos,size,skin,hood,jeans,hair,white,'phone' if mode=='phone' else 'point' if mode in ('team','hack','mentor','api') else 'normal')
 if mode=='phone':
  # A giant working handset makes the real first tool readable at thumbnail size.
  display(.88,.03,1.17,title,sub,frame,screen,signal,.80,1.53)
  cube((.88,-.055,1.82),(.18,.016,.027),topo,.01)
  ball((.88,-.061,.52),(.055,.014,.019),signal)
  cube((-.43,-.40,1.43),(.20,.065,.38),frame,.035)
  cube((-.43,-.437,1.43),(.145,.011,.285),signal,.015)
 elif mode=='cap':
  cap=p(0,.005,2.12)
  cube(cap,(.62,.62,.075),frame,.025,math.pi/4)
  tube((cap[0]+.31,cap[1],cap[2]),(cap[0]+.38,cap[1],cap[2]-.31),.012,.018,signal)
  display(.88,.04,1.01,title,sub,frame,screen,signal,.96,.69)
  for i in range(3):cube((.9,-.16,.34+i*.096),(.59-i*.045,.43,.082),[surf,signal,white][i],.02)
 else:
  if mode in ('hack','mentor'):
   alt=mat('Teammate',0x954dd8 if mode=='hack' else 0xcf6b46)
   figure(-1.31,.42,.86,mat('Teammate skin',0xb6826b),alt,jeans,hair,white)
  desk(.74,.34,frame,surf)
  display(.73,.30,1.43,title,sub,frame,screen,signal,1.27,.82)
  cube((.73,.32,.99),(.40,.29,.05),frame,.03)
  if mode in ('music','team','hack','mentor','work'):
   kenney_laptop((.77,-.14,.97))
  else:
   cube((.73,-.04,.994),(.71,.23,.035),frame,.025)
   for i in range(10):cube((.43+i*.067,-.05,1.017),(.036,.079,.012),signal,.004)
  if mode=='music':
   torus((.76,.24,2.10),.36,.036,signal,True)
   for x in [.41,1.11]:cube((x,.24,2.0),(.18,.18,.31),frame,.063)
  if mode=='books':
   for i in range(3):cube((1.55,-.30,.23+i*.085),(.61-i*.10,.37,.073),[signal,white,frame][i],.02)
  if mode=='api':
   for i in range(3):
    h=.36+i*.18;cube((1.51,-.34,h),(.42,.35,.145),frame,.042);cube((1.51,-.523,h),(.30,.012,.019),signal,.002)
  if mode=='work':
   display(1.33,.93,1.85,'SYSTEMS','SHIP / SUPPORT',frame,screen,signal,.87,.55)
 light('Softbox',(-3,-4,7),870,(.83,.92,1),5,(0,0,1))
 light('Blue rim',(3,4,5),980,(.35,.62,1),4,(0,0,1))
 light('Warm bounce',(2,-4,2.5),220,(1,.69,.49),3,(0,0,1))
 bpy.ops.object.camera_add(location=(4.6,-7.8,5.1));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.07))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=4.94;s.camera=cam
 s.render.filepath=str(output / (key + '.png'))
 bpy.ops.render.render(write_still=True)
selected=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for d in scenes:
 if not selected or d[0] in selected:scene(d)
