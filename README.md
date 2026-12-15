# Cody’s Castle · codyjiang.com

第一人称探索的夜景版画作品集，由 GitHub Pages 发布。正式入口是根目录 `index.html`，运行时没有框架、第三方 CDN 或构建依赖。

## 本地预览

需要 Node.js 22 或以上。在仓库根目录运行：

```powershell
node scripts/serve.mjs
```

打开 <http://127.0.0.1:4173/>。简明内容页：<http://127.0.0.1:4173/read.html>。端口占用时可设置 `$env:PORT = '4174'` 后再运行。预览服务器只绑定本机回环地址；手机检查使用浏览器设备模拟。

开发命令（PowerShell 中使用 `npm.cmd` 可避开 `npm.ps1` 执行策略问题）：

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd run check
npx.cmd playwright install chromium
npm.cmd run test:browser
```

`build` 只从 `castle/content.js` 生成 `read.html`，不会打包或改变原有资源。生成页已提交，GitHub Pages 无需执行 npm。`check` 会检查生成页是否过期、本地链接、锚点、媒体文件、展品可达性和 CNAME。

## 体验和维护位置

| 文件 | 用途 |
| --- | --- |
| `index.html` | 沉浸式入口、对话框、SEO 和分享信息 |
| `castle/app.js` | 门、场景切换、导航、历史、焦点、加载与重试 |
| `castle/explore.js` | 镜头、触摸和键盘操作、动态效果偏好 |
| `castle/light.js` | 六处场景的动效与星星的飞行轨迹 |
| `castle/journey.js` | 透视投影的过桥镜头与 14 幕夜游的时间轴 |
| `scripts/press.mjs` | 以 SVG 和 sharp 生成城堡远景、门扇、五个房间与纸纹 |
| `castle/telescope.js` | 可拖动的 JiJi 星图 |
| `castle/routes.js` | 深链接和旧锚点迁移 |
| `castle/scene-map.js` | 建筑与物件的归一化坐标，以 1200×800 的室内画面为基准 |
| `castle/content.js` | 房间、事实描述、媒体、Demo / Code / PDF 链接和待补素材 |
| `castle/media.js` | 真实图片、视频、占位和媒体失败重试 |
| `castle/base.css`、`castle/styles.css` | 共享排版、场景、响应式构图和减少动态效果 |
| `castle/fonts/` | 本地 Cormorant Garamond 和 DM Sans 字体，附 SIL OFL 授权 |
| `castle/ambience.js`、`castle/reader.js` | 可选环境音和直读页当前章节高亮 |
| `read.html`、`castle/read.css` | 可直接阅读、无需 JavaScript 的作品集 |
| `legacy/index.html`、`theStyle.css` | 历史版原网站及其样式 |
| `design-reference/cody-castle-prototype/` | 原始认可原型，保留为设计参考，不作为发布入口 |
| `scripts/` | 本地服务、内容生成、图片优化、检查、真实项目与审阅截图采集 |

点击城门可走过长桥，Skip 或 Esc 跳过过场，也可直接拖开门扇。点击月亮可触发一次 11 秒的月食。首页的 JiJi’s night tour 会用约 77 秒讲述一颗星星回到 JiJi 身边的故事。可随时暂停或结束，结束后留在当前房间自由探索。桥上的猫可以直达 JiJi 的介绍。大厅左侧是 Gallery，左后是 Study，中间楼梯通往 Observatory，右侧是 Workshop。点场景里的光点或物件即可互动。观星台的望远镜里有一张可拖动的星图。

- 桌面端用 A / D 转向，W / S 靠近和后退，E 互动，M 打开地图。方向键也能控制视角。Esc 关闭展品、星图和地图，房间内再按 Esc 回到大厅。
- 竖屏横滑或点击左右箭头转向，点击发光的物件或下方标题进入。右上角菜单可直接选择页面和当前房间的条目。Room guide 提供完整展品目录。Index 直达简明内容页。
- 右下角的星光图标切换动效并在本机记住选择。系统开启减少动态效果时自动停用动画，仍可转向和访问星图。光效会在页面隐藏或对话框打开时暂停。默认静音，开启后由 Web Audio 合成环境音和操作声。

保留原型的 Gallery 路由 `#great-hall`。可分享的展品链接例如 `/#observatory/jepa`、`/#workshop/games`、`/#study/cv`。直接访问会恢复房间和展品。旧 `#experience` → `#study/experience`，`#projects` → `#great-hall`，其余旧 About / Resume / Contact / Album 锚点也有对应迁移。

## 资源和内容

首页远景提供 1152 和 1920 像素两种 WebP，城门近景与室内场景保留 768 和 1536 像素两种 WebP。入口只预加载当前尺寸的远景。展品深链接跳过首页。大厅和门扇转场只在合适的网络条件下空闲预热。开启减少动态效果会跳过近景。房间图在点击、悬停或键盘聚焦入口时加载。节省流量/慢速网络不执行推测预加载。图片失败与 12 秒场景超时均可重试。

原 `CNAME`、`myGame/`、`myResume/`、`MyPhotos/`、课程作业和 Flask/SQL 源码保留。旧简历链接的 Unicode 文件名已规范化；默认展示 December 2026 版软件工程简介，五份 February 2026 PDF 归入折叠的历史版本。旧游戏以原路径打开，建议使用桌面键盘。Flask HTML 模板明确标为静态存档，GitHub Pages 不提供其 Python 后端。

真实游戏截图、静音录屏和课程页面截图来自现有可运行页面，来源记录见 [media-provenance.json](docs/media-provenance.json)。场景是概念插画，不代表项目界面或自己的模型照片。未提供素材的维护清单保存在 content.js 的 pending 和 missing 字段，访客仅看到已提供的内容。

- [改动说明与审阅入口](docs/CHANGES.md)
- [需提供的素材与事实清单](docs/CONTENT-NEEDED.md)
- [验证记录与限制](docs/QA.md)
- [GitHub Pages 上线和回滚](docs/DEPLOYMENT.md)

运行 `node scripts/press.mjs` 可重新生成 `castle/assets/press/` 下的夜景图版。旧版压缩脚本保留在 `npm.cmd run assets`。采集项目媒体：启动预览后运行 `node scripts/capture-project-media.mjs`。生成审阅截图：`node scripts/capture-review.mjs`。这些工具仅使用本地页面；不会发布站点。
