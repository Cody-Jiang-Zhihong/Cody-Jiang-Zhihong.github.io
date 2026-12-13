# 需要 Cody 提供的素材和事实

以下素材清单供维护时参考。新版在数据文件中保留待补项，公开页面跳过占位文案。现有资料来自旧网站、已认可原型、2026 年 12 月的软件工程简历和 Cody 补充的涂装记录。可按项目逐个提供，不需要一次准备齐。

| 条目 | 具体需要 | 当前处理 |
| --- | --- | --- |
| CV / Resume | 完整 CV 和各方向的新版简历可按需补充 | 默认展示 2026 年 12 月的一页公开版，折叠保存五份 2 月版 PDF |
| The Last Inquisition | 可公开的实机视频、调试截图和代码链接 | 保留原路由，补充 Abyss Game 的工作内容、GDC 2026 和 Steam 测试申请链接 |
| JEPA | 课程报告、模型图、评价图表和代码链接 | 补充训练规模、正则化方法和评估场景 |
| Steam Review Radar | 实际图表、Demo 和代码链接 | 依据新版简历更新数据规模、Poisson 回归、Spearman 相关系数及近重复检测 |
| Incremental Code Analysis | 可公开的分析仪表盘和代码链接 | 补充 NYU VIDA Center 的增量分析流程和重复扫描耗时变化 |
| Design Voyager | 可公开的演示和评估报告 | 收录 NYU Game Innovation Lab 项目的模拟方法和团队评估规模 |
| NVIDIA Options Pipeline | 实际图表、Demo 和代码链接 | 写明数据年份、规模和 D3 可视化工作 |
| Airline Ticket System | 运行中的 Flask 应用截图；如需在线 Demo，提供可访问的后端地址和运行说明 | Code 链接可用；HTML 模板仅作静态存档 |
| 已有游戏 | 完整按键说明、原始开发源仓库；可补充更有代表性的关卡录像 | 已从现有构建采集两张真实游戏画面和一段原版游戏静音录屏，Demo 原地址保留 |
| 模型/微缩作品 | 可公开的真实作品照片 | 展示极限战士、禁军、Kill Team 涂装和卡尔加改造文字，区分工坊插画与实物 |
| JiJi | 真实照片，可选一段说明 | 保留原型说明，插画中的猫未作为真实照片 |
| About / Experience | 后续可补充公开作品或论文链接 | 按 2026 年 12 月的软件工程简历列出职位、任职时间、成果和研究项目 |
| Contact | 确认现有 NYU 邮箱是否继续作为对外联系地址；可选补充公开职业资料链接 | 继续使用原站已有邮箱和 itch.io 地址 |

图片建议提供原始 PNG/JPEG/WebP，横图宽 1600 像素以上；录像建议 720p/1080p、10–30 秒，MP4 或 WebM，可附字幕。无需用生成图代替真实项目截图。现有作品集支持全图查看、图片失败重试、视频手动播放、海报、字幕、Demo、Code 和 PDF 链接。

维护方法：把素材放入 `castle/media/`，编辑 `castle/content.js`，再执行 `npm.cmd run build` 和 `npm.cmd run check`。图片数据示例：

```js
{ type: 'image', src: '/castle/media/arcade.webp',
  alt: 'Actual Contra-like browser build', caption: 'Actual browser build' }
```

视频可使用 `type: 'video'`、`src`、`poster`、`caption`，有对白时增加 `tracks: [{ src, lang, label }]`。未准备好的素材继续使用 `{ type: 'pending', label: '具体缺少的材料' }`，并在 `missing` 中列出事实或链接缺口。
