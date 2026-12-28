<template>
  <section class="difficulty-settings">
    <el-card shadow="never" class="module-card difficulty-level-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-s-data"></i>
        <div><strong>{{ $t('m.Difficulty_Presets') }}</strong><p>{{ $t('m.Difficulty_Description') }}</p></div>
      </div>
    <el-radio-group v-model="config.mode" class="preset-options" :aria-label="$t('m.Difficulty_Presets')">
      <el-radio :label="1">{{ $t('m.Difficulty_Builtin') }}</el-radio>
      <el-radio :label="2">{{ $t('m.Difficulty_Classic') }}</el-radio>
      <el-radio :label="3">{{ $t('m.Difficulty_AllBlue') }}</el-radio>
      <el-radio :label="4">{{ $t('m.Difficulty_Custom') }}</el-radio>
    </el-radio-group>

    <p class="difficulty-note">{{ $t('m.Difficulty_LevelMappingNote') }}</p>
    <div class="preset-summary">
      <template v-if="config.mode === 1">{{ $t('m.Difficulty_SummaryBuiltin') }}</template>
      <template v-else-if="config.mode === 2">{{ $t('m.Difficulty_SummaryClassic') }}</template>
      <template v-else-if="config.mode === 3">{{ $t('m.Difficulty_SummaryBlue') }}</template>
      <template v-else>{{ $t('m.Difficulty_SummaryCustom') }}</template>
    </div>

    <div v-if="config.mode === 4" class="custom-toolbar">
      <div>
        <strong>{{ $t('m.Difficulty_CustomLevels') }}</strong>
        <span>{{ $t('m.Difficulty_ItemCount', { count: config.customLevels.length }) }}</span>
      </div>
      <div class="toolbar-actions">
        <input ref="importFile" type="file" accept=".json,application/json" class="file-input" @change="importConfig" />
        <el-button size="small" @click="$refs.importFile.click()">{{ $t('m.Difficulty_ImportJson') }}</el-button>
        <el-button size="small" :disabled="!config.customLevels.length" @click="exportConfig">{{ $t('m.Difficulty_ExportJson') }}</el-button>
        <el-button size="small" type="primary" plain :disabled="config.customLevels.length >= 20" @click="addLevel">{{ $t('m.Difficulty_AddLevel') }}</el-button>
      </div>
    </div>
      <div class="levels-table-wrap">
      <vxe-table
        ref="levelsTable"
        class="levels-table"
        :data="displayLevels"
        auto-resize
        border="inner"
        :empty-text="config.mode === 4 ? $t('m.Difficulty_EmptyCustom') : $t('m.Difficulty_Empty')"
      >
        <vxe-table-column field="name" :title="$t('m.Difficulty_LevelLabel')" min-width="145">
          <template v-slot="{ row, rowIndex }">
            <el-input
              v-if="config.mode === 4 && config.customLevels[rowIndex]"
              v-model.trim="config.customLevels[rowIndex].name"
              size="mini"
              maxlength="24"
              :placeholder="$t('m.Difficulty_LevelName')"
            />
            <span v-else>{{ row.name }}</span>
          </template>
        </vxe-table-column>

        <vxe-table-column field="colorName" :title="$t('m.Difficulty_ColorName')" width="115">
          <template v-slot="{ row, rowIndex }">
            <el-input
              v-if="config.mode === 4 && config.customLevels[rowIndex]"
              v-model.trim="config.customLevels[rowIndex].colorName"
              size="mini"
              maxlength="12"
              :placeholder="$t('m.Optional')"
            />
            <span v-else>{{ row.colorName || '—' }}</span>
          </template>
        </vxe-table-column>

        <vxe-table-column field="color" :title="$t('m.Color')" width="92" align="center">
          <template v-slot="{ row, rowIndex }">
            <el-color-picker
              v-if="config.mode === 4 && config.customLevels[rowIndex]"
              v-model="config.customLevels[rowIndex].color"
              size="mini"
              :predefine="predefinedColors"
            />
            <span v-else class="color-swatch" :style="{ backgroundColor: row.color }"></span>
          </template>
        </vxe-table-column>

        <vxe-table-column field="hex" :title="$t('m.Difficulty_CssHex')" width="125">
          <template v-slot="{ row, rowIndex }">
            <el-input
              v-if="config.mode === 4 && config.customLevels[rowIndex]"
              v-model.trim="config.customLevels[rowIndex].color"
              size="mini"
              maxlength="7"
              placeholder="#RRGGBB"
            />
            <code v-else>{{ row.color }}</code>
          </template>
        </vxe-table-column>

        <vxe-table-column field="rgb" :title="$t('m.Difficulty_CssRgb')" min-width="150">
          <template v-slot="{ row }">
            <code>{{ toRgb(row.color) }}</code>
          </template>
        </vxe-table-column>

        <vxe-table-column
          field="operation"
          :visible="config.mode === 4"
          :title="$t('m.Operation')"
          width="65"
          align="center"
        >
          <template v-slot="{ rowIndex }">
            <el-button type="text" class="remove-level" @click="removeLevel(rowIndex)">
              {{ $t('m.Remove') }}
            </el-button>
          </template>
        </vxe-table-column>
      </vxe-table>
      </div>
    </el-card>

    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
  </section>
