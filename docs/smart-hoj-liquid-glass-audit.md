# Smart HOJ 液态玻璃逐行复现核对

## 对照范围与文件位置

对照用户附件 `Smart HOJ 27 Beta 4.6.css` 中 `liquidglass(pseudo=true, forced=false)`（附件原文件 `/tmp/arena-coding-uploads/Smart HOJ 27 Beta 4.6.css`，第 317–356 行），核对伪元素分支和 `pseudo=false` 分支。下表逐项核对该函数中的声明和条件；没有保留未实现项。

Vue 实现：

- `src/common/smartHoj.js:368–384`：生成液态玻璃 pseudo / non-pseudo CSS。
- `src/common/smartHoj.js:285–288`：液态玻璃启用时，普通的 `CardBackground` 自定义色不再覆盖卡片的液态玻璃伪元素；其它背景目标仍保留该颜色设置。
- `src/common/smartHoj.js:319–322`：GPU 开关及高性能模式的覆盖规则；移除了另一套重复设置玻璃卡片背景/滤镜的 `LiquidGlassUI` 规则。
- `src/common/smartHoj.js:430–442`：使用与编译主题相同的卡片选择器顺序；仅在 `LiquidGlassUI && !HighPerformanceMode` 时启用液态玻璃，并把 `GPURendering` 传入 helper。
- `src/common/smartHoj.js:304, 397–403` 与 `src/common/smartHojThemes.js`：自定义圆角、平滑圆角和各内置主题的伪元素圆角。

## `pseudo=true`：逐项核对

| 附件源代码 | Vue 实现 | 结果 |
|---|---|---|
| `if pseudo` | `smartHoj.js:373–381` | 已实现；启用液态玻璃时走此分支。 |
| 普通元素 `background: none !important` | `smartHoj.js:379` | 已实现；普通卡片本身不画玻璃颜色。 |
| 五层 `box-shadow` | `smartHoj.js:370, 379` | 已实现；颜色、顺序和 inset 参数与附件一致，阴影施加在普通卡片层。 |
| `@layer & { position: relative }` | `smartHoj.js:377` | 已实现；普通卡片只用相对定位锚定伪元素。没有把普通卡片设为 `position:absolute`，也没有增加 `isolation`。 |
| `&::before` | `smartHoj.js:380` | 已实现；玻璃填充层只由 `::before` 绘制。 |
| `transform translate3d(...) if GPURendering` | `smartHoj.js:378, 380` | 已实现；只在 GPU 开启时给伪元素加 transform，关闭时不生成；额外覆盖见 `smartHoj.js:319`。 |
| `background LG-CardBackground` | `smartHoj.js:371, 380, 432` | 已实现；玻璃色 `#FFFFFF2A` 只写到伪元素。卡片背景自定义色不会再额外压到这些卡片伪元素上。 |
| `if forced: background ... !important` | `smartHoj.js:372, 380, 436` | 已实现；helper 保留 forced 条件，卡片默认调用 `forced=false`，与附件函数默认行为一致。 |
| `backdrop-filter blur(10px) saturate(1.35) !important` | `smartHoj.js:380` | 已实现；仅在伪元素上。普通卡片层没有 Liquid Glass 的背景色或 `backdrop-filter`。 |
| `content ""` | `smartHoj.js:380` | 已实现。 |
| `border-radius @border-radius if @border-radius` | 编译主题为各内置样式提供伪元素半径；Default / Skeuomorphism 为 15px、Classic 为 10px、Material 为 6px。自定义值由 `smartHoj.js:304` 覆盖，平滑圆角由 `smartHoj.js:397–403` 同步 | 已实现。 |
| `position absolute` | `smartHoj.js:380` | 已实现，且只在 `::before` 上。 |
| `pointer-events none` | `smartHoj.js:380` | 已实现，伪元素不拦截卡片交互。 |
| `z-index -1` | `smartHoj.js:380` | 已实现，伪元素绘制在卡片内容后。 |
| `top/left/right/bottom 0` | `smartHoj.js:380` | 已实现，伪元素覆盖完整卡片表面。 |

**关键层叠约束：** 在此分支中，卡片层只负责透明底色、原生阴影和 `@layer` 内的 `position:relative`；颜色、模糊和饱和度只在 `::before`。`position:absolute` 只用于伪元素。应用层不再给卡片和伪元素各加一套玻璃颜色／滤镜。

## `pseudo=false`：逐项核对

| 附件源代码 | Vue 实现 | 结果 |
|---|---|---|
| GPU 开启时在 `@layer` 给普通元素 `transform: translateZ(0)` | `smartHoj.js:383` | 已实现。 |
| 普通元素背景色及 `forced` 条件 | `smartHoj.js:371–372, 384` | 已实现；本分支由普通元素绘制背景，不把它设为 absolute。 |
| 普通元素 `backdrop-filter blur(10px) saturate(1.35) !important` | `smartHoj.js:384` | 已实现，仅属于 `pseudo=false` 分支。 |
| 五层阴影 | `smartHoj.js:370, 384` | 已实现。 |

## 同一请求的界面修改

- 特性开关名称已改为 **“评测分页修复”**，位于 `src/common/ojSpecialFeatures.js:16` 的 `Zzzsh` 特性组。评测列表启用后不渲染数字 `pager`，即使 API 总页数为 0 仍显示跳转输入框；详细实现见 `src/components/oj/common/Pagination.vue:70–87`。
- 配置页根节点已合并为一个 `el-card`，不再有额外的 `<main>`：`src/components/oj/common/ConfigurationPanel.vue:2–6, 101`。合并后的页面间距样式位于该文件 `143–156, 184–190`；深色主题不再把根卡片错误地着成整页背景，见 `src/assets/theme.css:352–354`。

## 验证

- `NODE_OPTIONS=--openssl-legacy-provider npm run build`：成功。
- `git diff --check`：通过。
