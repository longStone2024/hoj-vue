<template>
  <div class="container smart-hoj-scoped network-clipboard-page">
    <el-row :gutter="18">
      <el-col :xs="24" :lg="15">
        <el-card class="clipboard-hero">
          <div slot="header" class="hero-heading">
            <div><span class="panel-title home-title"><i class="el-icon-connection"></i> {{ $t('m.Clipboard_Title') }}</span><p>{{ $t('m.Clipboard_Intro') }}</p></div>
            <el-button type="primary" size="small" icon="el-icon-refresh" :loading="policyLoading" @click="loadPolicy">{{ $t('m.Refresh') }}</el-button>
          </div>
          <el-alert v-if="policy && policy.reason" class="policy-alert" type="warning" :closable="false" show-icon :title="policy.reason" />
          <el-alert v-if="policy" class="policy-alert" type="info" :closable="false" show-icon :title="policySummary" />
          <el-row v-if="policy" :gutter="12" class="quota-row">
            <el-col :xs="24" :sm="12"><div class="quota-tile"><i class="el-icon-box"></i><div><span>{{ $t('m.Clipboard_Quota') }}</span><strong>{{ formatBytes(policy.usedBytes) }} / {{ formatBytes(policy.maxBytes) }}</strong></div></div></el-col>
            <el-col :xs="24" :sm="12"><div class="quota-tile"><i class="el-icon-document"></i><div><span>{{ $t('m.Clipboard_Count') }}</span><strong>{{ (policy.items || []).length }} / {{ policy.maxCount }}</strong></div></div></el-col>
          </el-row>
          <el-tabs v-model="activeTab" type="card">
            <el-tab-pane :label="$t('m.Clipboard_Create')" name="create">
              <el-form ref="createForm" :model="form" :rules="rules" label-position="top" @submit.native.prevent>
                <el-row :gutter="14">
                  <el-col :xs="24" :sm="clipboardEditor === 'monaco' ? 15 : 24"><el-form-item :label="$t('m.Clipboard_TitleLabel')" prop="title"><el-input v-model.trim="form.title" maxlength="80" show-word-limit :placeholder="$t('m.Clipboard_TitlePlaceholder')" /></el-form-item></el-col>
                  <el-col v-if="clipboardEditor === 'monaco'" :xs="24" :sm="9"><el-form-item :label="$t('m.Clipboard_Language')"><el-select v-model="form.language" class="full-width"><el-option v-for="lang in languages" :key="lang" :label="lang" :value="lang" /></el-select></el-form-item></el-col>
                </el-row>
                <el-row :gutter="14">
                  <el-col :xs="24" :sm="12"><el-form-item :label="$t('m.Clipboard_TTL')"><el-input-number v-model="form.ttl" :min="1" :max="10080" :step="60" class="full-width" /></el-form-item></el-col>
                  <el-col :xs="24" :sm="12"><el-form-item :label="$t('m.Clipboard_Code')"><el-input v-model.trim="form.code" maxlength="32" /></el-form-item></el-col>
                </el-row>
                <div class="share-line"><el-checkbox v-model="form.shared">{{ $t('m.Clipboard_Shared') }}</el-checkbox></div>
                <el-form-item :label="$t('m.Clipboard_Source')">
                  <MonacoEditor v-if="clipboardEditor === 'monaco'" :value="form.source" :language="monacoLanguage" :height="300" :font-size="14" :theme="editorTheme" @update:value="form.source = $event" />
                  <CodeMirror v-else :value="form.source" :language="codeMirrorLanguage" :languages="codeMirrorLanguages" :height="300" :theme="codeMirrorTheme" :render-code-editor="true" @update:value="form.source = $event" @changeLang="onEditorLanguageChange" />
                </el-form-item>
                <el-form-item :label="$t('m.Clipboard_SourceUpload')">
                  <input ref="sourceFile" class="hidden-input" type="file" accept=".txt,.in,.out,.ans,.md,.cpp,.c,.cc,.py,.java,.pas" @change="readSourceFile" />
                  <el-button size="small" icon="el-icon-document" @click="$refs.sourceFile.click()">{{ $t('m.Upload_file') }}</el-button>
                  <span v-if="sourceFileName" class="file-hint">{{ sourceFileName }}</span>
                </el-form-item>
                <el-form-item :label="$t('m.Clipboard_Files')">
                  <input ref="attachmentFiles" class="hidden-input" type="file" multiple :accept="attachmentAccept" @change="selectFiles" />
                  <el-button size="small" icon="el-icon-paperclip" @click="$refs.attachmentFiles.click()">{{ $t('m.Upload_file') }}</el-button>
                  <div v-if="files.length" class="selected-files">
                    <div v-for="(file, index) in files" :key="`${file.name}-${index}`"><i class="el-icon-document"></i> {{ file.name }} <span>{{ formatBytes(file.size) }}</span><el-button type="text" icon="el-icon-close" @click="removeFile(index)" /></div>
                  </div>
                </el-form-item>
                <div class="form-actions"><el-button type="primary" icon="el-icon-upload2" :loading="creating" :disabled="!policy" @click="createClipboard">{{ $t('m.Clipboard_CreateAction') }}</el-button></div>
              </el-form>
            </el-tab-pane>
            <el-tab-pane :label="$t('m.Clipboard_Pick')" name="pick">
              <el-form :model="pickForm" label-position="top" @submit.native.prevent="pickClipboard">
                <el-form-item :label="$t('m.Clipboard_PickCode')"><el-input v-model.trim="pickForm.code" maxlength="32" @keyup.enter.native="pickClipboard" /></el-form-item>
                <el-button type="primary" icon="el-icon-search" :loading="picking" @click="pickClipboard">{{ $t('m.Clipboard_PickAction') }}</el-button>
              </el-form>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="9">
        <el-card class="items-card">
          <div slot="header" class="items-heading"><span class="panel-title home-title"><i class="el-icon-folder-opened"></i> {{ $t('m.Clipboard_MyItems') }}</span><el-button type="primary" size="small" icon="el-icon-refresh" :loading="policyLoading" @click="loadPolicy">{{ $t('m.Refresh') }}</el-button></div>
          <div v-if="!policyLoading && policy && !policy.items.length" class="empty-state"><i class="el-icon-box"></i><p>{{ $t('m.Clipboard_Empty') }}</p></div>
          <div v-loading="policyLoading" class="clipboard-item-list">
            <el-card v-for="item in (policy && policy.items) || []" :key="item.id" shadow="hover" class="clipboard-item">
              <div class="item-top"><strong>{{ item.title }}</strong><el-tag size="mini" type="info">{{ item.language }}</el-tag></div>
              <div class="item-meta"><span><i class="el-icon-time"></i> {{ $t('m.Clipboard_Expires') }} {{ formatDate(item.expiresAt) }}</span><span><i class="el-icon-document"></i> {{ item.fileCount || 0 }} {{ $t('m.Clipboard_FileCount') }}</span></div>
              <div class="pickup-code"><span>{{ item.code || '—' }}</span><el-button v-if="item.code" type="text" icon="el-icon-document-copy" :title="$t('m.Clipboard_CopyCode')" @click="copyCode(item.code)" /></div>
              <div class="item-actions">
                <el-button size="mini" type="primary" plain icon="el-icon-view" @click="openItem(item)">{{ $t('m.Clipboard_Details') }}</el-button>
                <el-button v-if="isShared(item)" size="mini" type="warning" plain icon="el-icon-link" @click="cancelShare(item)">{{ $t('m.Clipboard_CancelShare') }}</el-button>
                <el-button v-else size="mini" type="success" plain icon="el-icon-share" @click="openShare(item)">{{ $t('m.Clipboard_ShareAction') }}</el-button>
                <el-button size="mini" type="danger" plain icon="el-icon-delete" @click="deleteClipboard(item)">{{ $t('m.Delete') }}</el-button>
              </div>
            </el-card>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog :title="detail ? detail.title : $t('m.Clipboard_Details')" :visible.sync="detailVisible" append-to-body>

      <div v-if="detail" class="detail-meta"><el-tag>{{ detail.language }}</el-tag><span>{{ $t('m.Clipboard_Created') }}: {{ formatDate(detail.createdAt) }}</span><span>{{ $t('m.Clipboard_Expires') }}: {{ formatDate(detail.expiresAt) }}</span><span>{{ $t('m.Clipboard_PickCode') }}: <b>{{ detail.code || '—' }}</b></span></div>
      <template v-if="detail && detail.content">
        <MonacoEditor v-if="clipboardEditor === 'monaco'" :value="detail.content" :language="detailMonacoLanguage" :height="300" :font-size="14" :theme="editorTheme" read-only />
        <Highlight v-else :code="detail.content" :language="detail.language" />
      </template>
      <el-empty v-else :description="$t('m.Clipboard_NoContent')" :image-size="65" />
      <div v-if="detail && detail.files && detail.files.length" class="detail-files">
        <div v-for="file in detail.files" :key="file.id" class="detail-file"><span><i class="el-icon-paperclip"></i> {{ file.name }} <small>{{ formatBytes(file.size) }}</small></span><el-button size="mini" icon="el-icon-download" @click="downloadFile(detail, file)">{{ $t('m.Clipboard_Download') }}</el-button></div>
      </div>
      <span slot="footer" class="dialog-footer"><el-button v-if="detail && detail.content" type="primary" @click="useContent(detail.content)">{{ $t('m.Clipboard_Use') }}</el-button><el-button @click="detailVisible = false">{{ $t('m.Close') }}</el-button></span>
    </el-dialog>

    <el-dialog :title="$t('m.Clipboard_ShareAction')" :visible.sync="shareDialogVisible" append-to-body>
      <el-form @submit.native.prevent="submitShare">
        <el-form-item :label="$t('m.Clipboard_ShareCode')">
          <el-input v-model.trim="shareCode" maxlength="32" @keyup.enter.native="submitShare" />
        </el-form-item>
      </el-form>
      <span slot="footer"><el-button @click="shareDialogVisible = false">{{ $t('m.Close') }}</el-button><el-button type="primary" :loading="sharing" @click="submitShare">{{ $t('m.Clipboard_ShareAction') }}</el-button></span>
    </el-dialog>
  </div>
