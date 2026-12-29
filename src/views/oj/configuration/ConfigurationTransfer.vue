<template>
  <span class="configuration-transfer">
    <el-button size="mini" icon="el-icon-sort" @click="visible = true">{{ $t('m.Config_ImportExport') }}</el-button>
    <el-dialog :visible.sync="visible" :title="$t('m.Config_ImportExport')" width="680px" append-to-body>
      <el-tabs v-model="activeMode" type="card">
        <el-tab-pane :label="$t('m.Config_Import')" name="import">
          <div style="display: flex; gap: 10px; align-items: center; margin-bottom: 10px;">
            <el-upload
              action=""
              accept="application/json,.json"
              :auto-upload="false"
              :show-file-list="false"
              :on-change="readFile"
            >
              <el-button size="small" icon="el-icon-upload2">{{ $t('m.Config_ChooseFile') }}</el-button>
            </el-upload>
            <el-button size="small" @click="loadDefaults">{{ $t('m.Config_UseDefaults') }}</el-button>
          </div>
          <p v-if="importVersionWarning" class="version-warning"><i class="el-icon-warning"></i> {{ importVersionWarning }}</p>
          <el-tree
            v-if="importTree.length"
            ref="importTree"
            :data="importTree"
            :props="treeProps"
            node-key="id"
            show-checkbox
            default-expand-all
            :default-checked-keys="importChecked"
          ></el-tree>
          <el-empty v-else :description="$t('m.Config_SelectJsonFirst')" :image-size="60"></el-empty>
        </el-tab-pane>
        <el-tab-pane :label="$t('m.Config_Export')" name="export">
          <el-tree
            ref="exportTree"
            :data="exportTree"
            :props="treeProps"
            node-key="id"
            show-checkbox
            default-expand-all
            :default-checked-keys="exportChecked"
          ></el-tree>
        </el-tab-pane>
      </el-tabs>
      <span slot="footer">
        <el-button @click="visible = false">{{ $t('m.Cancel') }}</el-button>
        <el-button v-if="activeMode === 'import'" type="primary" :disabled="!importTree.length" @click="applyImport">{{ $t('m.Config_ImportSelected') }}</el-button>
        <el-button v-else type="primary" @click="downloadExport">{{ $t('m.Config_DownloadJson') }}</el-button>
      </span>
    </el-dialog>
  </span>
</template>

<script>
import { VUE_FRONTEND_VERSION, getSelectedOj } from '@/common/oj'
import { updateOjProfile } from '@/common/ojProfiles'
import {
  DEFAULT_EDITOR_SETTINGS,
  getEditorSettings,
  normalizeEditorSettings
} from '@/common/editorSettings'
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  getNotificationSettings,
  normalizeNotificationSettings
} from '@/common/notificationSettings'
import {
  SMART_HOJ_COLOR_GROUPS,
  SMART_HOJ_DEFAULT_CONFIG,
  SMART_HOJ_OPTION_LABELS,
  getSmartHojConfig,
  normalizeSmartHojConfig
} from '@/common/smartHoj'
import {
  DEFAULT_PAGE_REPAIR_CONFIG,
  getPageRepairConfig,
  normalizePageRepairConfig
} from '@/common/pageRepair'
import {
  DEFAULT_PROBLEM_TOOLS_CONFIG,
  getProblemToolsConfig,
  normalizeProblemToolsConfig
} from '@/common/problemTools'
import {
  DEFAULT_DIFFICULTY_MODE,
  getDifficultyConfig,
  normalizeCustomLevels
} from '@/common/difficulty'
import {
  OJ_SPECIAL_FEATURES,
  normalizeOjSpecialFeatures,
  getOjSpecialFeatures
} from '@/common/ojSpecialFeatures'
import { getThemePreference, setThemePreference, LIGHT_THEME } from '@/common/theme'
import { getDiscussionQuickJumpEnabled, getDiscussionCopyMarkdownEnabled } from '@/common/discussionQuickJump'
import myMessage from '@/common/message'

const leaf = (path, labelKey) => ({ path, labelKey })
const group = (key, labelKey, children) => ({ key, labelKey, children })

