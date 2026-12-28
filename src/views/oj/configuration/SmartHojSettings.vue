<template>
  <section class="smart-hoj-settings">
    <template v-if="config.enabled">
      <el-card shadow="never" class="settings-card">
        <div slot="header" class="configuration-section-heading">
          <i class="el-icon-magic-stick"></i>
          <div><strong>{{ $t('m.SmartHoj_BaseEffects') }}</strong><p>{{ $t('m.SmartHoj_OriginalOptionsNote') }}</p></div>
        </div>
        <p class="host-note"><i class="el-icon-info"></i> {{ $t('m.SmartHoj_HostNote') }}</p>
        <div class="switch-grid">
          <div v-for="item in optionLabels" :key="item[0]" class="switch-item">
            <div>
              <strong>{{ $t('m.' + item[1]) }}</strong>
              <p>{{ $t('m.SmartHoj_OptionDescription', { option: $t('m.' + item[1]) }) }}</p>
            </div>
            <el-switch v-model="config.options[item[0]]" size="mini" :aria-label="$t('m.' + item[1])"></el-switch>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="settings-card">
        <div slot="header" class="configuration-section-heading">
          <i class="el-icon-picture-outline"></i>
          <div><strong>{{ $t('m.SmartHoj_ThemeBackground') }}</strong><p>{{ $t('m.SmartHoj_ThemeBackgroundNote') }}</p></div>
        </div>
        <div class="theme-grid">
          <label class="form-field">
            <span>{{ $t('m.SmartHoj_BuiltinStyle') }}</span>
            <small>{{ $t('m.SmartHoj_FieldDescription', { field: $t('m.SmartHoj_BuiltinStyle') }) }}</small>
            <el-select v-model="config.builtinStyle" size="small" :aria-label="$t('m.SmartHoj_BuiltinStyle')">
              <el-option label="Default" value="Default"></el-option>
              <el-option label="Classic" value="Classic"></el-option>
              <el-option label="Material" value="Material"></el-option>
              <el-option label="Skeuomorphism" value="Skeuomorphism"></el-option>
            </el-select>
          </label>
          <label class="form-field">
            <span>{{ $t('m.SmartHoj_BuiltinBackground') }}</span>
            <small>{{ $t('m.SmartHoj_FieldDescription', { field: $t('m.SmartHoj_BuiltinBackground') }) }}</small>
            <el-select v-model="config.builtinBackground" size="small" :aria-label="$t('m.SmartHoj_BuiltinBackground')">
              <el-option v-for="background in backgrounds" :key="background" :label="background" :value="background" :disabled="isBackgroundUnavailable(background)"></el-option>
            </el-select>
          </label>
          <label class="form-field">
            <span>{{ $t('m.SmartHoj_ImageSource') }}</span>
            <small>{{ $t('m.SmartHoj_FieldDescription', { field: $t('m.SmartHoj_ImageSource') }) }}</small>
            <el-select v-model="config.imageSource" size="small" :aria-label="$t('m.SmartHoj_ImageSource')" @change="handleImageSourceChange">
              <el-option label="Source 1" value="Source1"></el-option>
              <el-option label="Source 2" value="Source2"></el-option>
              <el-option label="Source 3" value="Source3" :disabled="isDynamicWallpaper(config.builtinBackground)"></el-option>
              <el-option label="Source 4" value="Source4" :disabled="isDynamicWallpaper(config.builtinBackground)"></el-option>
            </el-select>
          </label>
          <label class="form-field custom-background">
            <span>{{ $t('m.SmartHoj_CustomBackground') }}</span>
            <small>{{ $t('m.SmartHoj_FieldDescription', { field: $t('m.SmartHoj_CustomBackground') }) }}</small>
            <el-input v-model.trim="config.customBackground" size="small" clearable placeholder="https://example.com/background.jpg"></el-input>
          </label>
        </div>
      </el-card>

      <el-card v-for="group in colorGroups" :key="group.titleKey" shadow="never" class="settings-card">
        <div slot="header" class="configuration-section-heading">
          <i class="el-icon-brush"></i>
          <div><strong>{{ $t('m.' + group.titleKey) }}</strong><p>{{ $t('m.SmartHoj_ColorAdjustNote') }}</p></div>
        </div>
        <div class="color-grid">
          <div v-for="field in group.fields" :key="field[0]" class="color-item">
            <div>
              <strong class="field-label">{{ $t('m.' + field[1]) }}</strong>
              <p>{{ $t('m.SmartHoj_FieldDescription', { field: $t('m.' + field[1]) }) }}</p>
            </div>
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
  </section>
</template>

<script>
import {
  getSmartHojConfig,
  saveSmartHojConfig,
  refreshSmartHojStyles,
  SMART_HOJ_COLOR_GROUPS,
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
  }
}
</script>

<style scoped>
.smart-hoj-settings { color: #344256; }
.settings-card { margin-bottom: 13px; border-color: #e8edf3; border-radius: 12px; }
.host-note { margin: 13px 0 0; color: #8b96a5; font-size: 11px; line-height: 1.6; }
.switch-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
.switch-item:last-child, .color-item:last-child { border-bottom: 0; }
.switch-item { display: flex; min-height: 58px; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f0f2f5; color: #526175; font-size: 12px; }
.switch-item strong, .field-label { color: #344256; font-size: 12px; font-weight: 600; }
.switch-item p, .form-field small, .color-item p { margin: 4px 0 0; color: #8491a1; font-size: 11px; line-height: 1.5; }
.theme-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.form-field { display: flex; min-width: 0; flex-direction: column; gap: 3px; color: #66758a; font-size: 12px; }
.form-field .el-select, .custom-background .el-input { width: 100%; }
.color-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
.color-item { display: flex; min-height: 58px; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px solid #f0f2f5; }
.color-item > div { min-width: 0; }
.field-label { color: #526175; font-size: 12px; }
.length-input { width: 112px; }
.error-message { margin: 8px 0; color: #e45656; font-size: 12px; }
</style>
