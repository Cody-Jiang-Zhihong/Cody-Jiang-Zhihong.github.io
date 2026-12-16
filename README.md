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
| `castle/explore.js` | 在三维漫游、插画夜游和静态模式之间切换，保存偏好 |
| `castle/walk.js` | 第一人称移动、转向、手柄、相机投影、路径和碰撞 |
| `castle/shore.js`、`castle/tide.js` | 海庭、双扇门、船和灯塔、鱼群、星座与海天光影 |
| `castle/daylight.js`、`castle/zones.js` | 太阳高度、时段预览和 IANA 时区代表点 |
| `castle/jiji.js` | 黑猫 JiJi 的跟随路线、步态、坐姿、呼唤和抚摸反应 |
| `castle/vault.js` | WebGL 光照、雾效和静态视角的颜色与深度缓存 |
| `castle/masonry.js` | 建筑结构、三维展品、特效、地图坐标与楼梯高度 |
| `castle/glass.js` | 本地绘制石材、猫纹挂旗、地毯、彩窗等纹理 |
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

点击城门可走过长桥，Skip 或 Esc 跳过过场，也可直接拖开门扇。点击月亮可触发一次 11 秒的月食。首页的 JiJi’s night tour 会用约 77 秒讲述一颗星星回到 JiJi 身边的故事。可随时暂停或结束，结束后留在当前房间自由探索。桥上的猫可以直达 JiJi 的介绍。大厅左右两翼分别是 Gallery 和 Workshop，中央楼梯通往二层的 Study、Observatory 和观景露台。点场景里的光点或物件即可互动。观星台的望远镜里有一张可拖动的星图。

- 大厅身后的两扇门会在靠近时打开。点门、点地图上的 Sea Court 或直接访问 [海庭](https://codyjiang.com/#sea) 都能去看海。点天空会出现 JiJi 星座，点海面能看到发光的鱼。打开声音可听见海浪。
- 海庭按日期和浏览器时区的代表城市估算太阳高度，每分钟更新，无需定位权限。点时间或按 T 可轮流预览日落、夜晚、日出和白天，再点一次或等待 45 秒恢复当地时间。静态模式从同一机位的四张 WebP 中选取对应时段。
- 键盘使用 WASD 移动，Shift 加速。拖动鼠标或使用方向键转动视角，E 互动，M 打开地图。点击地面或门口的星光会沿可行走路径前往目的地，移动或按 Esc 取消。
- 手机使用左侧摇杆行走，拖动画面环顾四周，点击地面或星光也可以移动。地图带有朝向标记，点 Terrace 可以从不同房间走向露台。点击大厅高处的玫瑰窗可触发持续 16 秒的星雨。
- 三维漫游中，JiJi 会在身边跟跑，停下来时会坐下看你。按 J 或在手机上长按地面可以叫它过来，点击它可以摸摸它。打开声音后，抚摸时能听到呼噜声。工坊里的猫咪家徽可打开 JiJi 的介绍。
- 默认静音，可通过扬声器开启环境音和脚步声。网页隐藏或弹窗打开时暂停场景。系统开启减少动态效果或关闭动效时保留静态插画导览。设备不支持 WebGL 时保留动态插画与可互动展品。JiJi 的 77 秒故事依然采用原有绘本，结束时进入当前房间的三维漫游。
- 三维几何以米为单位，入口沿 +Z 方向。修改房间或家具时，同步检查 `wings`、`fixtures`、`clear()` 和 `index.html` 中的地图。运行 `node --test tests/walk.test.mjs` 可以检查楼层、路径与透视。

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