const TRANSFER_TREE = [
  group('appearance', 'Config_GroupAppearance', [
    leaf('appearance.themePreference', 'Config_ThemePreference'),
    group('smartHoj', 'Config_GroupSmartHoj', [
      leaf('appearance.smartHoj.enabled', 'Config_SmartHojEnabled'),
      leaf('appearance.smartHoj.builtinStyle', 'SmartHoj_BuiltinStyle'),
      leaf('appearance.smartHoj.builtinBackground', 'SmartHoj_BuiltinBackground'),
      leaf('appearance.smartHoj.imageSource', 'SmartHoj_ImageSource'),
      leaf('appearance.smartHoj.customBackground', 'SmartHoj_CustomBackground'),
      group('smartOptions', 'Config_GroupSmartHojOptions', SMART_HOJ_OPTION_LABELS.map(([key, labelKey]) => leaf(`appearance.smartHoj.options.${key}`, labelKey))),
      ...SMART_HOJ_COLOR_GROUPS.map(colorGroup => group(
        colorGroup.titleKey,
        colorGroup.titleKey,
        colorGroup.fields.map(([key, labelKey]) => leaf(`appearance.smartHoj.colors.${key}`, labelKey))
      ))
    ])
  ]),
  group('problemTools', 'Config_GroupProblemTools', [
    leaf('problemTools.cphEnabled', 'ProblemTools_CphImport'),
    leaf('problemTools.cphPort', 'ProblemTools_CphPort'),
    leaf('problemTools.realCPHurl', 'ProblemTools_RealLink'),
    leaf('problemTools.copyMarkdownEnabled', 'ProblemTools_CopyMarkdown'),
    leaf('problemTools.allowUnavailableLanguages', 'ProblemTools_AllowUnavailableLanguages'),
    leaf('problemTools.betterThemeLanguageSelect', 'ProblemTools_BetterThemeLanguageSelect'),
    leaf('problemTools.betterCfLanguageSelect', 'ProblemTools_BetterCfLanguageSelect')
  ]),
  group('editor', 'Config_GroupEditor', [
    leaf('editor.submissionEditor', 'Editor_SubmissionTitle'),
    leaf('editor.clipboardEditor', 'Editor_ClipboardTitle'),
    leaf('editor.readOnlyEditor', 'Editor_ReadOnlyTitle'),
    leaf('editor.markdownEditor', 'Editor_MarkdownModeTitle'),
    leaf('editor.elementMarkdownSafeMode', 'Editor_ElementMarkdownSafeModeTitle'),
    leaf('editor.enableImageUpload', 'Editor_ImageUploadTitle'),
    leaf('editor.enableFileUpload', 'Editor_FileUploadTitle'),
    leaf('editor.uploadMode', 'Editor_UploadModeTitle'),
    leaf('editor.uploadGroupId', 'Editor_UploadGroupIdTitle')
  ]),
  group('notifications', 'Config_GroupNotifications', [
    leaf('notifications.judgeResult', 'Notification_JudgeResultTitle'),
    leaf('notifications.growthNotification', 'Notification_GrowthTitle'),
    leaf('notifications.hideUnreadMessages', 'Notification_HideUnreadTitle'),
    leaf('notifications.unreadFrequencySeconds', 'Notification_FrequencyTitle'),
    leaf('notifications.systemNotifications', 'Notification_SystemTitle'),
    leaf('notifications.keepActive', 'Notification_KeepActiveTitle')
  ]),
  group('discussionPage', 'Discussion_Page', [
    group('discussionDisplay', 'Discussion_SettingsTitle', [
      leaf('discussionDisplay.quickJump', 'Discussion_QuickJump'),
      leaf('discussionDisplay.copyMarkdown', 'Discussion_CopyMarkdown')
    ])
  ]),
  group('practicality', 'Config_GroupPracticality', [
    group('pageRepair', 'Config_GroupPageRepair', [
      leaf('practicality.pageRepair.navbarAutoFit', 'PageRepair_NavbarAutoFit'),
      leaf('practicality.pageRepair.navbarLayoutMode', 'Config_NavbarLayoutMode'),
      leaf('practicality.pageRepair.otherPagerJump', 'PageRepair_OtherPager'),
      leaf('practicality.pageRepair.defaultShowTags', 'PageRepair_DefaultTags')
    ]),
    group('difficulty', 'Config_GroupDifficulty', [
      leaf('practicality.difficulty.mode', 'Difficulty_Title'),
      leaf('practicality.difficulty.customLevels', 'Difficulty_CustomLevels')
    ]),
    group('specialFeatures', 'Config_GroupOjFeatures', OJ_SPECIAL_FEATURES.map(feature => leaf(
      `practicality.ojSpecialFeatures.Zzzsh.${feature.key}`,
      feature.labelKey
    )))
  ])
]

