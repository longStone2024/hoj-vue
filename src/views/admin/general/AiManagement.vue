<template>
  <div class="view ai-management-page">
    <el-card>
      <div slot="header">
        <span class="panel-title home-title">{{ $t('m.AI_Management_PageTitle') }}</span>
        <div class="filter-row">
          <span>
            <el-button size="small" icon="el-icon-refresh" :loading="activeLoading" @click="reloadActiveTab">
              {{ $t('m.Refresh') }}
            </el-button>
          </span>
        </div>
      </div>

      <el-tabs v-model="activeTab" type="card" @tab-click="handleTabClick">
        <el-tab-pane :label="$t('m.AI_Management_Gateways')" name="gateways">
          <el-alert
            class="security-note"
            type="info"
            :closable="false"
            show-icon
            :title="$t('m.AI_Management_SecurityNote')"
          />
          <el-alert v-if="gatewayError" class="load-error" type="error" :closable="false" show-icon :title="gatewayError" />
          <vxe-table :data="gateways" stripe auto-resize :loading="gatewayLoading" :empty-text="$t('m.AI_Management_Empty')">
            <vxe-table-column field="name" :title="$t('m.AI_Gateway_Name')" min-width="130" fixed="left" />
            <vxe-table-column field="baseUrl" :title="$t('m.AI_Gateway_BaseUrl')" min-width="240" show-overflow />
            <vxe-table-column field="model" :title="$t('m.AI_Gateway_Model')" min-width="130" show-overflow />
            <vxe-table-column field="timeoutSeconds" :title="$t('m.AI_Gateway_Timeout')" width="105">
              <template v-slot="{ row }">{{ row.timeoutSeconds }}s</template>
            </vxe-table-column>
            <vxe-table-column field="maxTokens" :title="$t('m.AI_Gateway_MaxTokens')" width="115" />
            <vxe-table-column field="enabled" :title="$t('m.AI_Gateway_Enabled')" width="100">
              <template v-slot="{ row }"><el-tag size="mini" :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? $t('m.Enabled') : $t('m.Disabled') }}</el-tag></template>
            </vxe-table-column>
            <vxe-table-column field="keyConfigured" :title="$t('m.AI_Gateway_Key')" width="125">
              <template v-slot="{ row }">{{ row.keyConfigured ? $t('m.AI_Gateway_KeyConfigured') : $t('m.AI_Gateway_KeyMissing') }}</template>
            </vxe-table-column>
            <vxe-table-column field="gmtModified" :title="$t('m.AI_Gateway_Updated')" min-width="160" />
            <vxe-table-column field="healthStatus" :title="$t('m.AI_Gateway_Health')" min-width="120" />
            <vxe-table-column field="healthLatencyMs" :title="$t('m.AI_Gateway_Latency')" width="105">
              <template v-slot="{ row }">{{ row.healthLatencyMs == null ? '—' : `${row.healthLatencyMs} ms` }}</template>
            </vxe-table-column>
            <vxe-table-column field="healthMessage" :title="$t('m.AI_Gateway_HealthMessage')" min-width="180" show-overflow />
            <vxe-table-column field="healthCheckedAt" :title="$t('m.AI_Gateway_CheckedAt')" min-width="160" />
            <vxe-table-column field="balanceText" :title="$t('m.AI_Gateway_Balance')" min-width="130" />
            <vxe-table-column field="balanceUpdatedAt" :title="$t('m.AI_Gateway_BalanceUpdated')" min-width="160" />
          </vxe-table>
        </el-tab-pane>

        <el-tab-pane :label="$t('m.AI_Management_Guides')" name="guides">
          <el-alert v-if="guideError" class="load-error" type="error" :closable="false" show-icon :title="guideError" />
          <vxe-table :data="guides" stripe auto-resize :loading="guideLoading" :empty-text="$t('m.AI_Management_EmptyGuides')">
            <vxe-table-column field="id" :title="$t('m.AI_Guide_Id')" width="80" fixed="left" />
            <vxe-table-column field="pid" :title="$t('m.AI_Guide_Pid')" width="90" />
            <vxe-table-column field="problem_id" :title="$t('m.AI_Guide_ProblemId')" min-width="130" />
            <vxe-table-column field="title" :title="$t('m.AI_Guide_Title')" min-width="220" show-overflow />
            <vxe-table-column field="status" :title="$t('m.AI_Guide_Status')" width="125" />
            <vxe-table-column field="attempts" :title="$t('m.AI_Guide_Attempts')" width="95" />
            <vxe-table-column field="error_message" :title="$t('m.AI_Guide_Error')" min-width="220" show-overflow />
            <vxe-table-column field="content_hash" :title="$t('m.AI_Guide_ContentHash')" min-width="230" show-overflow />
            <vxe-table-column field="gmt_create" :title="$t('m.AI_Guide_CreatedAt')" min-width="170" />
            <vxe-table-column field="gmt_modified" :title="$t('m.AI_Guide_UpdatedAt')" min-width="170" />
            <vxe-table-column field="model" :title="$t('m.AI_Guide_Model')" min-width="160" show-overflow />
            <vxe-table-column field="token_usage" :title="$t('m.AI_Guide_TokenUsage')" width="115" />
            <vxe-table-column field="disabled" :title="$t('m.AI_Guide_Disabled')" width="105" />
            <vxe-table-column field="first_unlock_username" :title="$t('m.AI_Guide_FirstUnlockUser')" min-width="150" />
            <vxe-table-column field="first_unlock_realname" :title="$t('m.AI_Guide_FirstUnlockRealName')" min-width="150" />
          </vxe-table>
          <div class="panel-options">
            <el-pagination
              v-if="guideTotal > 0"
              class="page"
              layout="prev, pager, next, total"
              :current-page="guidePage"
              :page-size="pageLimit"
              :total="guideTotal"
              @current-change="changeGuidePage"
            />
          </div>
        </el-tab-pane>

        <el-tab-pane :label="$t('m.AI_Management_Debug')" name="debug">
          <el-alert v-if="debugError" class="load-error" type="error" :closable="false" show-icon :title="debugError" />
          <vxe-table :data="debugSessions" stripe auto-resize :loading="debugLoading" :empty-text="$t('m.AI_Management_EmptyDebug')">
            <vxe-table-column field="id" :title="$t('m.AI_Debug_Id')" width="80" fixed="left" />
            <vxe-table-column field="username" :title="$t('m.AI_Debug_Username')" min-width="130" />
            <vxe-table-column field="realname" :title="$t('m.AI_Debug_Realname')" min-width="130" />
            <vxe-table-column field="uid" :title="$t('m.AI_Debug_Uid')" min-width="210" show-overflow />
            <vxe-table-column field="pid" :title="$t('m.AI_Debug_Pid')" width="90" />
            <vxe-table-column field="problemId" :title="$t('m.AI_Debug_ProblemId')" min-width="130" />
            <vxe-table-column field="problemTitle" :title="$t('m.AI_Debug_ProblemTitle')" min-width="200" show-overflow />
            <vxe-table-column field="submitId" :title="$t('m.AI_Debug_SubmitId')" width="110" />
            <vxe-table-column field="status" :title="$t('m.AI_Debug_Status')" width="120" />
            <vxe-table-column field="deepDiagnosisStatus" :title="$t('m.AI_Debug_DiagnosisStatus')" min-width="170" />
            <vxe-table-column field="failureCount" :title="$t('m.AI_Debug_FailureCount')" width="120" />
            <vxe-table-column field="failureTypes" :title="$t('m.AI_Debug_FailureTypes')" min-width="250" show-overflow />
            <vxe-table-column field="hasDiagnosis" :title="$t('m.AI_Debug_HasDiagnosis')" width="140" />
            <vxe-table-column field="hasFeedback" :title="$t('m.AI_Debug_HasFeedback')" width="135" />
            <vxe-table-column field="createdAt" :title="$t('m.AI_Debug_CreatedAt')" min-width="170" />
            <vxe-table-column field="updatedAt" :title="$t('m.AI_Debug_UpdatedAt')" min-width="170" />
          </vxe-table>
          <div class="panel-options">
            <el-pagination
              v-if="debugTotal > 0"
              class="page"
              layout="prev, pager, next, total"
              :current-page="debugPage"
              :page-size="pageLimit"
              :total="debugTotal"
              @current-change="changeDebugPage"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import api from '@/common/api'

