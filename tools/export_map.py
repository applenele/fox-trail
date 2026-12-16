"""用独立的 Blender Python 进程导出已保存的关卡。"""
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy


def main():
    art = Path(__file__).resolve().parents[1] / "art"
    source = art / "Meadow.blend"
    output = art / "generated" / "Meadow.glb"
    if not source.is_file():
        raise FileNotFoundError(source)

    bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
    output.parent.mkdir(exist_ok=True)
    # 导出完成后才替换上一次的结果，避免失败时留下半个文件。
    with TemporaryDirectory(dir=output.parent) as temp:
        glb = Path(temp) / output.name
        result = bpy.ops.export_scene.gltf(
            filepath=str(glb), export_format="GLB", export_yup=True,
            export_animations=False, use_active_scene=True,
        )
        if "FINISHED" not in result or not glb.is_file():
            raise RuntimeError("地图导出未完成")
        glb.replace(output)
    print(f"地图已导出到 {output}")


if __name__ == "__main__":
    main()
