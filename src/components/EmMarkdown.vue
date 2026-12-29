<script>
import { parseElementMarkdown } from '../core/parse'
import { renderMarkdownNode } from './EmNode'

export default {
  name: 'EmMarkdown',
  props: {
    source: { type: String, default: '' },
    scope: { type: Object, default: () => ({}) },
    actions: { type: Object, default: () => ({}) },
    options: { type: Object, default: () => ({ allowExpressions: false, safeMode: true }) }
  },
  data() {
    return { diagnostics: [] }
  },
  computed: {
    document() {
      return parseElementMarkdown(this.source, this.options)
    }
  },
  watch: {
    document: {
      immediate: true,
      handler(document) {
        this.diagnostics = document.diagnostics.slice()
        this.queueDiagnostics(this.diagnostics)
      }
    }
  },
  created() {
    this._runtimeDiagnostics = []
    this._lastDiagnosticsSignature = ''
    this._vueOpRuntime = null
  },
  methods: {
    reportDiagnostic(diagnostic) {
      if (!diagnostic || !diagnostic.message) return
      if (!this._runtimeDiagnostics.some(item => item.message === diagnostic.message)) {
        this._runtimeDiagnostics.push(diagnostic)
      }
    },
    prepareVueOpRuntime(schema) {
      const blocks = []
      const collect = (nodes) => {
        ;(nodes || []).forEach((node) => {
          if (!node || typeof node !== 'object') return
          if (node.type === 'vue-op') blocks.push(node)
          if (node.type === 'el') Object.keys(node.slots || {}).forEach(name => collect(node.slots[name]))
          else collect(node.children)
        })
      }
      collect(schema)
      const safeMode = !this.options || this.options.safeMode !== false
      const signature = JSON.stringify([safeMode, blocks.map(block => block.code)])
      const scope = this.scope || {}
      const baseActions = this.actions || {}
      if (this._vueOpRuntime && this._vueOpRuntime.signature === signature && this._vueOpRuntime.scope === scope && this._vueOpRuntime.baseActions === baseActions) {
        return this._vueOpRuntime
      }

      const actions = { ...baseActions }
      if (!safeMode) {
        blocks.forEach((block) => {
          try {
            // vue-op is deliberately unrestricted JavaScript; it only runs after safety mode is explicitly disabled.
            const execute = new Function('$scope', '$actions', '$vm', `"use strict";\n${block.code}`) // eslint-disable-line no-new-func
            execute(scope, actions, this)
          } catch (error) {
            this.reportDiagnostic({ level: 'error', message: `[EM013] vue-op execution failed: ${error.message}` })
          }
        })
      }
      this._vueOpRuntime = { signature, scope, actions, baseActions }
      return this._vueOpRuntime
    },
    queueDiagnostics(diagnostics) {
      const list = (diagnostics || []).slice()
      const signature = JSON.stringify(list)
      if (signature === this._lastDiagnosticsSignature) return
      this._lastDiagnosticsSignature = signature
      this.$nextTick(() => {
        if (!this._isDestroyed) this.$emit('diagnostics', list)
      })
    }
  },
  render(h) {
    const document = this.document
    this._runtimeDiagnostics = []
    const runtime = this.prepareVueOpRuntime(document.schema)
    const environment = {
      scope: runtime.scope,
      actions: runtime.actions,
      options: this.options || {},
      report: this.reportDiagnostic
    }
    const children = []
    ;(document.schema || []).forEach((node) => {
      const rendered = renderMarkdownNode(this, node, environment, '')
      if (rendered == null || rendered === false) return
      if (Array.isArray(rendered)) children.push(...rendered)
      else children.push(rendered)
    })
    this.queueDiagnostics([...(document.diagnostics || []), ...this._runtimeDiagnostics])
    return h('div', {
      class: 'markdown-body em-markdown',
      directives: [
        { name: 'highlight' },
        { name: 'katex' }
      ]
    }, children)
  }
}
</script>

<style>
.em-markdown .em-component-error {
  margin: 8px 0;
  padding: 10px 12px;
  border: 1px solid #f56c6c;
  border-left: 4px solid #f56c6c;
  border-radius: 4px;
  color: var(--hoj-text, #303133);
  background: rgba(245, 108, 108, .09);
}
.em-markdown .em-component-error strong { display: block; margin-bottom: 4px; color: #f56c6c; }
.em-markdown .em-vue-op-disabled {
  margin: 8px 0;
  padding: 8px 10px;
  border-left: 3px solid #e6a23c;
  color: #8a6d3b;
  background: rgba(230, 162, 60, .1);
  font-size: 12px;
}
.em-markdown .em-component-warning {
  display: inline-block;
  margin: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  color: #b88230;
  background: rgba(230, 162, 60, .12);
  font-size: 12px;
}
.em-markdown .em-result { padding: 24px 16px; text-align: center; }
.em-markdown .em-result__icon { color: #67c23a; font-size: 48px; }
.em-markdown .em-result__title { margin-top: 12px; color: #303133; font-size: 20px; font-weight: 500; }
.em-markdown .em-result__subtitle { margin-top: 8px; color: #909399; font-size: 14px; }
.em-markdown .em-descriptions__title { margin-bottom: 12px; color: #303133; font-weight: 600; }
.em-markdown .em-descriptions__body { display: grid; border-top: 1px solid var(--hoj-border, #ebeef5); border-left: 1px solid var(--hoj-border, #ebeef5); }
.em-markdown .em-descriptions-item { min-width: 0; display: grid; grid-template-columns: minmax(72px, auto) minmax(0, 1fr); border-right: 1px solid var(--hoj-border, #ebeef5); border-bottom: 1px solid var(--hoj-border, #ebeef5); }
.em-markdown .em-descriptions-item__label,
.em-markdown .em-descriptions-item__content { padding: 8px; overflow-wrap: anywhere; }
.em-markdown .em-descriptions-item__label { color: #909399; background: #fafafa; }
.em-markdown .el-statistic { display: inline-block; }
.em-markdown .el-statistic__head { margin-bottom: 4px; color: #909399; font-size: 13px; }
.em-markdown .el-statistic__content { color: #303133; font-size: 24px; line-height: 1.2; }
.em-markdown .el-statistic__prefix,
.em-markdown .el-statistic__suffix { margin: 0 3px; font-size: 14px; }
.em-markdown .em-markdown-table { border-collapse: collapse; width: 100%; }
.em-markdown .em-markdown-table th,
.em-markdown .em-markdown-table td { border: 1px solid var(--hoj-border, #dcdfe6); padding: 6px 9px; }
.em-markdown .task-list-item { list-style: none; }
.em-markdown .task-list-item input { margin-right: 6px; }
</style>
