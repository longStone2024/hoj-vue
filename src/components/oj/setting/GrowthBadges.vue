<template>
  <section class="growth-section">
    <div class="growth-heading">
      <div class="growth-intro">
        <p>{{ $t('m.Growth_Description') }}</p>
      </div>
      <el-button
        size="mini"
        icon="el-icon-refresh"
        :loading="loading"
        :disabled="!badgeFeatureEnabled || saving"
        @click="loadGrowth"
      >{{ $t('m.Growth_Refresh') }}</el-button>
    </div>

    <el-alert
      v-if="!badgeFeatureEnabled"
      class="growth-alert"
      type="info"
      :closable="false"
      show-icon
      :title="$t('m.Growth_FeatureDisabled')"
    ></el-alert>

    <template v-else>
    <el-alert
      v-if="error"
      class="growth-alert"
      type="error"
      :closable="false"
      show-icon
      :title="error"
    ></el-alert>

    <el-skeleton v-if="loading && !growth" :rows="3" animated></el-skeleton>
    <template v-else-if="growth">
      <el-alert
        v-if="!growth.enabled"
        class="growth-alert"
        type="info"
        :closable="false"
        show-icon
        :title="$t('m.Growth_Disabled')"
      ></el-alert>
      <template v-else>
        <div class="growth-summary">
          <div class="growth-level">
            <span class="growth-level-label">{{ $t('m.Growth_Level') }}</span>
            <strong>{{ growth.level }}</strong>
          </div>
          <div class="growth-xp">
            <div class="growth-xp-copy">
              <span>{{ $t('m.Growth_Experience') }}</span>
              <strong>{{ growth.xp }} / {{ growth.nextLevelXp }}</strong>
            </div>
            <el-progress
              :percentage="xpPercentage"
              :show-text="false"
              :stroke-width="8"
            ></el-progress>
          </div>
          <el-tag type="success" effect="plain">
            {{ $t('m.Growth_Solved', { count: growth.solved }) }}
          </el-tag>
        </div>

        <div class="growth-selection">
          <div class="growth-selection-heading">
            <strong>{{ $t('m.Growth_SelectDisplay') }}</strong>
          </div>
          <el-checkbox-group v-model="selectedBadgeCodes" class="badge-wall">
            <el-checkbox
              v-for="badge in badges"
              :key="badge.code"
              :label="badge.code"
              :disabled="!isEarned(badge)"
              class="badge-radio"
            >
              <svg
                class="award"
                :class="{ locked: !isEarned(badge) }"
                viewBox="0 0 80 88"
                aria-hidden="true"
                focusable="false"
              >
                <defs>
                  <linearGradient :id="gradientId(badge)" x1="0" y1="0" x2=".8" y2="1">
                    <stop stop-color="#fff" stop-opacity=".55"></stop>
                    <stop offset=".52" stop-color="#fff" stop-opacity=".04"></stop>
                    <stop offset="1" stop-color="#11264b" stop-opacity=".27"></stop>
                  </linearGradient>
                </defs>
                <g :fill="badgeColor(badge)" class="award-medallion">
                  <path d="M23 51L12 84l15-6 8 9 7-29M57 51l11 33-15-6-8 9-7-29"></path>
                  <path d="M22 58l-6 20 5-2 5-17M58 58l6 20-5-2-5-17" fill="white" opacity=".55"></path>
                  <path d="M40 2l20 5 14 15 2 21-9 18-18 10H31L13 61 4 43l2-21L20 7z" stroke="#fff" stroke-width="2"></path>
                  <circle cx="40" cy="36" r="30" fill="none" stroke="#fff" stroke-width="1.5" stroke-opacity=".74"></circle>
                  <circle cx="40" cy="36" r="27" :fill="`url(#${gradientId(badge)})`"></circle>
                </g>
                <g fill="none" stroke="white" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
                  <path v-if="badge.code === 'FIRST'" d="M40 51V37Q25 38 24 24Q39 23 40 37Q40 20 56 19Q57 36 40 37M31 51h18"></path>
                  <path v-else-if="badge.code === 'TEN'" d="M30 53V19M31 22Q37 17 44 21T55 21L52 30l3 8q-6 4-13 0t-11 0"></path>
                  <path v-else-if="badge.code === 'FIFTY'" d="M40 20a16 16 0 1 1-.1 0M49 27l-6 12-12 6 6-12z"></path>
                  <path v-else-if="badge.code === 'HUNDRED'" d="M40 18l5 11 13 2-9 9 2 12-11-6-11 6 2-12-9-9 13-2z"></path>
                  <path v-else-if="badge.code === 'FIVE_HUNDRED'" d="M20 49l14-25 8 14 6-18 13 29zM29 33l5 3 4-4M44 31l5 3 4-4"></path>
                  <path v-else-if="badge.code === 'THOUSAND'" d="M29 21h22v8q0 14-11 14T29 29zM29 25h-7q0 11 10 12M51 25h7q0 11-10 12M40 43v8m-8 1h16"></path>
                  <path v-else-if="badge.code === 'RETRY'" d="M39 18q2 8-7 14-10 9 1 18 7 5 15 0 13-8 3-24l-4 7q1-10-8-15zM40 51q-7-5 1-13 7 8 0 13"></path>
                  <path v-else-if="badge.code === 'SEVEN_DAYS'" d="M25 25h30v26H25zM25 32h30M32 21v7m16-7v7M33 41l5 5 9-10"></path>
                  <path v-else-if="badge.code === 'DAILY_FIRST'" d="M31 36a9 9 0 1 0 18 0 9 9 0 1 0-18 0M40 18v4m0 28v4M22 36h4m28 0h4M27 23l3 3m20 20 3 3M27 49l3-3m20-20 3-3"></path>
                  <path v-else-if="badge.code === 'DAILY_THIRTY'" d="M24 27l8 7 8-13 8 13 8-7-4 19H28zM30 51h20"></path>
                  <path v-else-if="badge.code === 'VIS_FIRST'" d="M23 48h34M27 43V32m9 11V20m9 23V27m9 16V16"></path>
                  <path v-else-if="badge.code === 'VIS_TEN'" d="M48 30a12 12 0 1 1-24 0 12 12 0 0 1 24 0m-3 9 12 12"></path>
                  <path v-else-if="badge.code === 'VIS_THIRTY'" d="M40 51V25Q32 19 22 22v25Q32 45 40 51Q48 45 58 47V22Q48 19 40 25"></path>
                  <path v-else-if="badge.code === 'VIS_ALL'" d="M40 16l17 10v20L40 56 23 46V26zM23 26l17 10 17-10M40 36v20"></path>
                  <path v-else d="M29 24L18 36l11 12m22-24 11 12-11 12M45 19L35 53"></path>
                </g>
                <path v-if="isEarned(badge)" fill="#ffe494" d="M58 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM22 47l1.4 4.6L28 53l-4.6 1.4L22 59l-1.4-4.6L16 53l4.6-1.4z"></path>
                <g v-else>
                  <circle cx="60" cy="60" r="12" fill="#eef2f6" stroke="#fff" stroke-width="2"></circle>
                  <rect x="54" y="59" width="12" height="9" rx="2" fill="#60738a"></rect>
                  <path d="M56 60v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#60738a" stroke-width="2.5"></path>
                </g>
              </svg>
              <b>{{ $t(`m.Growth_Badge_${badge.code}`) }}</b>
              <span v-if="isEarned(badge)">{{ $t('m.Growth_Earned') }}</span>
              <span v-else>{{ badge.progress }} / {{ badge.target }}</span>
            </el-checkbox>
          </el-checkbox-group>
        </div>

        <div class="growth-preview">
          <div class="growth-preview-copy">
            <span>{{ $t('m.Growth_DisplayPreview') }}</span>
            <strong v-if="selectedBadges.length">{{ $t('m.Growth_SelectedCount', { count: selectedBadges.length }) }}</strong>
            <strong v-else>{{ $t('m.Growth_NoneSelected') }}</strong>
          </div>
          <div class="growth-preview-list">
            <el-tag
              v-for="badge in selectedBadges"
              :key="badge.code"
              type="success"
              effect="plain"
              size="small"
            ><i class="el-icon-medal"></i> {{ $t(`m.Growth_Badge_${badge.code}`) }}</el-tag>
          </div>
          <el-button
            type="primary"
            size="small"
            :loading="saving"
            :disabled="loading"
            @click="saveShowcase"
          >{{ $t('m.Growth_SaveShowcase') }}</el-button>
        </div>
      </template>
    </template>
    </template>
  </section>