const FIELD_PATHS = {
  smartHojConfig: 'appearance.smartHoj',
  problemTools: 'problemTools',
  editorSettings: 'editor',
  notifications: 'notifications',
  discussionQuickJump: 'discussionDisplay.quickJump',
  discussionCopyMarkdown: 'discussionDisplay.copyMarkdown',
  pageRepair: 'practicality.pageRepair',
  difficultyConfig: 'practicality.difficulty',
  ojSpecialFeatures: 'practicality.ojSpecialFeatures'
}

function isObject(value) { return value !== null && typeof value === 'object' && !Array.isArray(value) }
function clone(value) { return JSON.parse(JSON.stringify(value)) }
function getPath(value, path) {
  return path.split('.').reduce((current, key) => current == null ? undefined : current[key], value)
}
function setPath(value, path, nextValue) {
  const keys = path.split('.')
  const last = keys.pop()
  const target = keys.reduce((current, key) => {
    if (!isObject(current[key]) && !Array.isArray(current[key])) current[key] = {}
    return current[key]
  }, value)
  target[last] = clone(nextValue)
}
function compatibleValue(current, incoming) {
  if (Array.isArray(current)) return Array.isArray(incoming)
  if (isObject(current)) return isObject(incoming)
  if (typeof current === 'number') return typeof incoming === 'number' && Number.isFinite(incoming)
  return typeof incoming === typeof current
}
function validTheme(value) { return value === 'light' || value === 'dark' }
function validIncomingValue(path, value) {
  if (path === 'appearance.themePreference') return validTheme(value)
  if (path === 'practicality.difficulty.mode') return [1, 2, 3, 4].includes(Number(value))
  if (path === 'practicality.difficulty.customLevels') {
    try { normalizeCustomLevels(value); return true } catch (error) { return false }
  }
  if (path === 'practicality.pageRepair.navbarLayoutMode') return ['mobile', 'adaptive', 'collapse'].includes(value)
  if (path === 'problemTools.cphPort') return Number.isInteger(value) && value >= 1 && value <= 65535
  if (path === 'notifications.unreadFrequencySeconds') return Number.isInteger(value) && value >= 1 && value <= 86400
  if (path === 'editor.submissionEditor') return ['codemirror', 'monaco'].includes(value)
  if (path === 'editor.readOnlyEditor') return ['highlight', 'monaco'].includes(value)
  if (path === 'editor.markdownEditor') return ['mavon', 'vditor', 'element'].includes(value)
  if (path === 'editor.uploadMode') return ['admin', 'group'].includes(value)
  if (path === 'appearance.smartHoj.builtinStyle') return ['Default', 'Classic', 'Material', 'Skeuomorphism'].includes(value)
  if (path === 'appearance.smartHoj.imageSource') return ['Source1', 'Source2', 'Source3', 'Source4'].includes(value)
  return true
}
function selectedLeaves(schema, settings, translate) {
  const leaves = []
  function visit(nodes, prefix) {
    return nodes.reduce((items, descriptor, index) => {
      if (descriptor.path) {
        if (getPath(settings, descriptor.path) === undefined) return items
        const node = {
          id: descriptor.path,
          path: descriptor.path,
          label: translate(`m.${descriptor.labelKey}`),
          isLeaf: true
        }
        leaves.push(node)
        items.push(node)
        return items
      }
      const children = visit(descriptor.children || [], `${prefix}.${descriptor.key || index}`)
      if (children.length) items.push({
        id: `${prefix}.${descriptor.key || index}`,
        label: translate(`m.${descriptor.labelKey}`),
        children
      })
      return items
    }, [])
  }
  const tree = visit(schema, 'settings')
  return { tree, checked: leaves.map(node => node.id) }
}

