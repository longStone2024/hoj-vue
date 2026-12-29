<template>
  <div class="oi-competition-page">
    <el-card class="competition-main-card">
      <div slot="header" class="competition-page-heading">
        <span class="panel-title home-title"><i class="el-icon-trophy"></i> {{ $t('m.OICompetition_Title') }}</span>
        <el-button
          type="primary"
          size="small"
          icon="el-icon-refresh"
          :loading="loadingPermissions || loadingRank"
          @click="loadPermissions"
        >{{ $t('m.OICompetition_Refresh') }}</el-button>
      </div>
      <p class="competition-page-description">{{ $t('m.OICompetition_Description') }}</p>
    </el-card>
    <el-alert
      v-if="errorMessage"
      class="competition-error"
      :title="errorMessage"
      type="error"
      :closable="false"
      show-icon
    ></el-alert>

    <div v-loading="loadingPermissions" class="competition-content">
      <el-card v-if="!loadingPermissions && !errorMessage && !activeGrades.length" class="competition-empty-card" shadow="never">
        <el-empty :description="$t('m.OICompetition_NoGrades')"></el-empty>
      </el-card>

      <template v-else-if="activeGrades.length">
        <el-card class="competition-filter-card" shadow="never">
          <div class="competition-filters">
            <div class="filter-control grade-filter">
              <span class="filter-label"><i class="el-icon-school"></i> {{ $t('m.OICompetition_Grade') }}</span>
              <el-select
                v-model="selectedGradeId"
                size="small"
                :placeholder="$t('m.OICompetition_Grade')"
                @change="loadRank"
              >
                <el-option
                  v-for="grade in activeGrades"
                  :key="grade.id"
                  :label="grade.name"
                  :value="grade.id"
                ></el-option>
              </el-select>
            </div>
            <div class="filter-control window-filter">
              <span class="filter-label"><i class="el-icon-date"></i> {{ $t('m.OICompetition_Window') }}</span>
              <el-radio-group v-model="windowFilter" size="small" @change="loadRank">
                <el-radio-button label="ALL">{{ $t('m.OICompetition_All') }}</el-radio-button>
                <el-radio-button label="TODAY">{{ $t('m.OICompetition_Today') }}</el-radio-button>
                <el-radio-button label="D7">{{ $t('m.OICompetition_D7') }}</el-radio-button>
                <el-radio-button label="D30">{{ $t('m.OICompetition_D30') }}</el-radio-button>
              </el-radio-group>
            </div>
          </div>
        </el-card>

        <template v-if="rankData">
          <el-row :gutter="12" class="competition-summary-grid">
            <el-col :xs="24" :sm="12" :lg="6">
              <el-card shadow="never" class="summary-card summary-primary">
                <div class="summary-content"><span class="summary-icon"><i class="el-icon-check"></i></span><div><span class="summary-label">{{ $t('m.OICompetition_TotalAc') }}</span><strong>{{ numberOrDash(rankSummary.totalAc) }}</strong></div></div>
              </el-card>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6">
              <el-card shadow="never" class="summary-card">
                <div class="summary-content"><span class="summary-icon"><i class="el-icon-data-line"></i></span><div><span class="summary-label">{{ $t('m.OICompetition_AverageAc') }}</span><strong>{{ numberOrDash(rankSummary.avgAc) }}</strong></div></div>
              </el-card>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6">
              <el-card shadow="never" class="summary-card summary-leader">
                <div class="summary-content"><span class="summary-icon"><i class="el-icon-medal"></i></span><div><span class="summary-label">{{ $t('m.OICompetition_Leader') }}</span><strong v-if="rankSummary.leader">{{ rankSummary.leader.name }} <small>{{ numberOrDash(rankSummary.leader.ac) }} AC</small></strong><strong v-else>—</strong></div></div>
              </el-card>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6">
              <el-card shadow="never" class="summary-card">
                <div class="summary-content"><span class="summary-icon"><i class="el-icon-time"></i></span><div><span class="summary-label">{{ $t('m.OICompetition_LastSync') }}</span><strong class="sync-value">{{ formatLastSync(rankSummary.lastSync) }}</strong></div></div>
              </el-card>
            </el-col>
          </el-row>

          <el-card class="competition-table-card" shadow="never">
            <div slot="header" class="table-heading">
              <strong class="table-title"><i class="el-icon-s-data"></i> {{ $t('m.OICompetition_Roster') }}</strong>
              <div class="table-stats">
                <el-tag size="mini" type="info">{{ $t('m.OICompetition_Total') }} {{ numberOrDash(rankData.total) }}</el-tag>
                <el-tag size="mini" type="success">{{ $t('m.OICompetition_Ranked') }} {{ numberOrDash(rankData.ranked) }}</el-tag>
                <el-tag v-if="Number(rankData.failed) > 0" size="mini" type="danger">{{ $t('m.OICompetition_Failed') }} {{ rankData.failed }}</el-tag>
                <el-tag v-if="Number(rankData.unlinkedCount) > 0" size="mini" type="warning">{{ $t('m.OICompetition_Unlinked') }} {{ rankData.unlinkedCount }}</el-tag>
              </div>
            </div>
            <vxe-table
              :data="rankRows"
              :loading="loadingRank"
              stripe
              align="center"
              highlight-hover-row
              auto-resize
              class="competition-rank-table"
            >
              <vxe-table-column field="rank" :title="$t('m.OICompetition_Rank')" width="82">
                <template v-slot="{ row }">
                  <el-tag v-if="Number(row.rank) === 1" size="small" type="warning">{{ row.rank }}</el-tag>
                  <el-tag v-else-if="Number(row.rank) === 2" size="small" type="info">{{ row.rank }}</el-tag>
                  <el-tag v-else-if="Number(row.rank) === 3" size="small" type="success">{{ row.rank }}</el-tag>
                  <span v-else>{{ row.rank }}</span>
                </template>
              </vxe-table-column>
              <vxe-table-column field="name" :title="$t('m.OICompetition_Name')" min-width="210" align="left" show-overflow>
                <template v-slot="{ row }">
                  <div class="rank-user-cell">
                    <avatar
                      :username="row.name || row.username"
                      :src="row.avatar || ''"
                      :size="32"
                      :inline="true"
                      color="#fff"
                      class="rank-user-avatar"
                    ></avatar>
                    <div class="rank-user-copy">
                      <strong>{{ row.name || row.username }}</strong>
                      <span v-if="row.mine" class="mine-label">{{ $t('m.OICompetition_Mine') }}</span>
                      <small v-if="row.name && row.username && row.name !== row.username">{{ row.username }}</small>
                    </div>
                  </div>
                </template>
              </vxe-table-column>
              <vxe-table-column field="growthLevel" :title="$t('m.OICompetition_Level')" width="110">
                <template v-slot="{ row }"><el-tag size="small" effect="plain" type="warning">Lv. {{ numberOrDash(row.growthLevel) }}</el-tag></template>
              </vxe-table-column>
              <vxe-table-column field="totalAc" :title="$t('m.OICompetition_TotalAc')" min-width="120"></vxe-table-column>
              <vxe-table-column field="ac" :title="$t('m.OICompetition_Ac')" min-width="100"></vxe-table-column>
              <vxe-table-column field="attempted" :title="$t('m.OICompetition_Attempted')" min-width="120"></vxe-table-column>
            </vxe-table>
            <el-empty v-if="!loadingRank && !rankRows.length" :description="$t('m.No_Data')"></el-empty>
          </el-card>
        </template>
        <el-card v-else-if="!loadingRank && !errorMessage" shadow="never" class="competition-empty-card">
          <el-empty :description="$t('m.No_Data')"></el-empty>
        </el-card>
      </template>
    </div>
  </div>
