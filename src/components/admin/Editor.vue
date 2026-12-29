<template>
  <div class="mavonEditor" :class="{ 'element-markdown-enabled': editorSettings.markdownEditor === 'element' }">
    <div v-if="editorSettings.markdownEditor === 'vditor'" class="vditor-editor">
      <div ref="vditorContainer"></div>
    </div>
    <mavon-editor
      v-else
      ref="md"
      @imgAdd="$imgAdd"
      @imgDel="$imgDel"
      @previewToggle="onMavonPreviewToggle"
      @subfieldToggle="onMavonSubfieldToggle"
      @htmlCode="onMavonHtmlCode"
      @fullScreen="onMavonFullscreenToggle"
      :ishljs="true"
      :html="openHtml"
      :autofocus="false"
      :toolbars="mavonToolbars"
      v-model="currentValue"
      codeStyle="arduino-light"
    >
      <template v-slot:left-toolbar-after v-if="isAdminRole">
        <button
          type="button"
          :title="$t('m.Upload_file')"
          class="op-icon fa markdown-upload"
          aria-hidden="true"
          @click="uploadFile"
        >
          <i class="el-icon-upload" />
        </button>
      </template>
    </mavon-editor>
    <EmMarkdown
      v-if="editorSettings.markdownEditor === 'element'"
      v-show="elementMarkdownPreviewVisible && !elementMarkdownHtmlCode"
      class="element-markdown-preview"
      :options="elementMarkdownOptions"
      :class="{
        'is-single-preview': !elementMarkdownSubfield,
        'is-fullscreen-preview': elementMarkdownFullscreen
      }"
      :source="currentValue || ''"
    ></EmMarkdown>
    <input
      ref="uploadInput"
      style="display: none"
      type="file"
      @change="uploadFileChange"
    />
    <input
      ref="vditorImageInput"
      style="display: none"
      type="file"
      accept="image/*"
      multiple
      @change="onVditorImageChange"
    />
    <input
      ref="vditorFileInput"
      style="display: none"
      type="file"
      multiple
      @change="onVditorFileChange"
    />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import myMessage from '@/common/message'
import Vditor from 'vditor'
import 'vditor/dist/index.css'
import { addCodeBtn } from '@/common/codeblock'
import { getSelectedOj } from '@/common/oj'
import { EDITOR_SETTINGS_EVENT, getEditorSettings } from '@/common/editorSettings'
import { getThemePreference } from '@/common/theme'
import EmMarkdown from '@/components/EmMarkdown.vue'

const MAX_VDITOR_IMAGE_SIZE = 4 * 1024 * 1024

