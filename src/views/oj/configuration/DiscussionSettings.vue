<template>
  <section class="discussion-settings">
    <el-card shadow="never" class="settings-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-chat-line-square"></i>
        <div><strong>{{ $t('m.Discussion_SettingsTitle') }}</strong><p>{{ $t('m.Discussion_PageDesc') }}</p></div>
      </div>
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
      <div class="module-option">
        <div>
          <strong>{{ $t('m.Discussion_CopyMarkdown') }}</strong>
          <p>{{ $t('m.Discussion_CopyMarkdownDesc') }}</p>
        </div>
        <el-switch
          :value="copyMarkdownEnabled"
          :disabled="!ojOrigin"
          :aria-label="$t('m.Discussion_CopyMarkdown')"
          @change="setCopyMarkdownEnabled"
        ></el-switch>
      </div>
      <el-divider class="copy-markdown-divider"></el-divider>
    </el-card>

    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
  </section>
</template>

<script>
import {
  getDiscussionQuickJumpEnabled,
  setDiscussionQuickJumpEnabled,
  getDiscussionCopyMarkdownEnabled,
  setDiscussionCopyMarkdownEnabled
} from '@/common/discussionQuickJump'
import myMessage from '@/common/message'

export default {
  name: 'DiscussionSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return {
      enabled: getDiscussionQuickJumpEnabled(this.ojOrigin),
      copyMarkdownEnabled: getDiscussionCopyMarkdownEnabled(this.ojOrigin),
      errorMessage: ''
    }
  },
  watch: {
    ojOrigin() {
      this.enabled = getDiscussionQuickJumpEnabled(this.ojOrigin)
      this.copyMarkdownEnabled = getDiscussionCopyMarkdownEnabled(this.ojOrigin)
      this.errorMessage = ''
    }
  },
  methods: {
    setEnabled(value) {
      try {
        this.enabled = setDiscussionQuickJumpEnabled(value, this.ojOrigin)
        this.errorMessage = ''
      } catch (error) {
        this.errorMessage = this.$t('m.Discussion_SettingsSaveFailed')
        myMessage.error(this.errorMessage)
      }
    },
    setCopyMarkdownEnabled(value) {
      try {
        this.copyMarkdownEnabled = setDiscussionCopyMarkdownEnabled(value, this.ojOrigin)
        this.errorMessage = ''
      } catch (error) {
        this.errorMessage = this.$t('m.Discussion_SettingsSaveFailed')
        myMessage.error(this.errorMessage)
      }
    }
  }
}
</script>

<style scoped>
.discussion-settings { color: #344256; }
</style>
