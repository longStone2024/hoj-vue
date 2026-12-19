<template>
  <section class="oj-manager" aria-labelledby="oj-manager-title">
    <template v-if="initialSetup">
      <div class="setup-address-form">
        <label for="setup-oj-address">{{ $t('m.OJ_Address') }}</label>
        <el-form @submit.native.prevent="addOj">
          <el-input
            id="setup-oj-address"
            v-model.trim="domain"
            :placeholder="$t('m.OJ_UrlExample')"
            prefix-icon="el-icon-link"
            clearable
            @keyup.enter.native="addOj"
          >
            <el-button slot="append" type="primary" :loading="checking" @click="addOj">{{ $t('m.OJ_VerifyAddress') }}</el-button>
          </el-input>
        </el-form>
        <p>{{ $t('m.OJ_UrlHelp') }}</p>
      </div>
      <div v-if="activeOj" class="setup-verified-site">
        <img :src="activeOj.logo" :alt="activeOj.name" @error="useFallbackLogo($event, activeOj.origin)" />
        <div><strong>{{ activeOj.name }}</strong><span>{{ activeOj.origin }}</span></div>
        <el-tag size="mini" type="success">{{ $t('m.OJ_Verified') }}</el-tag>
      </div>
      <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
    </template>
    <template v-else>
      <header class="manager-heading">
        <p id="oj-manager-title">{{ $t('m.OJ_ManagerIntro') }}</p>
      </header>
      <div class="picker-body">
        <div class="site-list">
          <div class="section-title">
            <span>{{ $t('m.OJ_AddedSites') }}</span>
            <span class="site-count">{{ ojList.length }}</span>
          </div>
          <el-card
            v-for="oj in ojList"
            :key="oj.origin"
            @click.native="previewOj(oj)"
            class="oj-card"
          >
            <img class="site-logo" :src="oj.logo" :alt="oj.name" @error="useFallbackLogo($event, oj.origin)" />
            <div>
              <h2>{{ oj.name }}</h2>
              <a :href="oj.origin" target="_blank" rel="noopener noreferrer">{{ oj.origin }}</a>
            </div>
          </el-card>
          <div v-if="!ojList.length" class="empty-hint">
            <i class="el-icon-link"></i>
            <span>{{ $t('m.OJ_EmptyHelp') }} <code>/api/get-website-config</code>.</span>
          </div>
        </div>

        <div v-if="activeOj">
          <div class="detail-heading">
            <img class="detail-logo" :src="activeOj.logo" :alt="activeOj.name" @error="useFallbackLogo($event, activeOj.origin)" />
            <div>
              <h2>{{ activeOj.name }}</h2>
              <a :href="activeOj.origin" target="_blank" rel="noopener noreferrer">{{ activeOj.origin }}</a>
            </div>
          </div>
          <p class="description" v-if="activeOj.description">{{ activeOj.description }}</p>
          <p class="description muted" v-else>{{ $t('m.OJ_NoDescription') }}</p>
          <div class="detail-actions">
            <el-button type="primary" icon="el-icon-right" :loading="entering" @click="enterOj">{{ $t('m.OJ_EnterThisSite') }}</el-button>
            <el-button type="text" class="remove-button" @click="removeOj(activeOj)">{{ $t('m.OJ_RemoveSite') }}</el-button>
          </div>
        </div>
        <div v-else>
          <i class="el-icon-mouse"></i>
          <p>{{ $t('m.OJ_SelectOrAdd') }}</p>
        </div>
      </div>

      <el-form class="add-form" @submit.native.prevent="addOj">
        <div class="form-copy">
          <strong>{{ $t('m.OJ_AddNew') }}</strong>
          <span>{{ $t('m.OJ_UrlHelpShort') }}</span>
        </div>
        <el-input
          v-model.trim="domain"
          :placeholder="$t('m.OJ_DomainExample')"
          prefix-icon="el-icon-link"
          clearable
          @keyup.enter.native="addOj"
        ></el-input>
        <el-button type="primary" :loading="checking" @click="addOj">{{ $t('m.OJ_VerifyAndAdd') }}</el-button>
      </el-form>
      <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
    </template>
  </section>
</template>

<script>
import {
  fetchOjWebsiteConfig,
  getSelectedOj,
  normalizeOjDomain,
  OJ_SELECTION_KEY,
  readOjList,
  saveOjList
} from '@/common/oj'
import storage from '@/common/storage'
import mMessage from '@/common/message'
import { activateOjProfile, saveActiveOjSession } from '@/common/ojProfiles'

