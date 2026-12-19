import { PROBLEM_LEVEL } from '@/common/constants'
import i18n from '@/i18n'
import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const DEFAULT_DIFFICULTY_MODE = 1
export const DIFFICULTY_STORAGE_PREFIX = 'hoj:difficulty-config:'

const CLASSIC_LEVELS = [
  { nameKey: 'm.Difficulty_Classic_Entry', colorKey: 'm.Difficulty_ColorRed', color: '#FE4C61' },
  { nameKey: 'm.Difficulty_Classic_ImproveMinus', colorKey: 'm.Difficulty_ColorOrange', color: '#F39C11' },
  { nameKey: 'm.Difficulty_Classic_Improve', colorKey: 'm.Difficulty_ColorYellow', color: '#FFC116' },
  { nameKey: 'm.Difficulty_Classic_ImprovePlus', colorKey: 'm.Difficulty_ColorGreen', color: '#52C41A' },
  { nameKey: 'm.Difficulty_Classic_Provincial', colorKey: 'm.Difficulty_ColorBlue', color: '#3498DB' },
  { nameKey: 'm.Difficulty_Classic_NOI', colorKey: 'm.Difficulty_ColorPurple', color: '#9D3DCF' }
]

const BLUE_LEVELS = Array.from({ length: 10 }, (_, index) => ({
  name: String(index + 1),
  colorKey: 'm.Difficulty_ColorBlue',
  color: '#3498DB'
}))

export function getOjDifficultyStorageKey(origin) {
  return `${DIFFICULTY_STORAGE_PREFIX}${encodeURIComponent(origin || 'default')}`
}

function getStoredConfig(origin) {
  try {
    const parsed = getOjProfileField(origin, 'difficultyConfig', null)
    if (!parsed || ![1, 2, 3, 4].includes(Number(parsed.mode))) return null
    return {
      mode: Number(parsed.mode),
      customLevels: Number(parsed.mode) === 4
        ? normalizeCustomLevels(parsed.customLevels || parsed.levels || [])
        : []
    }
  } catch (error) {
    return null
  }
}

export function normalizeCustomLevels(levels) {
  if (!Array.isArray(levels)) throw new Error('m.Difficulty_Error_Array')
  if (levels.length > 20) throw new Error('m.Difficulty_Error_MaxLevels')
  return levels.map((level, index) => {
    const name = String((level && (level.name || level.label)) || '').trim()
    const color = String((level && (level.color || level.hex || level.colorHex)) || '').trim().toUpperCase()
    if (!name) throw new Error('m.Difficulty_Error_MissingName')
    if (!/^#[0-9A-F]{6}$/.test(color)) throw new Error('m.Difficulty_Error_InvalidColor')
    return {
      name,
      colorName: String((level && level.colorName) || '').trim(),
      color
    }
  })
}

export function getDifficultyConfig(origin) {
  const ojOrigin = origin || localStorage.getItem('hoj:selectedOj') || ''
  const stored = getStoredConfig(ojOrigin)
  if (stored) return stored
  const initial = { mode: DEFAULT_DIFFICULTY_MODE, customLevels: [] }
  if (ojOrigin) {
    setOjProfileField(ojOrigin, 'difficultyConfig', { version: 1, ...initial })
  }
  return initial
}

export function saveDifficultyConfig(origin, config) {
  if (!origin) throw new Error('m.SelectOjBeforeSavingDifficulty')
  const mode = Number(config && config.mode)
  if (![1, 2, 3, 4].includes(mode)) throw new Error('m.Difficulty_Error_UnknownPreset')
  const customLevels = normalizeCustomLevels((config && config.customLevels) || [])
  const value = { version: 1, mode, customLevels }
  setOjProfileField(origin, 'difficultyConfig', value)
  return value
}

function localizedLevelName(level) {
  if (level && level.nameKey) return i18n.t(level.nameKey)
  if (level && level.name && typeof level.name === 'object') {
    return level.name[i18n.locale] || level.name['en-US'] || level.name['zh-CN'] || ''
  }
  return (level && level.name) || ''
}

function localizedColorName(level) {
  if (level && level.colorKey) return i18n.t(level.colorKey)
  return (level && level.colorName) || ''
}

export function getProblemLevelMap(origin) {
  const config = getDifficultyConfig(origin)
  let levels
  if (config.mode === 2) levels = CLASSIC_LEVELS
  else if (config.mode === 3) levels = BLUE_LEVELS
  else if (config.mode === 4) levels = (config.customLevels || []).map(level => ({
    name: String((level && level.name) || ''),
    colorName: String((level && level.colorName) || ''),
    color: /^#[0-9A-F]{6}$/i.test(String((level && level.color) || '')) ? level.color : '#3498DB'
  }))
  else levels = Object.keys(PROBLEM_LEVEL).map(key => {
    const level = PROBLEM_LEVEL[key]
    return { name: localizedLevelName(level), colorName: '', color: level.color }
  })

  return levels.reduce((map, level, index) => {
    map[index] = {
      name: localizedLevelName(level),
      colorName: localizedColorName(level),
      color: level.color
    }
    return map
  }, {})
}

export function getColorRgb(hex) {
  const value = String(hex || '').replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(value)) return ''
  const channels = value.match(/.{2}/g).map(channel => parseInt(channel, 16))
  return `rgb(${channels.join(', ')})`
}

export function getDifficultyPresetLevels(mode, customLevels) {
  if (Number(mode) === 2) return CLASSIC_LEVELS.map(level => ({ ...level, name: localizedLevelName(level), colorName: localizedColorName(level) }))
  if (Number(mode) === 3) return BLUE_LEVELS.map(level => ({ ...level, colorName: localizedColorName(level) }))
  if (Number(mode) === 4) return normalizeCustomLevels(customLevels || [])
  return Object.keys(PROBLEM_LEVEL).map(key => ({
    name: localizedLevelName(PROBLEM_LEVEL[key]),
    colorName: '',
    color: PROBLEM_LEVEL[key].color
  }))
}
