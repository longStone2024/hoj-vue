<template>
  <section class="problem-tools-settings" aria-labelledby="problem-tools-title">
    <div class="settings-intro">
      <div>
        <h2 id="problem-tools-title">题目工具</h2>
        <p>工具选项按 OJ 实例分别保存；启用导入后，可在提供样例的题目详情页发送到本机 CPH。</p>
      </div>
      <el-tag size="mini" type="info" class="oj-tag">{{ ojOrigin || '尚未选择 OJ' }}</el-tag>
    </div>

    <el-card shadow="never" class="tool-card">
      <div class="option-row">
        <div>
          <strong>导入到CPH</strong>
          <p>发送题目样例到 Competitive Programming Helper。</p>
        </div>
        <el-switch v-model="config.cphEnabled" active-text="启用" inactive-text="关闭" :disabled="!ojOrigin" aria-label="启用导入到CPH"></el-switch>
      </div>
      <div class="option-row">
        <div>
          <strong>导入真题号</strong>
          <p>Codeforces / Gym 题目使用对应的原站链接；关闭后使用当前 HOJ 题目链接。</p>
        </div>
        <el-switch v-model="config.realCPHurl" active-text="启用" inactive-text="关闭" :disabled="!ojOrigin || !config.cphEnabled" aria-label="导入时使用真题号链接"></el-switch>
      </div>
      <div class="option-row">
        <div>
          <strong>复制 Markdown</strong>
          <p>在题目描述、输入、输出和提示标题旁显示 Markdown 复制按钮。</p>
        </div>
        <el-switch v-model="config.copyMarkdownEnabled" active-text="启用" inactive-text="关闭" :disabled="!ojOrigin" aria-label="启用复制Markdown"></el-switch>
      </div>
      <p class="connection-note"><i class="el-icon-info"></i> CPH 需在本机运行并监听端口 27121。此设置仅在本浏览器保存，不会上传至 OJ。</p>
    </el-card>

    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
  </section>
</template>

<script>
import {
  getProblemToolsConfig,
  saveProblemToolsConfig
} from '@/common/problemTools'

export default {
  name: 'ProblemToolsSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return {
      config: getProblemToolsConfig(this.ojOrigin),
      errorMessage: ''
    }
  },
  watch: {
    ojOrigin() {
      this.config = getProblemToolsConfig(this.ojOrigin)
      this.errorMessage = ''
    },
    config: {
      deep: true,
      handler(config) {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try {
          saveProblemToolsConfig(this.ojOrigin, config)
        } catch (error) {
          this.errorMessage = error.message || '题目工具配置保存失败'
        }
      }
    }
  }
}
</script>

<style scoped>
.problem-tools-settings { color: #344256; }
.settings-intro { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.settings-intro h2 { margin: 0 0 5px; font-size: 17px; }
.settings-intro p { margin: 0; color: #7e8a99; font-size: 12px; line-height: 1.6; }
.oj-tag { max-width: 44%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tool-card { border-color: #e8edf3; border-radius: 12px; }
.tool-card-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.tool-card-heading > div { display: flex; flex-direction: column; gap: 5px; }
.tool-card-heading strong, .option-row strong { color: #344256; font-size: 13px; }
.tool-card-heading span, .option-row p { color: #8491a1; font-size: 11px; line-height: 1.55; }
.option-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 13px 0; border-bottom: 1px solid #f0f2f5; }
.option-row p { margin: 5px 0 0; }
.connection-note { margin: 12px 0 0; color: #8b96a5; font-size: 11px; line-height: 1.6; }
.connection-note i { margin-right: 4px; }
.error-message { margin: 10px 0; color: #e45656; font-size: 12px; }
.error-message i { margin-right: 4px; }
@media (max-width: 620px) {
  .settings-intro { align-items: flex-start; }
  .settings-intro p { max-width: 245px; }
  .tool-card-heading, .option-row { align-items: flex-start; }
}
</style>
