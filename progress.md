Original prompt: 复刻一个杀戮尖塔2的gameplay demo

2026-03-12
- 初始化空仓库，决定从零搭建纯前端静态 demo，避免引入额外构建成本。
- 已建立 HTML、脚本入口、进度记录文件。
- 已实现单画布战斗 demo：开场页、三场战斗、抽牌/能量/格挡、敌人意图、奖励选牌、进入下一战、`window.render_game_to_text`、`window.advanceTime`、`F` 全屏。
- 已追加美术与手感优化：
  - 接入 CC0 背景、角色、怪物、战斗图标、卡牌纹理素材，来源记录在 `ASSET_CREDITS.md`。
  - 页面布局改为更大的居中战场，提升首屏观感。
  - 卡牌改为扇形铺开，并实现拖拽出牌目标区、敌方高亮、拖拽轨迹；仍保留点击出牌兜底，方便自动化。
- Playwright 客户端验证已跑通：
  - `output/web-game`：开始战斗与首屏状态正常。
  - `output/web-game-battle`：出牌、结束回合、敌方行动、下一回合恢复可操作已正常。
  - `output/web-game-reward`：击杀首战敌人后，奖励界面与选牌候选正常。
  - `output/web-game-next-battle`：奖励选择后成功进入第二战，生命回复与新增牌组数量生效。
- 额外验证：
  - `output/web-game-refresh`：新美术首屏状态正常。
  - `output/web-game-drag-battle`：新卡牌布局下，点击/兜底出牌与回合推进正常。
  - `output/reward-check`：新视觉下首战可自动打到奖励界面。
- 自定义 Playwright 拖拽验证已通过：真实按下卡牌、拖到战场、松手后，敌方生命与玩家能量按预期变化。
- 已记录一组可复用动作文件：
  - `playwright-actions-smoke.json`
  - `playwright-actions-battle.json`
  - `playwright-actions-two-turns.json`
  - `playwright-actions-reward.json`
  - `playwright-actions-next-battle.json`
- 后续可继续补：
  - 从第二战一路打到最终胜利的自动化动作。
  - 败北场景与重开流程的自动化验证。
