<template>
  <section class="smart-hoj-settings">
    <div class="settings-intro">
      <div>
        <h2>Smart HOJ 美化</h2>
        <p>保留原版 HOJ 专用页面选择器与布局；设置独立保存在当前 OJ 浏览器配置中。</p>
      </div>
      <el-tag size="mini" type="info" class="oj-tag">{{ ojOrigin || '尚未选择 OJ' }}</el-tag>
    </div>

    <el-card shadow="never" class="settings-card master-card">
      <div class="master-row">
        <div>
          <strong>启用 Smart HOJ</strong>
          <p>总开关关闭时，不会向页面注入任何美化样式。</p>
        </div>
        <el-switch v-model="config.enabled" active-color="#409EFF" inactive-color="#c0c4cc" :disabled="!ojOrigin" aria-label="启用 Smart HOJ 美化"></el-switch>
      </div>
      <p class="host-note"><i class="el-icon-info"></i> Smart HOJ 样式适用于所有 HOJ 实例（前端结构一致）；各 OJ 可独立启用和调整。</p>
    </el-card>

    <template v-if="config.enabled">
      <el-card shadow="never" class="settings-card">
        <div slot="header" class="card-heading"><strong>基础效果</strong><span>沿用原 UserCSS 的选项名称与用途</span></div>
        <div class="switch-grid">
          <div v-for="item in optionLabels" :key="item[0]" class="switch-item">
            <span>{{ item[1] }}</span>
            <el-switch v-model="config.options[item[0]]" size="mini" :aria-label="item[1]"></el-switch>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="settings-card">
        <div slot="header" class="card-heading"><strong>内置主题与背景</strong><span>主题保留原版四种风格</span></div>
        <div class="theme-grid">
          <label class="form-field">
            <span>内置风格</span>
            <el-select v-model="config.builtinStyle" size="small" aria-label="内置风格">
              <el-option label="Default" value="Default"></el-option>
              <el-option label="Classic" value="Classic"></el-option>
              <el-option label="Material" value="Material"></el-option>
              <el-option label="Skeuomorphism" value="Skeuomorphism"></el-option>
            </el-select>
          </label>
          <label class="form-field">
            <span>内置背景</span>
            <el-select v-model="config.builtinBackground" size="small" aria-label="内置背景">
              <el-option v-for="background in backgrounds" :key="background" :label="background" :value="background" :disabled="isBackgroundUnavailable(background)"></el-option>
            </el-select>
          </label>
          <label class="form-field">
            <span>背景图片来源</span>
            <el-select v-model="config.imageSource" size="small" aria-label="背景图片来源" @change="handleImageSourceChange">
              <el-option label="Source 1" value="Source1"></el-option>
              <el-option label="Source 2" value="Source2"></el-option>
              <el-option label="Source 3" value="Source3" :disabled="isDynamicWallpaper(config.builtinBackground)"></el-option>
              <el-option label="Source 4" value="Source4" :disabled="isDynamicWallpaper(config.builtinBackground)"></el-option>
            </el-select>
          </label>
          <label class="form-field custom-background">
            <span>自定义背景 URL（留空使用所选背景）</span>
            <el-input v-model.trim="config.customBackground" size="small" clearable placeholder="https://example.com/background.jpg"></el-input>
          </label>
        </div>
      </el-card>

      <el-card v-for="group in colorGroups" :key="group.title" shadow="never" class="settings-card">
        <div slot="header" class="card-heading"><strong>{{ group.title }}</strong><span>颜色可用取色器调整</span></div>
        <div class="color-grid">
          <div v-for="field in group.fields" :key="field[0]" class="color-item">
            <span class="field-label">{{ field[1] }}</span>
            <el-color-picker
              v-if="field[2] === 'color'"
              :value="fieldValue(field[0])"
              size="small"
              show-alpha
              :predefine="predefinedColors"
              :aria-label="field[1]"
              @change="setColor(field[0], $event)"
            ></el-color-picker>
            <el-input
              v-else
              :value="fieldValue(field[0])"
              size="small"
              class="length-input"
              :aria-label="field[1]"
              placeholder="主题默认"
              @input="setLength(field[0], $event)"
            ></el-input>
          </div>
        </div>
      </el-card>
    </template>

    <div v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</div>
    <div class="settings-footer">
      <span><i class="el-icon-lock"></i> 仅保存在本地浏览器，不会上传到 OJ 服务器。</span>
      <el-button size="mini" :disabled="!ojOrigin" @click="resetSettings">恢复默认</el-button>
    </div>
  </section>
</template>