</template>

<script>
import { getSelectedOj } from '@/common/oj'
import { isOjSpecialFeatureEnabled } from '@/common/ojSpecialFeatures'
import { EDITOR_SETTINGS_EVENT, getEditorSettings } from '@/common/editorSettings'
import CodeMirror from '@/components/oj/common/CodeMirror.vue'
import Highlight from '@/components/oj/common/Highlight.vue'
import MonacoEditor from '@/components/oj/common/MonacoEditor.vue'
import myMessage from '@/common/message'

const LANGUAGES = ['txt', 'cpp', 'c', 'py', 'pas', 'java']
function createRequestId() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = new Uint8Array(32)
  if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes)
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256)
  return Array.from(bytes, value => alphabet[value % alphabet.length]).join('') + '-share'
}

export default {
  name: 'NetworkClipboard',
  components: { CodeMirror, Highlight, MonacoEditor },
  data() {
    return {
      languages: LANGUAGES,
      policy: null,
      policyLoading: false,
      creating: false,
      picking: false,
      activeTab: 'create',
      form: { title: '', language: 'cpp', ttl: 1440, code: '', source: '', shared: true },
      pickForm: { code: '' },
      files: [],
      sourceFileName: '',
      detail: null,
      detailVisible: false,
      shareDialogVisible: false,
      shareTarget: null,
      shareCode: '',
      sharing: false,
      clipboardEditor: getEditorSettings(getSelectedOj()).clipboardEditor,
      editorTheme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
      rules: { title: [{ required: true, message: this.$t('m.Clipboard_TitlePlaceholder'), trigger: 'blur' }, { max: 80, message: this.$t('m.Clipboard_TitlePlaceholder'), trigger: 'blur' }] }
    }
  },
  computed: {
    codeMirrorLanguages() { return ['txt', 'cpp', 'c', 'py', 'pas', 'java'] },
    codeMirrorLanguage() { return this.form.language },
    monacoLanguage() {
      return this.mapMonacoLanguage(this.form.language)
    },
    detailMonacoLanguage() {
      return this.mapMonacoLanguage(this.detail && this.detail.language)
    },
    codeMirrorTheme() { return this.editorTheme === 'dark' ? 'monokai' : 'solarized' },
    attachmentAccept() {
      return (this.policy && this.policy.extensions || []).map(extension => `.${extension}`).join(',')
    },
    policySummary() {
      return this.$t('m.Clipboard_Policy', {
        extensions: (this.policy.extensions || []).join(', '),
        maxCount: this.policy.maxCount,
        maxBytes: this.formatBytes(this.policy.maxBytes)
      })
    }
  },
  mounted() {
    window.addEventListener('hoj-theme-change', this.refreshEditorTheme)
    window.addEventListener(EDITOR_SETTINGS_EVENT, this.refreshEditorSettings)
    if (!isOjSpecialFeatureEnabled(getSelectedOj(), 'networkClipboard')) {
      this.$router.replace('/home')
      return
    }
    this.loadPolicy()
  },
  beforeDestroy() {
    window.removeEventListener('hoj-theme-change', this.refreshEditorTheme)
    window.removeEventListener(EDITOR_SETTINGS_EVENT, this.refreshEditorSettings)
  },
  methods: {
    refreshEditorTheme(event) {
      const theme = event && event.detail && event.detail.theme
      this.editorTheme = theme === 'dark' ? 'dark' : 'light'
    },
    refreshEditorSettings() {
      this.clipboardEditor = getEditorSettings(getSelectedOj()).clipboardEditor
    },
    onEditorLanguageChange(language) {
      if (LANGUAGES.includes(language)) this.form.language = language
    },
    mapMonacoLanguage(language) {
      return ({ txt: 'plaintext', cpp: 'cpp', c: 'c', py: 'python', pas: 'pascal', java: 'java' })[language] || 'plaintext'
    },
    loadPolicy() {
      this.policyLoading = true
      return this.$http.get('/api/clipboard/policy').then(response => {
        const data = response && response.data && response.data.data
        this.policy = data || { items: [], extensions: [], usedBytes: 0, maxBytes: 0, maxCount: 0 }
      }).catch(() => {}).finally(() => { this.policyLoading = false })
    },
    selectFiles(event) {
      const incoming = Array.from(event.target.files || [])
      const allowed = new Set((this.policy && this.policy.extensions || []).map(ext => ext.toLowerCase()))
      incoming.forEach(file => {
        const extension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : ''
        if (!allowed.has(extension)) {
          myMessage.warning(this.$t('m.Clipboard_InvalidExt'))
          return
        }
        this.files.push(file)
      })
      event.target.value = ''
    },
    removeFile(index) { this.files.splice(index, 1) },
    readSourceFile(event) {
      const file = event.target.files && event.target.files[0]
      if (!file) return
      this.sourceFileName = file.name
      const reader = new FileReader()
      reader.onload = () => { this.form.source = String(reader.result || '') }
      reader.onerror = () => myMessage.error(this.$t('m.Clipboard_LoadPolicyFailed'))
      reader.readAsText(file)
      event.target.value = ''
    },
    createClipboard() {
      this.$refs.createForm.validate(valid => {
        if (!valid || this.creating) return
        if (this.form.code && this.form.code.length > 32) {
          myMessage.warning(this.$t('m.Clipboard_Code'))
          return
        }
        const maxCount = Number(this.policy && this.policy.maxCount) || 0
        if ((this.policy.items || []).length >= maxCount) {
          myMessage.warning(this.policySummary)
          return
        }
        const sourceBytes = new Blob([this.form.source || '']).size
        const uploadBytes = this.files.reduce((sum, file) => sum + file.size, sourceBytes)
        if (Number(this.policy.usedBytes || 0) + uploadBytes > Number(this.policy.maxBytes || 0)) {
          myMessage.warning(this.policySummary)
          return
        }
        const formData = new FormData()
        formData.append('requestId', createRequestId())
        formData.append('shared', String(this.form.shared))
        formData.append('source', new Blob([this.form.source || ''], { type: 'text/plain;charset=utf-8' }), 'source.txt')
        formData.append('title', this.form.title)
        formData.append('language', this.form.language)
        formData.append('ttl', String(Math.min(10080, Math.max(1, Number(this.form.ttl) || 1))))
        this.files.forEach(file => formData.append('files', file, file.name))
        if (this.form.code) formData.append('code', this.form.code)
        this.creating = true
        this.$http.post('/api/clipboard/items', formData).then(response => {
          const item = response && response.data && response.data.data
          myMessage.success(this.$t('m.Clipboard_CreateSuccess'))
          this.form.title = ''
          this.form.code = ''
          this.form.source = ''
          this.files = []
          this.sourceFileName = ''
          this.loadPolicy()
          if (item) {
            this.detail = item
            this.detailVisible = true
          }
        }).catch(() => {}).finally(() => { this.creating = false })
      })
    },
    pickClipboard() {
      if (!this.pickForm.code) {
        myMessage.warning(this.$t('m.Clipboard_CodeRequired'))
        return
      }
      this.picking = true
      this.$http.post('/api/clipboard/pick', { code: this.pickForm.code }).then(response => {
        this.detail = response && response.data && response.data.data
        this.detailVisible = Boolean(this.detail)
        myMessage.success(this.$t('m.Clipboard_PickSuccess'))
      }).catch(() => {}).finally(() => { this.picking = false })
    },
    isShared(item) {
      return Boolean(item && (item.shared === true || item.code))
    },
    openShare(item) {
      this.shareTarget = item
      this.shareCode = ''
      this.shareDialogVisible = true
    },
    submitShare() {
      if (!this.shareTarget || !this.shareCode || this.shareCode.length > 32) {
        myMessage.warning(this.$t('m.Clipboard_ShareCode'))
        return
      }
      this.sharing = true
      this.$http.post(`/api/clipboard/items/${encodeURIComponent(this.shareTarget.id)}/share`, { code: this.shareCode }).then(() => {
        myMessage.success(this.$t('m.Clipboard_ShareSuccess'))
        this.shareDialogVisible = false
        this.shareTarget = null
        this.shareCode = ''
        this.loadPolicy()
      }).catch(() => {}).finally(() => { this.sharing = false })
    },
    cancelShare(item) {
      this.$http.delete(`/api/clipboard/items/${encodeURIComponent(item.id)}/share`).then(() => {
        myMessage.success(this.$t('m.Clipboard_ShareCanceled'))
        this.loadPolicy()
      }).catch(() => {})
    },
    deleteClipboard(item) {
      this.$confirm(this.$t('m.Clipboard_DeleteConfirm'), this.$t('m.Clipboard_Title'), { type: 'warning' }).then(() => {
        this.$http.delete(`/api/clipboard/items/${encodeURIComponent(item.id)}`).then(() => {
          myMessage.success(this.$t('m.Clipboard_DeleteSuccess'))
          this.loadPolicy()
        }).catch(() => {})
      }).catch(() => {})
    },
    openItem(item) {
      this.$http.get(`/api/clipboard/items/${encodeURIComponent(item.id)}`).then(response => {
        this.detail = response && response.data && response.data.data
        this.detailVisible = Boolean(this.detail)
      }).catch(() => {})
    },
    async downloadFile(item, file) {
      try {
        const response = await this.$http.post('/api/clipboard/download', { itemId: item.id, fileId: file.id }, { responseType: 'blob' })
        const contentType = String(response.headers && response.headers['content-type'] || '').toLowerCase()
        let payload = null
        if (response.data instanceof Blob && contentType.includes('json')) {
          try { payload = JSON.parse(await response.data.text()) } catch (error) { payload = null }
        }
        if (response.status !== 200 || (payload && Number(payload.status) !== 200)) {
          myMessage.error(payload && payload.msg ? payload.msg : this.$t('m.Error'))
          return
        }
        const blob = response.data instanceof Blob ? response.data : new Blob([response.data], { type: contentType || 'application/octet-stream' })
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = file.name
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        myMessage.success(this.$t('m.Clipboard_DownloadSuccess'))
      } catch (error) {
        // API failures are reported by the shared response interceptor.
      }
    },
    useContent(content) {
      this.form.source = content || ''
      this.form.language = this.detail.language || this.form.language
      this.activeTab = 'create'
      this.detailVisible = false
      myMessage.success(this.$t('m.Clipboard_PickSuccess'))
    },
    copyCode(code) {
      const showCopied = () => myMessage.success(this.$t('m.Clipboard_CopyCode'))
      const fallbackCopy = () => this.$copyText(code).then(showCopied).catch(() => myMessage.error(this.$t('m.Error')))
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(showCopied).catch(fallbackCopy)
      else fallbackCopy()
    },
    formatBytes(bytes) {
      const value = Number(bytes) || 0
      if (value < 1024) return `${value} B`
      if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KiB`
      return `${(value / (1024 * 1024)).toFixed(1)} MiB`
    },
    formatDate(value) {
      const date = new Date(Number(value))
      return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
    }
  }
}
</script>

<style scoped>
.network-clipboard-page { color: inherit; }
.clipboard-hero, .items-card { border-radius: 10px; }
.hero-heading, .items-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.hero-heading p { margin:6px 0 0; color:#8491a1; font-size:12px; line-height:1.5; }
.policy-alert { margin-bottom:16px; }
.quota-row { margin-bottom:8px; }
.quota-tile { min-height:66px; display:flex; align-items:center; gap:12px; margin-bottom:12px; padding:12px 14px; border:1px solid #e8edf3; border-radius:8px; background:rgba(120,140,160,.045); }
.quota-tile > i { color:#409eff; font-size:22px; }
.quota-tile span, .quota-tile strong { display:block; }
.quota-tile span { color:#8996a5; font-size:12px; }
.quota-tile strong { margin-top:4px; font-size:15px; }
.full-width { width:100%; }
.share-line { margin:-3px 0 16px; }
.hidden-input { display:none; }
.file-hint { margin-left:10px; color:#8491a1; font-size:12px; }
.selected-files { margin-top:10px; }
.selected-files > div, .detail-file { display:flex; align-items:center; gap:8px; padding:7px 10px; border:1px solid #e8edf3; border-radius:6px; margin-top:6px; }
.selected-files span { margin-left:auto; color:#8b98a7; font-size:12px; }
.selected-files .el-button { padding:4px; }
.form-actions { display:flex; justify-content:flex-end; padding-top:8px; }
.items-heading { margin:-4px 0; }
.clipboard-item-list { max-height:720px; overflow:auto; }
.clipboard-item { margin-bottom:10px; border-radius:8px; }
.item-top, .item-meta, .pickup-code { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.item-top strong { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.item-meta { flex-direction:column; align-items:flex-start; margin:10px 0; color:#8895a4; font-size:11px; }
.pickup-code { justify-content:flex-start; margin:5px 0 8px; color:#4c83c3; font-family:monospace; font-size:18px; letter-spacing:2px; }
.empty-state { padding:40px 10px; text-align:center; color:#9aa5b1; }
.empty-state i { font-size:34px; }
.detail-meta { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:14px; color:#8995a3; font-size:12px; }
.detail-files { margin-top:12px; }
.detail-file { justify-content:space-between; }
.detail-file small { margin-left:8px; color:#93a0ae; }
.network-clipboard-page ::v-deep .el-form-item__label { line-height:1.4; }
.network-clipboard-page[data-smart-hoj-style$="Dark"] { color:#f0f2f5; }
.network-clipboard-page[data-smart-hoj-style$="Dark"] .quota-tile,
.network-clipboard-page[data-smart-hoj-style$="Dark"] .selected-files > div,
.network-clipboard-page[data-smart-hoj-style$="Dark"] .detail-file { border-color:rgba(255,255,255,.16); background:rgba(20,22,28,.24); }
.network-clipboard-page[data-smart-hoj-style$="Dark"] .hero-heading p,
.network-clipboard-page[data-smart-hoj-style$="Dark"] .quota-tile span,
.network-clipboard-page[data-smart-hoj-style$="Dark"] .item-meta,
.network-clipboard-page[data-smart-hoj-style$="Dark"] .detail-meta { color:#b4bdc9; }
.network-clipboard-page[data-smart-hoj-style$="Dark"] .quota-tile strong,
.network-clipboard-page[data-smart-hoj-style$="Dark"] .item-top strong { color:#f0f2f5; }
@media(max-width:991px) { .items-card { margin-top:16px; } }
@media(max-width:600px) { .hero-heading { align-items:flex-start; } .network-clipboard-page { padding:0 4px; } }
</style>
