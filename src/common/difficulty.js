import { PROBLEM_LEVEL } from '@/common/constants'

export const DEFAULT_DIFFICULTY_MODE = 1
export const DIFFICULTY_STORAGE_PREFIX = 'hoj:difficulty-config:'

const CLASSIC_LEVELS = [
  { name: '入门', colorName: '红', color: '#FE4C61' },
  { name: '普及-', colorName: '橙', color: '#F39C11' },
  { name: '普及/提高-', colorName: '黄', color: '#FFC116' },
  { name: '普及+/提高', colorName: '绿', color: '#52C41A' },
  { name: '提高+/省选-', colorName: '蓝', color: '#3498DB' },
  { name: '省选/NOI-', colorName: '紫', color: '#9D3DCF' }
]

const BLUE_LEVELS = Array.from({ length: 10 }, (_, index) => ({
  name: String(index + 1),
  colorName: '蓝',
  color: '#3498DB'
}))

export function getOjDifficultyStorageKey(origin) {
  return `${DIFFICULTY_STORAGE_PREFIX}${encodeURIComponent(origin || 'default')}`
}

function getStoredConfig(origin) {
  try {
    const raw = localStorage.getItem(getOjDifficultyStorageKey(origin))
    if (!raw) return null
    const parsed = JSON.parse(raw)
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
  if (!Array.isArray(levels)) throw new Error('难度列表必须是数组')
  if (levels.length > 20) throw new Error('自定义难度最多支持 20 个等级')
  return levels.map((level, index) => {
    const name = String((level && (level.name || level.label)) || '').trim()
    const color = String((level && (level.color || level.hex || level.colorHex)) || '').trim().toUpperCase()
    if (!name) throw new Error(`第 ${index + 1} 项缺少难度名称`)
    if (!/^#[0-9A-F]{6}$/.test(color)) throw new Error(`第 ${index + 1} 项颜色需使用 #RRGGBB 格式`)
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
    localStorage.setItem(getOjDifficultyStorageKey(ojOrigin), JSON.stringify({ version: 1, ...initial }))
  }
  return initial
}

export function saveDifficultyConfig(origin, config) {
  if (!origin) throw new Error('请先选择 OJ 站点后再保存题目难度配置')
  const mode = Number(config && config.mode)
  if (![1, 2, 3, 4].includes(mode)) throw new Error('未知的难度预设')
  const customLevels = normalizeCustomLevels((config && config.customLevels) || [])
  const value = { version: 1, mode, customLevels }
  localStorage.setItem(getOjDifficultyStorageKey(origin), JSON.stringify(value))
  return value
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
    return { name: level.name, colorName: '', color: level.color }
  })

  return levels.reduce((map, level, index) => {
    map[index] = {
      name: level.name,
      colorName: level.colorName || '',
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
  if (Number(mode) === 2) return CLASSIC_LEVELS.map(level => ({ ...level }))
  if (Number(mode) === 3) return BLUE_LEVELS.map(level => ({ ...level }))
  if (Number(mode) === 4) return normalizeCustomLevels(customLevels || [])
  return Object.keys(PROBLEM_LEVEL).map(key => ({
    name: PROBLEM_LEVEL[key].name['zh-CN'] || PROBLEM_LEVEL[key].name['en-US'],
    colorName: '',
    color: PROBLEM_LEVEL[key].color
  }))
}
