<template>
  <div class="mavonEditor">
    <div v-if="editorSettings.markdownEditor === 'vditor'" class="vditor-editor">
      <div ref="vditorContainer"></div>
    </div>
    <mavon-editor
      v-else
      ref="md"
      @imgAdd="$imgAdd"
      @imgDel="$imgDel"
      :ishljs="true"
      :html="openHtml"
      :autofocus="false"
      :toolbars="toolbars"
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
    <input
      ref="uploadInput"
      style="display: none"
      type="file"
      @change="uploadFileChange"
    />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Vditor from 'vditor'
import 'vditor/dist/index.css'
import { addCodeBtn } from '@/common/codeblock'
import { getSelectedOj } from '@/common/oj'
import { EDITOR_SETTINGS_EVENT, getEditorSettings } from '@/common/editorSettings'

const PUBLIC_BASE = process.env.BASE_URL || '/'

export default {
  name: 'Editor',
  props: {
    value: { type: String, default: '' },
    openHtml: { type: Boolean, default: true }
  },
  data() {
    return {
      currentValue: this.value,
      editorSettings: getEditorSettings(getSelectedOj()),
      vditorInstance: null,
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
      }
    }
  },
  computed: {
    ...mapGetters(['isAdminRole', 'isGroupAdmin']),
    canUploadVditor() {
      const hasUploadRole = this.editorSettings.uploadMode === 'group'
        ? this.isGroupAdmin && Boolean(this.editorSettings.uploadGroupId)
        : this.isAdminRole
      return hasUploadRole && (this.editorSettings.enableImageUpload || this.editorSettings.enableFileUpload)
    }
  },
  created() {
    this.toolbars.imagelink = this.isAdminRole || this.isGroupAdmin
    window.addEventListener(EDITOR_SETTINGS_EVENT, this.reloadEditorSettings)
  },
  mounted() {
    this.$nextTick(this.syncVditor)
  },
  beforeDestroy() {
    window.removeEventListener(EDITOR_SETTINGS_EVENT, this.reloadEditorSettings)
    this.destroyVditor()
  },
  methods: {
    reloadEditorSettings() {
      this.editorSettings = getEditorSettings(getSelectedOj())
    },
    syncVditor() {
      if (this.editorSettings.markdownEditor !== 'vditor') {
        this.destroyVditor()
        return
      }
      if (!this.$refs.vditorContainer) return
      this.destroyVditor()

      const toolbar = [
        'emoji', 'headings', 'bold', 'italic', 'strike', 'link',
        'list', 'ordered-list', 'check', 'outdent', 'indent', 'quote',
        'line', 'code', 'inline-code', 'table', 'undo', 'redo',
        'edit-mode', 'both', 'preview', 'outline', 'fullscreen', 'help'
      ]
      if (this.canUploadVditor) toolbar.splice(toolbar.indexOf('undo'), 0, 'upload')

      const accept = []
      if (this.editorSettings.enableImageUpload) accept.push('image/*')
      if (this.editorSettings.enableFileUpload) accept.push('.pdf', '.zip', '.txt', '.md')
      const uploadOptions = this.canUploadVditor ? {
        accept: accept.join(','),
        multiple: true,
        handler: this.uploadVditorFiles
      } : undefined
      const locale = String(this.$i18n && this.$i18n.locale || 'zh-CN').toLowerCase()
      const lang = locale.indexOf('ja') === 0 ? 'ja_JP'
        : locale.indexOf('ko') === 0 ? 'ko_KR'
          : locale.indexOf('zh-tw') === 0 ? 'zh_TW'
            : locale.indexOf('en') === 0 ? 'en_US' : 'zh_CN'

      this.vditorInstance = new Vditor(this.$refs.vditorContainer, {
        height: 420,
        minHeight: 260,
        mode: 'sv',
        lang,
        cache: { enable: false },
        cdn: `${PUBLIC_BASE.replace(/\/?$/, '/')}vditor`,
        value: this.currentValue || '',
        toolbar,
        preview: {
          hljs: { style: 'arduino-light', lineNumber: true },
          math: { inlineDigit: true },
          markdown: { mathBlockPreview: true, codeBlockPreview: true, sanitize: true }
        },
        upload: uploadOptions,
        input: (markdown) => {
          if (markdown !== this.currentValue) this.currentValue = markdown
        },
        after: () => {
          if (this.vditorInstance && this.currentValue && this.vditorInstance.getValue() !== this.currentValue) {
            this.vditorInstance.setValue(this.currentValue)
          }
        }
      })
    },
    destroyVditor() {
      if (this.vditorInstance) {
        this.vditorInstance.destroy()
        this.vditorInstance = null
      }
    },
    async uploadVditorFiles(files) {
      if (!this.canUploadVditor) return this.$t('m.Editor_UploadFailed')
      for (const file of files) {
        const isImage = /^image\//i.test(file.type) || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name || '')
        if (isImage && !this.editorSettings.enableImageUpload) continue
        if (!isImage && !this.editorSettings.enableFileUpload) continue
        try {
          const formData = new FormData()
          formData.append(isImage ? 'image' : 'file', file)
          const groupId = this.editorSettings.uploadMode === 'group'
            ? this.editorSettings.uploadGroupId
            : ''
          if (groupId) formData.append('gid', groupId)
          const response = await this.$http({
            url: isImage ? '/api/file/upload-md-img' : '/api/file/upload-md-file',
            method: 'post',
            data: formData,
            headers: { 'Content-Type': 'multipart/form-data' }
          })
          const result = response && response.data && response.data.data
          if (!result || !result.link || !this.vditorInstance) throw new Error('upload failed')
          if (isImage && result.fileId != null) this.img_file[result.link] = result.fileId
          const markdown = isImage
            ? `![${file.name}](${result.link})`
            : `[${file.name}](${result.link})`
          this.vditorInstance.insertValue(`\n${markdown}\n`)
        } catch (error) {
          this.$message.error(this.$t('m.Editor_UploadFailed'))
          return this.$t('m.Editor_UploadFailed')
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
      }).catch(() => this.$message.error(this.$t('m.Editor_UploadFailed')))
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
      }).catch(() => this.$message.error(this.$t('m.Editor_UploadFailed')))
        .finally(() => { event.target.value = '' })
    }
  },
  watch: {
    value(value) {
      if (this.currentValue !== value) this.currentValue = value
      if (this.vditorInstance && this.vditorInstance.getValue() !== (value || '')) {
        this.vditorInstance.setValue(value || '')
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
</style>
