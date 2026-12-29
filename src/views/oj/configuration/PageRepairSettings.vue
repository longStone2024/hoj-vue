<template>
  <section class="page-repair-settings">
    <el-card shadow="never" class="repair-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-magic-stick"></i>
        <div><strong>{{ $t('m.PageRepair_AppearanceTitle') }}</strong><p>{{ $t('m.PageRepair_AppearanceDesc') }}</p></div>
      </div>
      <div class="repair-row">
        <div class="navbar-repair-control">
          <strong>{{ $t('m.PageRepair_NavbarAutoFit') }}</strong>
          <p>{{ $t('m.PageRepair_NavbarAutoFitDesc') }}</p>
          <el-radio-group
            v-if="config.navbarAutoFit"
            v-model="config.navbarLayoutMode"
            class="navbar-layout-modes"
            :aria-label="$t('m.PageRepair_NavbarLayoutModeAria')"
            :disabled="!ojOrigin"
          >
            <el-radio label="mobile">{{ $t('m.PageRepair_NavbarModeMobile') }}</el-radio>
            <el-radio label="adaptive">{{ $t('m.PageRepair_NavbarModeAdaptive') }}</el-radio>
            <el-radio label="collapse">{{ $t('m.PageRepair_NavbarModeCollapse') }}</el-radio>
          </el-radio-group>
        </div>
        <el-switch v-model="config.navbarAutoFit" :disabled="!ojOrigin" :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :aria-label="$t('m.PageRepair_NavbarAutoFitAria')"></el-switch>
      </div>
    </el-card>
    <el-card shadow="never" class="repair-card">
      <div slot="header" class="configuration-section-heading">
        <i class="el-icon-s-operation"></i>
        <div><strong>{{ $t('m.PageRepair_PracticalTitle') }}</strong><p>{{ $t('m.PageRepair_PracticalDesc') }}</p></div>
      </div>
      <div class="repair-row">
        <div><strong>{{ $t('m.PageRepair_OtherPager') }}</strong><p>{{ $t('m.PageRepair_OtherPagerDesc') }}</p></div>
        <el-switch v-model="config.otherPagerJump" :disabled="!ojOrigin"  :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :aria-label="$t('m.PageRepair_OtherPagerAria')"></el-switch>
      </div>
      <div class="repair-row">
        <div><strong>{{ $t('m.PageRepair_DefaultTags') }}</strong><p>{{ $t('m.PageRepair_DefaultTagsDesc') }}</p></div>
        <el-switch v-model="config.defaultShowTags" :disabled="!ojOrigin"  :active-text="$t('m.Enabled')" :inactive-text="$t('m.Disabled')" :aria-label="$t('m.PageRepair_DefaultTagsAria')"></el-switch>
      </div>
    </el-card>
    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
  </section>
</template>

<script>
import { getPageRepairConfig, savePageRepairConfig } from '@/common/pageRepair'

export default {
  name: 'PageRepairSettings',
  props: { ojOrigin: { type: String, default: '' } },
  data() {
    return { config: getPageRepairConfig(this.ojOrigin), errorMessage: '' }
  },
  watch: {
    ojOrigin() {
      this.config = getPageRepairConfig(this.ojOrigin)
      this.errorMessage = ''
    },
    config: {
      deep: true,
      handler(config) {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try { savePageRepairConfig(this.ojOrigin, config) } catch (error) { this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.PageRepair_SaveFailed') }
      }
    }
  }
}
</script>

<style scoped>
.page-repair-settings { color: #344256; }
.repair-row p { margin: 0; color: #8491a1; font-size: 12px; line-height: 1.6; }
.repair-card { margin-bottom: 14px; border-color: #e8edf3; border-radius: 10px; }
.repair-row strong { color: #344256; font-size: 13px; }
.repair-row small { color: #8b97a6; font-size: 11px; }
.repair-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 5px 0; }
.repair-row p { margin-top: 5px; }
.navbar-repair-control { flex: 1; }
.navbar-layout-modes { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin-top: 9px; }
.navbar-layout-modes .el-radio { margin-right: 0; }
.repair-row small { display: inline-block; margin-top: 6px; padding: 2px 7px; border-radius: 9px; background: #fef0f0; color: #e06a6a; }
.error-message { margin: 10px 0; color: #e45656; font-size: 12px; }
@media (max-width: 620px) { .repair-row { align-items: flex-start; } }
</style>
