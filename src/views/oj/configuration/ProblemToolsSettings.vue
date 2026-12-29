<template>
  <section class="problem-tools-settings">
    <el-card shadow="never" class="tool-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-connection"></i>
        <div><strong>{{ $t('m.ProblemTools_IntegrationCardTitle') }}</strong><p>{{ $t('m.ProblemTools_IntegrationCardDesc') }}</p></div>
      </div>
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
    </el-card>

    <el-card shadow="never" class="tool-card language-tool-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-cpu"></i>
        <div><strong>{{ $t('m.ProblemTools_SelectLanguageTitle') }}</strong><p>{{ $t('m.ProblemTools_SelectLanguageDesc') }}</p></div>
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

    <el-card shadow="never" class="tool-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-monitor"></i>
        <div><strong>{{ $t('m.ProblemTools_OnlineJudgeTitle') }}</strong><p>{{ $t('m.ProblemTools_OnlineJudgeDesc') }}</p></div>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_AutoSampleJudge') }}</strong>
          <p>{{ $t('m.ProblemTools_AutoSampleJudgeDesc') }}</p>
        </div>
        <el-switch v-model="config.autoSampleJudgeEnabled" :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :disabled="!ojOrigin" :aria-label="$t('m.ProblemTools_AutoSampleJudge')"></el-switch>
      </div>
      <div class="option-row">
        <div>
          <strong>{{ $t('m.ProblemTools_AutoSampleJudgeExpansion') }}</strong>
          <p>{{ $t('m.ProblemTools_AutoSampleJudgeExpansionDesc') }}</p>
        </div>
        <el-select
          v-model="config.autoSampleJudgeExpansion"
          :disabled="!ojOrigin || !config.autoSampleJudgeEnabled"
          :aria-label="$t('m.ProblemTools_AutoSampleJudgeExpansion')"
        >
          <el-option value="firstFailed" :label="$t('m.AutoJudge_ExpandFirstFailed')"></el-option>
          <el-option value="always" :label="$t('m.AutoJudge_ExpandAlways')"></el-option>
          <el-option value="never" :label="$t('m.AutoJudge_ExpandNever')"></el-option>
          <el-option value="failed" :label="$t('m.AutoJudge_ExpandFailed')"></el-option>
          <el-option value="first" :label="$t('m.AutoJudge_ExpandFirst')"></el-option>
        </el-select>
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
.tool-card { margin-bottom: 14px; border-color: #e8edf3; border-radius: 12px; }
.option-row strong { color: #344256; font-size: 13px; }
.option-row p { color: #8491a1; font-size: 11px; line-height: 1.55; }
.option-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 13px 0; border-bottom: 1px solid #f0f2f5; }
.option-row p { margin: 5px 0 0; }
.option-row .el-input-number { flex: 0 0 160px; }
.error-message { margin: 10px 0; color: #e45656; font-size: 12px; }
.error-message i { margin-right: 4px; }
@media (max-width: 620px) {
  .option-row { align-items: flex-start; }
}
</style>
