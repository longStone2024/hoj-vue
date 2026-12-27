<template>
  <el-card
    :class="['configuration-page', 'configuration-card', { 'initial-setup-page': initialSetup }]"
    shadow="never"
    aria-labelledby="configuration-title"
  >
    <div slot="header" class="configuration-card-header">
      <div>
        <h1 id="configuration-title">{{ initialSetup ? $t('m.Config_ConnectOJ') : $t('m.Configuration_Title') }}</h1>
        <p>{{ initialSetup ? $t('m.Config_ConnectDesc') : $t('m.Configuration_ByOJ') }}</p>
      </div>
      <ConfigurationTransfer v-if="!initialSetup" :oj-origin="previousOj" />
    </div>

    <section v-if="initialSetup" class="connection-guide" :aria-label="$t('m.Config_FirstTimeGuide')">
      <el-steps :active="setupStep - 1" finish-status="success" align-center class="setup-steps">
        <el-step :title="$t('m.Config_StepAddress')"></el-step>
        <el-step :title="$t('m.Config_StepDifficulty')"></el-step>
        <el-step :title="$t('m.Config_StepFeatures')"></el-step>
      </el-steps>

      <div v-show="setupStep === 1" class="setup-step-content">
        <div class="step-intro">
          <h2>{{ $t('m.Config_Step1Title') }}</h2>
          <p>{{ $t('m.Config_Step1Desc') }}</p>
        </div>
        <OJSelector
          ref="ojSelector"
          :previous-oj="previousOj"
          :initial-setup="true"
          @preview="setSetupOj"
        />
        <div class="step-actions step-actions-right">
          <el-button type="primary" :disabled="!setupOjOrigin" @click="setupStep = 2">{{ $t('m.Config_NextDifficulty') }}<i class="el-icon-arrow-right el-icon--right"></i></el-button>
        </div>
      </div>

      <div v-if="setupStep === 2" class="setup-step-content">
        <div class="step-intro">
          <h2>{{ $t('m.Config_Step2Title') }}</h2>
          <p>{{ $t('m.Config_Step2Desc') }}</p>
          <el-tag size="mini" type="info">{{ setupOjOrigin }}</el-tag>
        </div>
        <DifficultySettings :oj-origin="setupOjOrigin" />
        <div class="step-actions">
          <el-button @click="setupStep = 1"><i class="el-icon-arrow-left el-icon--left"></i>{{ $t('m.Previous_Step') }}</el-button>
          <el-button type="primary" @click="setupStep = 3">{{ $t('m.Config_NextFeatures') }}<i class="el-icon-arrow-right el-icon--right"></i></el-button>
        </div>
      </div>

      <div v-if="setupStep === 3" class="setup-step-content">
        <div class="step-intro">
          <h2>{{ $t('m.Config_Step3Title') }}</h2>
          <p>{{ $t('m.Config_Step3Desc') }}</p>
          <el-tag size="mini" type="info">{{ setupOjOrigin }}</el-tag>
        </div>
        <OjSpecialFeatureSettings :oj-origin="setupOjOrigin" />
        <el-alert
          class="reconfigure-alert"
          type="info"
          :closable="false"
          show-icon
          :title="$t('m.Config_FinishNotice')"
        ></el-alert>
        <div class="step-actions">
          <el-button @click="setupStep = 2"><i class="el-icon-arrow-left el-icon--left"></i>{{ $t('m.Previous_Step') }}</el-button>
          <el-button type="primary" icon="el-icon-right" :disabled="!setupOjOrigin" @click="enterSetupOj">{{ $t('m.Config_EnterOJ') }}</el-button>
        </div>
      </div>
    </section>

    <el-tabs v-else v-model="activeTab" class="configuration-tabs" type="card">
      <el-tab-pane  :label="$t('m.Config_OJInstances')" name="oj">
        <el-card shadow="never" class="tab-card">
          <div slot="header" class="section-heading"><i class="el-icon-connection"></i><strong>{{ $t('m.Config_ManageOJ') }}</strong></div>
          <OJSelector :previous-oj="previousOj" @preview="setDifficultyOj" />
          <el-divider v-if="difficultyOjOrigin"></el-divider>
          <section v-if="difficultyOjOrigin" class="oj-difficulty-section">
            <div class="section-heading difficulty-heading"><i class="el-icon-s-data"></i><strong>{{ $t('m.Difficulty_Title') }}</strong><el-tag size="mini" type="info">{{ difficultyOjOrigin }}</el-tag></div>
            <DifficultySettings :oj-origin="difficultyOjOrigin" />
          </section>
          <el-divider v-if="difficultyOjOrigin"></el-divider>
          <section v-if="difficultyOjOrigin" class="oj-special-features-section">
            <div class="section-heading difficulty-heading"><i class="el-icon-set-up"></i><strong>{{ $t('m.OJ_SpecialFeatures') }}</strong><el-tag size="mini" type="info">{{ difficultyOjOrigin }}</el-tag></div>
            <OjSpecialFeatureSettings :oj-origin="difficultyOjOrigin" />
          </section>
        </el-card>
      </el-tab-pane>
      <el-tab-pane  :label="$t('m.Config_Theme')" name="theme">
        <ThemeSettings :oj-origin="previousOj" />
      </el-tab-pane>
      <el-tab-pane  :label="$t('m.Config_ProblemTools')" name="problem-tools" :disabled="!previousOj">
        <ProblemToolsSettings :oj-origin="previousOj" />
      </el-tab-pane>
      <el-tab-pane  :label="$t('m.Editor_SettingsTitle')" name="editors" :disabled="!previousOj">
        <EditorSettings :oj-origin="previousOj" />
      </el-tab-pane>
      <el-tab-pane :label="$t('m.Notification_SettingsTitle')" name="notifications" :disabled="!previousOj">
        <NotificationSettings :oj-origin="previousOj" />
      </el-tab-pane>
      <el-tab-pane :label="$t('m.Discussion_SettingsTitle')" name="discussion" :disabled="!previousOj">
        <DiscussionSettings :oj-origin="previousOj" />
      </el-tab-pane>
      <el-tab-pane :label="$t('m.PageRepair_Title')" name="page-repair" :disabled="!previousOj">
        <PageRepairSettings :oj-origin="previousOj" />
      </el-tab-pane>
    </el-tabs>
  </el-card>
