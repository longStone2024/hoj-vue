<template>
  <main :class="['configuration-page', { 'initial-setup-page': initialSetup }]" aria-labelledby="configuration-title">
    <section class="configuration-panel">
      <header class="configuration-header">
        <div>
          <p class="eyebrow">HOJ · CONTROL CENTER</p>
          <h1 id="configuration-title">{{ initialSetup ? '选择 OJ 实例' : '配置中心' }}</h1>
          <p class="header-description">{{ initialSetup ? '添加或选择一个 OJ 实例以开始使用' : `当前配置按 OJ 分别保存${previousOj ? ` · ${previousOj}` : ''}` }}</p>
        </div>
        <button
          v-if="!initialSetup && previousOj"
          type="button"
          class="close-button"
          aria-label="返回当前 OJ"
          title="返回当前 OJ"
          @click="$emit('close')"
        >
          <i class="el-icon-close"></i>
        </button>
      </header>

      <div v-if="initialSetup" class="initial-oj-picker">
        <OJSelector :previous-oj="previousOj" />
      </div>

      <el-tabs v-else v-model="activeTab" type="card" class="configuration-tabs">
        <el-tab-pane label="外观主题" name="theme">
          <ThemeSettings :oj-origin="previousOj" />
        </el-tab-pane>
        <el-tab-pane label="OJ 实例" name="oj">
          <el-card shadow="never" class="tab-card">
            <div slot="header" class="section-heading"><i class="el-icon-connection"></i><strong>切换或管理 OJ</strong></div>
            <OJSelector :previous-oj="previousOj" />
          </el-card>
        </el-tab-pane>
        <el-tab-pane label="题目难度" name="difficulty" :disabled="!previousOj">
          <el-card shadow="never" class="tab-card">
            <div slot="header" class="section-heading"><i class="el-icon-s-data"></i><strong>题目难度</strong></div>
            <DifficultySettings :oj-origin="previousOj" />
          </el-card>
        </el-tab-pane>
        <el-tab-pane label="Smart HOJ" name="smart-hoj" :disabled="!previousOj">
          <SmartHojSettings :oj-origin="previousOj" />
        </el-tab-pane>
        <el-tab-pane label="编辑器模块" name="editors" :disabled="!previousOj">
          <EditorSettings :oj-origin="previousOj" />
        </el-tab-pane>
      </el-tabs>
    </section>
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
    return { activeTab: 'theme' }
  }
}
</script>

<style scoped>
.configuration-page {
  position: relative;
  min-height: calc(100vh - 62px);
  padding: 12px 2% 32px;
  color: #26364a;
}
.configuration-panel {
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
}
.configuration-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 9px 0 17px;
}
.eyebrow {
  margin: 0 0 5px;
  color: #4b91d7;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .14em;
}
h1 { margin: 0 0 5px; font-size: 23px; font-weight: 700; }
.header-description { margin: 0; color: #7c8998; font-size: 13px; }
.close-button {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border: 1px solid #e8edf3;
  border-radius: 8px;
  background: #fff;
  color: #718096;
  cursor: pointer;
  font-size: 16px;
}
.close-button:hover { background: #f3f7fb; color: #2e79bd; }
.configuration-tabs { min-height: 420px; }
.configuration-tabs ::v-deep .el-tabs__content { padding: 18px 4px; }
.tab-card { border-color: #e7edf4; border-radius: 10px; }
.section-heading { display: flex; align-items: center; gap: 9px; color: #344256; }
.section-heading i { color: #4389c7; font-size: 16px; }
.section-heading strong { font-size: 14px; }
.initial-oj-picker { padding-top: 8px; }
.initial-setup-page {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 24px;
  background: rgba(18, 31, 48, .76);
  backdrop-filter: blur(7px);
}
.initial-setup-page .configuration-panel {
  width: min(980px, 100%);
  max-height: min(880px, 94vh);
  overflow: auto;
  padding: 25px 28px 28px;
  border: 1px solid rgba(255, 255, 255, .7);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 24px 80px rgba(5, 19, 39, .32);
}
@media (max-width: 680px) {
  .configuration-page { padding: 10px 12px 24px; }
  .configuration-header { padding-bottom: 13px; }
  h1 { font-size: 20px; }
  .header-description { max-width: 80vw; font-size: 12px; line-height: 1.5; }
  .configuration-tabs ::v-deep .el-tabs__content { padding: 12px 0; }
  .initial-setup-page { padding: 10px; }
  .initial-setup-page .configuration-panel { max-height: 96vh; padding: 18px 14px; }
}
</style>
