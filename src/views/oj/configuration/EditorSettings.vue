<template>
  <section class="editor-settings">
    <el-card shadow="never" class="module-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-edit-outline"></i>
        <div><strong>{{ $t('m.Editor_MonacoTitle') }}</strong><p>{{ $t('m.Editor_MonacoDescription') }}</p></div>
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
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Editor_ClipboardTitle') }}</strong>
        </div>
        <el-switch v-model="settings.clipboardEditor" active-value="monaco" inactive-value="codemirror" :disabled="!ojOrigin"></el-switch>
      </div>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Editor_ReadOnlyTitle') }}</strong>
          <p>{{ $t('m.Editor_ReadOnlyDesc') }}</p>
        </div>
        <el-switch v-model="settings.readOnlyEditor" active-value="monaco" inactive-value="highlight" :disabled="!ojOrigin"></el-switch>
      </div>
    </el-card>

    <el-card shadow="never" class="module-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-magic-stick"></i>
        <div><strong>{{ $t('m.Editor_NewMarkdownRulesTitle') }}</strong><p>{{ $t('m.Editor_NewMarkdownRulesDesc') }}</p></div>
      </div>
      <div class="module-option">
        <div>
          <strong>
            {{ $t('m.Editor_ElementMarkdownTitle') }}
            <button
              type="button"
              class="element-markdown-info-button"
              :aria-label="$t('m.Editor_ElementMarkdownGuideTitle')"
              :title="$t('m.Editor_ElementMarkdownGuideTitle')"
              @click.stop="$router.push('/element-markdown-guide')"
            ><i class="header-icon el-icon-info"></i></button>
          </strong>
          <p>{{ $t('m.Editor_ElementMarkdownDesc') }}</p>
        </div>
        <el-switch
          v-model="settings.markdownEditor"
          active-value="element"
          inactive-value="mavon"
          :disabled="!ojOrigin"
          :aria-label="$t('m.Editor_ElementMarkdownTitle')"
        ></el-switch>
      </div>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Editor_ElementMarkdownSafeModeTitle') }}</strong>
          <p>{{ $t('m.Editor_ElementMarkdownSafeModeDesc') }}</p>
        </div>
        <el-switch
          v-model="settings.elementMarkdownSafeMode"
          :disabled="!ojOrigin"
          :aria-label="$t('m.Editor_ElementMarkdownSafeModeTitle')"
        ></el-switch>
      </div>
    </el-card>
    <el-card shadow="never" class="module-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-document"></i>
        <div><strong>{{ $t('m.Editor_VditorTitle') }}</strong><p>{{ $t('m.Editor_VditorDesc') }}</p></div>
      </div>
      <div class="module-option" :class="{ muted: settings.markdownEditor === 'element' }">
        <div>
          <strong>{{ $t('m.Editor_EnableVditor') }}</strong>
          <p>{{ settings.markdownEditor === 'element' ? $t('m.Editor_VditorUnavailable') : $t('m.Editor_VditorDesc') }}</p>
        </div>
        <el-switch v-model="settings.markdownEditor" active-value="vditor" inactive-value="mavon" :disabled="!ojOrigin || settings.markdownEditor === 'element'" :aria-label="$t('m.Editor_EnableVditor')"></el-switch>
      </div>
      <div class="module-option sub-option" :class="{ muted: settings.markdownEditor !== 'vditor' }">
        <div>
          <strong>{{ $t('m.Editor_ImageUploadTitle') }}</strong>
          <p>{{ $t('m.Editor_ImageUploadDesc') }}</p>
        </div>
        <el-switch v-model="settings.enableImageUpload" :disabled="!ojOrigin || settings.markdownEditor !== 'vditor'"></el-switch>
      </div>
      <div class="module-option sub-option" :class="{ muted: settings.markdownEditor !== 'vditor' }">
        <div>
          <strong>{{ $t('m.Editor_FileUploadTitle') }}</strong>
          <p>{{ $t('m.Editor_FileUploadDesc') }}</p>
        </div>
        <el-switch v-model="settings.enableFileUpload" :disabled="!ojOrigin || settings.markdownEditor !== 'vditor'"></el-switch>
      </div>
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
  </section>
</template>

<script>
import {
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
    }
  }
}
</script>

<style scoped>
.editor-settings { color: #344256; }
.module-card { margin-bottom: 14px; border-color: #e8edf3; border-radius: 12px; }
.element-markdown-info-button { display: inline-flex; align-items: center; justify-content: center; margin-left: 5px; padding: 0; border: 0; color: #409eff; background: transparent; cursor: pointer; vertical-align: middle; }
.element-markdown-info-button:focus-visible { outline: 2px solid #409eff; outline-offset: 2px; border-radius: 3px; }
.monaco-performance-alert { margin-bottom: 14px; }
.module-option { display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.module-option strong { font-size: 13px; }
.module-option p { margin: 5px 0 0; color: #8491a1; font-size: 12px; line-height: 1.55; }
.module-option .el-switch { flex: 0 0 auto; }
.upload-mode-select { width: 190px; flex: 0 0 auto; }
.group-id-input { width: 190px; flex: 0 0 auto; }
.sub-option.muted { opacity: .55; }
.error-message { color: #e45656; font-size: 12px; }
@media (max-width: 600px) {
  .module-option { align-items: flex-start; }
}
</style>