<script>
import {
  getSmartHojConfig,
  saveSmartHojConfig,
  refreshSmartHojStyles,
  SMART_HOJ_COLOR_GROUPS,
  SMART_HOJ_DEFAULT_CONFIG,
  SMART_HOJ_OPTION_LABELS
} from '@/common/smartHoj'
import { applyTheme } from '@/common/theme'

export default {
  name: 'SmartHojSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return {
      config: getSmartHojConfig(this.ojOrigin),
      errorMessage: '',
      optionLabels: SMART_HOJ_OPTION_LABELS,
      colorGroups: SMART_HOJ_COLOR_GROUPS,
      backgrounds: ['Custom', 'Classic', 'BigSur', 'Monterey', 'Ventura', 'Sonoma', 'Sequoia', 'Tahoe', 'GoldenGate', 'Twilight', 'Sunset', 'Mojave', 'Catalina'],
      source4Backgrounds: ['BigSur', 'Monterey', 'Ventura', 'Sonoma', 'Sequoia', 'Tahoe'],
      dynamicBackgrounds: ['Mojave', 'Catalina'],
      predefinedColors: ['#FFFFFFB0', '#37373FB0', '#E6FFDF60', '#409EFF', '#0B459B', '#FE4C61', '#52C41A', '#9D3DCF']
    }
  },
  watch: {
    ojOrigin() {
      this.config = getSmartHojConfig(this.ojOrigin)
      this.errorMessage = ''
    },
    config: {
      deep: true,
      handler() {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try {
          saveSmartHojConfig(this.ojOrigin, this.config)
          applyTheme(this.ojOrigin)
          refreshSmartHojStyles(this.ojOrigin)
        } catch (error) {
          this.errorMessage = error.message || '设置保存失败'
        }
      }
    }
  },
  methods: {
    isDynamicWallpaper(background) {
      return this.dynamicBackgrounds.includes(background)
    },
    isBackgroundUnavailable(background) {
      if (this.isDynamicWallpaper(background)) return !['Source1', 'Source2'].includes(this.config.imageSource)
      if (this.config.imageSource === 'Source4' && background !== 'Custom') return !this.source4Backgrounds.includes(background)
      return false
    },
    handleImageSourceChange() {
      if (this.isBackgroundUnavailable(this.config.builtinBackground)) this.config.builtinBackground = 'Custom'
    },
    fieldValue(key) {
      return this.config.colors[key] === 'Default' ? '' : this.config.colors[key]
    },
    setColor(key, value) {
      this.$set(this.config.colors, key, value || 'Default')
    },
    setLength(key, value) {
      this.$set(this.config.colors, key, value || 'Default')
    },
    resetSettings() {
      this.config = JSON.parse(JSON.stringify(SMART_HOJ_DEFAULT_CONFIG))
      this.$message.success('Smart HOJ 设置已恢复默认')
    }
  }
}
</script>

<style scoped>
.smart-hoj-settings { color: #344256; }
.settings-intro { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.settings-intro h2 { margin: 0 0 5px; font-size: 17px; }
.settings-intro p { margin: 0; color: #7e8a99; font-size: 12px; line-height: 1.55; }
.oj-tag { max-width: 44%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.settings-card { margin-bottom: 13px; border-color: #e8edf3; border-radius: 12px; }
.master-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.master-row strong { font-size: 14px; }
.master-row p { margin: 5px 0 0; color: #8491a1; font-size: 12px; }
.host-note { margin: 13px 0 0; color: #8b96a5; font-size: 11px; line-height: 1.6; }
.card-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.card-heading strong { color: #344256; font-size: 13px; }
.card-heading span { color: #9aa4b1; font-size: 11px; }
.switch-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 22px; }
.switch-item { display: flex; min-height: 39px; align-items: center; justify-content: space-between; gap: 12px; border-bottom: 1px solid #f0f2f5; color: #526175; font-size: 12px; }
.theme-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 18px; }
.form-field { display: flex; min-width: 0; flex-direction: column; gap: 7px; color: #66758a; font-size: 12px; }
.form-field .el-select, .custom-background .el-input { width: 100%; }
.color-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px 22px; }
.color-item { display: flex; min-height: 41px; align-items: center; justify-content: space-between; gap: 12px; border-bottom: 1px solid #f0f2f5; }
.field-label { color: #526175; font-size: 12px; }
.length-input { width: 112px; }
.settings-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 3px 2px 0; color: #9aa4b1; font-size: 11px; }
.error-message { margin: 8px 0; color: #e45656; font-size: 12px; }
@media (max-width: 620px) {
  .settings-intro { align-items: flex-start; }
  .settings-intro p { max-width: 245px; }
  .switch-grid, .color-grid, .theme-grid { grid-template-columns: 1fr; }
  .card-heading span { max-width: 42%; text-align: right; }
}
</style>
