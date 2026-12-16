from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[1]
source = root / 'art/Meadow.blend'
target = root / 'art/generated/Meadow.glb'
target.parent.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
result = bpy.ops.export_scene.gltf(
    filepath=str(target), export_format='GLB',
    export_yup=True, export_animations=False, use_active_scene=True,
)
if 'FINISHED' not in result:
    raise RuntimeError('地图导出失败')
print(target)
