<template>
  <section class="difficulty-settings">
    <div class="difficulty-intro">
      <div>
        <h2>题目难度</h2>
        <p>难度等级在前端展示；配置按 OJ 站点分别保存在本地。</p>
      </div>
      <el-tag size="mini" type="info">当前 OJ：{{ ojLabel }}</el-tag>
    </div>

    <el-radio-group v-model="config.mode" class="preset-options" aria-label="难度预设">
      <el-radio-button :label="1">内置难度</el-radio-button>
      <el-radio-button :label="2">经典难度</el-radio-button>
      <el-radio-button :label="3">1–10 全蓝</el-radio-button>
      <el-radio-button :label="4">自定义</el-radio-button>
    </el-radio-group>

    <div class="preset-summary">
      <template v-if="config.mode === 1">简单 / 中等 / 困难，沿用 HOJ 内置配置。</template>
      <template v-else-if="config.mode === 2">经典分级：入门至省选/NOI-，使用指定的六种颜色。</template>
      <template v-else-if="config.mode === 3">等级名称为 1–10，全部使用蓝色。</template>
      <template v-else>自定义等级与颜色；更改会自动保存在当前 OJ 的浏览器配置中。</template>
    </div>

    <div v-if="config.mode === 4" class="custom-toolbar">
      <div>
        <strong>自定义等级</strong>
        <span>{{ config.customLevels.length }} / 20 项</span>
      </div>
      <div class="toolbar-actions">
        <input ref="importFile" type="file" accept=".json,application/json" class="file-input" @change="importConfig" />
        <el-button size="small" @click="$refs.importFile.click()">导入 JSON</el-button>
        <el-button size="small" :disabled="!config.customLevels.length" @click="exportConfig">导出 JSON</el-button>
        <el-button size="small" type="primary" plain :disabled="config.customLevels.length >= 20" @click="addLevel">添加等级</el-button>
      </div>
    </div>

    <el-table :data="displayLevels" size="small" class="levels-table" :empty-text="config.mode === 4 ? '添加等级或导入 JSON 配置' : '暂无等级'">
      <el-table-column prop="name" label="难度等级" min-width="145">
        <template slot-scope="scope">
          <el-input v-if="config.mode === 4" v-model.trim="config.customLevels[scope.$index].name" size="mini" maxlength="24" placeholder="等级名称"></el-input>
          <span v-else>{{ scope.row.name }}</span>
        </template>
      </el-table-column>
      <el-table-column label="颜色名称" width="115">
        <template slot-scope="scope">
          <el-input v-if="config.mode === 4" v-model.trim="config.customLevels[scope.$index].colorName" size="mini" maxlength="12" placeholder="可选"></el-input>
          <span v-else>{{ scope.row.colorName || '—' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="颜色" width="92" align="center">
        <template slot-scope="scope">
          <el-color-picker v-if="config.mode === 4" v-model="config.customLevels[scope.$index].color" size="mini" :predefine="predefinedColors"></el-color-picker>
          <span v-else class="color-swatch" :style="{ backgroundColor: scope.row.color }"></span>
        </template>
      </el-table-column>
      <el-table-column label="CSS Hex" width="125">
        <template slot-scope="scope">
          <el-input v-if="config.mode === 4" v-model.trim="config.customLevels[scope.$index].color" size="mini" maxlength="7" placeholder="#RRGGBB"></el-input>
          <code v-else>{{ scope.row.color }}</code>
        </template>
      </el-table-column>
      <el-table-column label="CSS RGB" min-width="150">
        <template slot-scope="scope"><code>{{ toRgb(scope.row.color) }}</code></template>
      </el-table-column>
      <el-table-column v-if="config.mode === 4" label="操作" width="65" align="center">
        <template slot-scope="scope">
          <el-button type="text" class="remove-level" @click="removeLevel(scope.$index)">移除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
    <p class="storage-note"><i class="el-icon-info"></i> 等级会按表格顺序映射为 0、1、2……；其他 OJ 的配置互不影响。</p>
  </section>
</template>

<script>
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
    ojLabel() {
      return this.ojOrigin || '未选择'
    },
    displayLevels() {
      return getDifficultyPresetLevels(this.config.mode, this.config.customLevels).map((level, index) => ({
        ...level,
        value: index
      }))
    }
  },
  watch: {
    config: {
      deep: true,
      handler() {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try {
          saveDifficultyConfig(this.ojOrigin, this.config)
        } catch (error) {
          this.errorMessage = error.message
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
        name: `等级 ${this.config.customLevels.length + 1}`,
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
          if (!Array.isArray(levels)) throw new Error('JSON 中找不到 levels 或 customLevels 数组')
          const normalized = normalizeCustomLevels(levels)
          if (!normalized.length) throw new Error('至少需要一个难度等级')
          this.config = { mode: 4, customLevels: normalized }
          this.errorMessage = ''
          this.$message.success('自定义难度配置导入成功')
        } catch (error) {
          this.errorMessage = error.message || 'JSON 配置格式不正确'
        }
      }
      reader.onerror = () => { this.errorMessage = '无法读取该配置文件' }
      reader.readAsText(file)
    },
    exportConfig() {
      try {
        const levels = normalizeCustomLevels(this.config.customLevels)
        if (!levels.length) throw new Error('请先添加至少一个难度等级')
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
        this.errorMessage = error.message
      }
    }
  }
}
</script>

<style scoped>
.difficulty-intro { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 17px; }
.difficulty-intro h2 { margin: 0 0 5px; color: #29384a; font-size: 17px; }
.difficulty-intro p { margin: 0; color: #7e8a99; font-size: 12px; line-height: 1.55; }
.difficulty-intro .el-tag { max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.preset-options { display: flex; flex-wrap: wrap; margin-bottom: 13px; }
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
.storage-note { margin: 13px 0 0; color: #9aa5b2; font-size: 11px; }
.storage-note i { margin-right: 4px; }
@media (max-width: 680px) {
  .difficulty-intro { align-items: flex-start; flex-direction: column; }
  .difficulty-intro .el-tag { max-width: 100%; }
  .preset-options { display: grid; grid-template-columns: 1fr 1fr; }
  .toolbar-actions { width: 100%; }
}
</style>
