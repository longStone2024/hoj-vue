<template>
  <main :class="['configuration-page', { 'initial-setup-page': initialSetup }]" aria-labelledby="configuration-title">
    <el-card shadow="never" class="configuration-card">
      <div slot="header" class="configuration-card-header">
        <div>
          <h1 id="configuration-title">{{ initialSetup ? '选择 OJ 实例' : '配置' }}</h1>
          <p>{{ initialSetup ? '添加或选择一个 OJ 实例以开始使用' : '配置按 OJ 实例分别保存' }}</p>
        </div>
        <el-button v-if="!initialSetup" type="text" icon="el-icon-close" aria-label="返回首页" @click="returnToOj">返回</el-button>
      </div>

      <el-tabs v-if="initialSetup" v-model="activeTab" type="card" class="configuration-tabs">
        <el-tab-pane label="OJ 实例" name="oj">
          <OJSelector :previous-oj="previousOj" />
        </el-tab-pane>
      </el-tabs>

      <el-tabs v-else v-model="activeTab" type="card" class="configuration-tabs">
        <el-tab-pane label="外观主题" name="theme">
          <ThemeSettings :oj-origin="previousOj" />
        </el-tab-pane>
        <el-tab-pane label="OJ 实例" name="oj">
          <el-card shadow="never" class="tab-card">
            <div slot="header" class="section-heading"><i class="el-icon-connection"></i><strong>切换或管理 OJ</strong></div>
            <OJSelector :previous-oj="previousOj" @preview="setDifficultyOj" />
            <el-divider v-if="difficultyOjOrigin"></el-divider>
            <section v-if="difficultyOjOrigin" class="oj-difficulty-section">
              <div class="section-heading difficulty-heading"><i class="el-icon-s-data"></i><strong>题目难度</strong><el-tag size="mini" type="info">{{ difficultyOjOrigin }}</el-tag></div>
              <DifficultySettings :oj-origin="difficultyOjOrigin" />
            </section>
          </el-card>
        </el-tab-pane>
        <el-tab-pane label="Smart HOJ" name="smart-hoj" :disabled="!previousOj">
          <SmartHojSettings :oj-origin="previousOj" />
        </el-tab-pane>
        <el-tab-pane label="编辑器" name="editors" :disabled="!previousOj">
          <EditorSettings :oj-origin="previousOj" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </main>
</template>

<script>
import OJSelector from '@/components/oj/common/OJSelector'
import DifficultySettings from '@/components/oj/common/DifficultySettings'
import SmartHojSettings from '@/components/oj/common/SmartHojSettings'
import EditorSettings from '@/components/oj/common/EditorSettings'
import ThemeSettings from '@/components/oj/common/ThemeSettings'

export default {
  name: 'ConfigurationPanel',
  components: { OJSelector, DifficultySettings, SmartHojSettings, EditorSettings, ThemeSettings },
  props: {
    previousOj: { type: String, default: '' },
    initialSetup: { type: Boolean, default: false }
  },
  data() {
    return {
      activeTab: this.initialSetup ? 'oj' : 'theme',
      difficultyOjOrigin: this.previousOj
    }
  },
  methods: {
    setDifficultyOj(origin) {
      this.difficultyOjOrigin = origin
    },
    returnToOj() {
      this.$router.push('/home')
    }
  }
}
</script>

<style scoped>
.configuration-page {
  min-height: calc(100vh - 130px);
  padding: 16px 0 32px;
  color: #26364a;
}
.initial-setup-page {
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.initial-setup-page .configuration-card { max-width: 980px; }
.configuration-card {
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
  border-color: #e7edf4;
  border-radius: 10px;
}
.configuration-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}
.configuration-card-header h1 { margin: 0; font-size: 18px; font-weight: 600; }
.configuration-card-header p { margin: 5px 0 0; color: #7c8998; font-size: 12px; }
.configuration-tabs { min-height: 400px; }
.configuration-tabs ::v-deep .el-tabs__content { padding: 14px 2px 2px; }
.tab-card { margin-bottom: 14px; border-color: #e7edf4; border-radius: 10px; }
.oj-difficulty-section { padding: 0 2px 4px; }
.difficulty-heading { margin-bottom: 12px; }
.section-heading { display: flex; align-items: center; gap: 9px; color: #344256; }
.section-heading i { color: #4389c7; font-size: 16px; }
.section-heading strong { font-size: 14px; }
.section-heading .el-tag { margin-left: auto; max-width: 45%; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 680px) {
  .configuration-page { padding: 10px 0 24px; }
  .configuration-tabs ::v-deep .el-tabs__content { padding: 12px 0; }
}
</style>