export default {
  name: 'Editor',
  components: { EmMarkdown },
  props: {
    value: { type: String, default: '' },
    openHtml: { type: Boolean, default: true }
  },
  data() {
    return {
      currentValue: this.value,
      editorSettings: getEditorSettings(getSelectedOj()),
      vditorInstance: null,
      vditorReady: false,
      vditorInitId: 0,
      elementMarkdownPreviewVisible: true,
      elementMarkdownSubfield: true,
      elementMarkdownHtmlCode: false,
      elementMarkdownFullscreen: false,
      img_file: {},
      toolbars: {
        bold: true,
        italic: true,
        header: true,
        underline: true,
        strikethrough: true,
        mark: true,
        superscript: true,
        subscript: true,
        quote: true,
        ol: true,
        ul: true,
        link: true,
        imagelink: false,
        code: true,
        table: true,
        fullscreen: true,
        readmodel: true,
        htmlcode: true,
        help: true,
        undo: true,
        redo: true,
        trash: true,
        save: true,
        navigation: true,
        alignleft: true,
        aligncenter: true,
        alignright: true,
        subfield: true,
        preview: true
      },
      isDarkTheme: this.resolveIsDarkTheme()
    }
  },
  computed: {
    ...mapGetters(['isAdminRole', 'isGroupAdmin']),
    hasVditorUploadRole() {
      return (this.editorSettings.uploadMode === 'group' && Boolean(this.editorSettings.uploadGroupId)) ||
        this.editorSettings.uploadMode === 'admin'
    },
    canUploadVditorImage() {
      return this.hasVditorUploadRole && Boolean(this.editorSettings.enableImageUpload)
    },
    canUploadVditorFile() {
      return this.hasVditorUploadRole && Boolean(this.editorSettings.enableFileUpload)
    },
    canUploadVditor() {
      return this.canUploadVditorImage || this.canUploadVditorFile
    },
    mavonToolbars() {
      return { ...this.toolbars, htmlcode: this.editorSettings.markdownEditor !== 'element' }
    },
    elementMarkdownOptions() {
      const safeMode = this.editorSettings.elementMarkdownSafeMode
      return { safeMode, allowExpressions: !safeMode }
    }
  },
  created() {
    this.toolbars.imagelink = this.isAdminRole || this.isGroupAdmin
    window.addEventListener(EDITOR_SETTINGS_EVENT, this.reloadEditorSettings)
  },
  mounted() {
    this.$nextTick(this.syncVditor)
    window.addEventListener('hoj-theme-change', this.onThemeChange)
    window.addEventListener('storage', this.onThemeStorageChange)
  },
  beforeDestroy() {
    window.removeEventListener(EDITOR_SETTINGS_EVENT, this.reloadEditorSettings)
    window.removeEventListener('hoj-theme-change', this.onThemeChange)
    window.removeEventListener('storage', this.onThemeStorageChange)
    this.destroyVditor()
  },
  methods: {
    resolveIsDarkTheme(state) {
      if (state) {
        if (typeof state.isDark === 'boolean') return state.isDark
        if (state.theme) return state.theme === 'dark'
        if (state.preference) return state.preference === 'dark'
      }
      return getThemePreference() === 'dark'
    },
    applyVditorTheme(isDark) {
      if (!this.vditorInstance || !this.vditorReady) return
      this.vditorInstance.setTheme(
        isDark ? 'dark' : 'classic',
        isDark ? 'dark' : 'light',
        isDark ? 'dracula' : 'arduino-light'
      )
    },
    onThemeChange(event) {
      const nextDark = this.resolveIsDarkTheme(event && event.detail)
      if (nextDark === this.isDarkTheme) return
      this.isDarkTheme = nextDark
      this.applyVditorTheme(nextDark)
    },
    onThemeStorageChange(event) {
      if (event.key !== 'hoj:theme-preference') return
      const nextDark = this.resolveIsDarkTheme()
      if (nextDark === this.isDarkTheme) return
      this.isDarkTheme = nextDark
      this.applyVditorTheme(nextDark)
    },
    reloadEditorSettings() {
      this.editorSettings = getEditorSettings(getSelectedOj())
      this.$nextTick(this.syncMavonPreviewState)
    },
    syncMavonPreviewState() {
      const editor = this.$refs.md
      if (!editor) return
      this.elementMarkdownPreviewVisible = Boolean(editor.s_preview_switch)
      this.elementMarkdownSubfield = Boolean(editor.s_subfield)
      this.elementMarkdownHtmlCode = Boolean(editor.s_html_code)
      this.elementMarkdownFullscreen = Boolean(editor.s_fullScreen)
    },
    onMavonPreviewToggle(status) {
      this.elementMarkdownPreviewVisible = Boolean(status)
      this.$nextTick(this.syncMavonPreviewState)
    },
    onMavonSubfieldToggle(status) {
      this.elementMarkdownSubfield = Boolean(status)
      this.elementMarkdownPreviewVisible = Boolean(status)
      this.$nextTick(this.syncMavonPreviewState)
    },
    onMavonHtmlCode(status) {
      this.elementMarkdownHtmlCode = Boolean(status)
    },
    onMavonFullscreenToggle(status) {
      this.elementMarkdownFullscreen = Boolean(status)
    },
    getVditorGroupId() {
      return this.editorSettings.uploadMode === 'group'
        ? this.editorSettings.uploadGroupId
        : ''
    },
    syncVditor() {
      if (this.editorSettings.markdownEditor !== 'vditor') {
        this.destroyVditor()
        return
      }
      if (!this.$refs.vditorContainer) return
      this.destroyVditor()

      this.isDarkTheme = this.resolveIsDarkTheme()
      const isDark = this.isDarkTheme

      const initId = ++this.vditorInitId
      const toolbar = [
        'emoji', 'headings', 'bold', 'italic', 'strike', 'link',
        'list', 'ordered-list', 'check', 'outdent', 'indent', 'quote',
        'line', 'code', 'inline-code', 'table', 'undo', 'redo',
        'edit-mode', 'both', 'preview', 'outline', 'fullscreen', 'help'
      ]

      const customUploadTools = []
      if (this.canUploadVditorImage) {
        customUploadTools.push({
          name: 'upload-image',
          tipPosition: 'n',
          tip: '上传图片 (≤4MB)',
          icon: '<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><path d="M928 160H96c-17.7 0-32 14.3-32 32v640c0 17.7 14.3 32 32 32h832c17.7 0 32-14.3 32-32V192c0-17.7-14.3-32-32-32zM338 304c35.3 0 64 28.7 64 64s-28.7 64-64 64-64-28.7-64-64 28.7-64 64-64zm513.9 437.1l-165.4-212c-3.1-4-8.8-4.7-12.8-1.6-0.6 0.5-1.1 1-1.6 1.6l-110 141-68.6-87.9c-3.1-4-8.8-4.7-12.8-1.6-0.6 0.5-1.1 1-1.6 1.6L172.1 741.1c-2.5 3.2-1.9 7.8 1.3 10.3 1.3 1 2.9 1.6 4.5 1.6h668.2c4.1 0 7.4-3.3 7.4-7.4 0-1.6-0.5-3.2-1.6-4.5z"/></svg>',
          click: () => this.triggerVditorImageUpload()
        })
      }
      if (this.canUploadVditorFile) {
        customUploadTools.push({
          name: 'upload-file',
          tipPosition: 'n',
          tip: this.$t('m.Upload_file'),
          icon: '<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><path d="M518.3 459a8 8 0 0 0-12.6 0l-112 141.7a7.98 7.98 0 0 0 6.3 12.9h73.9V856c0 4.4 3.6 8 8 8h60c4.4 0 8-3.6 8-8V613.7H624c6.7 0 10.4-7.7 6.3-12.9L518.3 459z"/><path d="M811.4 366.7C765.6 245.9 648.9 160 512.2 160S258.8 245.8 213 366.6C127.3 389.1 64 467.2 64 560c0 110.5 89.5 200 199.9 200H304c4.4 0 8-3.6 8-8v-60c0-4.4-3.6-8-8-8h-40.1c-33.7 0-65.4-13.4-89-37.7-23.5-24.2-36-56.8-34.9-90.6 0.9-26.4 9.9-51.2 26.2-72.1 16.7-21.3 40.1-36.8 66.1-43.7l37.9-9.9 13.9-36.6c8.6-22.8 20.6-44.1 35.7-63.4a245.6 245.6 0 0 1 52.4-49.9c41.1-28.9 89.5-44.2 140-44.2s98.9 15.3 140 44.2c19.9 14 37.5 30.8 52.4 49.9 15.1 19.3 27.1 40.7 35.7 63.4l13.8 36.5 37.8 10C846.1 454.5 884 503.8 884 560c0 33.1-12.9 64.3-36.3 87.7a123.07 123.07 0 0 1-87.6 36.3H720c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h40.1C870.5 760 960 670.5 960 560c0-92.7-63.1-170.7-148.6-193.3z"/></svg>',
          click: () => this.triggerVditorFileUpload()
        })
      }
      if (customUploadTools.length) {
        toolbar.splice(toolbar.indexOf('undo'), 0, ...customUploadTools)
      }

      const accept = []
      if (this.canUploadVditorImage) accept.push('image/*')
      if (this.canUploadVditorFile) accept.push('.pdf', '.zip', '.txt', '.md')

      const locale = String((this.$i18n && this.$i18n.locale) || 'zh-CN').toLowerCase()
      const lang = locale.indexOf('ja') === 0 ? 'ja_JP'
        : locale.indexOf('ko') === 0 ? 'ko_KR'
          : locale.indexOf('zh-tw') === 0 ? 'zh_TW'
            : locale.indexOf('en') === 0 ? 'en_US' : 'zh_CN'

      const options = {
        height: 420,
        minHeight: 260,
        mode: 'sv',
        lang,
        theme: isDark ? 'dark' : 'classic',
        cache: { enable: false },
        value: this.currentValue || '',
        toolbar,
        preview: {
          theme: {
            current: isDark ? 'dark' : 'light'
          },
          hljs: {
            style: isDark ? 'dracula' : 'arduino-light',
            lineNumber: true
          },
          math: { inlineDigit: true },
          markdown: { mathBlockPreview: true, codeBlockPreview: true, sanitize: true }
        },
        input: (markdown) => {
          if (markdown !== this.currentValue) this.currentValue = markdown
        },
        after: () => {
          if (initId !== this.vditorInitId || this._isDestroyed) {
            try { instance.destroy() } catch (e) {}
            return
          }
          this.vditorReady = true
          if (this.isDarkTheme !== isDark) {
            this.applyVditorTheme(this.isDarkTheme)
          }
          const nextValue = this.currentValue || ''
          if (instance.getValue() !== nextValue) {
            instance.setValue(nextValue)
          }
        }
      }

      if (this.canUploadVditor) {
        options.upload = {
          accept: accept.join(','),
          multiple: true,
          handler: this.uploadVditorFiles
        }
      }

      const instance = new Vditor(this.$refs.vditorContainer, options)
      this.vditorInstance = instance
    },
    destroyVditor() {
      this.vditorInitId += 1
      this.vditorReady = false
      if (this.vditorInstance) {
        try {
          this.vditorInstance.destroy()
        } catch (e) {}
        this.vditorInstance = null
      }
      if (this.$refs.vditorContainer) {
        this.$refs.vditorContainer.innerHTML = ''
      }
    },
    triggerVditorImageUpload() {
      if (!this.canUploadVditorImage) return
      if (this.$refs.vditorImageInput) this.$refs.vditorImageInput.click()
    },
    triggerVditorFileUpload() {
      if (!this.canUploadVditorFile) return
      if (this.$refs.vditorFileInput) this.$refs.vditorFileInput.click()
    },
    async onVditorImageChange(event) {
      const files = Array.from((event.target && event.target.files) || [])
      try {
        for (const file of files) {
          await this.uploadSingleVditorImage(file)
        }
      } finally {
        if (event.target) event.target.value = ''
      }
    },
    async onVditorFileChange(event) {
      const files = Array.from((event.target && event.target.files) || [])
      try {
        for (const file of files) {
          await this.uploadSingleVditorFile(file)
        }
      } finally {
        if (event.target) event.target.value = ''
      }
    },
    async uploadSingleVditorImage(file) {
      const oj = getSelectedOj()
      if (!this.canUploadVditorImage) return false
      if (file.size > MAX_VDITOR_IMAGE_SIZE) {
        myMessage.error(`${file.name} 大小超过 4MB 限制`)
        return false
      }
      try {
        const formData = new FormData()
        formData.append('image', file)
        const groupId = this.getVditorGroupId()
        if (groupId) formData.append('gid', groupId)

        const response = await this.$http({
          url: '/api/file/upload-md-img',
          method: 'post',
          data: formData,
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        const result = response && response.data && response.data.data
        if (!result || !result.link || !this.vditorInstance || !this.vditorReady) {
          throw new Error('upload failed')
        }
        if (result.fileId != null) {
          this.img_file[result.link] = result.fileId
        }
        this.vditorInstance.insertValue(`\n![${file.name}](${oj + result.link})\n`)
        return true
      } catch (error) {
        myMessage.error(this.$t('m.Editor_UploadFailed'))
        return false
      }
    },
    async uploadSingleVditorFile(file) {
      const oj = getSelectedOj()
      if (!this.canUploadVditorFile) return false
      try {
        const formData = new FormData()
        formData.append('file', file)
        const groupId = this.getVditorGroupId()
        if (groupId) formData.append('gid', groupId)

        const response = await this.$http({
          url: '/api/file/upload-md-file',
          method: 'post',
          data: formData,
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        const result = response && response.data && response.data.data
        if (!result || !result.link || !this.vditorInstance || !this.vditorReady) {
          throw new Error('upload failed')
        }
        this.vditorInstance.insertValue(`\n[${file.name}](${oj + result.link})\n`)
        return true
      } catch (error) {
        myMessage.error(this.$t('m.Editor_UploadFailed'))
        return false
      }
    },
    async uploadVditorFiles(files) {
      if (!this.canUploadVditor) return this.$t('m.Editor_UploadFailed')
      for (const file of files) {
        const isImage = /^image\//i.test(file.type) || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name || '')
        if (isImage) {
          if (!this.canUploadVditorImage) continue
          const ok = await this.uploadSingleVditorImage(file)
          if (!ok) return this.$t('m.Editor_UploadFailed')
        } else {
          if (!this.canUploadVditorFile) continue
          const ok = await this.uploadSingleVditorFile(file)
          if (!ok) return this.$t('m.Editor_UploadFailed')
        }
      }
      return null
    },
    $imgAdd(pos, file) {
      if (!this.isAdminRole && !this.isGroupAdmin) return
      const formData = new FormData()
      formData.append('image', file)
      const groupId = this.$route.params.groupID
      if (groupId !== undefined && groupId !== null) formData.append('gid', groupId)
      this.$http({
        url: '/api/file/upload-md-img',
        method: 'post',
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' }
      }).then((response) => {
        const result = response && response.data && response.data.data
        if (!result || !result.link || !this.$refs.md) return
        this.$refs.md.$img2Url(pos, result.link)
        if (result.fileId != null) this.img_file[result.link] = result.fileId
      }).catch(() => myMessage.error(this.$t('m.Editor_UploadFailed')))
    },
    $imgDel(pos) {
      const fileId = this.img_file[pos[0]]
      if (fileId == null) return
      this.$http({
        url: '/api/file/delete-md-img',
        method: 'get',
        params: { fileId }
      })
    },
    uploadFile() {
      if (this.$refs.uploadInput) this.$refs.uploadInput.click()
    },
    uploadFileChange(event) {
      const file = event.target.files && event.target.files[0]
      if (!file) return
      const formData = new FormData()
      formData.append('file', file)
      const groupId = this.$route.params.groupID
      if (groupId !== undefined && groupId !== null) formData.append('gid', groupId)
      this.$http({
        url: '/api/file/upload-md-file',
        method: 'post',
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' }
      }).then((response) => {
        const result = response && response.data && response.data.data
        if (!result || !result.link || !this.$refs.md) return
        const editor = this.$refs.md
        editor.insertText(editor.getTextareaDom(), {
          prefix: `[${file.name}](${result.link})`,
          subfix: '',
          str: ''
        })
      }).catch(() => myMessage.error(this.$t('m.Editor_UploadFailed')))
        .finally(() => { event.target.value = '' })
    }
  },
  watch: {
    value(value) {
      if (this.currentValue !== value) this.currentValue = value
      const nextValue = value || ''
      if (this.vditorInstance && this.vditorReady && this.vditorInstance.getValue() !== nextValue) {
        this.vditorInstance.setValue(nextValue)
      }
    },
    currentValue(value, oldValue) {
      if (value === oldValue) return
      this.$emit('update:value', value)
      this.$nextTick(addCodeBtn)
    },
    editorSettings: {
      deep: true,
      handler() {
        this.$nextTick(this.syncVditor)
      }
    },
    isAdminRole() {
      this.toolbars.imagelink = this.isAdminRole || this.isGroupAdmin
      this.$nextTick(this.syncVditor)
    },
    isGroupAdmin() {
      this.toolbars.imagelink = this.isAdminRole || this.isGroupAdmin
      this.$nextTick(this.syncVditor)
    }
  }
}
</script>

<style>
.auto-textarea-wrapper .auto-textarea-block { white-space: pre-wrap !important; }
.vditor-editor .vditor { border-radius: 4px; }
.vditor-editor .vditor-toolbar { flex-wrap: wrap; }
.mavonEditor { position: relative; }
.mavonEditor.element-markdown-enabled .v-note-show .v-show-content { visibility: hidden !important; }
.mavonEditor .element-markdown-preview {
  position: absolute;
  z-index: 1502;
  top: 42px;
  right: 2px;
  bottom: 2px;
  left: 50%;
  overflow: auto;
  box-sizing: border-box;
  padding: 8px 25px 15px;
  background: #fbfbfb;
}
.mavonEditor .element-markdown-preview.is-single-preview {
  right: 2px;
  left: 2px;
  width: auto;
}
.mavonEditor .element-markdown-preview.is-fullscreen-preview {
  position: fixed;
  top: 42px;
  right: 0;
  bottom: 0;
  left: 50%;
  width: auto;
  z-index: 1502;
}
.mavonEditor .element-markdown-preview.is-fullscreen-preview.is-single-preview { left: 0; }
</style>