<template>
  <div class="vditor-editor">
    <div ref="container"></div>
  </div>
</template>

<script>
import Vditor from 'vditor'
import 'vditor/dist/index.css'
const PUBLIC_BASE = process.env.BASE_URL || '/'

export default {
  name: 'VditorEditor',
  props: {
    value: { type: String, default: '' },
    enableLatex: { type: Boolean, default: true },
    canUpload: { type: Boolean, default: false }
  },
  data() {
    return {
      editor: null,
      img_file: {},
      options: null
    }
  },
  created() {
    const toolbar = [
      'headings', 'bold', 'italic', 'strike', 'link', 'list', 'ordered-list',
      'check', 'outdent', 'indent', 'quote', 'line', 'code', 'inline-code',
      'insert-before', 'insert-after', 'table', 'undo', 'redo', 'edit-mode',
      'both', 'preview', 'outline', 'fullscreen', 'help'
    ]
    if (this.canUpload) toolbar.splice(17, 0, 'upload')
    this.options = {
      value: this.value || '',
      height: 360,
      minHeight: 260,
      mode: 'sv',
      lang: 'zh_CN',
      cache: { enable: false },
      cdn: `${PUBLIC_BASE.replace(/\/?$/, '/') }vditor`,
      toolbar,
      preview: {
        delay: 300,
        markdown: {
          mathBlockPreview: this.enableLatex,
          codeBlockPreview: true,
          sanitize: true
        },
        math: this.enableLatex ? { engine: 'KaTeX' } : undefined
      },
      upload: this.canUpload ? {
        accept: 'image/*,.pdf,.zip,.txt,.md',
        multiple: true,
        handler: this.uploadFiles
      } : undefined,
      input: (markdown) => {
        if (markdown !== this.value) this.$emit('update:value', markdown)
      },
      // Vditor's `after` hook does not receive the editor instance. The
      // constructor instance is assigned in mounted() before asynchronous
      // resource loading finishes and this callback runs.
      after: () => {
        const editor = this.editor
        if (editor && this.value && editor.getValue() !== this.value) {
          editor.setValue(this.value)
        }
      }
    }
  },
  mounted() {
    this.editor = new Vditor(this.$refs.container, this.options)
  },
  watch: {
    value(value) {
      if (this.editor && this.editor.getValue() !== value) this.editor.setValue(value || '')
    }
  },
  beforeDestroy() {
    if (this.editor) {
      this.editor.destroy()
      this.editor = null
    }
  },
  methods: {
    async uploadFiles(files) {
      try {
        for (const file of files) {
          const isImage = /^image\//i.test(file.type)
          const formData = new FormData()
          formData.append(isImage ? 'image' : 'file', file)
          const groupId = this.$route && this.$route.params && this.$route.params.groupID
          if (groupId !== undefined && groupId !== null) formData.append('gid', groupId)
          const response = await this.$http({
            url: isImage ? '/api/file/upload-md-img' : '/api/file/upload-md-file',
            method: 'post',
            data: formData,
            headers: { 'Content-Type': 'multipart/form-data' }
          })
          const data = response && response.data && response.data.data
          if (!data || !data.link) throw new Error('上传失败：服务器没有返回文件链接')
          const url = data.link
          this.img_file[url] = data.fileId
          const markdown = isImage ? `![${file.name}](${url})` : `[${file.name}](${url})`
          if (this.editor) this.editor.insertValue(`\n${markdown}\n`)
        }
        return null
      } catch (error) {
        this.$message.error((error && error.message) || '文件上传失败')
        return '文件上传失败'
      }
    }
  }
}
</script>

<style>
.vditor-editor .vditor { border-radius: 4px; }
.vditor-editor .vditor-reset { font-family: inherit; }
.vditor-editor .vditor-toolbar { flex-wrap: wrap; }
</style>
