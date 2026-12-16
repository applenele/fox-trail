# 配套脚本

以下命令均在项目根目录执行。日常运行只需要主 README 里的 npm 命令。

## 从已保存的 Meadow.blend 导出地图

本机项目已配置独立的 `.venv-blender` 环境。运行 `npm run export:map` 即可调用 `tools/export_map.py`。脚本用 Blender 官方 Python 模块 [bpy 4.5.3](https://pypi.org/project/bpy/4.5.3/) 在后台打开 `art/Meadow.blend`，导出静态场景至 `art/generated/Meadow.glb`。再次运行会更新这个导出文件。它与从头创建地图的 `make_meadow.py` 用途不同。

如果换到另一台 Mac 或删掉了虚拟环境，可在装有 uv 的环境下重新配置。首次安装需要联网，之后可以离线导出。

```sh
uv venv --python 3.11 .venv-blender
uv pip install --python .venv-blender/bin/python bpy==4.5.3 numpy==1.26.4
npm run export:map
```

游戏读取的是 `public/models/Meadow.glb`。如果确认替换它，执行 `cp art/generated/Meadow.glb public/models/Meadow.glb`。离线试玩版需要另行打包。

## Blender 场景与练习

在安装了 Blender 4.5 且命令行可调用 blender 的环境中，按需运行以下命令。每条命令都在独立的后台进程中工作。请勿在有未保存内容的交互会话中直接执行脚本，脚本会重置或打开场景。

```sh
blender --background --factory-startup --python tools/make_meadow.py
blender --background --factory-startup --python tools/move_coin.py
blender --background --factory-startup --python tools/add_coin.py
```

- make_meadow.py 生成原始小岛的 Blender 工程与 GLB。
- move_coin.py 读取 art/Meadow.blend，将 Coin_01 沿 X 轴移动 2 米。
- add_coin.py 读取同一工程，在小岛中心添加 Coin_06。

输出统一保存在 art/generated/，不会覆盖原始地图。art/variants/ 中保留两次练习实际导出的 GLB。两个练习脚本均以初始五枚金币的版本为输入。

## 更新离线试玩

运行 `npm ci` 后，执行 `node tools/pack_offline.cjs` 重新生成 demo/林间寻金-试玩.html。也可以加一个文件路径参数，另存到已有目录。脚本按当前项目的两个模型名和引用方式嵌入 GLB。

## 可选的浏览器测试

需要本机 Chrome 和 Playwright。若本地缺少 Playwright，可用 `npm install --no-save --package-lock=false playwright` 临时安装。先启动本地预览，再在另一终端运行两个测试。

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 5219 --strictPort
```

```sh
node tools/check_game.cjs
node tools/check_six.cjs
```

check_game.cjs 验证原始地图、离线试玩、外观切换、通关、重开和移位金币。check_six.cjs 使用六枚金币的地图，检查计分目标和新增金币的拾取。测试通过浏览器请求替换地图，保留 public/models 中的文件。若本地端口有变化，可用 PREVIEW_URL 指定预览地址。
