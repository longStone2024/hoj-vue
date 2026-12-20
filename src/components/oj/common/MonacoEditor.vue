<template>
  <div class="monaco-editor-wrapper">
    <div class="monaco-editor-host" :style="{ height: editorHeight }">
      <div v-if="loadError" class="monaco-error">
        {{ $t('m.Monaco_LoadFailed') }}
      </div>
      <div ref="container" class="monaco-editor-container"></div>
    </div>
  </div>
</template>

<script>
import * as monaco from 'monaco-editor'

const monacoInstance = monaco
const EDITOR_POOLS = {
  readOnly: { editor: null, model: null, owner: null, editorHost: null, parkingNode: null },
  editable: { editor: null, model: null, owner: null, editorHost: null, parkingNode: null }
}

function getEditorPool(readOnly) {
  return readOnly ? EDITOR_POOLS.readOnly : EDITOR_POOLS.editable
}

function ensureParkingNode(pool) {
  if (!pool.parkingNode) {
    const node = document.createElement('div')
    node.setAttribute('aria-hidden', 'true')
    node.style.cssText = 'position:fixed;left:-100000px;top:0;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none;z-index:-1;'
    document.body.appendChild(node)
    pool.parkingNode = node
  }
  return pool.parkingNode
}

function loadMonaco() {
  return Promise.resolve(monacoInstance)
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
    fontLigatures: { type: Boolean, default: true },
    tabSize: { type: Number, default: 4 },
    readOnly: { type: Boolean, default: false }
  },
  beforeCreate() {
    // Monaco instances and lifecycle guards stay off Vue 2's reactive data graph.
    this._editor = null
    this._model = null
    this._activeContainer = null
    this._editorPool = null
    this._contentSubscription = null
    this._adapterSubscriptions = []
    this._adapterCallbacks = []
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
          if (name === 'mode' && monacoInstance) {
            const model = component._editor.getModel()
            if (model) monacoInstance.editor.setModelLanguage(model, languageId(value))
          } else if (name === 'theme' && monacoInstance) monacoInstance.editor.setTheme(monacoTheme(value))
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
          if (component._adapterCallbacks.includes(callback)) return
          const listener = { event, callback }
          if (component._editor) component.bindAdapterCallback(listener)
          else if (!component._pendingAdapterCallbacks.some(item => item.callback === callback)) {
            component._pendingAdapterCallbacks.push(listener)
          }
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
      if (model && monacoInstance) monacoInstance.editor.setModelLanguage(model, languageId(value))
    },
    theme(value) {
      if (this._editor && monacoInstance) monacoInstance.editor.setTheme(monacoTheme(value))
    },
    fontSize(value) {
      if (this._editor) this._editor.updateOptions({ fontSize: Number.parseInt(value, 10) || 14 })
    },
    fontLigatures(value) {
      if (this._editor) this._editor.updateOptions({ fontLigatures: value })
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
      const model = editor && editor.getModel()
      const nextValue = value || ''
      // Ignore transient prop updates during model handoff; createEditor uses the latest prop value.
      if (!editor || !model || editor.getValue() === nextValue) return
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
        const container = this._activeContainer
        if (!this._editor || !container || !container.clientWidth || !container.clientHeight) return
        this._editor.layout()
      })
    },
    bindAdapterCallback(listener) {
      if (!this._editor || listener.event !== 'inputRead' || this._adapterCallbacks.includes(listener.callback)) return
      const subscription = this._editor.onDidChangeModelContent((change) => {
        listener.callback({ showHint() {} }, {
          text: change.changes.map(item => item.text.split('\n'))
        })
      })
      this._adapterSubscriptions.push(subscription)
      this._adapterCallbacks.push(listener.callback)
    },
    createEditor() {
      if (this._isDestroyed || this._editor || !this.$refs.container) return
      const initToken = ++this._initToken
      const pool = getEditorPool(this.readOnly)
      if (pool.owner && pool.owner !== this) pool.owner.releaseEditorInstance()
      pool.owner = this
      this._editorPool = pool

      loadMonaco().then((loadedMonaco) => {
        if (this._isDestroyed || initToken !== this._initToken || !this.$refs.container || pool.owner !== this) return
        let editor = pool.editor
        if (!editor) {
          pool.editorHost = this.$refs.container
          this._activeContainer = pool.editorHost
          loadedMonaco.editor.setTheme(monacoTheme(this.theme))
          editor = loadedMonaco.editor.create(pool.editorHost, {
            model: null,
            language: languageId(this.language),
            theme: monacoTheme(this.theme),
            readOnly: this.readOnly,
            fontSize: Number.parseInt(this.fontSize, 10) || 14,
            fontFamily: '"Fira Code", monospace',
            fontLigatures: this.fontLigatures,
            tabSize: this.tabSize || 4,
            automaticLayout: false,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            renderLineHighlight: this.readOnly ? 'none' : 'line',
            lineNumbers: 'on',
            padding: { top: 10, bottom: 10 }
          })
          pool.editor = editor
        } else {
          // Reuse the exact mount host; model-less Monaco DOM accessors may return null.
          const placeholder = this.$refs.container
          const editorHost = pool.editorHost
          if (!editorHost) throw new Error('Monaco editor host is missing')
          if (editorHost !== placeholder && placeholder.parentNode) {
            placeholder.parentNode.replaceChild(editorHost, placeholder)
          }
          this._activeContainer = editorHost
        }

        this._editor = editor
        editor.updateOptions({
          readOnly: this.readOnly,
          fontSize: Number.parseInt(this.fontSize, 10) || 14,
          fontFamily: '"Fira Code", monospace',
          fontLigatures: this.fontLigatures,
          tabSize: this.tabSize || 4,
          renderLineHighlight: this.readOnly ? 'none' : 'line'
        })
        loadedMonaco.editor.setTheme(monacoTheme(this.theme))

        const nextLang = languageId(this.language)
        const nextValue = this.value || ''
        let model = pool.model
        if (!model || (model.isDisposed && model.isDisposed())) {
          model = loadedMonaco.editor.createModel(nextValue, nextLang)
          pool.model = model
        } else {
          loadedMonaco.editor.setModelLanguage(model, nextLang)
          if (model.getValue() !== nextValue) {
            this._isSettingValue = true
            try {
              model.setValue(nextValue)
            } finally {
              this._isSettingValue = false
            }
          }
        }
        if (editor.getModel() !== model) {
          editor.setModel(model)
        }
        this._model = model
        this._lastEmittedValue = nextValue

        const callbacksToBind = this._pendingAdapterCallbacks.length
          ? this._pendingAdapterCallbacks
          : this._adapterCallbacks.map(callback => ({ event: 'inputRead', callback }))
        this._adapterSubscriptions.forEach(subscription => subscription && subscription.dispose())
        this._adapterSubscriptions = []
        this._adapterCallbacks = []
        callbacksToBind.forEach(listener => this.bindAdapterCallback(listener))
        this._pendingAdapterCallbacks = []
        this._contentSubscription = editor.onDidChangeModelContent(() => {
          if (this._isDestroyed || this._isSettingValue || !this._editor || pool.owner !== this) return
          const value = editor.getValue()
          if (value === this._lastEmittedValue) return
          this._lastEmittedValue = value
          if (value !== this.value) this.$emit('update:value', value)
          this.$emit('change', value)
        })
        if (typeof ResizeObserver !== 'undefined') {
          this._resizeObserver = new ResizeObserver(this.scheduleLayout)
          this._resizeObserver.observe(this._activeContainer)
        } else {
          this._windowResizeHandler = this.scheduleLayout
          window.addEventListener('resize', this._windowResizeHandler)
        }
        this.scheduleLayout()
        this.$emit('ready', editor)
      }).catch(() => {
        if (!this._isDestroyed && initToken === this._initToken) this.loadError = true
        if (pool.owner === this) pool.owner = null
      })
    },
    releaseEditorInstance() {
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
      this._adapterCallbacks = []
      if (this._contentSubscription) {
        this._contentSubscription.dispose()
        this._contentSubscription = null
      }

      const pool = this._editorPool
      const editor = this._editor
      const model = this._model
      if (editor && pool && pool.editor === editor) {
        editor.setModel(null)
        if (model && (!model.isDisposed || !model.isDisposed())) {
          if (model.getValueLength() > 0) {
            model.setValue('')
          }
        }
        if (pool.editorHost && pool.editorHost.parentNode !== ensureParkingNode(pool)) {
          ensureParkingNode(pool).appendChild(pool.editorHost)
        }
        if (pool.owner === this) {
          pool.owner = null
        }
      } else if (pool && pool.owner === this) {
        pool.owner = null
      }
      this._editor = null
      this._model = null
      this._activeContainer = null
      this._editorPool = null
    }
  },
  mounted() {
    this._isDestroyed = false
    this._lastEmittedValue = this.value || ''
    this.$nextTick(() => this.createEditor())
  },
  beforeDestroy() {
    this._isDestroyed = true
    this._initToken += 1
    this._pendingAdapterCallbacks = []
    this.releaseEditorInstance()
  }
}
</script>

<style scoped>
.monaco-editor-wrapper { width: 100%; }
.monaco-editor-host { width: 100%; min-height: 260px; position: relative; border: 1px solid #dcdfe6; border-radius: 4px; overflow: hidden; }
.monaco-editor-container { width: 100%; height: 100%; }
.monaco-error { position: absolute; z-index: 2; top: 0; right: 0; left: 0; padding: 8px 12px; background: #fff6e5; color: #8a5b14; font-size: 12px; }
</style>
