<template>
  <main :class="['configuration-page', { 'initial-setup-page': initialSetup }]" aria-labelledby="configuration-title">
    <el-card shadow="never" class="configuration-card">
      <div slot="header" class="configuration-card-header">
        <div>
          <h1 id="configuration-title">{{ initialSetup ? '连接 OJ' : '配置' }}</h1>
          <p>{{ initialSetup ? '完成以下几步，即可进入你要使用的 OJ 站点' : '配置按 OJ 实例分别保存' }}</p>
        </div>
      </div>

      <section v-if="initialSetup" class="connection-guide" aria-label="首次连接指引">
        <el-steps :active="setupStep - 1" finish-status="success" align-center class="setup-steps">
          <el-step title="输入 OJ 地址"></el-step>
          <el-step title="题目难度"></el-step>
          <el-step title="OJ特殊功能"></el-step>
        </el-steps>

        <div v-show="setupStep === 1" class="setup-step-content">
          <div class="step-intro">
            <h2>第一步：输入 OJ 地址</h2>
            <p>输入 OJ 的域名或完整网址，我们会先验证站点连接。</p>
          </div>
          <OJSelector
            ref="ojSelector"
            :previous-oj="previousOj"
            :initial-setup="true"
            @preview="setSetupOj"
          />
          <div class="step-actions step-actions-right">
            <el-button type="primary" :disabled="!setupOjOrigin" @click="setupStep = 2">下一步：配置题目难度<i class="el-icon-arrow-right el-icon--right"></i></el-button>
          </div>
        </div>

        <div v-if="setupStep === 2" class="setup-step-content">
          <div class="step-intro">
            <h2>第二步：配置题目难度</h2>
            <p>设置此 OJ 的题目难度显示方式；之后也可以随时修改。</p>
            <el-tag size="mini" type="info">{{ setupOjOrigin }}</el-tag>
          </div>
          <DifficultySettings :oj-origin="setupOjOrigin" />
          <div class="step-actions">
            <el-button @click="setupStep = 1"><i class="el-icon-arrow-left el-icon--left"></i>上一步</el-button>
            <el-button type="primary" @click="setupStep = 3">下一步：配置 OJ 特殊功能<i class="el-icon-arrow-right el-icon--right"></i></el-button>
          </div>
        </div>

        <div v-if="setupStep === 3" class="setup-step-content">
          <div class="step-intro">
            <h2>第三步：配置 OJ 特殊功能</h2>
            <p>按需启用与此 OJ 兼容的特殊功能；不确定时可以保持默认。</p>
            <el-tag size="mini" type="info">{{ setupOjOrigin }}</el-tag>
          </div>
          <OjSpecialFeatureSettings :oj-origin="setupOjOrigin" />
          <el-alert
            class="reconfigure-alert"
            type="info"
            :closable="false"
            show-icon
            title="完成后进入 OJ。之后如需再次配置，可在 OJ 页面导航栏中打开「配置」，随时调整题目难度、OJ 特殊功能及其他选项。"
          ></el-alert>
          <div class="step-actions">
            <el-button @click="setupStep = 2"><i class="el-icon-arrow-left el-icon--left"></i>上一步</el-button>
            <el-button type="primary" icon="el-icon-right" :disabled="!setupOjOrigin" @click="enterSetupOj">进入 OJ</el-button>
          </div>
        </div>
      </section>

      <el-tabs v-else v-model="activeTab" type="card" class="configuration-tabs">
        <el-tab-pane label="OJ 实例" name="oj">
          <el-card shadow="never" class="tab-card">
            <div slot="header" class="section-heading"><i class="el-icon-connection"></i><strong>切换或管理 OJ</strong></div>
            <OJSelector :previous-oj="previousOj" @preview="setDifficultyOj" />
            <el-divider v-if="difficultyOjOrigin"></el-divider>
            <section v-if="difficultyOjOrigin" class="oj-difficulty-section">
              <div class="section-heading difficulty-heading"><i class="el-icon-s-data"></i><strong>题目难度</strong><el-tag size="mini" type="info">{{ difficultyOjOrigin }}</el-tag></div>
              <DifficultySettings :oj-origin="difficultyOjOrigin" />
            </section>
            <el-divider v-if="difficultyOjOrigin"></el-divider>
            <section v-if="difficultyOjOrigin" class="oj-special-features-section">
              <div class="section-heading difficulty-heading"><i class="el-icon-set-up"></i><strong>OJ特殊功能</strong><el-tag size="mini" type="info">{{ difficultyOjOrigin }}</el-tag></div>
              <OjSpecialFeatureSettings :oj-origin="difficultyOjOrigin" />
            </section>
          </el-card>
        </el-tab-pane>
        <el-tab-pane label="外观主题" name="theme">
          <ThemeSettings :oj-origin="previousOj" />
        </el-tab-pane>
        <el-tab-pane label="题目工具" name="problem-tools" :disabled="!previousOj">
          <ProblemToolsSettings :oj-origin="previousOj" />
        </el-tab-pane>
        <el-tab-pane label="编辑器" name="editors" :disabled="!previousOj">
          <EditorSettings :oj-origin="previousOj" />
        </el-tab-pane>
        <el-tab-pane label="页面修复" name="page-repair" :disabled="!previousOj">
          <PageRepairSettings :oj-origin="previousOj" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </main>
