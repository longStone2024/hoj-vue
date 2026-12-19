<template>
  <section class="editor-settings">
    <div class="editor-intro">
      <div>
        <h2>编辑器</h2>
        <p>按 OJ 分别保存。切换代码编辑器后，新打开的编辑页面会使用所选模块。</p>
      </div>
      <el-tag size="mini" type="info" class="oj-tag">{{ ojOrigin || '尚未选择 OJ' }}</el-tag>
    </div>

    <el-card shadow="never" class="module-card">
      <div slot="header" class="module-heading">
        <div><i class="el-icon-edit-outline"></i> <strong>Monaco 代码编辑器</strong></div>
        <el-tag size="mini" type="success">代码模块</el-tag>
      </div>
      <el-alert
        class="monaco-performance-alert el-alert--danger"
        type="error"
        :closable="false"
        show-icon
        title="Monaco 编辑器比较占资源，使用时可能会很卡。"
      ></el-alert>
      <div class="module-option">
        <div>
          <strong>提交代码编辑</strong>
          <p>在题目提交页用 Monaco 替代 CodeMirror，保留语言、主题、字体大小、缩进、文件上传与提交流程。</p>
        </div>
        <el-switch v-model="settings.submissionEditor" active-value="monaco" inactive-value="codemirror" :disabled="!ojOrigin"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option">
        <div>
          <strong>评测代码只读查看</strong>
          <p>在提交详情页以 Monaco 只读方式查看代码；关闭时沿用原有语法高亮展示。</p>
        </div>
        <el-switch v-model="settings.readOnlyEditor" active-value="monaco" inactive-value="highlight" :disabled="!ojOrigin"></el-switch>
      </div>
    </el-card>

    <el-card shadow="never" class="module-card">
      <div slot="header" class="module-heading">
        <div><i class="el-icon-document"></i> <strong>Vditor Markdown 编辑器</strong></div>
        <el-tag size="mini" type="warning">Markdown 模块</el-tag>
      </div>
      <div class="module-option">
        <div>
          <strong>启用 Vditor</strong>
          <p>用于题目描述、讨论、公告等 Markdown 编辑；支持即时预览、所见即所得与分屏模式。</p>
        </div>
        <el-switch v-model="settings.markdownEditor" active-value="vditor" inactive-value="mavon" :disabled="!ojOrigin"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option sub-option" :class="{ muted: settings.markdownEditor !== 'vditor' }">
        <div>
          <strong>LaTeX 数学公式</strong>
          <p>Vditor 模块启用时始终使用 KaTeX 渲染行内公式 `$...$` 与块级公式 `$$...$$`。</p>
        </div>
        <el-tag size="mini" :type="settings.markdownEditor === 'vditor' ? 'success' : 'info'">{{ settings.markdownEditor === 'vditor' ? '已启用' : '随 Vditor 启用' }}</el-tag>
      </div>
    </el-card>

    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
    <div class="settings-footer">
      <span><i class="el-icon-lock"></i> 编辑器设置只保存在当前浏览器。</span>
      <el-button size="mini" :disabled="!ojOrigin" @click="resetSettings">恢复默认</el-button>
    </div>
  </section>
</template>

<script>
import {
  DEFAULT_EDITOR_SETTINGS,
  getEditorSettings,
  saveEditorSettings
} from '@/common/editorSettings'

export default {
  name: 'EditorSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return {
      settings: getEditorSettings(this.ojOrigin),
      errorMessage: ''
    }
  },
  watch: {
    ojOrigin() {
      this.settings = getEditorSettings(this.ojOrigin)
      this.errorMessage = ''
    },
    settings: {
      deep: true,
      handler() {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try {
          saveEditorSettings(this.ojOrigin, this.settings)
        } catch (error) {
          this.errorMessage = error.message || '编辑器设置保存失败'
        }
      }
    }
  },
  methods: {
    resetSettings() {
      this.settings = JSON.parse(JSON.stringify(DEFAULT_EDITOR_SETTINGS))
      this.$message.success('编辑器设置已恢复默认')
    }
  }
}
</script>

<style scoped>
.editor-settings { color: #344256; }
.editor-intro { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.editor-intro h2 { margin: 0 0 5px; font-size: 17px; }
.editor-intro p { margin: 0; color: #7e8a99; font-size: 12px; line-height: 1.55; }
.oj-tag { max-width: 44%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.module-card { margin-bottom: 14px; border-color: #e8edf3; border-radius: 12px; }
.monaco-performance-alert { margin-bottom: 14px; }
.module-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.module-heading > div { display: flex; align-items: center; gap: 8px; color: #344256; font-size: 14px; }
.module-heading i { color: #478fc9; font-size: 17px; }
.module-option { display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.module-option strong { font-size: 13px; }
.module-option p { margin: 5px 0 0; color: #8491a1; font-size: 12px; line-height: 1.55; }
.module-option .el-switch { flex: 0 0 auto; }
.sub-option.muted { opacity: .55; }
.settings-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: #9aa4b1; font-size: 11px; }
.error-message { color: #e45656; font-size: 12px; }
@media (max-width: 600px) {
  .editor-intro { align-items: flex-start; }
  .module-option { align-items: flex-start; }
}
</style>