</template>

<script>
import api from '@/common/api'
import myMessage from '@/common/message'
import { getSelectedOj } from '@/common/oj'
import { isOjSpecialFeatureEnabled, OJ_SPECIAL_FEATURES_SETTINGS_EVENT } from '@/common/ojSpecialFeatures'

const BADGE_CODES = [
  'FIRST', 'TEN', 'FIFTY', 'HUNDRED', 'FIVE_HUNDRED', 'THOUSAND',
  'RETRY', 'SEVEN_DAYS', 'DAILY_FIRST', 'DAILY_THIRTY',
  'VIS_FIRST', 'VIS_TEN', 'VIS_THIRTY', 'VIS_ALL', 'VIS_PRACTICE'
]
const COLORS = {
  FIRST: '#079272', TEN: '#93a2b5', FIFTY: '#93a2b5', HUNDRED: '#93a2b5',
  FIVE_HUNDRED: '#93a2b5', THOUSAND: '#93a2b5', RETRY: '#93a2b5',
  SEVEN_DAYS: '#93a2b5', DAILY_FIRST: '#93a2b5', DAILY_THIRTY: '#93a2b5',
  VIS_FIRST: '#008c84', VIS_TEN: '#93a2b5', VIS_THIRTY: '#93a2b5',
  VIS_ALL: '#93a2b5', VIS_PRACTICE: '#93a2b5'
}

