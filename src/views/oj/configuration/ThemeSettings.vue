<template>
  <section class="theme-settings">
    <el-card shadow="never" class="theme-settings-card">
      <div slot="header" class="configuration-section-heading">
        <i :class="mode === 'dark' ? 'el-icon-moon' : mode === 'smart-hoj' ? 'el-icon-magic-stick' : 'el-icon-sunny'"></i>
        <div><strong>{{ $t('m.Theme_ModeCardTitle') }}</strong><p>{{ $t('m.Theme_ModeCardDesc') }}</p></div>
      </div>
      <el-radio-group :value="mode" class="theme-options" :aria-label="$t('m.Theme_SettingsTitle')" @input="changeMode">
        <el-radio label="light">{{ $t('m.Theme_Light') }}</el-radio>
        <el-radio label="dark">{{ $t('m.Theme_Dark') }}</el-radio>
        <el-radio label="smart-hoj" :disabled="!ojOrigin">{{ $t('m.Theme_SmartHoj') }}</el-radio>
      </el-radio-group>
      <p v-if="!ojOrigin" class="mode-note">{{ $t('m.Theme_SelectOjFirst') }}</p>
      <div v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</div>
    </el-card>

    <SmartHojSettings v-if="mode === 'smart-hoj' && ojOrigin" :oj-origin="ojOrigin" />
  </section>
</template>

<script>
import SmartHojSettings from '@/views/oj/configuration/SmartHojSettings'
import { getSmartHojConfig, refreshSmartHojStyles, saveSmartHojConfig } from '@/common/smartHoj'
import { applyTheme, getThemePreference, setThemePreference } from '@/common/theme'

export default {
  name: 'ThemeSettings',
  components: { SmartHojSettings },
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return {
      mode: this.getCurrentMode(),
      errorMessage: ''
    }
  },
  watch: {
    ojOrigin() {
      this.refreshState()
    }
  },
  mounted() {
    window.addEventListener('storage', this.onStorageChange)
    window.addEventListener('hoj-theme-change', this.onThemeChange)
  },
  beforeDestroy() {
    window.removeEventListener('storage', this.onStorageChange)
    window.removeEventListener('hoj-theme-change', this.onThemeChange)
  },
  methods: {
    getCurrentMode() {
      if (this.ojOrigin && getSmartHojConfig(this.ojOrigin).enabled) return 'smart-hoj'
      return getThemePreference()
    },
    refreshState() {
      this.mode = this.getCurrentMode()
      this.errorMessage = ''
      applyTheme(this.ojOrigin || undefined)
    },
    changeMode(mode) {
      this.errorMessage = ''
      try {
        if (mode === 'smart-hoj') {
          if (!this.ojOrigin) return
          const config = getSmartHojConfig(this.ojOrigin)
          config.enabled = true
          saveSmartHojConfig(this.ojOrigin, config)
          this.mode = 'smart-hoj'
          applyTheme(this.ojOrigin)
          refreshSmartHojStyles(this.ojOrigin)
          return
        }
        if (this.ojOrigin) {
          const config = getSmartHojConfig(this.ojOrigin)
          if (config.enabled) {
            config.enabled = false
            saveSmartHojConfig(this.ojOrigin, config)
            refreshSmartHojStyles(this.ojOrigin)
          }
        }
        this.mode = mode === 'dark' ? 'dark' : 'light'
        setThemePreference(this.mode, this.ojOrigin || undefined)
      } catch (error) {
        this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.Theme_ChangeFailed')
        this.mode = this.getCurrentMode()
      }
    },
    onStorageChange(event) {
      if (event.key === 'hoj:theme-preference') this.refreshState()
    },
    onThemeChange(event) {
      const state = event && event.detail
      if (!state) return
      this.mode = state.smartHojEnabled ? 'smart-hoj' : state.preference
    }
  }
}
</script>

<style scoped>
.theme-settings { color: #344256; }
.theme-settings-card { margin-bottom: 14px; border-color: #e7edf4; border-radius: 14px; }

.theme-options { display: flex; flex-direction: column; align-items: flex-start; gap: 9px; margin: 18px 0 0; }
.theme-options .el-radio { display: block; margin-right: 0; }
.mode-note { margin: 11px 0 0; color: #7c8998; font-size: 12px; }
.error-message { margin: 12px 0 0; color: #e45656; font-size: 12px; }

</style>
