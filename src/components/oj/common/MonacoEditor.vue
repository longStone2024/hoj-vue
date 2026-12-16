<template>
  <div class="monaco-editor-host" :style="{ height: editorHeight }">
    <div v-if="loadError" class="monaco-error">
      Monaco 资源加载失败，请检查本地静态资源配置；可以在“配置 → 编辑器”切回 CodeMirror。
    </div>
    <div ref="container" class="monaco-editor-container"></div>
  </div>
</template>

<script>
const MONACO_PROMISE_KEY = '__HOJ_MONACO_LOADER_PROMISE__'

function getMonacoBaseUrl() {
  const base = process.env.BASE_URL || '/'
  return `${base.replace(/\/?$/, '/') }monaco/vs`
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-monaco-loader="${url}"]`)
    if (existing && window.require) {
      resolve()
      return
    }
    if (existing && existing.dataset.loadState === 'loading') {
      existing.addEventListener('load', resolve, { once: true })
      existing.addEventListener('error', reject, { once: true })
      return
    }
    if (existing) existing.remove()
    const script = document.createElement('script')
    script.src = url
    script.async = true
    script.dataset.monacoLoader = url
    script.dataset.loadState = 'loading'
    script.onload = () => {
      script.dataset.loadState = 'loaded'
      resolve()
    }
    script.onerror = () => {
      script.dataset.loadState = 'error'
      script.remove()
      reject(new Error('Monaco loader 脚本加载失败'))
    }
    document.head.appendChild(script)
  })
}

function loadMonaco() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Monaco 需要浏览器环境'))
  if (window.monaco && window.monaco.editor) return Promise.resolve(window.monaco)
  if (window[MONACO_PROMISE_KEY]) return window[MONACO_PROMISE_KEY]
  const baseUrl = getMonacoBaseUrl()
  const loading = loadScript(`${baseUrl}/loader.js`).then(() => new Promise((resolve, reject) => {
    if (!window.require) {
      reject(new Error('Monaco AMD loader 未能初始化'))
      return
    }
    window.MonacoEnvironment = window.MonacoEnvironment || {}
    window.MonacoEnvironment.getWorkerUrl = () => `${baseUrl}/base/worker/workerMain.js`
    window.require.config({ paths: { vs: baseUrl } })
    window.require(['vs/editor/editor.main'], () => resolve(window.monaco), reject)
  })).catch((error) => {
    if (window[MONACO_PROMISE_KEY] === loading) window[MONACO_PROMISE_KEY] = null
    throw error
  })
  window[MONACO_PROMISE_KEY] = loading
  return loading
}

function languageId(language) {
  const value = String(language || '').toLowerCase().replace(/\s+/g, '')
  const aliases = {
    'c++': 'cpp', cpp: 'cpp', c: 'c', 'c#': 'csharp', csharp: 'csharp',
    java: 'java', python: 'python', python2: 'python', python3: 'python',
    javascript: 'javascript', js: 'javascript', typescript: 'typescript',
    go: 'go', golang: 'go', rust: 'rust', rustlang: 'rust',
    ruby: 'ruby', php: 'php', kotlin: 'kotlin', swift: 'swift',
    scala: 'scala', pascal: 'pascal', haskell: 'haskell', ocaml: 'ocaml',
    perl: 'perl', lua: 'lua', sql: 'sql', json: 'json', html: 'html', css: 'css'
  }
  if (aliases[value]) return aliases[value]
  if (value.includes('csrc') || value.includes('text/x-c')) return 'c'
  if (value.includes('c++') || value.includes('cpp')) return 'cpp'
  if (value.includes('python')) return 'python'
  if (value.includes('java')) return 'java'
  return 'plaintext'
}

function monacoTheme(theme) {
  return ['idea', 'eclipse', 'default', 'light'].includes(String(theme || '').toLowerCase()) ? 'vs' : 'vs-dark'
}

export default {
  name: 'MonacoEditor',
  props: {
    value: { type: String, default: '' },
    language: { type: String, default: 'C++' },
    theme: { type: String, default: 'monokai' },
    height: { type: [Number, String], default: 550 },
    fontSize: { type: [Number, String], default: '14px' },
    tabSize: { type: Number, default: 4 },
    readOnly: { type: Boolean, default: false }
  },
  data() {
    return { editor: null, loadError: false, destroyed: false }
  },
  computed: {
    editorHeight() {
      const height = Number.parseInt(this.height, 10)
      return `${Number.isFinite(height) && height > 0 ? height : 550}px`
    },
    editorAdapter() {
      const component = this
      return {
        setOption(name, value) {
          if (!component.editor) return
          if (name === 'mode' && window.monaco) window.monaco.editor.setModelLanguage(component.editor.getModel(), languageId(value))
          else if (name === 'theme' && window.monaco) window.monaco.editor.setTheme(monacoTheme(value))
          else if (name === 'tabSize') component.editor.updateOptions({ tabSize: Number(value) || 4 })
          else if (name === 'indentUnit') component.editor.updateOptions({ tabSize: Number(value) || 4 })
          else component.editor.updateOptions({ [name]: value })
        },
        setSize(width, height) {
          if (!component.editor) return
          component.$el.style.width = width || '100%'
          if (height) component.$el.style.height = `${Number.parseInt(height, 10) || 550}px`
          component.editor.layout()
        },
        setValue(value) {
          if (component.editor) component.editor.setValue(value || '')
        },
        refresh() {
          if (component.editor) component.editor.layout()
        },
        on(event, callback) {
          if (!component.editor || event !== 'inputRead' || typeof callback !== 'function') return
          component.editor.onDidChangeModelContent((change) => callback({ showHint() {} }, {
            text: change.changes.map(item => item.text.split('\n'))
          }))
        }
      }
    }
  },
  watch: {
    value(value) {
      if (this.editor && value !== this.editor.getValue()) this.editor.setValue(value || '')
    },
    language(value) {
      if (this.editor && window.monaco) window.monaco.editor.setModelLanguage(this.editor.getModel(), languageId(value))
    },
    theme(value) {
      if (this.editor && window.monaco) window.monaco.editor.setTheme(monacoTheme(value))
    },
    fontSize(value) {
      if (this.editor) this.editor.updateOptions({ fontSize: Number.parseInt(value, 10) || 14 })
    },
    tabSize(value) {
      if (this.editor) this.editor.updateOptions({ tabSize: Number(value) || 4 })
    },
    readOnly(value) {
      if (this.editor) this.editor.updateOptions({ readOnly: value })
    }
  },
  mounted() {
    loadMonaco().then((monaco) => {
      if (this.destroyed || !this.$refs.container) return
      monaco.editor.setTheme(monacoTheme(this.theme))
      this.editor = monaco.editor.create(this.$refs.container, {
        value: this.value || '',
        language: languageId(this.language),
        theme: monacoTheme(this.theme),
        readOnly: this.readOnly,
        fontSize: Number.parseInt(this.fontSize, 10) || 14,
        tabSize: this.tabSize || 4,
        automaticLayout: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        renderLineHighlight: this.readOnly ? 'none' : 'line',
        lineNumbers: 'on',
        padding: { top: 10, bottom: 10 }
      })
      this.editor.onDidChangeModelContent(() => {
        const value = this.editor.getValue()
        if (value !== this.value) this.$emit('update:value', value)
        this.$emit('change', value)
      })
      this.$emit('ready', this.editor)
    }).catch(() => { this.loadError = true })
  },
  beforeDestroy() {
    this.destroyed = true
    if (this.editor) {
      this.editor.dispose()
      this.editor = null
    }
  }
}
</script>

<style scoped>
.monaco-editor-host { width: 100%; min-height: 260px; position: relative; border: 1px solid #dcdfe6; border-radius: 4px; overflow: hidden; }
.monaco-editor-container { width: 100%; height: 100%; }
.monaco-error { position: absolute; z-index: 2; top: 0; right: 0; left: 0; padding: 8px 12px; background: #fff6e5; color: #8a5b14; font-size: 12px; }
</style>
