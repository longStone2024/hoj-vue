<template>
  <section class="oi-competition-page">
    <el-card class="competition-heading-card" shadow="never">
      <div class="competition-heading">
        <div>
          <h1><i class="el-icon-trophy"></i> {{ $t('m.OICompetition_Title') }}</h1>
          <p>{{ $t('m.OICompetition_Description') }}</p>
        </div>
        <el-button
          size="small"
          icon="el-icon-refresh"
          :loading="loadingPermissions || loadingRank"
          @click="loadPermissions"
        >{{ $t('m.OICompetition_Refresh') }}</el-button>
      </div>
    </el-card>

    <el-alert
      v-if="errorMessage"
      class="competition-error"
      type="error"
      :title="errorMessage"
      :closable="false"
      show-icon
    ></el-alert>

    <div v-loading="loadingPermissions" class="competition-content">
      <el-empty
        v-if="!loadingPermissions && !activeGrades.length"
        :description="$t('m.OICompetition_NoGrades')"
      ></el-empty>

      <template v-else-if="activeGrades.length">
        <el-card class="competition-filter-card" shadow="never">
          <div class="competition-filters">
            <div class="grade-filter">
              <span class="filter-label">{{ $t('m.OICompetition_Grade') }}</span>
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
            <div class="window-filter">
              <span class="filter-label">{{ $t('m.OICompetition_Window') }}</span>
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
          <div class="competition-summary-grid">
            <el-card shadow="never" class="summary-card summary-primary">
              <span>{{ $t('m.OICompetition_TotalAc') }}</span>
              <strong>{{ numberOrDash(rankSummary.totalAc) }}</strong>
            </el-card>
            <el-card shadow="never" class="summary-card">
              <span>{{ $t('m.OICompetition_AverageAc') }}</span>
              <strong>{{ numberOrDash(rankSummary.avgAc) }}</strong>
            </el-card>
            <el-card shadow="never" class="summary-card summary-leader">
              <span>{{ $t('m.OICompetition_Leader') }}</span>
              <strong v-if="rankSummary.leader">{{ rankSummary.leader.name }} <small>{{ numberOrDash(rankSummary.leader.ac) }} AC</small></strong>
              <strong v-else>—</strong>
            </el-card>
            <el-card shadow="never" class="summary-card">
              <span>{{ $t('m.OICompetition_LastSync') }}</span>
              <strong class="sync-value">{{ formatLastSync(rankSummary.lastSync) }}</strong>
            </el-card>
          </div>

          <el-card class="competition-table-card" shadow="never">
            <div slot="header" class="table-heading">
              <strong>{{ $t('m.OICompetition_Roster') }}</strong>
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
              border="inner"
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
              <vxe-table-column field="growthLevel" :title="$t('m.OICompetition_Level')" width="100">
                <template v-slot="{ row }">
                  <el-tag size="small" effect="plain" type="warning">Lv. {{ numberOrDash(row.growthLevel) }}</el-tag>
                </template>
              </vxe-table-column>
              <vxe-table-column field="totalAc" :title="$t('m.OICompetition_TotalAc')" min-width="120"></vxe-table-column>
              <vxe-table-column field="ac" :title="$t('m.OICompetition_Ac')" min-width="100"></vxe-table-column>
              <vxe-table-column field="attempted" :title="$t('m.OICompetition_Attempted')" min-width="120"></vxe-table-column>
            </vxe-table>
            <el-empty v-if="!loadingRank && !rankRows.length" :description="$t('m.No_Data')"></el-empty>
          </el-card>
        </template>
      </template>
    </div>
  </section>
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
.oi-competition-page { max-width: 1440px; margin: 0 auto; padding: 0 8px 24px; color: var(--hoj-text, #303133); }
.competition-heading-card, .competition-filter-card, .competition-table-card { border-radius: 12px; }
.competition-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.competition-heading h1 { margin: 0; font-size: 22px; font-weight: 700; }
.competition-heading h1 i { color: #e6a23c; margin-right: 6px; }
.competition-heading p { margin: 7px 0 0; color: var(--hoj-text-secondary, #909399); font-size: 13px; }
.competition-error { margin: 12px 0; }
.competition-content { min-height: 140px; margin-top: 12px; }
.competition-filter-card { margin-bottom: 12px; }
.competition-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 28px; }
.grade-filter, .window-filter { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.filter-label { font-size: 13px; font-weight: 600; color: var(--hoj-text, #606266); }
.grade-filter .el-select { width: 180px; }
.competition-summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 12px; }
.summary-card { min-height: 90px; border-radius: 12px; }
.summary-card > div { display: flex; flex-direction: column; gap: 9px; }
.summary-card span { color: var(--hoj-text-secondary, #909399); font-size: 12px; }
.summary-card strong { color: var(--hoj-text, #303133); font-size: 21px; line-height: 1.2; }
.summary-card strong small { font-size: 12px; font-weight: 500; margin-left: 5px; }
.summary-primary strong { color: #409eff; }
.sync-value { font-size: 14px !important; }
.competition-table-card { margin-bottom: 16px; }
.table-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.table-stats { display: flex; flex-wrap: wrap; gap: 6px; }
.rank-user-cell { display: flex; align-items: center; gap: 9px; min-width: 0; }
.rank-user-avatar { flex: 0 0 auto; }
.rank-user-copy { display: flex; flex-direction: column; min-width: 0; line-height: 1.4; }
.rank-user-copy strong, .rank-user-copy small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rank-user-copy strong { color: var(--hoj-text, #303133); font-size: 13px; }
.rank-user-copy small { color: var(--hoj-text-secondary, #909399); font-size: 11px; }
.mine-label { color: #409eff; font-size: 11px; font-weight: 700; }
.competition-rank-table { width: 100%; }
@media (max-width: 800px) {
  .competition-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .competition-filters { align-items: flex-start; }
}
@media (max-width: 520px) {
  .oi-competition-page { padding-right: 0; padding-left: 0; }
  .competition-heading { align-items: flex-start; }
  .competition-heading h1 { font-size: 19px; }
  .window-filter { align-items: flex-start; }
  .competition-summary-grid { gap: 8px; }
  .summary-card strong { font-size: 18px; }
  .sync-value { font-size: 12px !important; }
}
</style>
