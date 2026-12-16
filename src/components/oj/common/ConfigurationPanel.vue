<template>
  <div class="configuration-overlay" role="dialog" aria-modal="true" aria-labelledby="configuration-title">
    <section class="configuration-panel">
      <header class="configuration-header">
        <div>
          <p class="eyebrow">HOJ · CONTROL CENTER</p>
          <h1 id="configuration-title">配置中心</h1>
          <p class="header-description">管理站点连接与应用偏好设置</p>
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

      <nav class="configuration-navigation" aria-label="配置分类">
        <button
          type="button"
          class="configuration-tab"
          :class="{ active: activeSection === 'oj' }"
          :aria-current="activeSection === 'oj' ? 'page' : null"
          @click="activeSection = 'oj'"
        >
          OJ 管理
        </button>
        <button
          type="button"
          class="configuration-tab"
          :class="{ active: activeSection === 'difficulty' }"
          :aria-current="activeSection === 'difficulty' ? 'page' : null"
          :disabled="!previousOj"
          @click="activeSection = 'difficulty'"
        >
          题目难度
        </button>
        <button
          type="button"
          class="configuration-tab"
          :class="{ active: activeSection === 'smart-hoj' }"
          :aria-current="activeSection === 'smart-hoj' ? 'page' : null"
          :disabled="!previousOj"
          @click="activeSection = 'smart-hoj'"
        >
          Smart HOJ 美化
        </button>
        <button
          type="button"
          class="configuration-tab"
          :class="{ active: activeSection === 'editors' }"
          :aria-current="activeSection === 'editors' ? 'page' : null"
          :disabled="!previousOj"
          @click="activeSection = 'editors'"
        >
          编辑器
        </button>
        <span class="navigation-note">{{ activeSection === 'oj' ? '站点与连接' : activeSection === 'difficulty' ? '前端展示预设' : activeSection === 'smart-hoj' ? 'UserCSS 样式与主题' : '代码与 Markdown 模块' }}</span>
      </nav>

      <div class="configuration-content">
        <OJSelector v-if="activeSection === 'oj'" :previous-oj="previousOj" />
        <DifficultySettings v-else-if="activeSection === 'difficulty'" :oj-origin="previousOj" />
        <SmartHojSettings v-else-if="activeSection === 'smart-hoj'" :oj-origin="previousOj" />
        <EditorSettings v-else :oj-origin="previousOj" />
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
      activeSection: 'oj'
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
.navigation-note { color: #a2acb8; font-size: 11px; }
.configuration-content { min-height: 340px; }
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
