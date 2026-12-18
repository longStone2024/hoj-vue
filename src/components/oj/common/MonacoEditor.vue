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
  beforeCreate() {
    // Monaco instances and lifecycle guards stay off Vue 2's reactive data graph.
    this._editor = null
    this._model = null
    this._contentSubscription = null
    this._adapterSubscriptions = []
    this._pendingAdapterCallbacks = []
    this._resizeObserver = null
    this._layoutFrame = null
    this._initToken = 0
    this._isDestroyed = false
    this._isSettingValue = false
    this._lastEmittedValue = ''
    this._windowResizeHandler = null
  },
  data() {
    return { loadError: false }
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
          if (!component._editor) return
          if (name === 'mode' && window.monaco) window.monaco.editor.setModelLanguage(component._editor.getModel(), languageId(value))
          else if (name === 'theme' && window.monaco) window.monaco.editor.setTheme(monacoTheme(value))
          else if (name === 'tabSize') component._editor.updateOptions({ tabSize: Number(value) || 4 })
          else if (name === 'indentUnit') component._editor.updateOptions({ tabSize: Number(value) || 4 })
          else component._editor.updateOptions({ [name]: value })
        },
        setSize(width, height) {
          if (!component._editor) return
          component.$el.style.width = width || '100%'
          if (height) component.$el.style.height = `${Number.parseInt(height, 10) || 550}px`
          component._editor.layout()
        },
        setValue(value) {
          component.syncEditorValue(value)
        },
        refresh() {
          if (component._editor) component._editor.layout()
        },
        on(event, callback) {
          if (event !== 'inputRead' || typeof callback !== 'function') return
          const listener = { event, callback }
          if (component._editor) component.bindAdapterCallback(listener)
          else component._pendingAdapterCallbacks.push(listener)
        }
      }
    }
  },
  watch: {
    value(value) {
      this.syncEditorValue(value)
    },
    language(value) {
      const model = this._editor && this._editor.getModel()
      if (model && window.monaco) window.monaco.editor.setModelLanguage(model, languageId(value))
    },
    theme(value) {
      if (this._editor && window.monaco) window.monaco.editor.setTheme(monacoTheme(value))
    },
    fontSize(value) {
      if (this._editor) this._editor.updateOptions({ fontSize: Number.parseInt(value, 10) || 14 })
    },
    tabSize(value) {
      if (this._editor) this._editor.updateOptions({ tabSize: Number(value) || 4 })
    },
    readOnly(value) {
      if (this._editor) this._editor.updateOptions({ readOnly: value })
    }
  },
  methods: {
    syncEditorValue(value) {
      const editor = this._editor
      const nextValue = value || ''
      if (!editor || editor.getValue() === nextValue) return
      this._isSettingValue = true
      try {
        editor.setValue(nextValue)
        this._lastEmittedValue = nextValue
      } finally {
        this._isSettingValue = false
      }
    },
    scheduleLayout() {
      if (!this._editor || this._layoutFrame !== null || this._isDestroyed) return
      this._layoutFrame = window.requestAnimationFrame(() => {
        this._layoutFrame = null
        const container = this.$refs.container
        if (!this._editor || !container || !container.clientWidth || !container.clientHeight) return
        this._editor.layout()
      })
    },
    bindAdapterCallback(listener) {
      if (!this._editor || listener.event !== 'inputRead') return
      const subscription = this._editor.onDidChangeModelContent((change) => {
        listener.callback({ showHint() {} }, {
          text: change.changes.map(item => item.text.split('\n'))
        })
      })
      this._adapterSubscriptions.push(subscription)
    }
  },
  mounted() {
    this._isDestroyed = false
    this._lastEmittedValue = this.value || ''
    const initToken = ++this._initToken
    this.$nextTick(() => {
      loadMonaco().then((monaco) => {
        if (this._isDestroyed || initToken !== this._initToken || !this.$refs.container || this._editor) return
        monaco.editor.setTheme(monacoTheme(this.theme))
        this._editor = monaco.editor.create(this.$refs.container, {
          value: this.value || '',
          language: languageId(this.language),
          theme: monacoTheme(this.theme),
          readOnly: this.readOnly,
          fontSize: Number.parseInt(this.fontSize, 10) || 14,
          tabSize: this.tabSize || 4,
          automaticLayout: false,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          renderLineHighlight: this.readOnly ? 'none' : 'line',
          lineNumbers: 'on',
          padding: { top: 10, bottom: 10 }
        })
        this._model = this._editor.getModel()
        this._pendingAdapterCallbacks.forEach(listener => this.bindAdapterCallback(listener))
        this._pendingAdapterCallbacks = []
        this._contentSubscription = this._editor.onDidChangeModelContent(() => {
          if (this._isDestroyed || this._isSettingValue || !this._editor) return
          const value = this._editor.getValue()
          if (value === this._lastEmittedValue) return
          this._lastEmittedValue = value
          if (value !== this.value) this.$emit('update:value', value)
          this.$emit('change', value)
        })
        if (typeof ResizeObserver !== 'undefined') {
          this._resizeObserver = new ResizeObserver(this.scheduleLayout)
          this._resizeObserver.observe(this.$refs.container)
        } else {
          this._windowResizeHandler = this.scheduleLayout
          window.addEventListener('resize', this._windowResizeHandler)
        }
        this.scheduleLayout()
        this.$emit('ready', this._editor)
      }).catch(() => {
        if (!this._isDestroyed && initToken === this._initToken) this.loadError = true
      })
    })
  },
  beforeDestroy() {
    this._isDestroyed = true
    this._initToken += 1
    this._pendingAdapterCallbacks = []
    if (this._resizeObserver) {
      this._resizeObserver.disconnect()
      this._resizeObserver = null
    }
    if (this._windowResizeHandler) {
      window.removeEventListener('resize', this._windowResizeHandler)
      this._windowResizeHandler = null
    }
    if (this._layoutFrame !== null) {
      window.cancelAnimationFrame(this._layoutFrame)
      this._layoutFrame = null
    }
    this._adapterSubscriptions.forEach(subscription => subscription && subscription.dispose())
    this._adapterSubscriptions = []
    if (this._contentSubscription) {
      this._contentSubscription.dispose()
      this._contentSubscription = null
    }
    const editor = this._editor
    const model = editor && editor.getModel ? editor.getModel() : this._model
    if (editor) {
      console.log('[MonacoEditor] Disposing editor instance', model && model.uri ? model.uri.toString() : 'unknown model')
      editor.dispose()
    }
    this._editor = null
    this._model = null
    if (model && (!model.isDisposed || !model.isDisposed())) model.dispose()
  }
}
</script>

<style scoped>
.monaco-editor-host { width: 100%; min-height: 260px; position: relative; border: 1px solid #dcdfe6; border-radius: 4px; overflow: hidden; }
.monaco-editor-container { width: 100%; height: 100%; }
.monaco-error { position: absolute; z-index: 2; top: 0; right: 0; left: 0; padding: 8px 12px; background: #fff6e5; color: #8a5b14; font-size: 12px; }
</style>