export default {
  name: 'ConfigurationTransfer',
  props: { ojOrigin: { type: String, default: '' } },
  data() {
    const exported = this.createExportTree()
    return {
      visible: false,
      activeMode: 'import',
      importSettings: null,
      importTree: [],
      importChecked: [],
      importVersionWarning: '',
      treeProps: { label: 'label', children: 'children' },
      exportTree: exported.tree,
      exportChecked: exported.checked
    }
  },
  watch: {
    visible(value) {
      if (value) {
        const exported = this.createExportTree()
        this.exportTree = exported.tree
        this.exportChecked = exported.checked
      }
    }
  },
  methods: {
    currentOrigin() {
      return this.ojOrigin || getSelectedOj() || ''
    },
    readCurrentSettings() {
      const origin = this.currentOrigin()
      return {
        appearance: {
          themePreference: getThemePreference(),
          smartHoj: getSmartHojConfig(origin)
        },
        problemTools: getProblemToolsConfig(origin),
        editor: getEditorSettings(origin),
        notifications: getNotificationSettings(origin),
        discussionDisplay: { quickJump: getDiscussionQuickJumpEnabled(origin), copyMarkdown: getDiscussionCopyMarkdownEnabled(origin) },
        practicality: {
          pageRepair: getPageRepairConfig(origin),
          difficulty: getDifficultyConfig(origin),
          ojSpecialFeatures: getOjSpecialFeatures(origin)
        }
      }
    },
    createExportTree() {
      const result = selectedLeaves(TRANSFER_TREE, this.readCurrentSettings(), key => this.$t(key))
      return { tree: result.tree, checked: result.checked }
    },
    buildImportTree(settings) {
      const result = selectedLeaves(TRANSFER_TREE, settings, key => this.$t(key))
      this.importSettings = settings
      this.importTree = result.tree
      this.importChecked = result.checked
    },
    convertLegacyData(data) {
      if (isObject(data.settings)) return data.settings
      if (!isObject(data.profiles)) return null
      const profiles = data.profiles
      const profile = profiles[this.currentOrigin()] || profiles.default || Object.values(profiles).find(isObject)
      if (!isObject(profile)) return null
      return {
        appearance: { themePreference: data.global && data.global.themePreference, smartHoj: profile.smartHojConfig },
        problemTools: profile.problemTools,
        editor: profile.editorSettings,
        notifications: profile.notifications,
        discussionDisplay: { quickJump: profile.discussionQuickJump, copyMarkdown: profile.discussionCopyMarkdown },
        practicality: {
          pageRepair: profile.pageRepair,
          difficulty: profile.difficultyConfig,
          ojSpecialFeatures: profile.ojSpecialFeatures
        }
      }
    },
    readFile(file) {
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result)
          if (!isObject(data)) throw new Error('invalid')
          const settings = this.convertLegacyData(data)
          if (!isObject(settings)) throw new Error('invalid')
          this.buildImportTree(settings)
          const version = String(data.version || '')
          this.importVersionWarning = version !== VUE_FRONTEND_VERSION
            ? this.$t('m.Config_VersionMismatch', { imported: version || 'unknown', current: VUE_FRONTEND_VERSION })
            : ''
        } catch (error) {
          myMessage.error(this.$t('m.Config_InvalidJson'))
          this.importSettings = null
          this.importTree = []
          this.importChecked = []
        }
      }
      reader.readAsText(file.raw)
    },
    loadDefaults() {
      const defaults = {
        appearance: { themePreference: LIGHT_THEME, smartHoj: clone(SMART_HOJ_DEFAULT_CONFIG) },
        problemTools: clone(DEFAULT_PROBLEM_TOOLS_CONFIG),
        editor: clone(DEFAULT_EDITOR_SETTINGS),
        notifications: clone(DEFAULT_NOTIFICATION_SETTINGS),
        discussionDisplay: { quickJump: false, copyMarkdown: false },
        practicality: {
          pageRepair: clone(DEFAULT_PAGE_REPAIR_CONFIG),
          difficulty: { mode: DEFAULT_DIFFICULTY_MODE, customLevels: [] },
          ojSpecialFeatures: normalizeOjSpecialFeatures({})
        }
      }
      this.importVersionWarning = ''
      this.buildImportTree(defaults)
      myMessage.info(this.$t('m.Config_DefaultsLoaded'))
    },
    applyImport() {
      if (!this.importSettings || !this.$refs.importTree) return
      const checked = this.$refs.importTree.getCheckedNodes(true).filter(node => node.path)
      const current = this.readCurrentSettings()
      const selectedValues = []
      checked.forEach((node) => {
        const incoming = getPath(this.importSettings, node.path)
        const currentValue = getPath(current, node.path)
        if (incoming === undefined || currentValue === undefined || !compatibleValue(currentValue, incoming)) return
        if (!validIncomingValue(node.path, incoming)) return
        selectedValues.push({ path: node.path, value: incoming })
      })
      selectedValues.forEach(item => setPath(current, item.path, item.value))
      const patch = {}
      const selectedPaths = new Set(selectedValues.map(item => item.path))
      if (Array.from(selectedPaths).some(path => path.startsWith('appearance.smartHoj.'))) patch.smartHojConfig = normalizeSmartHojConfig(current.appearance.smartHoj)
      if (Array.from(selectedPaths).some(path => path.startsWith('problemTools.'))) patch.problemTools = normalizeProblemToolsConfig(current.problemTools)
      if (Array.from(selectedPaths).some(path => path.startsWith('editor.'))) patch.editorSettings = normalizeEditorSettings(current.editor)
      if (Array.from(selectedPaths).some(path => path.startsWith('notifications.'))) patch.notifications = normalizeNotificationSettings(current.notifications)
      if (selectedPaths.has('discussionDisplay.quickJump')) patch.discussionQuickJump = current.discussionDisplay.quickJump
      if (selectedPaths.has('discussionDisplay.copyMarkdown')) patch.discussionCopyMarkdown = current.discussionDisplay.copyMarkdown
      if (Array.from(selectedPaths).some(path => path.startsWith('practicality.pageRepair.'))) patch.pageRepair = normalizePageRepairConfig(current.practicality.pageRepair)
      if (Array.from(selectedPaths).some(path => path.startsWith('practicality.difficulty.'))) {
        try {
          const difficulty = current.practicality.difficulty
          const mode = Number(difficulty.mode)
          if ([1, 2, 3, 4].includes(mode)) patch.difficultyConfig = {
            version: 1,
            mode,
            customLevels: mode === 4 ? normalizeCustomLevels(difficulty.customLevels || []) : []
          }
        } catch (error) { /* Ignore invalid difficulty data; other groups still import. */ }
      }
      if (Array.from(selectedPaths).some(path => path.startsWith('practicality.ojSpecialFeatures.'))) patch.ojSpecialFeatures = normalizeOjSpecialFeatures(current.practicality.ojSpecialFeatures)
      const origin = this.currentOrigin()
      if (Object.keys(patch).length) updateOjProfile(origin, patch)
      if (selectedPaths.has('appearance.themePreference')) setThemePreference(current.appearance.themePreference, origin || undefined)
      if (selectedPaths.has('discussionDisplay.quickJump')) {
        window.dispatchEvent(new CustomEvent('hoj:discussion-quick-jump-changed', { detail: current.discussionDisplay.quickJump }))
      }
      if (selectedPaths.has('discussionDisplay.copyMarkdown')) {
        window.dispatchEvent(new CustomEvent('hoj:discussion-copy-markdown-changed', { detail: current.discussionDisplay.copyMarkdown }))
      }
      const applied = selectedValues.length
      myMessage.success(this.$t('m.Config_ImportComplete', { count: applied }))
      this.visible = false
      if (applied > 0) window.setTimeout(() => window.location.reload(), 650)
    },
    downloadExport() {
      if (!this.$refs.exportTree) return
      const current = this.readCurrentSettings()
      const settings = {}
      this.$refs.exportTree.getCheckedNodes(true).forEach((node) => {
        if (!node.path) return
        setPath(settings, node.path, getPath(current, node.path))
      })
      const data = { format: 'smarthojvue-settings', version: VUE_FRONTEND_VERSION, settings }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      const host = this.currentOrigin()
      let ojName = host || 'default'
      try { ojName = host ? new URL(host).host : 'default' } catch (error) { ojName = host || 'default' }
      ojName = ojName.replace(/[^a-zA-Z0-9.-]+/g, '_')
      anchor.href = url
      anchor.download = `smarthojvue_setting_${ojName}.json`
      anchor.click()
      URL.revokeObjectURL(url)
    }
  }
}
</script>

<style scoped>
.configuration-transfer { display: inline-flex; }
.default-config-button { margin-left: 8px; }
.version-warning { margin: 12px 0; color: #b7791f; font-size: 12px; }
.el-tree { max-height: 420px; overflow: auto; margin-top: 14px; }
</style>