export default {
  name: 'GrowthBadges',
  data() {
    return {
      loading: false,
      saving: false,
      error: '',
      growth: null,
      badgeFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'badgeDisplay'),
      selectedBadgeCodes: [],
      growthRequestId: 0
    }
  },
  computed: {
    badges() {
      const received = this.growth && Array.isArray(this.growth.badges) ? this.growth.badges : []
      const byCode = {}
      received.forEach(badge => { byCode[badge.code] = badge })
      return BADGE_CODES.map(code => byCode[code] || { code, target: 0, progress: 0, earnedAt: null, slot: null })
    },
    selectedBadges() {
      return this.badges.filter(badge => this.selectedBadgeCodes.includes(badge.code) && this.isEarned(badge))
    },
    xpPercentage() {
      const start = Number(this.growth && this.growth.levelStart) || 0
      const next = Number(this.growth && this.growth.nextLevelXp) || 0
      const current = Number(this.growth && this.growth.xp) || 0
      if (next <= start) return 0
      return Math.max(0, Math.min(100, Math.round(((current - start) / (next - start)) * 100)))
    }
  },
  created() {
    this.updateFeatureState()
    window.addEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.updateFeatureState)
  },
  beforeDestroy() {
    window.removeEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.updateFeatureState)
    this.growthRequestId += 1
  },
  methods: {
    updateFeatureState() {
      const enabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'badgeDisplay')
      this.badgeFeatureEnabled = enabled
      if (enabled) {
        this.loadGrowth()
      } else {
        this.growthRequestId += 1
        this.growth = null
        this.selectedBadgeCodes = []
        this.loading = false
        this.saving = false
      }
    },
    async loadGrowth() {
      if (!this.badgeFeatureEnabled || this.loading) return
      const requestId = ++this.growthRequestId
      this.loading = true
      this.error = ''
      try {
        const response = await api.getMyGrowth()
        if (requestId !== this.growthRequestId || !this.badgeFeatureEnabled) return
        const body = response && response.data
        const data = body && body.data
        if (!data || typeof data !== 'object') throw new Error('Invalid growth response')
        this.growth = data
        this.selectedBadgeCodes = this.badges
          .filter(badge => this.isEarned(badge) && badge.slot !== null && badge.slot !== undefined)
          .map(badge => badge.code)
      } catch (error) {
        if (requestId === this.growthRequestId) this.error = this.$t('m.Growth_LoadFailed')
      } finally {
        if (requestId === this.growthRequestId) this.loading = false
      }
    },
    async saveShowcase() {
      if (!this.badgeFeatureEnabled || !this.growth || this.saving) return
      const showcase = this.selectedBadges.map(badge => badge.code)
      this.saving = true
      this.error = ''
      try {
        await api.updateGrowthPreferences(showcase)
        myMessage.success(this.$t('m.Growth_SaveSuccess'))
      } catch (error) {
        this.error = this.$t('m.Growth_SaveFailed')
      } finally {
        this.saving = false
      }
    },
    isEarned(badge) {
      return !!(badge && badge.earnedAt)
    },
    badgeColor(badge) {
      return this.isEarned(badge) ? (COLORS[badge.code] || '#4389c7') : '#93a2b5'
    },
    gradientId(badge) {
      return `growth-award-${badge.code.toLowerCase().replace(/_/g, '-')}`
    }
  }
}
</script>

