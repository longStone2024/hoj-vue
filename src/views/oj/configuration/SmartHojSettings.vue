<template>
  <section class="smart-hoj-settings">
    <div class="settings-intro">
      <div>
        <h2>{{ $t('m.SmartHoj_SettingsTitle') }}</h2>
        <p>{{ $t('m.SmartHoj_Intro') }}</p>
      </div>
      <el-tag size="mini" type="info" class="oj-tag">{{ ojOrigin || $t('m.OJ_NotSelected') }}</el-tag>
    </div>
    <p class="host-note"><i class="el-icon-info"></i> {{ $t('m.SmartHoj_HostNote') }}</p>

    <template v-if="config.enabled">
      <el-card shadow="never" class="settings-card">
        <div slot="header" class="card-heading"><strong>{{ $t('m.SmartHoj_BaseEffects') }}</strong><span>{{ $t('m.SmartHoj_OriginalOptionsNote') }}</span></div>
        <div class="switch-grid">
          <div v-for="item in optionLabels" :key="item[0]" class="switch-item">
            <span>{{ $t('m.' + item[1]) }}</span>
            <el-switch v-model="config.options[item[0]]" size="mini" :aria-label="$t('m.' + item[1])"></el-switch>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="settings-card">
        <div slot="header" class="card-heading"><strong>{{ $t('m.SmartHoj_ThemeBackground') }}</strong><span>{{ $t('m.SmartHoj_ThemeBackgroundNote') }}</span></div>
        <div class="theme-grid">
          <label class="form-field">
            <span>{{ $t('m.SmartHoj_BuiltinStyle') }}</span>
            <el-select v-model="config.builtinStyle" size="small" :aria-label="$t('m.SmartHoj_BuiltinStyle')">
              <el-option label="Default" value="Default"></el-option>
              <el-option label="Classic" value="Classic"></el-option>
              <el-option label="Material" value="Material"></el-option>
              <el-option label="Skeuomorphism" value="Skeuomorphism"></el-option>
            </el-select>
          </label>
          <label class="form-field">
            <span>{{ $t('m.SmartHoj_BuiltinBackground') }}</span>
            <el-select v-model="config.builtinBackground" size="small" :aria-label="$t('m.SmartHoj_BuiltinBackground')">
              <el-option v-for="background in backgrounds" :key="background" :label="background" :value="background" :disabled="isBackgroundUnavailable(background)"></el-option>
            </el-select>
          </label>
          <label class="form-field">
            <span>{{ $t('m.SmartHoj_ImageSource') }}</span>
            <el-select v-model="config.imageSource" size="small" :aria-label="$t('m.SmartHoj_ImageSource')" @change="handleImageSourceChange">
              <el-option label="Source 1" value="Source1"></el-option>
              <el-option label="Source 2" value="Source2"></el-option>
              <el-option label="Source 3" value="Source3" :disabled="isDynamicWallpaper(config.builtinBackground)"></el-option>
              <el-option label="Source 4" value="Source4" :disabled="isDynamicWallpaper(config.builtinBackground)"></el-option>
            </el-select>
          </label>
          <label class="form-field custom-background">
            <span>{{ $t('m.SmartHoj_CustomBackground') }}</span>
            <el-input v-model.trim="config.customBackground" size="small" clearable placeholder="https://example.com/background.jpg"></el-input>
          </label>
        </div>
      </el-card>

      <el-card v-for="group in colorGroups" :key="group.titleKey" shadow="never" class="settings-card">
        <div slot="header" class="card-heading"><strong>{{ $t('m.' + group.titleKey) }}</strong><span>{{ $t('m.SmartHoj_ColorAdjustNote') }}</span></div>
        <div class="color-grid">
          <div v-for="field in group.fields" :key="field[0]" class="color-item">
            <span class="field-label">{{ $t('m.' + field[1]) }}</span>
            <el-color-picker
              v-if="field[2] === 'color'"
              :value="fieldValue(field[0])"
              size="small"
              show-alpha
              :predefine="predefinedColors"
              :aria-label="$t('m.' + field[1])"
              @change="setColor(field[0], $event)"
            ></el-color-picker>
            <el-input
              v-else
              :value="fieldValue(field[0])"
              size="small"
              class="length-input"
              :aria-label="$t('m.' + field[1])"
              :placeholder="fieldPlaceholder(field[0])"
              @input="setLength(field[0], $event)"
            ></el-input>
          </div>
        </div>
      </el-card>
    </template>

    <div v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</div>
    <div class="settings-footer">
      <el-button size="mini" :disabled="!ojOrigin" @click="resetSettings">{{ $t('m.Restore_Default') }}</el-button>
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
import { getSmartHojDefaultColor, getSmartHojDefaultLength } from '@/common/smartHojDefaultColors'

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
          this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.SmartHoj_SaveFailed')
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
      if (this.config.colors[key] !== 'Default') return this.config.colors[key]
      const isLength = this.colorGroups.some((group) => group.fields.some((field) => field[0] === key && field[2] === 'length'))
      return isLength
        ? getSmartHojDefaultLength(key, this.config.builtinStyle)
        : getSmartHojDefaultColor(key, this.config.builtinStyle)
    },
    fieldPlaceholder(key) {
      return getSmartHojDefaultLength(key, this.config.builtinStyle) || this.$t('m.SmartHoj_LengthPlaceholder')
    },
    setColor(key, value) {
      this.$set(this.config.colors, key, value || 'Default')
    },
    setLength(key, value) {
      this.$set(this.config.colors, key, value || 'Default')
    },
    resetSettings() {
      this.config = JSON.parse(JSON.stringify(SMART_HOJ_DEFAULT_CONFIG))
      this.config.enabled = true
      this.$message.success(this.$t('m.SmartHoj_Restored'))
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
