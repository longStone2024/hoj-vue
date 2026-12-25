<template>
  <section class="notification-settings">
    <div class="notification-intro">
      <div>
        <h2>{{ $t('m.Notification_SettingsTitle') }}</h2>
        <p>{{ $t('m.Notification_SettingsDesc') }}</p>
      </div>
      <el-tag size="mini" type="info" class="oj-tag">{{ ojOrigin || $t('m.OJ_NotSelected') }}</el-tag>
    </div>

    <el-card shadow="never" class="module-card">
      <div slot="header" class="module-heading"><i class="el-icon-bell"></i><strong>{{ $t('m.Notification_SectionTitle') }}</strong></div>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Notification_JudgeResultTitle') }}</strong>
          <p>{{ $t('m.Notification_JudgeResultDesc') }}</p>
        </div>
        <el-switch v-model="settings.judgeResult" :disabled="!ojOrigin" :aria-label="$t('m.Notification_JudgeResultTitle')"></el-switch>
      </div>
      <template v-if="pointsSystemEnabled">
        <el-divider></el-divider>
        <div class="module-option">
          <div>
            <strong>{{ $t('m.Notification_GrowthTitle') }}</strong>
            <p>{{ $t('m.Notification_GrowthDesc') }}</p>
          </div>
          <el-switch v-model="settings.growthNotification" :disabled="!ojOrigin" :aria-label="$t('m.Notification_GrowthTitle')"></el-switch>
        </div>
      </template>
      <el-divider></el-divider>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Notification_HideUnreadTitle') }}</strong>
          <p>{{ $t('m.Notification_HideUnreadDesc') }}</p>
        </div>
        <el-switch v-model="settings.hideUnreadMessages" :disabled="!ojOrigin" :aria-label="$t('m.Notification_HideUnreadTitle')"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option frequency-option">
        <div>
          <strong>{{ $t('m.Notification_FrequencyTitle') }}</strong>
          <p>{{ $t('m.Notification_FrequencyDesc') }}</p>
        </div>
        <div class="frequency-controls">
          <el-select v-model="frequencyPreset" :disabled="!ojOrigin || settings.hideUnreadMessages" size="small" class="frequency-select" :aria-label="$t('m.Notification_FrequencyTitle')">
            <el-option :label="$t('m.Notification_Frequency30Seconds')" value="30"></el-option>
            <el-option :label="$t('m.Notification_Frequency1Minute')" value="60"></el-option>
            <el-option :label="$t('m.Notification_Frequency3Minutes')" value="180"></el-option>
            <el-option :label="$t('m.Notification_Frequency5Minutes')" value="300"></el-option>
            <el-option :label="$t('m.Notification_Frequency10Minutes')" value="600"></el-option>
            <el-option :label="$t('m.Notification_FrequencyCustom')" value="custom"></el-option>
          </el-select>
          <div v-if="frequencyPreset === 'custom'" class="custom-frequency">
            <el-input-number v-model="customFrequencySeconds" :min="1" :max="86400" :step="1" :disabled="!ojOrigin || settings.hideUnreadMessages" size="small" @change="applyCustomFrequency"></el-input-number>
            <span>{{ $t('m.Notification_FrequencySecondsUnit') }}</span>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" class="module-card">
      <div slot="header" class="module-heading"><i class="el-icon-monitor"></i><strong>{{ $t('m.Notification_SystemSectionTitle') }}</strong></div>
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Notification_SystemTitle') }}</strong>
          <p>{{ $t('m.Notification_SystemDesc') }}</p>
        </div>
        <el-switch :value="settings.systemNotifications" :disabled="!ojOrigin" :aria-label="$t('m.Notification_SystemTitle')" @change="setSystemNotifications"></el-switch>
      </div>
      <el-divider></el-divider>
      <div class="module-option" :class="{ muted: !settings.systemNotifications }">
        <div>
          <strong>{{ $t('m.Notification_KeepActiveTitle') }}</strong>
          <p>{{ $t('m.Notification_KeepActiveDesc') }}</p>
        </div>
        <el-switch v-model="settings.keepActive" :disabled="!ojOrigin || !settings.systemNotifications" :aria-label="$t('m.Notification_KeepActiveTitle')"></el-switch>
      </div>
      <el-alert
        v-if="systemNotificationError"
        class="system-notification-error"
        type="error"
        :closable="false"
        show-icon
        :title="systemNotificationError"
      ></el-alert>
    </el-card>

    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
    <div class="settings-footer">
      <span><i class="el-icon-lock"></i> {{ $t('m.Notification_LocalOnly') }}</span>
      <el-button size="mini" :disabled="!ojOrigin" @click="resetSettings">{{ $t('m.Restore_Default') }}</el-button>
    </div>
  </section>
</template>

<script>
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  getNotificationSettings,
  saveNotificationSettings
} from '@/common/notificationSettings'
import { isOjSpecialFeatureEnabled, OJ_SPECIAL_FEATURES_SETTINGS_EVENT } from '@/common/ojSpecialFeatures'

