# Smart HOJ 液态玻璃逐行审计（已由完整规则映射取代）

本文早先仅围绕 `.el-dialog`，不足以满足完整 CSS 审计要求；其中关于“其它伪元素调用没有 runtime mapping”的旧判断也已被后续代码更新。请勿将本文作为当前完整审计结论。

当前主文档是 [`smart-hoj-complete-style-rule-mapping.md`](./smart-hoj-complete-style-rule-mapping.md)：它按附件源码行逐项记录 selector 规则、源内容、编译映射、组件旧 scope 风险，并另外列出 `pseudo=true` 与 `pseudo=false` acrylic 调用点及运行时覆盖状态。
