# Antigravity 界面汉化术语表 (`GLOSSARY.md`)

> 本术语表用于规范 [lib/dictionary.mjs](lib/dictionary.mjs)、[lib/community-pairs.json](lib/community-pairs.json) 与客户端 UI 规则中的核心概念中文译名，确保界面用词统一。单元测试会自动拦截部分禁用译名。

## 1. 核心术语对照（强制规范）

| 英文原词 | 标准中文译名 | 禁用 / 避免译名（单测拦截） | 备注 |
| :--- | :--- | :--- | :--- |
| `Agent` | **智能体** | 代理 | 少量动作短语如 `Agent said`（助手回复）除外 |
| `Subagent` | **子智能体** | 子代理 | 所有场景统一为“子智能体” |
| `Artifact` | **产物** | 工件、制品 | 涵盖导出产物、产物预览等 |
| `Workspace` | **工作区** | 工作空间 | 涵盖工作区信任、受限模式等 |
| `Token` | **Token** | 令牌、词元 | 保留英文 `Token` / `tokens` |
| `Plugin` | **插件** | 扩展包 | 与 Antigravity 插件体系一致 |
| `Skill` | **技能** | — | — |
| `Rule` | **规则** | — | — |
| `Hook` | **钩子** | — | — |
| `Automation` | **自动化** / **自动化任务** | — | 视上下文简洁度选用 |
| `Sidecar` | **扩展服务** / **Sidecar** | 边车、侧车 | 通用界面文本用“扩展服务”，技术标识保留 `Sidecar` |
| `Swarm` | **蜂群** / **Swarm** | 集群 | — |
| `Conversation` | **会话**（新增统一优先） | — | 历史社区词条存在少量“对话”，新增词条统一使用“会话” |
| `Side Question` | **侧边对话** / **支线提问** | — | 动态计数与提示统一优先“侧边对话” |

## 2. 标点、空格与保留项规范

- **标点风格**：中文句子使用全角标点（`：`、`、`、`（` `）`、`“”`、`…`）；含数字计数的按钮括号沿用半角括号与空格（如 `显示更多 (12)`、`查看全部 (8)`）。
- **中英混排空格**：中文与英文单词、数字之间保留 1 个半角空格（如 `已探索 2 个文件`、`可用 AI 积分`）；中文标点前后不额外加空格。
- **专有名词不翻译**：`Antigravity`、`Gemini`、`Claude`、`GPT`、`GitHub`、`Google Drive`、`MCP`、`SSH`、`WSL`、`Docker`、`Chrome`、`OAuth`、`API`、`CEL` 等保持原样。
- **绝对不翻译的 DOM 区域**：代码块、编辑器、终端、会话标题、用户输入、模型原始回复、邮箱/路径/URL、`aria-label` 等受 `TEXT_EXCLUDED_SELECTOR` 与 `ATTR_EXCLUDED_SELECTOR` 保护。
