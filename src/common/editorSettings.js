import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const EDITOR_SETTINGS_PREFIX = 'hoj:editor-settings:'
export const EDITOR_SETTINGS_EVENT = 'hoj-editor-settings-changed'

export const DEFAULT_EDITOR_SETTINGS = {
  submissionEditor: 'codemirror',
  clipboardEditor: 'codemirror',
  readOnlyEditor: 'highlight',
  markdownEditor: 'mavon',
  elementMarkdownSafeMode: true,
  enableImageUpload: true,
  enableFileUpload: true,
  uploadMode: 'admin',
  uploadGroupId: ''
}

export function getEditorSettingsKey(origin) {
  return `${EDITOR_SETTINGS_PREFIX}${encodeURIComponent(origin || 'default')}`
}

export function normalizeEditorSettings(settings) {
  const source = settings && typeof settings === 'object' ? settings : {}
  return {
    submissionEditor: source.submissionEditor === 'monaco' ? 'monaco' : 'codemirror',
    clipboardEditor: source.clipboardEditor === 'monaco' ? 'monaco' : 'codemirror',
    readOnlyEditor: source.readOnlyEditor === 'monaco' ? 'monaco' : 'highlight',
    markdownEditor: ['vditor', 'element'].includes(source.markdownEditor) ? source.markdownEditor : 'mavon',
    elementMarkdownSafeMode: source.elementMarkdownSafeMode !== false,
    enableImageUpload: source.enableImageUpload !== false,
    enableFileUpload: source.enableFileUpload !== false,
    uploadMode: source.uploadMode === 'group' ? 'group' : 'admin',
    uploadGroupId: String(source.uploadGroupId || '').trim()
  }
}

export function getEditorSettings(origin) {
  try {
    const stored = getOjProfileField(origin, 'editorSettings', null)
    return normalizeEditorSettings(stored || DEFAULT_EDITOR_SETTINGS)
  } catch (error) {
    return normalizeEditorSettings(DEFAULT_EDITOR_SETTINGS)
  }
}

export function saveEditorSettings(origin, settings) {
  if (!origin) throw new Error('m.SelectOjBeforeSavingEditor')
  const normalized = normalizeEditorSettings(settings)
  setOjProfileField(origin, 'editorSettings', normalized)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EDITOR_SETTINGS_EVENT))
  return normalized
}