export default {
  name: 'AiManagement',
  data() {
    return {
      activeTab: 'gateways',
      pageLimit: 20,
      gateways: [],
      guides: [],
      guideTotal: 0,
      guidePage: 1,
      debugSessions: [],
      debugTotal: 0,
      debugPage: 1,
      gatewayLoading: false,
      guideLoading: false,
      debugLoading: false,
      gatewayError: '',
      guideError: '',
      debugError: '',
      loaded: { gateways: false, guides: false, debug: false }
    }
  },
  computed: {
    activeLoading() {
      return this.activeTab === 'gateways' ? this.gatewayLoading : this.activeTab === 'guides' ? this.guideLoading : this.debugLoading
    }
  },
  mounted() {
    this.loadGateways()
  },
  methods: {
    handleTabClick(tab) {
      if (tab.name === 'guides' && !this.loaded.guides) this.loadGuides(1)
      if (tab.name === 'debug' && !this.loaded.debug) this.loadDebugSessions(1)
    },
    reloadActiveTab() {
      if (this.activeTab === 'gateways') return this.loadGateways()
      if (this.activeTab === 'guides') return this.loadGuides(this.guidePage)
      return this.loadDebugSessions(this.debugPage)
    },
    loadGateways() {
      this.gatewayLoading = true
      this.gatewayError = ''
      return api.admin_getAiGuideGateways().then((response) => {
        const payload = response && response.data
        const rows = Array.isArray(payload) ? payload : payload && (payload.data || payload.result)
        this.gateways = Array.isArray(rows) ? rows : []
        this.loaded.gateways = true
      }).catch(() => {
        this.gatewayError = this.$t('m.AI_Management_LoadFailed')
      }).finally(() => {
        this.gatewayLoading = false
      })
    },
    loadGuides(page) {
      this.guidePage = page
      this.guideLoading = true
      this.guideError = ''
      const offset = (page - 1) * this.pageLimit
      return api.admin_getAiGuideList(offset, this.pageLimit).then((response) => {
        const data = response && response.data && response.data.data
        const result = data && (data.records || data)
        this.guides = result && Array.isArray(result.records) ? result.records : Array.isArray(result) ? result : []
        this.guideTotal = data && Number.isFinite(Number(data.total)) ? Number(data.total) : this.guides.length
        this.loaded.guides = true
      }).catch(() => {
        this.guideError = this.$t('m.AI_Management_LoadFailed')
      }).finally(() => {
        this.guideLoading = false
      })
    },
    loadDebugSessions(page) {
      this.debugPage = page
      this.debugLoading = true
      this.debugError = ''
      const offset = (page - 1) * this.pageLimit
      return api.admin_getAiDebugSessions(offset, this.pageLimit).then((response) => {
        const data = response && response.data && response.data.data
        const result = data && (data.sessions || data.records || data)
        this.debugSessions = Array.isArray(result) ? result : []
        this.debugTotal = data && Number.isFinite(Number(data.total)) ? Number(data.total) : this.debugSessions.length
        this.loaded.debug = true
      }).catch(() => {
        this.debugError = this.$t('m.AI_Management_LoadFailed')
      }).finally(() => {
        this.debugLoading = false
      })
    },
    changeGuidePage(page) {
      this.loadGuides(page)
    },
    changeDebugPage(page) {
      this.loadDebugSessions(page)
    }
  }
}
</script>

<style scoped>
.ai-management-page .filter-row { margin-top: 10px; }
.security-note { margin-bottom: 16px; }
.load-error { margin-bottom: 16px; }
</style>
