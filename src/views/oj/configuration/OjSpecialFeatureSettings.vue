<template>
  <section class="oj-special-feature-settings">
    <el-card class="feature-family" shadow="never">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-set-up"></i>
        <div>
          <strong>{{ $t('m.OJ_FeatureGroupTitle') }}</strong>
          <p><code>{{ OJ_SPECIAL_FEATURES_GROUP }}</code> {{ $t('m.OJ_FeatureGroupDesc') }}</p>
        </div>
      </div>
      <div class="feature-actions">
        <el-checkbox
          :value="allFeaturesChecked"
          :indeterminate="someFeaturesEnabled && !allFeaturesChecked"
          @change="setAllFeatures"
        >{{ $t('m.Select_All_OJFeatures') }}</el-checkbox>
      </div>
      <div class="feature-list">
        <div v-for="feature in OJ_SPECIAL_FEATURES" :key="feature.key" class="feature-row">
          <div>
            <strong>{{ $t('m.' + feature.labelKey) }}</strong>
            <p>{{ feature.descriptionKey ? $t('m.' + feature.descriptionKey) : $t('m.OJ_FeatureToggleDesc', { feature: $t('m.' + feature.labelKey) }) }}</p>
          </div>
          <el-switch
            v-model="config[OJ_SPECIAL_FEATURES_GROUP][feature.key]"
            :active-text="$t('m.Enabled')"
            :inactive-text="$t('m.Disabled')"
            :aria-label="$t('m.OJ_FeatureSwitchAria', { feature: $t('m.' + feature.labelKey) })"
          />
        </div>
      </div>
    </el-card>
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
.feature-family { overflow: hidden; }
.feature-list { display: grid; grid-template-columns: minmax(0, 1fr); }
.feature-row > div { min-width: 0; }
.feature-row ::v-deep .el-switch__label { font-size: 10px; }
.error-message { margin: 11px 0 0; color: #df5656; font-size: 12px; }
.error-message i { margin-right: 4px; }
</style>
