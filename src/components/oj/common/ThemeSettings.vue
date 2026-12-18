<template>
  <section class="theme-settings">
    <el-card shadow="never" class="theme-settings-card">
      <div class="theme-heading">
        <div class="theme-icon"><i :class="mode === 'dark' ? 'el-icon-moon' : mode === 'smart-hoj' ? 'el-icon-magic-stick' : 'el-icon-sunny'"></i></div>
        <div class="theme-copy">
          <strong>外观主题</strong>
          <p>选择原版、深色模式或 Smart HOJ。选择 Smart HOJ 即会启用其样式。</p>
        </div>
      </div>
      <el-radio-group :value="mode" class="theme-options" aria-label="外观主题" @input="changeMode">
        <el-radio-button label="light">原版</el-radio-button>
        <el-radio-button label="dark">深色</el-radio-button>
        <el-radio-button label="smart-hoj" :disabled="!ojOrigin">Smart HOJ</el-radio-button>
      </el-radio-group>
      <p v-if="!ojOrigin" class="mode-note">请先选择 OJ 实例，才能启用 Smart HOJ。</p>
      <p v-else-if="mode === 'smart-hoj'" class="mode-note">Smart HOJ 已启用。设置按当前 OJ 实例单独保存。</p>
      <p v-else class="mode-note">当前主题偏好保存在本地浏览器。</p>
      <div v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</div>
    </el-card>

    <SmartHojSettings v-if="mode === 'smart-hoj' && ojOrigin" :oj-origin="ojOrigin" />
  </section>
</template>

<script>
import SmartHojSettings from '@/components/oj/common/SmartHojSettings'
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
        this.errorMessage = error.message || '主题切换失败'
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
.theme-heading { display: flex; align-items: center; gap: 13px; }
.theme-icon { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; border-radius: 12px; background: #fff3d6; color: #d99a22; font-size: 19px; }
.theme-copy { flex: 1; min-width: 0; }
.theme-copy strong { color: #344256; font-size: 14px; }
.theme-copy p { margin: 5px 0 0; color: #7c8998; font-size: 12px; line-height: 1.55; }
.theme-options { display: flex; flex-wrap: wrap; margin: 20px 0 0 55px; }
.mode-note { margin: 11px 0 0 55px; color: #7c8998; font-size: 12px; }
.error-message { margin: 12px 0 0 55px; color: #e45656; font-size: 12px; }
@media (max-width: 560px) { .theme-options { margin-left: 0; } .mode-note, .error-message { margin-left: 0; } }
</style>
