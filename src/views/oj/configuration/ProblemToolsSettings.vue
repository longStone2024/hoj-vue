<template>
  <section class="problem-tools-settings" aria-labelledby="problem-tools-title">
    <div class="settings-intro">
      <div>
        <h2 id="problem-tools-title">{{ $t('m.ProblemTools_Title') }}</h2>
        <p>{{ $t('m.ProblemTools_Description') }}</p>
      </div>
      <el-tag size="mini" type="info" class="oj-tag">{{ ojOrigin || $t('m.OJ_NotSelected') }}</el-tag>
    </div>

    <el-card shadow="never" class="tool-card">
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_CphImport') }}</strong>
          <p>{{ $t('m.ProblemTools_CphImportDesc') }}</p>
        </div>
        <el-switch v-model="config.cphEnabled"  :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :disabled="!ojOrigin" :aria-label="$t('m.ProblemTools_EnableCphAria')"></el-switch>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_CphPort') }}</strong>
          <p>{{ $t('m.ProblemTools_CphPortDesc') }}</p>
        </div>
        <el-input-number
          v-model="config.cphPort"
          :min="1"
          :max="65535"
          :step="1"
          :disabled="!ojOrigin"
          controls-position="right"
          :aria-label="$t('m.ProblemTools_CphPortAria')"
        ></el-input-number>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_RealLink') }}</strong>
          <p>{{ $t('m.ProblemTools_RealLinkDesc') }}</p>
        </div>
        <el-switch v-model="config.realCPHurl"  :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :disabled="!ojOrigin || !config.cphEnabled" :aria-label="$t('m.ProblemTools_RealLinkAria')"></el-switch>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_CopyMarkdown') }}</strong>
          <p>{{ $t('m.ProblemTools_CopyMarkdownDesc') }}</p>
        </div>
        <el-switch v-model="config.copyMarkdownEnabled"  :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :disabled="!ojOrigin" :aria-label="$t('m.ProblemTools_CopyMarkdownAria')"></el-switch>
      </div>
      <p class="connection-note"><i class="el-icon-info"></i> {{ $t('m.ProblemTools_CphNote') }}</p>
    </el-card>

    <el-card shadow="never" class="tool-card language-tool-card">
      <div slot="header" class="tool-card-heading">
        <div>
          <strong>{{ $t('m.ProblemTools_SelectLanguageTitle') }}</strong>
          <span>{{ $t('m.ProblemTools_SelectLanguageDesc') }}</span>
        </div>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_AllowUnavailableLanguages') }}</strong>
          <p>{{ $t('m.ProblemTools_AllowUnavailableLanguagesDesc') }}</p>
        </div>
        <el-switch v-model="config.allowUnavailableLanguages" :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :disabled="!ojOrigin" :aria-label="$t('m.ProblemTools_AllowUnavailableLanguages')"></el-switch>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_BetterThemeLanguageSelect') }}</strong>
          <p>{{ $t('m.ProblemTools_BetterThemeLanguageSelectDesc') }}</p>
        </div>
        <el-switch v-model="config.betterThemeLanguageSelect" :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :disabled="!ojOrigin" :aria-label="$t('m.ProblemTools_BetterThemeLanguageSelect')"></el-switch>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_BetterCfLanguageSelect') }}</strong>
          <p>{{ $t('m.ProblemTools_BetterCfLanguageSelectDesc') }}</p>
        </div>
        <el-switch v-model="config.betterCfLanguageSelect" :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :disabled="!ojOrigin" :aria-label="$t('m.ProblemTools_BetterCfLanguageSelect')"></el-switch>
      </div>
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
          this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.ProblemTools_SaveFailed')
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
.tool-card { margin-bottom: 14px; border-color: #e8edf3; border-radius: 12px; }
.tool-card-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.tool-card-heading > div { display: flex; flex-direction: column; gap: 5px; }
.tool-card-heading strong, .option-row strong { color: #344256; font-size: 13px; }
.tool-card-heading span, .option-row p { color: #8491a1; font-size: 11px; line-height: 1.55; }
.option-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 13px 0; border-bottom: 1px solid #f0f2f5; }
.option-row p { margin: 5px 0 0; }
.option-row .el-input-number { flex: 0 0 160px; }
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
