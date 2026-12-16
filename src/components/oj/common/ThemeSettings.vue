<template>
  <el-card shadow="never" class="theme-settings-card">
    <div class="theme-row">
      <div class="theme-icon"><i :class="themePreference === 'dark' ? 'el-icon-moon' : 'el-icon-sunny'"></i></div>
      <div class="theme-copy">
        <strong>深色模式</strong>
        <p v-if="smartHojEnabled">当前 OJ 启用 Smart HOJ，站点会保持亮色；关闭 Smart HOJ 后将恢复此偏好。</p>
        <p v-else>切换整个 HOJ 页面外观，此偏好保存在本地浏览器。</p>
      </div>
      <el-switch
        :value="themePreference === 'dark'"
        active-text="深色"
        inactive-text="亮色"
        aria-label="深色模式"
        @change="changeTheme"
      ></el-switch>
    </div>
  </el-card>
</template>

<script>
import { getSmartHojConfig } from '@/common/smartHoj'
import { applyTheme, getThemePreference, setThemePreference } from '@/common/theme'

export default {
  name: 'ThemeSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return {
      themePreference: getThemePreference(),
      smartHojEnabled: this.ojOrigin ? getSmartHojConfig(this.ojOrigin).enabled : false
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
    refreshState() {
      this.themePreference = getThemePreference()
      this.smartHojEnabled = this.ojOrigin ? getSmartHojConfig(this.ojOrigin).enabled : false
      applyTheme(this.ojOrigin || undefined)
    },
    changeTheme(enabled) {
      this.themePreference = setThemePreference(enabled ? 'dark' : 'light', this.ojOrigin || undefined)
      this.smartHojEnabled = this.ojOrigin ? getSmartHojConfig(this.ojOrigin).enabled : false
    },
    onStorageChange(event) {
      if (event.key === 'hoj:theme-preference') this.refreshState()
    },
    onThemeChange(event) {
      const state = event && event.detail
      if (!state) return
      this.themePreference = state.preference
      this.smartHojEnabled = state.smartHojEnabled
    }
  }
}
</script>

<style scoped>
.theme-settings-card { border-color: #e7edf4; border-radius: 14px; }
.theme-row { display: flex; align-items: center; gap: 13px; }
.theme-icon { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; border-radius: 12px; background: #fff3d6; color: #d99a22; font-size: 19px; }
.theme-copy { flex: 1; min-width: 0; }
.theme-copy strong { color: #344256; font-size: 14px; }
.theme-copy p { margin: 5px 0 0; color: #7c8998; font-size: 12px; line-height: 1.55; }
@media (max-width: 560px) { .theme-row { align-items: flex-start; flex-wrap: wrap; } .theme-row .el-switch { margin-left: 55px; } }
</style>
