<template>
  <EmMarkdown
    v-if="editorSettings.markdownEditor === 'element'"
    :source="content || ''"
    :scope="scope"
    :actions="actions"
    :options="elementMarkdownOptions"
    @diagnostics="$emit('diagnostics', $event)"
  ></EmMarkdown>
  <div
    v-else-if="isAvoidXss"
    key="avoidXssOn"
    v-dompurify-html="html"
    v-highlight
    v-katex
    class="markdown-body"
  ></div>
  <div
    v-else
    key="avoidXssOff"
    v-html="html"
    v-highlight
    v-katex
    class="markdown-body"
  ></div>
</template>
<script>
import EmMarkdown from '@/components/EmMarkdown.vue'
import { getSelectedOj } from '@/common/oj'
import { EDITOR_SETTINGS_EVENT, getEditorSettings } from '@/common/editorSettings'

export default {
  name: 'Markdown',
  components: { EmMarkdown },
  props: {
    isAvoidXss: { default: false, type: Boolean },
    content: { required: true, type: String },
    scope: { type: Object, default: () => ({}) },
    actions: { type: Object, default: () => ({}) },
    options: { type: Object, default: () => ({ allowExpressions: false }) }
  },
  data() {
    return {
      pdfLogo: require('@/assets/pdf-logo.svg'),
      editorSettings: getEditorSettings(getSelectedOj())
    }
  },
  computed: {
    html() {
      if (this.content == null) return ''
      let result = this.$markDown.render(this.content)
      result = result.replace(
        /<a.*?href="(.*?.pdf)".*?>(.*?)<\/a>/gi,
        `<p></p>
        <file-card>
            <div>
                <img class="pdf-svg" src="${this.pdfLogo}">
            </div>
            <div>
                <h5 class="filename">$2</h5>
                <p><a href="$1" target="_blank">Download</a></p>
            </div>
        </file-card>
        <object data="$1" type="application/pdf" width="100%" height="800px">
            <embed src="$1">
            This browser does not support PDFs. Please download the PDF to view it: <a href="$1" target="_blank">Download PDF</a>.</p>
            </embed>
        </object>
        `
      )
      return result
    },
    elementMarkdownOptions() {
      const safeMode = typeof this.options.safeMode === 'boolean'
        ? this.options.safeMode
        : this.isAvoidXss ? this.editorSettings.elementMarkdownSafeMode : false
      return { ...this.options, allowExpressions: this.options.allowExpressions === true || safeMode === false, safeMode }
    }
  },
  created() {
    window.addEventListener(EDITOR_SETTINGS_EVENT, this.reloadEditorSettings)
  },
  beforeDestroy() {
    window.removeEventListener(EDITOR_SETTINGS_EVENT, this.reloadEditorSettings)
  },
  methods: {
    reloadEditorSettings() {
      this.editorSettings = getEditorSettings(getSelectedOj())
    }
  }
}
</script>
<style>
file-card .pdf-svg {
  padding: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
}
file-card {
  margin: 1rem 0;
  display: flex;
  align-items: center;
  max-width: 100%;
  border-radius: 4px;
  transition: 0.2s ease-out 0s;
  color: #7a8e97;
  background: #fff;
  padding: 0.6rem;
  position: relative;
  border: 1px solid rgba(0, 0, 0, 0.15);
}
file-card > div:first-of-type {
  display: flex;
  align-items: center;
  padding-right: 1rem;
  width: 5rem;
  height: 5rem;
  flex-shrink: 0;
  flex-grow: 0;
}
file-card .filename {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 1.2rem;
  margin-bottom: 0.5rem !important;
  font-family: "Roboto";
  font-weight: 400 !important;
  line-height: 1.2 !important;
  color: #000;
  word-wrap: break-word;
  word-break: break-all;
  white-space: normal !important;
  -webkit-line-clamp: 1;
  display: -webkit-box;
  -webkit-box-orient: vertical;
}
file-card p { margin: 0; line-height: 1; font-family: "Roboto"; }
</style>
