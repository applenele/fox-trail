from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root / 'art/Meadow.blend'),
                         load_ui=False, use_scripts=False)
if 'Coin_06' in bpy.data.objects:
    raise SystemExit('地图里已经有 Coin_06')
coin = bpy.data.objects['Coin_01'].copy()
coin.name = 'Coin_06'
coin.location = (0, 0, .55)
bpy.context.scene.collection.objects.link(coin)
out = root / 'art/generated/Meadow-six.glb'
out.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB',
                          export_yup=True, export_animations=False)
