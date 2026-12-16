# 林间寻金 · Blender × Three.js 配套工程

一张可编辑的小岛地图、一个带动画的现成角色，以及控制移动、拾取、通关和重开的浏览器代码。

## 从这里开始

- [用 Blender 和 Three.js 从零做一款狐狸收金币的 3D 网页游戏](docs/狐狸收金币实战/林间寻金-从零制作3D网页游戏.html) 包含从建模到发布的完整步骤，附 [Markdown 原稿](docs/狐狸收金币实战/林间寻金-从零制作3D网页游戏.md) 和 [教学版源码](docs/狐狸收金币实战/fox-lab/README.md)。
- [离线试玩](demo/林间寻金-试玩.html) 可以直接用桌面浏览器打开。
- [图文流程指南](docs/Blender-Threejs-流程指南.html) 包含流程图和分步代码讲解。[可编辑原稿](docs/guide.md) 采用扩展 Markdown，配图位于 [docs/overview.png](docs/overview.png)。
- [小岛源文件](art/Meadow.blend) 可在 Blender 中编辑。运行时使用 [地图](public/models/Meadow.glb) 与 [带动作的狐狸](public/models/Fox.glb)。
- [移动一枚金币](art/variants/Meadow-moved.glb) 和 [增加第六枚金币](art/variants/Meadow-six.glb) 是两个练习的参考结果。对比时可在 Blender 中分别导入。开发截图和移动端预览在 [docs/screenshots](docs/screenshots/)。
- [辅助脚本使用说明](tools/README.md) 包含场景生成、离线打包和浏览器验证。

## 在本机启动

使用 Node.js 22.12 或更新的兼容版本，示例在 Node.js 24 上验证。进入含有 package.json 的 fox-trail 目录。已安装依赖时直接运行 `npm run dev`。

Three.js 0.180.0 和 GLTFLoader 来自项目自带的 [本地安装包](vendor/three-0.180.0.tgz)。开发、构建及离线试玩均无需从 CDN 加载脚本。复制项目时请保留 vendor 目录。新电脑首次安装 Vite 等开发工具时，如果没有 npm 缓存，仍需联网。

```sh
npm ci
npm run dev
```

打开终端打印的本地网址。项目入口依赖 Vite，直接双击源码里的 index.html 无法运行。只想体验，可以用随附的独立试玩文件。

点击地面或金币即可移动。也可以按 WASD 或方向键，按住 Shift 奔跑，按 R 重开。切换外观会保留位置与分数。

## 无需安装 Blender 桌面版即可导出地图

在本机项目目录运行 `npm run export:map`。命令读取已保存的 `art/Meadow.blend`，把地图导出到 `art/generated/Meadow.glb`。它不会修改源文件、游戏当前使用的地图或狐狸模型。

要让游戏使用新地图，运行 `cp art/generated/Meadow.glb public/models/Meadow.glb`，然后刷新开发页面。这一步会覆盖游戏的地图文件。另一台电脑需先按 [脚本说明](tools/README.md) 配置独立 Python 环境。

## 练习一 · 在 Blender 中改变关卡

1. 用 Blender 4.5 或更新的兼容版本打开 art/Meadow.blend。建议先复制一份。
2. 在右上角大纲视图选中 Coin_01。将鼠标移入 3D 视图，依次按 G、X、2、回车。它会沿 X 轴移动 2 米。
3. 保存工程。选「文件 → 导出 → glTF 2.0」，选择 glTF Binary (.glb)，保留 +Y 向上。导出整个场景，关闭「仅选中物体」，保持对象层级，覆盖 public/models/Meadow.glb。
4. 刷新本地开发页面。左下方的金币应已向右移动。走过去，确认拾取位置也更新了。
5. 再试试复制金币，用 Shift+D 移动到空地，命名为 Coin_06。重新导出并刷新，目标数量自动变成 6。新增金币放在可达区域内。

本例使用顶层对象的局部坐标。让 Spawn 和所有 Coin_ 开头的物体直接位于场景根层级，勿挂到有变换的父对象下。金币中心高度建议为 0.55 米。移动范围是 Blender 的 X 轴 ±5.6、Y 轴 ±3.1。岛屿平地对应 Three.js 的 XZ 平面。树和石头只做装饰，边界由代码限制。

## 练习二 · 改规则

- 在 src/main.js 的 move 函数中，将走路速度 2.85 改为 3.8。页面更新后，狐狸走得更快。
- 在 collect 中将 .71 调至 1，隔远一些也能拾取。碰撞只比较平面距离。
- 在 src/world.js 查看模型加载、动作切换、相机与灯光。示例狐狸使用 Survey、Walk 和 Run。换角色时对照新文件的动作名，并重新核对朝向、脚底和比例。

## 本地测试与发布

```sh
npm run build
npm run preview
```

用预览网址确认拾取、重开和模型加载都正常。把 dist 内全部内容放到静态网站目录，保留 models 和 CREDITS.txt。开发时修改源文件或 public 中的 GLB，之后重新构建。单独的离线试玩版是固定快照，不会随源码自动更新。

## 资料

- [Blender glTF 导出手册](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html)
- [Three.js AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html)
- [Vite 部署文档](https://vite.dev/guide/static-deploy.html)
- [素材作者和许可](public/CREDITS.txt)
