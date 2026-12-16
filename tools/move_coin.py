import bpy, pathlib
p = pathlib.Path(__file__).resolve().parents[1] / 'art'
(p/'generated').mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(p/'Meadow.blend'),load_ui=False)
coin=bpy.data.objects['Coin_01']
assert round(coin.location.x,2)==-4.38
assert len([o for o in bpy.context.scene.objects if o.name.startswith("Coin_")])==5
coin.location.x+=2
print('New coin position',coin.location[:])
bpy.ops.export_scene.gltf(filepath=str(p/'generated/Meadow-moved.glb'),export_format='GLB',export_yup=True,export_animations=False)
