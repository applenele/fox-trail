# 林间寻金 · 文章教学版

这份工程对应《用 Blender 和 Three.js 从零做一款狐狸收金币的 3D 网页游戏》的全部代码。使用 Mac 终端进入当前目录，先安装 Node.js 24。

## 运行

```sh
npm ci
npm run dev
```

在浏览器中打开终端给出的网址。点金币或地面移动，也可以按方向键或 WASD。按住 Shift 奔跑，按 R 重开。游戏使用本地的 Three.js 和两份 GLB。安装 Vite 等开发工具时可能需要网络。模型来源和许可见 [CREDITS.txt](public/CREDITS.txt)。

## 重新导出地图

地图源文件和导出结果已附在工程里。只有要重新制作或导出地图时才需要 [uv](https://docs.astral.sh/uv/getting-started/installation/) 和 Python 环境。首次运行前执行以下命令。

```sh
uv venv --python 3.11 .venv-blender
uv pip install --python .venv-blender/bin/python bpy==4.5.3 numpy==1.26.4
```

在 Blender 里保存 [Meadow.blend](art/Meadow.blend) 后，运行下面两条命令。第二条会替换网页读取的地图。

```sh
npm run export:map
cp art/generated/Meadow.glb public/models/Meadow.glb
```

要从空场景生成新的工程，先将已有的 art/Meadow.blend 改名保存，再运行 `.venv-blender/bin/python tools/create_map.py`。生成后照上面两步导出并更新网页。

## 第六枚金币

包内已提供五枚和六枚金币的地图，可以不装 Python 直接做实验。复制后刷新正在运行的页面。

```sh
cp art/generated/Meadow-six.glb public/models/Meadow.glb
```

回到原来的五枚金币地图时，执行 `cp art/generated/Meadow.glb public/models/Meadow.glb`。如果要重新生成六枚金币的地图，用五枚金币的源文件运行 `.venv-blender/bin/python tools/add_coin.py`。

## 构建

运行 `npm run build`，然后用 `npm run preview` 预览。部署时保留 dist 目录里的全部文件。
