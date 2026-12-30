# hoj-vue-pc

## 开发环境要求

推荐使用 Node.js 14.21.3 版本。

如果不想影响现有的开发环境，可以下载 Node.js 的预编译二进制文件，并通过临时修改环境变量来使用该版本。

[下载预编译二进制文件](https://nodejs.org/en/download/prebuilt-binaries)

## 项目初始化
```
npm install
```

### 开发环境编译与热重载
```
npm run serve
```

### 生产环境编译与压缩打包
```
npm run build
```

### 自定义配置
详见 [配置参考](https://cli.vuejs.org/config/)。

# Next Smart HOJ Vue

## 前言

Smart HOJ Vue 是一个在前年暑假研究的成果（其实是2025年），但是效率极低而且为了解决 SSFOJ 是 http 的问题进行了一些尝试……

然后懂得都懂。

不过，既然现在 SSFOJ 上了 https，那么最大的问题也就迎刃而解了，现在所有的 API 都直接发往原站，你可以直接检查原代吗。

下面是大致总结的特色功能介绍。

## 一、页面形态与总体结构

配置页有两种形态，由路由根据是否已有选中的 OJ 自动决定：

| 形态 | 触发条件 | 内容 |
|  |  |  |
| **首次连接向导** | 尚未选择任何 OJ（`initialSetup = true`） | 顶部三步引导：输入 OJ 地址 → 配置题目难度 → 配置 OJ 特殊功能，完成后一键「进入 OJ」 |
| **常规配置** | 已有选中的 OJ | 主区域为 `el-tabs` 卡片式标签页：OJ 实例 / 外观主题 / 题目工具 / 编辑器 / 通知 / 讨论页 / 页面修复与实用性；右上角为「配置导入 / 导出」按钮 |

信息层级固定为三级：

1. **一级：主分类**（主 tabs）；
2. **二级：功能卡片**（每张卡片有图标 + 标题 + 下一行的功能介绍）；
3. **三级：设置项**（每项独占一行，左侧名称与说明、右侧控件）。

顶部统一提示「配置内容只保存在当前浏览器」，各分类不再重复保存范围说明。



## 二、OJ 实例管理（OJSelector）

### 常规模式

- **已添加站点列表**：显示站点 Logo、名称、可点击的站点地址，以及数量徽标；悬停卡片有上浮效果。
- **站点详情预览**：点击列表中的站点，右侧显示大 Logo、名称、地址与站点描述（描述缺失时显示占位文案）。
- **进入此站点**：保存当前 OJ 会话后切换到目标 OJ 并跳转首页。
- **移除站点**：带确认对话框；若移除的是当前选中的 OJ，会同步清空选中状态并广播事件。
- **添加新站点**：输入域名或完整网址 → 校验并规范化（自动补全 `https://`，拒绝带账号密码、查询参数或 hash 的地址）→ 请求目标站点的 `/api/get-website-config` 接口验证 → 保存名称、Logo、描述到站点列表。
- **Logo 容错**：Logo 加载失败时自动回退到该站点的 `favicon.ico`。
- **验证失败提示**：站点无响应、缺少名称、返回格式不正确等情况会在表单附近显示对应错误信息。

### 首次连接向导模式

仅显示「OJ 地址」输入框与「验证地址」按钮，验证通过后以卡片形式展示已验证站点的 Logo、名称、地址和「已验证」标签，然后进入下一步。

### 多 OJ 切换与数据隔离

- 站点列表与选中 OJ 分别存储在 `hoj:ojList` 与 `hoj:selectedOj`。
- 切换 OJ 时：先把原 OJ 的 `token` / `userInfo` 会话存入其 profile；若目标 OJ 不同，则清理临时应用状态（`storage.clear()`）；再激活目标 OJ 的 profile（把该 OJ 的登录态写回全局键），最后跳转首页。
- 所有 OJ 专属设置统一存放在 `hoj:oj-profiles` 这一个 JSON 文档中，按站点 origin 分 profile，字段包括：`difficultyConfig`、`smartHojConfig`、`editorSettings`、`notifications`、`discussionQuickJump`、`discussionCopyMarkdown`、`pageRepair`、`ojSpecialFeatures`、`problemTools`、`localData`、`token`、`userInfo`。
- **旧数据自动迁移**：启动时把历史版本分散保存的 `hoj:difficulty-config:*`、`hoj:smart-hoj-style:*`、`hoj:editor-settings:*` 以及其它 OJ 相关缓存合并进对应 profile；全局键（选中 OJ、站点列表、主题偏好、语言、token、userInfo 等）保留不动。



## 三、题目难度（DifficultySettings）

位于「OJ 实例」标签页内，用于设置题目难度的显示方式与颜色，**按当前 OJ 保存**。

### 四种难度预设

| 预设 | 说明 |
|  |  |
| **内置难度** | 简单 / 中等 / 困难，沿用 HOJ 内置配置（绿 / 蓝 / 红） |
| **经典难度** | 入门、普及-、普及/提高-、普及+/提高、提高+/省选-、省选/NOI-，使用红、橙、黄、绿、蓝、紫六种颜色 |
| **1–10 全蓝** | 等级名称为 1–10，全部使用蓝色 |
| **自定义** | 自定义等级名称与颜色 |

难度等级按表格顺序映射为 0、1、2……，供题目列表/详情等位置取用。

### 自定义等级

- 最多支持 **20 个等级**，可添加、删除。
- 每级包含：等级名称（≤24 字符）、颜色名称（≤12 字符，可选）、颜色（取色器 + `#RRGGBB` 手动输入，自动显示对应 RGB 值）。
- **导入 / 导出 JSON**：导出文件名 `oj-difficulty-config.json`，内容为 `{ version, mode, levels: [{ value, name, colorName, color, rgb }] }`；导入时兼容 `levels` / `customLevels` 两种数组键，并自动校验（必须为数组、至少一项、名称必填、颜色格式、最多 20 级）。



## 四、OJ 特殊功能（OjSpecialFeatureSettings）

同样位于「OJ 实例」标签页内，用于启用或关闭当前 OJ 提供的附加功能。分组以兼容标识 **`Zzzsh`** 命名（读取路径为 `ojSpecialFeatures.Zzzsh.<key>`），顶部提供「全选」复选框（支持半选状态）。

共 14 个功能开关：

| 功能键 | 名称 | 作用 |
|  |  |  |
| `cfSession` | cfSession 测评 | 题目页提供 CF 会话相关的测评入口 |
| `problemFavorite` | 题目收藏 | 题目页/导航栏显示收藏相关入口 |
| `aiGuide` | AI 引导 | 解锁题目并生成逐步 AI 引导，含思路解析与伪代码，受每日额度限制 |
| `aiDebug` | AI 调试 | 题目页提供 AI 调试入口 |
| `badgeDisplay` | 积分系统 | 成长徽章、等级与 XP 体系；同时联动通知页的「积分增长通知」 |
| `publicTrainingLeaderboard` | 公开训练榜单 | 公开训练榜单位 |
| `mentionMe` | @我的 | 消息与导航栏的 @ 提醒入口 |
| `submissionPageJump` | 评测分页修复 | 评测记录分页的跳转修复 |
| `attemptedProblems` | 已尝试题目 | 标记/展示已尝试过的题目 |
| `oiCompetition` | 年级竞赛 | 导航栏/路由中的年级竞赛入口 |
| `algorithmLearning` | 算法学习 | Wiki/算法学习入口 |
| `algorithmVisualization` | 算法可视化 | 算��可视化入口（与算法学习同时启用时自动折叠） |
| `networkClipboard` | 网络剪贴板 | 通过取件码分享代码和文件，内容到期自动失效 |
| `zzzshUiDesign` | Zzzsh 特色 UI 设计 | Zzzsh OJ 自 2024 年起存在的特色 UI 布局与细节修改 |

任意开关变更后会派发 `hoj-oj-special-features-changed` 事件，导航栏、题目页、消息页等监听方会即时刷新状态，无需刷新页面。



## 五、外观主题（ThemeSettings）

### 三种主题模式

- **浅色 / 深色**：全局偏好保存在 `hoj:theme-preference`，通过 `data-theme` 属性切换；监听 `storage` 事件，多标签页之间自动同步。
- **Smart HOJ**：需先选择 OJ，按 OJ 独立保存；启用后强制使用浅色主题（`data-theme = light`）。

### Smart HOJ 子设置（SmartHojSettings）

**1）基础效果（13 个开关）**

| 选项 | 说明 |
|  |  |
| 隐藏「体验新版」按钮 | 控制导航栏新版入口显隐 |
| 更好的滚动条 | 自定义滚动条样式 |
| 更好的 IDE | 代码编辑器视觉优化 |
| 更好的 404 页面 | 404 页面样式优化 |
| 易于记忆的字体（实验性） | 全站使用 Sans Forgetica 字体 |
| 下划线动画 | 链接下划线动画 |
| 平滑滚动 | `scroll-behavior: smooth` |
| 平滑的页面过渡 | 页面切换过渡动画 |
| 使用 GPU 加速渲染 | 卡片表面 `translate3d` 加速 |
| 平滑圆角（实验性，性能开销较高） | `corner-shape: squircle` |
| 液态玻璃 UI | 卡片/对话框液态玻璃质感（与高性能模式互斥） |
| 高性能模式 | 关闭背景模糊，使用高不透明表面 |
| 显示版本标识 | 页面右下角版本标识 |

**2）内置主题与背景**

- **内置风格**：Default / Classic / Material / Skeuomorphism。
- **内置背景**：Custom、Classic、BigSur、Monterey、Ventura、Sonoma、Sequoia、Tahoe、GoldenGate、Twilight、Sunset，以及 **Mojave / Catalina 动态壁纸**（按一天中的时间自动切换对应时分的壁纸，并由定时器持续刷新）。
- **背景图片来源**：Source 1–4。其中 Source 4 仅支持 BigSur/Monterey/Ventura/Sonoma/Sequoia/Tahoe 六个背景；动态壁纸仅支持 Source 1 / 2，不满足组合时会自动回落为 Custom。
- **自定义背景 URL**：填写 `http(s)://` 或 `/` 开头的图片地址（最长 1000 字符），留空则使用所选内置背景。

**3）颜色与尺寸微调（4 组 24 项）**

| 分组 | 可调项 |
|  |  |
| 卡片与列表 | 卡片背景颜色、卡片亚克力模糊半径、卡片圆角、列表背景、列表绿色背景、列表悬停背景 |
| 代码与输入区域 | 代码块背景、代码块圆角、输入框背景、输入框圆角 |
| 按钮、标签与提示框 | 按钮背景 / 悬停 / 按下背景、按钮圆角、标签圆角、提示框背景、提示框圆角、评测详情色块圆角 |
| 文字与选区 | 深色文字、禁用文字、浅色文字、蓝色文字、链接颜色、选中文字背景色 |

每项留空（`Default`）时按当前内置风格从主题 CSS 中自动推算默认值；颜色项使用带透明度的取色器。样式以运行时注入 `<style>` 的方式生效，并通过 MutationObserver 给动态插入的 `.smart-hoj-scoped` 节点打上主题标记。



## 六、题目工具（ProblemToolsSettings）

包含三张独立卡片：

### 1）Competitive Companion（CPH）集成

- **导入到 CPH**：启用后题目页出现「导入到 CPH」按钮，把当前题目的样例（输入/输出，自动解码 HTML 实体并规整空白）发送到本机运行的 Competitive Programming Helper。
- **CPH 监听端口**：1–65535，默认 `27121`；连接失败时提示检查 CPH 运行状态与浏览器本地访问权限。
- **使用原站题目链接**：Codeforces / Gym 题目导入时使用 `codeforces.com` 原站链接，关闭后使用当前 HOJ 题目链接。
- **复制 Markdown**：在题目描述、输入、输出、提示标题旁显示 Markdown 复制按钮。

### 2）选择语言

- **允许不可用语言**：允许选择或提交语言列表中标注为当前题目不可用的语言。
- **更好的主题库语言选择**：悬停展开的级联菜单选择语言，当前题目不可用的语言会被禁用。
- **更好的 CF 语言选择**：远程 Codeforces 题目使用相同的悬停级联选择器。

### 3）在线评测

- **一键自动评测**：在代码编辑器的「运行自测」旁显示橙色按钮，使用当前代码依次运行题目全部样例，并在运行结果中查看每个样例的结果。
- **展开模式**：`firstFailed`（第一个错误的，默认）/ `always`（全部）/ `never`（均不）/ `failed`（所有错误的）/ `first`（第一个）。



## 七、编辑器（EditorSettings）

包含三张独立卡片：

### 1）Monaco 代码编辑器

顶部固定显示性能警告「Monaco 编辑器比较占资源，使用时可能会很卡」。

| 设置项 | 取值 | 说明 |
|  |  |  |
| 提交代码编辑 | Monaco / CodeMirror | 提交页编辑器；切换 Monaco 时保留语言、主题、字体大小、缩进、文件上传与提交流程 |
| 云剪贴板输入 | Monaco / CodeMirror | 云剪贴板输入框使用的编辑器 |
| 评测代码只读查看 | Monaco / 语法高亮 | 提交详情页以 Monaco 只读方式查看代码 |

### 2）新 Markdown 规则

- **Element Markdown**：启用后题目、讨论等全站 Markdown 内容统一使用「Markdown 指令渲染 Element UI 组件」的渲染器，并附「语法指南」跳转按钮（`/element-markdown-guide`）。
- **Element Markdown 安全模式**：默认开启——禁用表单类组件、不执行 `vue-op` 中的任意 JavaScript；关闭后仅建议用于可信 Markdown（原本关闭 `avoidXss` 的页面不受此设置影响）。
- 启用 Element Markdown 时，Vditor 暂不可用。

### 3）Vditor Markdown 编辑器

用于题目描述、讨论、公告等 Markdown 编辑，支持即时预览、所见即所得与分屏模式。

- **启用 Vditor**：启用后取代 Mavon 编辑器（Element Markdown 启用时禁用）。
- **图片上传**：允许有权限的网站管理员和团队管理员在 Vditor 中上传图片。
- **文件上传**：允许上传 PDF、ZIP、TXT 和 Markdown 文件。
- **上传方式**：以网站管理员或团队管理员身份上传。
- **团队编号**：选择团队管理员时，填写其有权限管理的团队编号。



## 八、通知（NotificationSettings）

包含两张独立卡片：

### 1）通知选项

| 设置项 | 说明 |
|  |  |
| 题目结果通知 | 提交后保存评测 ID，页面处于活跃状态时轮询结果；AC 弹出成功通知与祝贺，其他结果弹出错误通知，均附题号与评测详情链接 |
| 积分增长通知 | 积分系统（`badgeDisplay`）启用时可见：AC 后提示新徽章、等级提升、首 AC 或每日题目获得的 XP |
| 隐藏消息通知 | 关闭定期弹出的未读消息提示；导航栏的未读消息入口与数量仍保留 |
| 消息通知频率 | 30 秒 / 1 分钟 / 3 分钟 / 5 分钟 / 10 分钟 / 自定义（1–86400 秒）；隐藏消息通知时不可用 |

### 2）系统通知

- **通知到系统**：申请浏览器 Notification 权限，把通知显示为系统通知；启用后评测结果不再弹出 Element 通知。浏览器不支持、权限被拒绝或申请失败时自动关闭该选项并显示对应错误。
- **保持活跃**：系统通知启用时，即使页面在后台也继续轮询评测结果。

### 底层机制（评测通知队列）

- 每个 OJ 拥有独立的评测通知队列，条目包含 `submitId`、题号、详情链接、创建时间等，最多保留最近 100 条。
- 多标签页可能同时轮询到同一结果，队列通过 **Web Locks**（不支持时回退到 localStorage 短租约）原子认领，保证一次结果只弹一次通知。
- 重新评测（rejudge）会重新入队并标记 `cycleId` / `awaitingResult`，旧轮次的通知会被抑制。



## 九、讨论显示（DiscussionSettings）

- **快速跳转**：启用后讨论和 Wiki 详情页在右侧显示 h1–h6 标题目录，点击标题快速跳转；团队讨论同样适用（旧版全局开关会自动迁移为按 OJ 保存）。
- **复制讨论内容**：启用后可一键复制讨论的 Markdown 源文（设置项下方保留额外分割线）。



## 十、页面修复与实用性（PageRepairSettings）

包含两张独立卡片：

### 1）外观修复

- **导航栏自适应布局**（默认启用）：根据导航栏实际可用宽度自动适配布局，可选三种模式：
  - **移动端**：宽度不足时切换到移动布局；
  - **自适应**：宽度不足时折叠，恢复空间后自动展开；
  - **折叠**：桌面端始终折叠，移动端仍使用移动布局。

### 2）实用性修复

- **其他页面分页器支持跳转页码**：在题目、训练、排名、消息、讨论等分页器中显示页码跳转输入框。
- **默认显示标签**：开启后题目列表、题目详情及训练题目列表默认展开标签。



## 十一、配置导入 / 导出（ConfigurationTransfer）

入口为配置页右上角的「配置导入 / 导出」按钮，仅导入/导出**当前 OJ** 的设置（导出 JSON 不写入 OJ 标识，OJ 名称仅用于文件名）。

- **导入**
  - 选择 JSON 配置文件，或点击「使用默认配置」载入出厂默认值。
  - 以树形结构勾选要导入的项目，分组包括：外观主题（含 Smart HOJ 子树）、题目工具、编辑器、通知、讨论页、页面修复与实用性（含题目难度与 OJ 特殊功能）。
  - 导入前进行版本比对，版本不一致时显示警告。
  - 兼容旧版导出格式（`global` + `profiles` 结构）自动转换。
  - 只导入与当前值类型兼容且通过校验的项，格式不符或不支持的项目自动跳过，并提示「已导入 N 项」。
  - 导入成功后约 650ms 自动刷新页面使设置生效。
- **导出**
  - 在导出树中勾选需要导出的项目，点击「下载 JSON」。
  - 文件名为 `smarthojvue_setting_<OJ域名>.json`，内容为 `{ format: 'smarthojvue-settings', version, settings }`。



## 十二、技术实现要点

- **存储**：OJ 专属设置统一收敛到 `hoj:oj-profiles` 单一 JSON（按 origin 分 profile）；全局键包括 `hoj:selectedOj`、`hoj:ojList`、`hoj:theme-preference`、`hoj:vue-frontend-version`、`Web_Language`、`token`、`userInfo`；首次启动自动迁移历史分散键。
- **事件驱动**：各设置模块保存后派发独立事件（如 `hoj-oj-special-features-changed`、`hoj-editor-settings-changed`、`hoj-notification-settings-changed`、`hoj-smart-hoj-styles-changed`、`hoj-theme-change`、`hoj:discussion-quick-jump-changed`、`hoj:discussion-copy-markdown-changed`），页面各监听方实时响应。
- **校验与容错**：所有配置在保存前经规范化函数校验（端口范围、颜色格式、枚举值、数组上限等），非法值回落默认；错误信息就近显示，toast 统一使用 `myMessage`。
- **多语言**：所有标题、介绍、设置名、错误与提示均走 `m.*` i18n，覆盖 `en-US`、`zh-CN`、`zh-TW`、`ja-JP`、`ko-KR`。
- **可访问性**：开关、单选、选择器均带 `aria-label`，设置项单列布局便于键盘与屏幕阅读器操作。
- **版本**：前端版本号保存于 `hoj:vue-frontend-version`（当前为 `2026-12-29`），导入时用于版本一致性提示。

## 完全胜利

|项目|美化|功能提升|对新版的适配|
|-|-|-|-|
|Smart HOJ|完美|无|完美|
|Smart HOJ Vue|一般|差劲|无|
|Better HOJ 27|一般|一般|差劲|
|Next Smart HOJ Vue|完美|完美|好|
|原版前端|一般|好|一般|