function getLogo(origin, config) {
  const candidate = config.logo || config.logoUrl || config.websiteLogo || config.favicon || config.icon
  if (candidate && typeof candidate === 'string') {
    if (/^(data:|blob:)/i.test(candidate)) return candidate
    if (/^https?:\/\//i.test(candidate)) {
      try {
        const parsed = new URL(candidate)
        return `${origin}${parsed.pathname}${parsed.search}`
      } catch (e) {}
    }
    return candidate.startsWith('/') ? `${origin}${candidate}` : `${origin}/${candidate}`
  }
  return `${origin}/favicon.ico`
}

export default {
  name: 'OJSelector',
  props: {
    previousOj: {
      type: String,
      default: ''
    },
    initialSetup: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      ojList: readOjList(),
      activeOj: null,
      selectedOj: getSelectedOj() || this.previousOj,
      domain: '',
      checking: false,
      entering: false,
      errorMessage: ''
    }
  },
  created() {
    const selected = this.ojList.find(item => item.origin === this.selectedOj)
    this.activeOj = selected || this.ojList[0] || null
    if (this.initialSetup && this.activeOj) this.$emit('preview', this.activeOj.origin)
  },
  methods: {
    previewOj(oj) {
      this.activeOj = oj
      this.errorMessage = ''
      this.$emit('preview', oj.origin)
    },
    async addOj() {
      if (this.checking) return
      this.errorMessage = ''
      let origin
      try {
        origin = normalizeOjDomain(this.domain)
      } catch (error) {
        this.errorMessage = error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.OJ_InvalidAddress')
        return
      }
      this.checking = true
      try {
        const { config } = await fetchOjWebsiteConfig(origin)
        const name = config.name || config.shortName
        const oj = {
          origin,
          name,
          logo: getLogo(origin, config),
          description: String(config.description || config.introduction || config.websiteDescription || '').replace(/<[^>]*>/g, '').trim()
        }
        const next = this.ojList.filter(item => item.origin !== origin)
        next.unshift(oj)
        this.ojList = next
        saveOjList(next)
        this.activeOj = oj
        this.$emit('preview', oj.origin)
        this.domain = ''
        mMessage.success(this.$t('m.OJ_AddedSuccess'))
      } catch (error) {
        this.errorMessage = error.response ? this.$t('m.OJ_VerifyFailed') : (error.message && error.message.startsWith('m.') ? this.$t(error.message) : this.$t('m.OJ_ConnectionFailed'))
      } finally {
        this.checking = false
      }
    },
    enterOj() {
      if (!this.activeOj || this.entering) return
      this.entering = true
      const target = this.activeOj.origin
      const source = this.previousOj || getSelectedOj()
      if (source) saveActiveOjSession(source)
      if (source !== target) {
        // Clear transient app state, while the central profile JSON stays on the storage whitelist.
        storage.clear()
      }
      activateOjProfile(target)
      saveOjList(this.ojList)
      localStorage.setItem(OJ_SELECTION_KEY, target)
      window.location.assign('/')
    },
    removeOj(oj) {
      this.$confirm(this.$t('m.OJ_RemoveConfirm', { name: oj.name }), this.$t('m.OJ_RemoveTitle'), {
        confirmButtonText: this.$t('m.Remove'),
        cancelButtonText: this.$t('m.Cancel'),
        type: 'warning'
      }).then(() => {
        this.ojList = this.ojList.filter(item => item.origin !== oj.origin)
        saveOjList(this.ojList)
        if (getSelectedOj() === oj.origin) {
          localStorage.removeItem(OJ_SELECTION_KEY)
          activateOjProfile('')
          window.dispatchEvent(new CustomEvent('hoj:oj-selected', { detail: '' }))
        }
        this.selectedOj = getSelectedOj()
        this.activeOj = this.ojList[0] || null
        this.$emit('preview', this.activeOj ? this.activeOj.origin : '')
      }).catch(() => {})
    },
    useFallbackLogo(event, origin) {
      event.target.onerror = null
      event.target.src = `${origin}/favicon.ico`
    }
  }
}
</script>

