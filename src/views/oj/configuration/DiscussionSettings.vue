<template>
  <section class="discussion-settings">
    <div class="settings-intro">
      <div>
        <h2>{{ $t('m.Discussion_SettingsTitle') }}</h2>
        <p>{{ $t('m.Discussion_QuickJumpDesc') }}</p>
      </div>
      <el-tag v-if="ojOrigin" size="mini" type="info">{{ ojOrigin }}</el-tag>
    </div>
    <el-card shadow="never" class="settings-card">
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Discussion_QuickJump') }}</strong>
          <p>{{ $t('m.Discussion_QuickJumpDesc') }}</p>
        </div>
        <el-switch
          :value="enabled"
          :disabled="!ojOrigin"
          :aria-label="$t('m.Discussion_QuickJump')"
          @change="setEnabled"
        ></el-switch>
      </div>
      <div class="settings-footer">
        <span>{{ $t('m.Discussion_SettingsSavedPerOJ') }}</span>
      </div>
    </el-card>
  </section>
</template>

<script>
import {
  getDiscussionQuickJumpEnabled,
  setDiscussionQuickJumpEnabled
} from '@/common/discussionQuickJump'

export default {
  name: 'DiscussionSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return { enabled: getDiscussionQuickJumpEnabled(this.ojOrigin) }
  },
  watch: {
    ojOrigin() {
      this.enabled = getDiscussionQuickJumpEnabled(this.ojOrigin)
    }
  }, 
  methods: {
    setEnabled(value) {
      try {
        this.enabled = setDiscussionQuickJumpEnabled(value, this.ojOrigin)
      } catch (error) {
        this.$message.error(this.$t('m.Discussion_SettingsSaveFailed'))
      }
    }
  }
}
</script>

<style scoped>
.discussion-settings { color: #344256; }
.settings-intro { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.settings-intro h2 { margin: 0 0 5px; font-size: 17px; }
.settings-intro p { margin: 0; color: #8491a1; font-size: 12px; line-height: 1.6; }
.settings-card { margin-bottom: 13px; border-color: #e8edf3; border-radius: 12px; }
.module-option { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 4px 2px 14px; }
.module-option strong { color: #344256; font-size: 13px; }
.module-option p { margin: 5px 0 0; color: #8491a1; font-size: 11px; line-height: 1.55; }
.settings-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 11px; border-top: 1px solid #edf1f5; color: #9aa4b1; font-size: 11px; }
@media (max-width: 620px) {
  .settings-intro { align-items: flex-start; flex-direction: column; }
  .module-option { align-items: flex-start; }
}
</style>
