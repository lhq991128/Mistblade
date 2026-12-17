# 雾隐刀谭开发指南

本仓库是中文单页卡牌肉鸽游戏。先读 README.md 了解运行方式，查看 GAME_DESIGN.md、CHANGELOG.md 和最近的 Git 提交了解当前进度。ROADMAP.md 只记录备选方向，具体任务以用户要求为准。

## 开发与验证

- 保持单页离线可玩。修改 src 下的源码和素材，再用 `node src/build.cjs` 生成根目录的 index.html。交付时把源码和对应的单页一并纳入版本控制。
- ui.js 与 menus.js 按顺序拼成同一个闭包。新增模块时检查 build.cjs 中的加载顺序。
- 战斗或事件调整后运行 `node src/testbattle.cjs` 和 `node src/testevents.cjs`。改动界面时检查桌面和手机上的点选、手牌上限及存档恢复。已安装 Chrome 和 Playwright 时可运行 `node src/play.cjs`。
- 变更存档结构时注意旧存档兼容。浏览器存储键为 mistblade-v1。
- 涉及复杂规则或跨模块联动时，优先用独立子代理复核关键风险。简单任务按需处理。
- 交接前查看 `git status`，保留已有改动。记录有实际影响的玩法变更、验证结果和未解决的问题。