<style scoped>
.oj-manager { color: #26364a; }
.setup-address-form { max-width: 720px; margin: 0 auto; }
.setup-address-form label { display: block; margin-bottom: 8px; color: #344256; font-size: 13px; font-weight: 600; }
.setup-address-form p { margin: 8px 0 0; color: #8a98a9; font-size: 11px; line-height: 1.5; }
.setup-address-form ::v-deep .el-input-group__append { padding: 0; border: 0; background: transparent; }
.setup-address-form ::v-deep .el-input-group__append .el-button { margin: 0; border-radius: 0 4px 4px 0; }
.setup-verified-site { display: flex; align-items: center; gap: 12px; max-width: 720px; margin: 18px auto 0; padding: 12px 14px; border: 1px solid #d9eee3; border-radius: 10px; background: #f7fcf9; }
.setup-verified-site img { width: 36px; height: 36px; padding: 3px; object-fit: contain; border: 1px solid #e7edf0; border-radius: 8px; background: #fff; }
.setup-verified-site div { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 4px; }
.setup-verified-site strong, .setup-verified-site span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.setup-verified-site strong { color: #344256; font-size: 13px; }
.setup-verified-site span { color: #8190a0; font-size: 11px; }
.manager-heading { margin-bottom: 16px; }
.manager-heading p { margin: 0; color: #718096; font-size: 12px; line-height: 1.6; }
.picker-body { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(245px, .8fr); gap: 22px; min-height: 270px; }
.section-title { display: flex; align-items: center; gap: 9px; margin: 0 0 11px; font-weight: 650; }
.site-count { min-width: 22px; padding: 2px 7px; border-radius: 20px; background: #f0f4f8; color: #78879a; font-size: 11px; text-align: center; }
.oj-card
{
  margin-top: 8px;
  padding: 9px 12px;
  transition: all 0.1s ease-in-out;
}
.oj-card:hover
{
  transform: translateY(-3px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.1s ease-in-out;
}
.site-cell { display: flex; align-items: center; gap: 12px; min-height: 36px; }
.site-logo { width: 34px; height: 34px; object-fit: contain; padding: 3px; border: 1px solid #edf0f4; border-radius: 8px; background: white; }
.site-name { flex: 1; overflow: hidden; color: #26364a; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.current-mark { color: #30b579; font-size: 17px; }
.empty-hint { display: flex; gap: 9px; align-items: flex-start; margin: 13px 3px; color: #8a98a9; font-size: 12px; line-height: 1.7; }
.empty-hint i { color: #7fa9d8; font-size: 16px; }
.empty-hint code { color: #547493; }
.site-detail, .detail-placeholder { min-height: 210px; padding: 20px; border: 1px solid #edf1f6; border-radius: 14px; background: linear-gradient(145deg, #f8fbff, #fff); }
.detail-heading { display: flex; gap: 13px; align-items: center; }
.detail-logo { width: 48px; height: 48px; padding: 4px; object-fit: contain; border: 1px solid #e8edf3; border-radius: 12px; background: white; }
.detail-heading h2 { max-width: 210px; overflow: hidden; margin: 0 0 5px; font-size: 17px; text-overflow: ellipsis; white-space: nowrap; }
.detail-heading a { display: block; max-width: 245px; overflow: hidden; color: #748499; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.description { min-height: 48px; margin: 17px 0 16px; color: #536477; font-size: 13px; line-height: 1.65; overflow-wrap: anywhere; }
.description.muted { color: #9aa6b4; }
.detail-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.remove-button { color: #94a0ae; }
.remove-button:hover { color: #e05b5b; }
.detail-placeholder { display: flex; flex-direction: column; justify-content: center; align-items: center; color: #95a2b1; text-align: center; }
.detail-placeholder i { color: #8ab5e7; font-size: 30px; }
.detail-placeholder p { font-size: 13px; }
.add-form { display: grid; grid-template-columns: 1fr minmax(230px, 1.15fr) auto; gap: 12px; align-items: center; margin-top: 25px; padding-top: 22px; border-top: 1px solid #edf1f5; }
.form-copy { display: flex; flex-direction: column; gap: 5px; }
.form-copy strong { font-size: 14px; }
.form-copy span { color: #8794a3; font-size: 11px; }
.error-message { margin: 11px 0 0; color: #df5656; font-size: 12px; }
@media (max-width: 680px) {
  .manager-heading p { line-height: 1.5; }
  .picker-body { grid-template-columns: 1fr; gap: 13px; }
  .site-detail, .detail-placeholder { min-height: 160px; }
  .add-form { grid-template-columns: 1fr; gap: 10px; }
  .form-copy span { display: none; }
}
</style>