</template>
<script>
import api from '@/common/api'
import Avatar from 'vue-avatar'

export default {
  name: 'OICompetition',
  components: { Avatar },
  data() {
    return {
      permissions: null,
      loadingPermissions: false,
      loadingRank: false,
      errorMessage: '',
      selectedGradeId: null,
      windowFilter: 'ALL',
      rankData: null,
      requestId: 0
    }
  },
  computed: {
    activeGrades() {
      const grades = this.permissions && Array.isArray(this.permissions.publicGrades)
        ? this.permissions.publicGrades
        : []
      return grades.filter(grade => grade && grade.id !== undefined && grade.status === 'ACTIVE')
    },
    rankRows() {
      return this.rankData && Array.isArray(this.rankData.rows) ? this.rankData.rows : []
    },
    rankSummary() {
      return this.rankData && this.rankData.summary ? this.rankData.summary : {}
    }
  },
  created() {
    this.loadPermissions()
  },
  methods: {
    async loadPermissions() {
      this.loadingPermissions = true
      this.errorMessage = ''
      this.rankData = null
      try {
        const response = await api.getOiMePermissions()
        const body = response && response.data
        this.permissions = body && body.data ? body.data : body
        const firstGrade = this.activeGrades[0]
        if (!firstGrade) {
          this.selectedGradeId = null
          return
        }
        const currentGradeExists = this.activeGrades.some(grade => String(grade.id) === String(this.selectedGradeId))
        if (!currentGradeExists) this.selectedGradeId = firstGrade.id
        await this.loadRank()
      } catch (error) {
        this.permissions = null
        this.errorMessage = this.$t('m.OICompetition_LoadFailed')
      } finally {
        this.loadingPermissions = false
      }
    },
    async loadRank() {
      if (this.selectedGradeId === null || this.selectedGradeId === undefined || this.selectedGradeId === '') return
      const requestId = ++this.requestId
      this.loadingRank = true
      this.errorMessage = ''
      try {
        const response = await api.getOiGradeCfRank(this.selectedGradeId, this.windowFilter, 1, 1000)
        if (requestId !== this.requestId) return
        const body = response && response.data
        this.rankData = body && body.data ? body.data : body
      } catch (error) {
        if (requestId === this.requestId) {
          this.rankData = null
          this.errorMessage = this.$t('m.OICompetition_LoadFailed')
        }
      } finally {
        if (requestId === this.requestId) this.loadingRank = false
      }
    },
    numberOrDash(value) {
      if (value === undefined || value === null || value === '') return '—'
      const numeric = Number(value)
      return Number.isFinite(numeric) ? numeric.toLocaleString() : value
    },
    formatLastSync(timestamp) {
      const value = Number(timestamp)
      if (!Number.isFinite(value) || value <= 0) return '—'
      return new Date(value * 1000).toLocaleString(this.$i18n.locale)
    }
  }
}
</script>
<style scoped>
.oi-competition-page { color:var(--hoj-text, #303133); }
.competition-page-heading, .table-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.competition-page-heading .panel-title { font-size:18px; font-weight:600; }
.competition-page-heading .panel-title i { margin-right:6px; color:#e6a23c; }
.competition-page-description { margin:0; color:var(--hoj-text-secondary, #909399); font-size:13px; line-height:1.6; }
.competition-error { margin-top:12px; }
.competition-content { margin-top:12px; }
.competition-filter-card, .competition-table-card { margin-bottom:12px; }
.competition-filters { display:flex; flex-wrap:wrap; align-items:center; gap:16px 28px; }
.filter-control { display:flex; flex-wrap:wrap; align-items:center; gap:10px; }
.filter-label { color:var(--hoj-text-secondary, #606266); font-size:13px; font-weight:600; white-space:nowrap; }
.grade-filter .el-select { min-width:180px; }
.competition-summary-grid { margin-bottom:12px; }
.summary-card { height:100%; }
.summary-content { display:flex; align-items:center; gap:12px; min-height:54px; }
.summary-icon { display:flex; align-items:center; justify-content:center; flex:0 0 42px; height:42px; border-radius:50%; background:rgba(64,158,255,.12); color:#409eff; font-size:19px; }
.summary-primary .summary-icon { background:rgba(103,194,58,.14); color:#67c23a; }
.summary-leader .summary-icon { background:rgba(230,162,60,.16); color:#e6a23c; }
.summary-content > div { display:flex; flex-direction:column; min-width:0; gap:5px; }
.summary-label { color:var(--hoj-text-secondary, #909399); font-size:12px; }
.summary-content strong { overflow:hidden; color:var(--hoj-text, #303133); font-size:20px; line-height:1.3; text-overflow:ellipsis; white-space:nowrap; }
.summary-content strong small { font-size:12px; font-weight:500; }
.sync-value { font-size:14px !important; }
.table-title { color:var(--hoj-text, #303133); font-size:15px; }
.table-title i { margin-right:5px; color:#409eff; }
.table-stats { display:flex; flex-wrap:wrap; gap:6px; }
.rank-user-cell { display:flex; align-items:center; gap:9px; min-width:0; }
.rank-user-avatar { flex:0 0 auto; }
.rank-user-copy { display:flex; flex-direction:column; min-width:0; line-height:1.4; }
.rank-user-copy strong, .rank-user-copy small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.rank-user-copy strong { color:var(--hoj-text, #303133); font-size:13px; }
.rank-user-copy small { color:var(--hoj-text-secondary, #909399); font-size:11px; }
.mine-label { color:#409eff; font-size:11px; font-weight:700; }
.competition-rank-table { width:100%; }
@media (max-width:768px) {
  .competition-page-heading { align-items:flex-start; }
  .competition-filters { align-items:flex-start; }
  .filter-control { flex:1 1 100%; }
  .window-filter .el-radio-group { display:flex; flex-wrap:wrap; gap:6px; }
  .table-heading { align-items:flex-start; flex-direction:column; }
}
@media (max-width:520px) {
  .competition-page-heading .panel-title { font-size:16px; }
  .summary-content strong { font-size:18px; }
  .sync-value { font-size:12px !important; }
}
</style>