</template>

<script>
import OJSelector from '@/views/oj/configuration/OJSelector'
import DifficultySettings from '@/views/oj/configuration/DifficultySettings'
import EditorSettings from '@/views/oj/configuration/EditorSettings'
import ThemeSettings from '@/views/oj/configuration/ThemeSettings'
import OjSpecialFeatureSettings from '@/views/oj/configuration/OjSpecialFeatureSettings'
import ProblemToolsSettings from '@/views/oj/configuration/ProblemToolsSettings'
import PageRepairSettings from '@/views/oj/configuration/PageRepairSettings'
import NotificationSettings from '@/views/oj/configuration/NotificationSettings'
import DiscussionSettings from '@/views/oj/configuration/DiscussionSettings.vue'
import ConfigurationTransfer from '@/views/oj/configuration/ConfigurationTransfer.vue'

export default {
  name: 'ConfigurationPanel',
  components: { OJSelector, DifficultySettings, OjSpecialFeatureSettings, ProblemToolsSettings, PageRepairSettings, NotificationSettings, DiscussionSettings, EditorSettings, ThemeSettings, ConfigurationTransfer },
  props: {
    previousOj: { type: String, default: '' },
    initialSetup: { type: Boolean, default: false }
  },
  data() {
    return {
      activeTab: 'oj',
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
  color: #26364a;
}
.configuration-card.initial-setup-page {
  max-width: 980px;
  margin: 24px auto;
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
  .configuration-card { margin: 10px auto 24px; }
  .configuration-card.initial-setup-page { margin: 10px auto; }
  .configuration-tabs ::v-deep .el-tabs__content { padding: 12px 0; }
  .connection-guide { padding: 4px 0; }
  .setup-steps { margin-bottom: 22px; }
  .step-actions { flex-wrap: wrap; }
}
</style>