<style scoped>
.growth-section {
  --hoj-surface: rgba(255, 255, 255, .68);
  --growth-summary-background: linear-gradient(135deg, rgba(255, 255, 255, .78), rgba(225, 239, 255, .48));
  color: var(--hoj-text, #303133);
}
.growth-heading,
.growth-selection-heading,
.growth-xp-copy {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.growth-heading { margin-bottom: 18px; }
.growth-intro { min-width: 0; }
.growth-heading p { margin: 0; color: var(--hoj-text-muted, #909399); font-size: 12px; line-height: 1.6; }
.growth-alert { margin: 0 0 16px; }
.growth-summary {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 22px;
  padding: 16px;
  border: 1px solid var(--hoj-border, #dcdfe6);
  border-radius: 8px;
  background: var(--growth-summary-background);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 8px 24px rgba(39, 65, 95, .10), inset 0 1px 0 rgba(255, 255, 255, .52);
}
.growth-level { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
.growth-level-label,
.growth-xp-copy { color: var(--hoj-text-secondary, #606266); font-size: 12px; }
.growth-level strong { color: var(--hoj-accent, #409eff); font-size: 25px; }
.growth-xp { flex: 1; min-width: 120px; }
.growth-xp-copy { margin-bottom: 8px; }
.growth-xp-copy strong { color: var(--hoj-text, #303133); }
.growth-selection-heading { margin: 0 0 14px; color: var(--hoj-text, #303133); font-size: 13px; }
.badge-wall {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
  gap: 10px;
  width: 100%;
}
.badge-wall ::v-deep .badge-radio {
  display: flex;
  align-items: stretch;
  width: 100%;
  min-height: 142px;
  margin: 0;
  padding: 10px 8px;
  box-sizing: border-box;
  border: 1px solid var(--hoj-border, #e4e7ed);
  border-radius: 8px;
  background: var(--hoj-surface, rgba(255, 255, 255, .68));
  transition: border-color .16s ease, box-shadow .16s ease, transform .16s ease;
}
.badge-wall ::v-deep .badge-radio:not(.is-disabled):hover {
  border-color: var(--hoj-accent, #409eff);
  transform: translateY(-2px);
}
.badge-wall ::v-deep .badge-radio.is-checked {
  border-color: var(--hoj-accent, #409eff);
  box-shadow: 0 0 0 2px var(--hoj-surface, #fff), 0 0 0 3px var(--hoj-accent, #409eff);
}
.badge-wall ::v-deep .badge-radio.is-disabled { cursor: not-allowed; opacity: .75; }
.badge-wall ::v-deep .badge-radio .el-checkbox__input { display: none; }
.badge-wall ::v-deep .badge-radio .el-checkbox__label {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 0;
  color: var(--hoj-text, #303133);
  white-space: normal;
  text-align: center;
}
.award { display: block; width: 64px; height: 70px; margin: 0 auto 5px; overflow: visible; }
.award.locked .award-medallion { opacity: .88; }
.badge-wall b { display: block; margin-top: 1px; font-size: 12px; line-height: 1.4; }
.badge-wall span { display: block; margin-top: 3px; color: var(--hoj-text-muted, #909399); font-size: 11px; }
.badge-wall ::v-deep .badge-radio.is-checked .el-checkbox__label b { color: var(--hoj-accent, #409eff); }
.growth-preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
  padding: 10px 14px;
  border: 1px dashed var(--hoj-border, #dcdfe6);
  border-radius: 8px;
  background: var(--hoj-surface, rgba(255, 255, 255, .68));
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--hoj-text-secondary, #606266);
  font-size: 12px;
}
.growth-preview-copy { display: flex; flex-direction: column; gap: 4px; white-space: nowrap; }
.growth-preview-list { display: flex; flex: 1; flex-wrap: wrap; gap: 6px; }
.growth-preview strong { color: var(--hoj-text, #303133); }
@media (max-width: 600px) {
  .growth-summary { align-items: flex-start; flex-wrap: wrap; gap: 12px 18px; }
  .growth-xp { order: 3; flex-basis: 100%; }
  .badge-wall { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>

<style>
:root[data-theme='dark'] .growth-section {
  --hoj-surface: rgba(34, 39, 49, .76);
  --growth-summary-background: linear-gradient(135deg, rgba(55, 65, 79, .78), rgba(31, 36, 45, .72));
}
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .growth-section {
  --hoj-surface: rgba(255, 255, 255, .69);
  --growth-summary-background: linear-gradient(135deg, rgba(255, 255, 255, .76), rgba(235, 243, 250, .54));
}
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .growth-section {
  --hoj-surface: rgba(55, 55, 63, .69);
  --growth-summary-background: linear-gradient(135deg, rgba(70, 70, 82, .78), rgba(43, 43, 53, .68));
}
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .growth-section {
  --hoj-surface: rgba(255, 255, 255, .753);
  --growth-summary-background: linear-gradient(135deg, rgba(255, 255, 255, .82), rgba(236, 242, 248, .62));
}
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .growth-section {
  --hoj-surface: rgba(55, 55, 63, .753);
  --growth-summary-background: linear-gradient(135deg, rgba(65, 65, 76, .82), rgba(39, 39, 49, .72));
}
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .growth-section {
  --hoj-surface: rgba(255, 255, 255, .78);
  --growth-summary-background: linear-gradient(135deg, rgba(255, 255, 255, .84), rgba(240, 245, 249, .62));
}
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .growth-section {
  --hoj-surface: rgba(55, 55, 63, .78);
  --growth-summary-background: linear-gradient(135deg, rgba(66, 66, 78, .83), rgba(44, 44, 54, .72));
}
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .growth-section {
  --hoj-surface: rgba(255, 255, 255, .68);
  --growth-summary-background: linear-gradient(135deg, rgba(255, 255, 255, .78), rgba(216, 223, 232, .62));
}
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .growth-section {
  --hoj-surface: rgba(42, 42, 58, .76);
  --growth-summary-background: linear-gradient(135deg, rgba(62, 62, 79, .82), rgba(28, 28, 44, .78));
}
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .growth-summary,
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .growth-summary { border-radius: 15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .growth-summary,
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .growth-summary { border-radius: 15px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .growth-summary,
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .growth-summary { border-radius: 6px; }
</style>
