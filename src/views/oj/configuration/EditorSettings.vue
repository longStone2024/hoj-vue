<template>
  <section class="editor-settings">
    <div class="editor-intro">
      <div>
        <h2>{{ $t('m.Editor_SettingsTitle') }}</h2>
        <p>{{ $t('m.Editor_SettingsDesc') }}</p>
      </div>
      <el-tag size="mini" type="info" class="oj-tag">{{ ojOrigin || $t('m.OJ_NotSelected') }}</el-tag>
    </div>

    <el-card shadow="never" class="module-card">
      <div slot="header" class="module-heading">
        <div><i class="el-icon-edit-outline"></i> <strong>{{ $t('m.Editor_MonacoTitle') }}</strong></div>
        <el-tag size="mini" type="success">{{ $t('m.Editor_CodeModule') }}</el-tag>
      </div>
      <el-alert
        class="monaco-performance-alert el-alert--danger"
        type="error"
        :closable="false"
        show-icon
        :title="$t('m.Editor_MonacoWarning')"
      ></el-alert>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Editor_SubmissionTitle') }}</strong>
          <p>{{ $t('m.Editor_SubmissionDesc') }}</p>
        </div>
        <el-switch v-model="settings.submissionEditor" active-value="monaco" inactive-value="codemirror" :disabled="!ojOrigin"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Editor_ReadOnlyTitle') }}</strong>
          <p>{{ $t('m.Editor_ReadOnlyDesc') }}</p>
        </div>
        <el-switch v-model="settings.readOnlyEditor" active-value="monaco" inactive-value="highlight" :disabled="!ojOrigin"></el-switch>
      </div>
    </el-card>

    <el-card shadow="never" class="module-card">
      <div slot="header" class="module-heading">
        <div><i class="el-icon-document"></i> <strong>{{ $t('m.Editor_VditorTitle') }}</strong></div>
        <el-tag size="mini" type="warning">{{ $t('m.Editor_MarkdownModule') }}</el-tag>
      </div>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Editor_EnableVditor') }}</strong>
          <p>{{ $t('m.Editor_VditorDesc') }}</p>
        </div>
        <el-switch v-model="settings.markdownEditor" active-value="vditor" inactive-value="mavon" :disabled="!ojOrigin"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option sub-option" :class="{ muted: settings.markdownEditor !== 'vditor' }">
        <div>
          <strong>{{ $t('m.Editor_ImageUploadTitle') }}</strong>
          <p>{{ $t('m.Editor_ImageUploadDesc') }}</p>
        </div>
        <el-switch v-model="settings.enableImageUpload" :disabled="!ojOrigin || settings.markdownEditor !== 'vditor'"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option sub-option" :class="{ muted: settings.markdownEditor !== 'vditor' }">
        <div>
          <strong>{{ $t('m.Editor_FileUploadTitle') }}</strong>
          <p>{{ $t('m.Editor_FileUploadDesc') }}</p>
        </div>
        <el-switch v-model="settings.enableFileUpload" :disabled="!ojOrigin || settings.markdownEditor !== 'vditor'"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option sub-option" :class="{ muted: settings.markdownEditor !== 'vditor' }">
        <div>
          <strong>{{ $t('m.Editor_UploadModeTitle') }}</strong>
          <p>{{ $t('m.Editor_UploadModeDesc') }}</p>
        </div>
        <el-select v-model="settings.uploadMode" class="upload-mode-select" :disabled="!ojOrigin || settings.markdownEditor !== 'vditor'">
          <el-option :label="$t('m.Editor_UploadModeAdmin')" value="admin"></el-option>
          <el-option :label="$t('m.Editor_UploadModeGroup')" value="group"></el-option>
        </el-select>
      </div>
      <div v-if="settings.uploadMode === 'group'" class="module-option sub-option group-id-option">
        <div>
          <strong>{{ $t('m.Editor_UploadGroupIdTitle') }}</strong>
          <p>{{ $t('m.Editor_UploadGroupIdDesc') }}</p>
        </div>
        <el-input v-model.trim="settings.uploadGroupId" type="number" min="1" step="1" class="group-id-input" :disabled="!ojOrigin || settings.markdownEditor !== 'vditor'" :placeholder="$t('m.Editor_UploadGroupIdPlaceholder')"></el-input>
      </div>
    </el-card>

    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
    <div class="settings-footer">
      <span><i class="el-icon-lock"></i> {{ $t('m.Editor_LocalOnly') }}</span>
      <el-button size="mini" :disabled="!ojOrigin" @click="resetSettings">{{ $t('m.Restore_Default') }}</el-button>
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
          this.errorMessage = error.message ? this.translateSettingsError(error) : this.$t('m.Editor_SaveFailed')
        }
      }
    }
  },
  methods: {
    translateSettingsError(error) {
      const key = error && error.message
      return key && key.startsWith('m.') ? this.$t(key) : this.$t('m.Editor_SaveFailed')
    },
    resetSettings() {
      this.settings = JSON.parse(JSON.stringify(DEFAULT_EDITOR_SETTINGS))
      this.$message.success(this.$t('m.Editor_Restored'))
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
.upload-mode-select { width: 190px; flex: 0 0 auto; }
.group-id-input { width: 190px; flex: 0 0 auto; }
.sub-option.muted { opacity: .55; }
.settings-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: #9aa4b1; font-size: 11px; }
.error-message { color: #e45656; font-size: 12px; }
@media (max-width: 600px) {
  .editor-intro { align-items: flex-start; }
  .module-option { align-items: flex-start; }
}
</style>
