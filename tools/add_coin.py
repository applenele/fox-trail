import bpy
from pathlib import Path
p = Path(__file__).resolve().parents[1] / 'art'
(p/'generated').mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(p/'Meadow.blend'),load_ui=False)
c=bpy.data.objects["Coin_01"].copy()
c.data=c.data.copy()
bpy.context.scene.collection.objects.link(c)
c.name="Coin_06"
c.location=(0,0,.55)
bpy.ops.export_scene.gltf(filepath=str(p/'generated/Meadow-six.glb'),export_format='GLB',export_yup=True,export_animations=False)
