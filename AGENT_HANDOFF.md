# Agent Handoff

## 项目现状

- 仓库远端：`https://github.com/XMeowchan/playwrightTest.git`
- 当前分支：`main`
- 当前项目里包含两部分内容：
  - 一个前端战斗 demo
  - 一套“小黑盒 STS2 卡牌统计采集器”原型与生产化脚手架

## 这次已经完成的工作

### 1. 小黑盒采集器生产链路改造

- 主采集器改为 `CDP-first`，不再把 `Playwright.launchPersistentContext` 作为正式路径
- 正式脚本：`tools/xhh-sts2-sync.mjs`
- 共用逻辑：`tools/xhh-collector-common.mjs`
- 本地上传接收器：`tools/json-upload-receiver.mjs`
- Windows 启动脚本：`tools/start-xhh-chrome.ps1`

### 2. 关键能力

- 只附着真实 Chrome / Edge
- 支持 `--keepalive-only`
- 支持 `--alert-webhook`
- 输出 `cards.snapshot.json + manifest.json`
- 失败时不覆盖旧快照
- 退出码约定：
  - `0` 成功
  - `10` `login/relogin`
  - `11` 其他失败但旧快照保留

### 3. Fallback 扩展骨架

- 目录：`tools/xhh-extension-fallback/`
- 作用：当 CDP 路线仍被小黑盒打回 `relogin` 时，用真实浏览器页面环境抓取并上传/下载 JSON

## 本地验证结果

- 语法检查已通过：`npm run xhh:check`
- CLI help 已通过：
  - `node tools/xhh-sts2-sync.mjs --help`
  - `node tools/json-upload-receiver.mjs --help`
- receiver 端到端 smoke 已通过：可写出 `snapshot + manifest`
- 采集器失败路径已通过：CDP 不可达时会生成失败 `manifest`

## 还没完成 / 需要下一台电脑继续做的事

### 1. 真机登录态验证

这一轮没有在“真实已登录小黑盒浏览器”上完成 live 抓取实测，所以仍需要验证：

- `CDP attach + 页面内 fetch` 是否稳定返回 `ok`
- 是否仍被小黑盒打回 `relogin`
- 如果会，被打回的概率和触发条件是什么

### 2. Windows 调度落地

建议拆成两个计划任务：

1. 启动浏览器：

   ```powershell
   powershell -ExecutionPolicy Bypass -File tools/start-xhh-chrome.ps1
   ```

2. 跑 keepalive / full sync：

   ```bash
   npm run xhh:keepalive
   npm run xhh:sync
   ```

### 3. 报警接入

当前只支持 webhook URL，需要下一步接到你实际使用的渠道，例如：

- 企业微信机器人
- 飞书机器人
- Discord webhook

## 换电脑后的启动步骤

1. 克隆仓库
2. 安装依赖：

   ```bash
   npm install
   ```

3. 启动专用浏览器 profile：

   ```powershell
   powershell -ExecutionPolicy Bypass -File tools/start-xhh-chrome.ps1
   ```

4. 在该浏览器里手动登录一次小黑盒
5. 先验证 keepalive：

   ```bash
   npm run xhh:keepalive
   ```

6. 再跑全量同步：

   ```bash
   npm run xhh:sync
   ```

7. 如果 CDP 路线仍失败，再切到：

   - `tools/xhh-extension-fallback/`
   - `tools/json-upload-receiver.mjs`

## 重要文档

- 研究记录：`STS2_XiaoHeiHe_Data_Research.md`
- 采集器说明：`tools/XHH_COLLECTOR_README.md`
- fallback 扩展说明：`tools/xhh-extension-fallback/README.md`
- 历史开发记录：`progress.md`

## 推荐下一步

1. 在真实登录态上做一次 live 抓取
2. 记录 `ok/login/relogin` 的触发条件
3. 决定主链路是否继续用 CDP，还是直接切扩展 fallback
4. 再把最终产物接到 Mod 的数据加载层
