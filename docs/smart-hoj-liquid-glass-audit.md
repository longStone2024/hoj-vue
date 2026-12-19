# Smart HOJ 液态玻璃审计（已被替代）

本文件的先前审计漏掉了编译主题中的 `.el-dialog` 静态规则以及附件 CSS 第 1041–1044 行的实际 `acrylic(..., false)` 调用，结论不完整，请勿再作为实现依据。

请改看完整规则审计：[`smart-hoj-complete-style-rule-mapping.md`](./smart-hoj-complete-style-rule-mapping.md)。旧的 `.el-dialog` 单点审计已不足以代表完整附件 CSS 的映射与运行时覆盖状态。