</template>

<script>
import OJSelector from '@/components/oj/common/OJSelector'
import DifficultySettings from '@/components/oj/common/DifficultySettings'
import EditorSettings from '@/components/oj/common/EditorSettings'
import ThemeSettings from '@/components/oj/common/ThemeSettings'
import OjSpecialFeatureSettings from '@/components/oj/common/OjSpecialFeatureSettings'
import ProblemToolsSettings from '@/components/oj/common/ProblemToolsSettings'
import PageRepairSettings from '@/components/oj/common/PageRepairSettings'

export default {
  name: 'ConfigurationPanel',
  components: { OJSelector, DifficultySettings, OjSpecialFeatureSettings, ProblemToolsSettings, PageRepairSettings, EditorSettings, ThemeSettings },
  props: {
    previousOj: { type: String, default: '' },
    initialSetup: { type: Boolean, default: false }
  },
  data() {
    return {
      activeTab: 'theme',
      difficultyOjOrigin: this.previousOj,
      setupOjOrigin: '',
      setupStep: 1
    }
  },
  methods: {
    setDifficultyOj(origin) {
      this.difficultyOjOrigin = origin
    },
    setSetupOj(origin) {
      this.setupOjOrigin = origin
    },
    enterSetupOj() {
      if (this.setupOjOrigin && this.$refs.ojSelector) this.$refs.ojSelector.enterOj()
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
.connection-guide { padding: 10px 8px 4px; }
.setup-steps { max-width: 760px; margin: 0 auto 28px; }
.setup-step-content { max-width: 900px; margin: 0 auto; }
.step-intro { margin-bottom: 18px; }
.step-intro h2 { margin: 0 0 7px; color: #344256; font-size: 17px; }
.step-intro p { margin: 0 0 9px; color: #7c8998; font-size: 12px; line-height: 1.6; }
.step-actions { display: flex; justify-content: space-between; gap: 10px; margin-top: 22px; padding-top: 16px; border-top: 1px solid #edf1f5; }
.step-actions-right { justify-content: flex-end; }
.reconfigure-alert { margin-top: 20px; }
.reconfigure-alert ::v-deep .el-alert__title { font-size: 12px; line-height: 1.65; }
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
  .initial-setup-page { padding: 10px; }
  .connection-guide { padding: 4px 0; }
  .setup-steps { margin-bottom: 22px; }
  .step-actions { flex-wrap: wrap; }
}
</style>