const PRESET_FREQUENCIES = [30, 60, 180, 300, 600]

export default {
  name: 'NotificationSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    const settings = getNotificationSettings(this.ojOrigin)
    return {
      settings,
      customFrequencySeconds: settings.unreadFrequencySeconds,
      errorMessage: '',
      systemNotificationError: '',
      pointsSystemEnabled: isOjSpecialFeatureEnabled(this.ojOrigin, 'badgeDisplay')
    }
  },
  created() {
    window.addEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshPointsSystemState)
  },
  beforeDestroy() {
    window.removeEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshPointsSystemState)
  },
  computed: {
    frequencyPreset: {
      get() {
        return PRESET_FREQUENCIES.includes(Number(this.settings.unreadFrequencySeconds))
          ? String(this.settings.unreadFrequencySeconds)
          : 'custom'
      },
      set(value) {
        if (value === 'custom') {
          if (PRESET_FREQUENCIES.includes(Number(this.settings.unreadFrequencySeconds))) {
            this.settings.unreadFrequencySeconds = this.customFrequencySeconds
          }
        } else {
          this.settings.unreadFrequencySeconds = Number(value)
        }
      }
    }
  },
  watch: {
    ojOrigin() {
      this.settings = getNotificationSettings(this.ojOrigin)
      this.customFrequencySeconds = this.settings.unreadFrequencySeconds
      this.refreshPointsSystemState()
      this.errorMessage = ''
      this.systemNotificationError = ''
    },
    settings: {
      deep: true,
      handler() {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try {
          saveNotificationSettings(this.ojOrigin, this.settings)
        } catch (error) {
          this.errorMessage = error.message ? this.$t(error.message) : this.$t('m.Notification_SaveFailed')
        }
      }
    }
  },
  methods: {
    refreshPointsSystemState() {
      this.pointsSystemEnabled = isOjSpecialFeatureEnabled(this.ojOrigin, 'badgeDisplay')
    },
    applyCustomFrequency(value) {
      const seconds = Number(value)
      if (Number.isFinite(seconds)) this.settings.unreadFrequencySeconds = Math.min(86400, Math.max(1, Math.floor(seconds)))
    },
    async setSystemNotifications(enabled) {
      this.systemNotificationError = ''
      if (!enabled) {
        this.settings.systemNotifications = false
        this.settings.keepActive = false
        return
      }
      if (typeof window === 'undefined' || !('Notification' in window)) {
        this.systemNotificationError = this.$t('m.Notification_SystemUnsupported')
        return
      }
      try {
        let permission = window.Notification.permission
        if (permission === 'default') permission = await window.Notification.requestPermission()
        if (permission !== 'granted') {
          this.settings.systemNotifications = false
          this.settings.keepActive = false
          this.systemNotificationError = this.$t(permission === 'denied'
            ? 'm.Notification_SystemPermissionDenied'
            : 'm.Notification_SystemPermissionFailed')
          return
        }
        this.settings.systemNotifications = true
      } catch (error) {
        this.settings.systemNotifications = false
        this.settings.keepActive = false
        this.systemNotificationError = this.$t('m.Notification_SystemPermissionFailed')
      }
    },
    resetSettings() {
      this.settings = { ...DEFAULT_NOTIFICATION_SETTINGS }
      this.customFrequencySeconds = DEFAULT_NOTIFICATION_SETTINGS.unreadFrequencySeconds
      this.systemNotificationError = ''
      this.$message.success(this.$t('m.Notification_Restored'))
    }
  }
}
</script>

<style scoped>
.notification-settings { color: #344256; }
.notification-intro { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.notification-intro h2 { margin: 0 0 5px; font-size: 17px; }
.notification-intro p { margin: 0; color: #7e8a99; font-size: 12px; line-height: 1.55; }
.oj-tag { max-width: 44%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.module-card { margin-bottom: 14px; border-color: #e8edf3; border-radius: 12px; }
.module-heading { display: flex; align-items: center; gap: 8px; color: #344256; font-size: 14px; }
.module-heading i { color: #478fc9; font-size: 17px; }
.module-option { display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.module-option strong { font-size: 13px; }
.module-option p { margin: 5px 0 0; color: #8491a1; font-size: 12px; line-height: 1.55; }
.module-option .el-switch { flex: 0 0 auto; }
.module-option.muted { opacity: .55; }
.frequency-controls { display: flex; align-items: center; justify-content: flex-end; gap: 9px; flex: 0 0 auto; }
.frequency-select { width: 180px; }
.custom-frequency { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.custom-frequency .el-input-number { width: 120px; }
.system-notification-error { margin-top: 16px; }
.settings-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: #9aa4b1; font-size: 11px; }
.error-message { color: #e45656; font-size: 12px; }
@media (max-width: 680px) {
  .notification-intro { align-items: flex-start; }
  .module-option { align-items: flex-start; }
  .frequency-controls { flex-wrap: wrap; }
  .frequency-select { max-width: 145px; }
}
</style>
