<template>
  <div class="configuration-overlay" role="dialog" aria-modal="true" aria-labelledby="configuration-title">
    <section class="configuration-panel">
      <header class="configuration-header">
        <div>
          <p class="eyebrow">HOJ · CONTROL CENTER</p>
          <h1 id="configuration-title">{{ view === 'oj-switch' ? '切换 OJ' : '配置中心' }}</h1>
          <p class="header-description">{{ view === 'oj-switch' ? '选择或添加要使用的 OJ 实例' : '设置按 OJ 实例分别保存' }}</p>
        </div>
        <button
          v-if="previousOj"
          type="button"
          class="close-button"
          aria-label="返回当前 OJ"
          title="返回当前 OJ"
          @click="$emit('close')"
        >
          <i class="el-icon-close"></i>
        </button>
      </header>

      <div class="configuration-navigation">
        <button v-if="view === 'oj-switch' && previousOj" type="button" class="back-to-settings" @click="view = 'settings'">
          <i class="el-icon-arrow-left"></i> 返回配置
        </button>
        <span v-else class="navigation-note"><i class="el-icon-connection"></i> 当前 OJ：{{ previousOj || '尚未选择' }}</span>
      </div>

      <div v-if="view === 'settings'" class="configuration-content configuration-home">
        <el-card shadow="never" class="oj-switch-card">
          <div class="oj-switch-copy">
            <div class="oj-switch-icon"><i class="el-icon-connection"></i></div>
            <div>
              <strong>OJ 实例</strong>
              <p>{{ previousOj || '选择一个 OJ 实例以开始使用站点设置' }}</p>
            </div>
          </div>
          <el-button type="primary" icon="el-icon-right" @click="view = 'oj-switch'">{{ previousOj ? '切换 OJ' : '选择 OJ' }}</el-button>
        </el-card>

        <template v-if="previousOj">
          <el-card shadow="never" class="settings-section-card">
            <div slot="header" class="section-heading"><i class="el-icon-s-data"></i><strong>题目难度</strong><span>预设与自定义等级</span></div>
            <DifficultySettings :oj-origin="previousOj" />
          </el-card>
          <SmartHojSettings :oj-origin="previousOj" />
          <EditorSettings :oj-origin="previousOj" />
        </template>
        <el-card v-else shadow="never" class="empty-settings-card">
          <i class="el-icon-info"></i>
          <span>添加或选择一个 OJ 后，可在此管理题目难度、美化主题和编辑器模块。</span>
        </el-card>
      </div>

      <div v-else class="configuration-content oj-switch-page">
        <OJSelector :previous-oj="previousOj" />
      </div>
    </section>
  </div>
</template>

<script>
import OJSelector from '@/components/oj/common/OJSelector'
import DifficultySettings from '@/components/oj/common/DifficultySettings'
import SmartHojSettings from '@/components/oj/common/SmartHojSettings'
import EditorSettings from '@/components/oj/common/EditorSettings'

export default {
  name: 'ConfigurationPanel',
  components: { OJSelector, DifficultySettings, SmartHojSettings, EditorSettings },
  props: {
    previousOj: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      view: this.previousOj ? 'settings' : 'oj-switch'
    }
  }
}
</script>

<style scoped>
.configuration-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
  background: radial-gradient(ellipse at 15% 10%, rgba(72, 149, 239, .17), transparent 38%), rgba(18, 31, 48, .76);
  backdrop-filter: blur(7px);
}
.configuration-panel {
  width: min(980px, 100%);
  max-height: min(790px, 94vh);
  overflow: auto;
  padding: 30px;
  border: 1px solid rgba(255, 255, 255, .7);
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 28px 90px rgba(5, 19, 39, .3);
  color: #26364a;
}
.configuration-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 21px;
}
.eyebrow {
  margin: 0 0 7px;
  color: #4b91d7;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .14em;
}
h1 { margin: 0 0 6px; font-size: 23px; font-weight: 700; }
.header-description { margin: 0; color: #7c8998; font-size: 13px; }
.close-button {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border: 1px solid #e8edf3;
  border-radius: 10px;
  background: #fff;
  color: #718096;
  cursor: pointer;
  font-size: 16px;
}
.close-button:hover { background: #f3f7fb; color: #2e79bd; }
.configuration-navigation {
  display: flex;
  align-items: center;
  gap: 13px;
  margin: 0 -2px 21px;
  border-bottom: 1px solid #e9eef4;
}
.configuration-tab {
  position: relative;
  padding: 11px 13px 13px;
  border: 0;
  background: transparent;
  color: #78879a;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
}
.configuration-tab.active { color: #287dc1; font-weight: 650; }
.configuration-tab:disabled { color: #b8c0ca; cursor: not-allowed; }
.configuration-tab.active::after {
  position: absolute;
  right: 12px;
  bottom: -1px;
  left: 12px;
  height: 2px;
  background: #348fda;
  content: '';
}
.navigation-note { color: #8291a3; font-size: 12px; }
.back-to-settings { padding: 0; border: 0; background: transparent; color: #3986c3; cursor: pointer; font: inherit; font-size: 12px; }
.configuration-content { min-height: 340px; }
.configuration-home { display: flex; flex-direction: column; gap: 14px; }
.oj-switch-card { border-color: #e7edf4; border-radius: 14px; background: linear-gradient(110deg, #f7fbff, #fff); }
.oj-switch-card ::v-deep .el-card__body { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.oj-switch-copy { display: flex; min-width: 0; align-items: center; gap: 13px; }
.oj-switch-icon { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; border-radius: 12px; background: #e8f3ff; color: #4389c7; font-size: 20px; }
.oj-switch-copy strong { color: #344256; font-size: 14px; }
.oj-switch-copy p { max-width: 520px; overflow: hidden; margin: 5px 0 0; color: #7c8998; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.settings-section-card { border-color: #e7edf4; border-radius: 14px; }
.settings-section-card ::v-deep .el-card__header { padding: 14px 18px; }
.section-heading { display: flex; align-items: center; gap: 9px; color: #344256; }
.section-heading i { color: #4389c7; font-size: 16px; }
.section-heading strong { font-size: 13px; }
.section-heading span { margin-left: auto; color: #9aa4b1; font-size: 11px; }
.empty-settings-card { border-color: #e7edf4; border-radius: 14px; color: #8291a3; font-size: 12px; }
.empty-settings-card i { margin-right: 8px; color: #4389c7; }
.oj-switch-page { min-height: 340px; }
@media (max-width: 680px) {
  .configuration-overlay { padding: 12px; }
  .configuration-panel { padding: 21px 17px; border-radius: 15px; }
  .configuration-header { padding-bottom: 17px; }
  h1 { font-size: 20px; }
  .header-description { max-width: 255px; font-size: 12px; line-height: 1.5; }
  .configuration-navigation { flex-wrap: wrap; gap: 0; margin-bottom: 16px; }
  .configuration-tab { padding-right: 8px; padding-left: 8px; font-size: 12px; }
  .navigation-note { display: none; }
  .configuration-content { min-height: 0; }
}
</style>
