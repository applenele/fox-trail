from pathlib import Path
from math import sin, cos, pi
import bpy

root = Path(__file__).resolve().parents[1]
source = root / 'art/Meadow.blend'
source.parent.mkdir(exist_ok=True)
if source.exists():
    raise SystemExit('源文件已存在。需要重建时，请先把旧文件改名。')
bpy.ops.wm.read_factory_settings(use_empty=True)

def solid(name, pos, size, rgb, tip=1, sides=12):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=1,
        radius2=tip, depth=1, location=pos)
    obj = bpy.context.object
    obj.name, obj.scale = name, size
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    obj.data.materials.append(mat)
    return obj

# 先做岛体，再用两层椭圆留出一圈小路。
solid('Island', (0,0,-.48), (7.6,4.9,.86), (.42,.19,.07), sides=48)
solid('Lawn', (0,0,-.08), (7.7,5,.16), (.31,.62,.085), sides=48)
solid('Trail', (0,0,.01), (5.95,2.9,.02), (.82,.57,.24), sides=48)
solid('Center', (0,0,.02), (4.15,1.54,.04), (.4,.71,.12), sides=48)
for i in range(13):
    a = i * pi / 12
    x, y = 6.85*cos(a), 4.25*sin(a)
    h = .78 + .14*(i % 4)
    solid('Trunk', (x,y,.36), (.14,.14,.72), (.26,.11,.04))
    solid('Pine', (x,y,.48+h/2), (.7,.7,h), (.025,.26,.13), 0, 8)
    solid('Top', (x,y,.48+h), (.52,.52,h), (.055,.43,.17), 0, 8)

points = [(-4.38,-1.66), (-4.38,1.66), (0,2.15),
          (4.38,1.66), (4.38,-1.66)]
for i, (x,y) in enumerate(points, 1):
    coin = solid(f'Coin_{i:02}', (x,y,.55), (.37,.37,.14),
                 (1,.55,.015), sides=24)
    coin.rotation_euler.x = pi/2
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

bpy.ops.object.empty_add(type='ARROWS', location=(0,-2.15,0))
bpy.context.object.name = 'Spawn'
bpy.ops.wm.save_as_mainfile(filepath=str(source), compress=True)