</template>

<script>
import myMessage from '@/common/message'
import {
  getColorRgb,
  getDifficultyConfig,
  getDifficultyPresetLevels,
  normalizeCustomLevels,
  saveDifficultyConfig
} from '@/common/difficulty'

export default {
  name: 'DifficultySettings',
  props: {
    ojOrigin: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      config: getDifficultyConfig(this.ojOrigin),
      errorMessage: '',
      predefinedColors: ['#FE4C61', '#F39C11', '#FFC116', '#52C41A', '#3498DB', '#9D3DCF', '#19BE6B', '#2D8CF0', '#ED3F14']
    }
  },
  computed: {
    displayLevels() {
      return getDifficultyPresetLevels(this.config.mode, this.config.customLevels).map((level, index) => ({
        ...level,
        value: index
      }))
    }
  },
  watch: {
    'config.mode'() {
      this.$nextTick(() => {
        if (this.$refs.levelsTable) {
          this.$refs.levelsTable.refreshColumn()
        }
      })
    },
    ojOrigin() {
      this.config = getDifficultyConfig(this.ojOrigin)
      this.errorMessage = ''
    },
    config: {
      deep: true,
      handler() {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try {
          saveDifficultyConfig(this.ojOrigin, this.config)
        } catch (error) {
          this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.Difficulty_SaveFailed')
        }
      }
    }
  },
  methods: {
    toRgb(color) {
      return getColorRgb(color) || '—'
    },
    addLevel() {
      if (this.config.customLevels.length >= 20) return
      this.config.customLevels.push({
        name: `${this.$t('m.Difficulty_Level')} ${this.config.customLevels.length + 1}`,
        colorName: '',
        color: '#3498DB'
      })
    },
    removeLevel(index) {
      this.config.customLevels.splice(index, 1)
    },
    importConfig(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result)
          const levels = Array.isArray(parsed) ? parsed : (parsed.customLevels || parsed.levels)
          if (!Array.isArray(levels)) throw new Error('m.Difficulty_Error_LevelsArray')
          const normalized = normalizeCustomLevels(levels)
          if (!normalized.length) throw new Error('m.Difficulty_Error_AtLeastOne')
          this.config = { mode: 4, customLevels: normalized }
          this.errorMessage = ''
          myMessage.success(this.$t('m.Difficulty_ImportSuccess'))
        } catch (error) {
          this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.Difficulty_Error_InvalidJson')
        }
      }
      reader.onerror = () => { this.errorMessage = this.$t('m.Difficulty_Error_ReadFile') }
      reader.readAsText(file)
    },
    exportConfig() {
      try {
        const levels = normalizeCustomLevels(this.config.customLevels)
        if (!levels.length) throw new Error('m.Difficulty_Error_ExportEmpty')
        const output = {
          version: 1,
          mode: 4,
          levels: levels.map((level, value) => ({
            value,
            name: level.name,
            colorName: level.colorName,
            color: level.color,
            rgb: getColorRgb(level.color)
          }))
        }
        const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'oj-difficulty-config.json'
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(url)
      } catch (error) {
        this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.Difficulty_SaveFailed')
      }
    }
  }
}
</script>

<style scoped>
.preset-options { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin-bottom: 13px; }
.preset-options .el-radio { display: block; margin-right: 0; }
.preset-summary { margin: 0 0 14px; color: #7b8999; font-size: 12px; }
.custom-toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin: 14px 0 9px; }
.custom-toolbar > div:first-child { display: flex; align-items: baseline; gap: 8px; }
.custom-toolbar strong { color: #35475b; font-size: 13px; }
.custom-toolbar span { color: #9aa5b2; font-size: 11px; }
.toolbar-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.file-input { display: none; }
.levels-table { border: 1px solid #e8edf3; border-radius: 9px; }
.color-swatch { display: inline-block; width: 24px; height: 24px; border: 1px solid rgba(0, 0, 0, .08); border-radius: 6px; vertical-align: middle; }
code { color: #58697c; font-family: Menlo, Consolas, monospace; font-size: 11px; }
.remove-level { color: #d45a5a; }
.error-message { margin: 11px 0 0; color: #df5656; font-size: 12px; }
.difficulty-note { margin: 0 0 13px; color: #9aa5b2; font-size: 11px; }
@media (max-width: 680px) {
  .toolbar-actions { width: 100%; }
}
</style>
