<template>
  <div class="markdown-body submission-detail">
    <MonacoEditor
      v-if="useMonaco && editorSettings.readOnlyEditor === 'monaco'"
      :value="code"
      :language="language"
      :read-only="true"
      :height="Math.max(280, Math.min(720, code.split('\n').length * 20 + 24))"
      :style="styleObject"
      class="readonly-monaco"
    />
    <pre
      v-else
      v-highlight="code"
      :style="styleObject"
    ><code :class="language"></code></pre>
  </div>
</template>

<script>
import { getSelectedOj } from '@/common/oj'
import { EDITOR_SETTINGS_EVENT, getEditorSettings } from '@/common/editorSettings'

export default {
  name: 'highlight',
  components: {
    MonacoEditor: () => import(/* webpackChunkName: "monaco-editor-wrapper" */ '@/components/oj/common/MonacoEditor.vue')
  },
  data() {
    return {
      editorSettings: getEditorSettings(getSelectedOj()),
      styleObject: {
        'border-left': '3px solid ' + this.borderColor,
      },
    };
  },
  props: {
    useMonaco: {
      type: Boolean,
      default: false,
    },
    language: {
      type: String,
    },
    code: {
      required: true,
      type: String,
    },
    borderColor: {
      type: String,
      default: '#19be6b',
    },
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
  },
  watch: {
    borderColor(newval, oldval) {
      if (newval != oldval) {
        this.styleObject['border-left'] = '3px solid ' + newval;
      }
    },
  },
};
</script>

<style scoped>
.hljs {
  padding: 0 !important;
}
.submission-detail pre {
  padding-left: 50px !important;
}
</style>
