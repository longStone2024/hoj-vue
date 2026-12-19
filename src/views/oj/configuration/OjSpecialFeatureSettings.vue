<template>
  <section class="oj-special-feature-settings">
    <p class="settings-note">{{ $t('m.OJ_FeaturesSavedPerInstance') }}</p>
    <div class="feature-family">
      <header class="family-heading">
        <strong>{{ OJ_SPECIAL_FEATURES_GROUP }}</strong>
        <span>{{ $t('m.Zzzsh_Description') }}</span>
        <el-checkbox
          class="select-all-features"
          :value="allFeaturesChecked"
          :indeterminate="someFeaturesEnabled && !allFeaturesChecked"
          @change="setAllFeatures"
        >{{ $t('m.Select_All_OJFeatures') }}</el-checkbox>
      </header>
      <div class="feature-list">
        <div v-for="feature in OJ_SPECIAL_FEATURES" :key="feature.key" class="feature-row">
          <span>{{ $t('m.' + feature.labelKey) }}</span>
          <el-switch
            v-model="config[OJ_SPECIAL_FEATURES_GROUP][feature.key]"
            :active-text="$t('m.Enabled')"
            :inactive-text="$t('m.Disabled')"
            :aria-label="$t('m.OJ_FeatureSwitchAria', { feature: $t('m.' + feature.labelKey) })"
          />
        </div>
      </div>
    </div>
    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
  </section>
</template>

<script>
import {
  getOjSpecialFeatures,
  OJ_SPECIAL_FEATURES,
  OJ_SPECIAL_FEATURES_GROUP,
  saveOjSpecialFeatures
} from '@/common/ojSpecialFeatures'

export default {
  name: 'OjSpecialFeatureSettings',
  props: {
    ojOrigin: { type: String, default: '' }
  },
  data() {
    return {
      OJ_SPECIAL_FEATURES,
      OJ_SPECIAL_FEATURES_GROUP,
      config: getOjSpecialFeatures(this.ojOrigin),
      errorMessage: ''
    }
  },
  computed: {
    allFeaturesChecked() {
      const features = this.config[OJ_SPECIAL_FEATURES_GROUP]
      return OJ_SPECIAL_FEATURES.every(feature => features[feature.key] === true)
    },
    someFeaturesEnabled() {
      const features = this.config[OJ_SPECIAL_FEATURES_GROUP]
      return OJ_SPECIAL_FEATURES.some(feature => features[feature.key] === true)
    }
  },
  methods: {
    setAllFeatures(enabled) {
      const features = { ...this.config[OJ_SPECIAL_FEATURES_GROUP] }
      OJ_SPECIAL_FEATURES.forEach((feature) => {
        features[feature.key] = enabled === true
      })
      this.$set(this.config, OJ_SPECIAL_FEATURES_GROUP, features)
    }
  },
  watch: {
    ojOrigin() {
      this.config = getOjSpecialFeatures(this.ojOrigin)
      this.errorMessage = ''
    },
    config: {
      deep: true,
      handler(config) {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try {
          saveOjSpecialFeatures(this.ojOrigin, config)
        } catch (error) {
          this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.OJ_FeaturesSaveFailed')
        }
      }
    }
  }
}
</script>

<style scoped>
.oj-special-feature-settings { color: #344256; }
.settings-note { margin: 0 0 13px; color: #8492a3; font-size: 12px; line-height: 1.6; }
.feature-family { overflow: hidden; border: 1px solid #e8edf3; border-radius: 9px; }
.family-heading { display: flex; align-items: center; flex-wrap: wrap; gap: 9px; padding: 12px 14px; border-bottom: 1px solid #e8edf3; background: #f8fafc; }
.family-heading strong { color: #344256; font-size: 13px; }
.family-heading span { color: #8a98a9; font-size: 11px; }
.select-all-features { margin-left: auto; white-space: nowrap; }
.feature-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.feature-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 48px; padding: 8px 14px; border-bottom: 1px solid #f0f2f5; }
.feature-row:nth-child(odd) { border-right: 1px solid #f0f2f5; }
.feature-row span { font-size: 13px; }
.feature-row ::v-deep .el-switch__label { font-size: 10px; }
.error-message { margin: 11px 0 0; color: #df5656; font-size: 12px; }
.error-message i { margin-right: 4px; }
@media (max-width: 680px) {
  .feature-list { grid-template-columns: 1fr; }
  .feature-row:nth-child(odd) { border-right: 0; }
}
</style>
