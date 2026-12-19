import SMART_HOJ_THEMES from './smartHojThemes'

const THEME_LENGTH_RULES = {
  CardBlurRadius: ['.el-card::before', 'backdrop-filter', /blur\(([^)]+)\)/i],
  CardRadius: ['div.el-card,.el-tabs--border-card,.glass-card', 'border-radius'],
  CodeBlockRadius: ['.markdown-body pre', 'border-radius'],
  InputAreaRadius: ['input.el-input__inner,input.vxe-input--inner', 'border-radius'],
  ButtonRadius: ['.el-button:not(', 'border-radius'],
  TagRadius: ['.el-tag--plain,.el-tag:not', 'border-radius'],
  TooltipRadius: ['.el-tooltip__popper,.vxe-table--tooltip-wrapper', 'border-radius'],
  JudgeDetailBlockRadius: ['.el-tooltip.test-detail-item', 'border-radius']
}

const THEME_COLOR_RULES = {
  CardBackground: ['el-card::before', 'background'],
  ListBackground: ['.el-pager>.number:not(.active)', 'background'],
  ListBackgroundGreen: ['.el-tag[style*="rgb(230"]', 'background'],
  ListBackgroundHover: ['.el-dropdown-menu__item:hover', 'background'],
  CodeBlockBackground: ['.markdown-body pre', 'background'],
  InputAreaBackground: ['input.el-input__inner', 'background'],
  ButtonBackground: ['.el-button:not(', 'background'],
  ButtonBackgroundHover: ['.el-button--primary.is-plain:hover', 'background'],
  ButtonBackgroundActive: ['.el-button--primary.is-plain', 'background'],
  TooltipBackground: ['.el-tooltip__popper', 'background'],
  TextDark: ['.panel-title', 'color'],
  TextDarkDisabled: ['.btn-prev[disabled]', 'color'],
  TextLight: ['.el-pagination__total', 'color'],
  TextBlue: ['.el-menu--horizontal > * > .el-dropdown-link', 'color'],
  TextLink: ["a[href^='http']", 'color'],
  SelectText: ['::selection', 'background']
}

function toPickerColor(value) {
  const color = String(value || '').trim()
  if (/^#[\da-f]{3,8}$/i.test(color) || /^rgba?\(/i.test(color)) return color
  const firstStop = color.match(/#[\da-f]{3,8}|rgba?\([^)]*\)/i)
  return firstStop ? firstStop[0] : ''
}

export function getSmartHojDefaultLength(key, builtinStyle) {
  const rule = THEME_LENGTH_RULES[key]
  if (!rule) return ''
  const styleKey = `${String(builtinStyle || 'Default').toLowerCase()}Light`
  const theme = SMART_HOJ_THEMES[styleKey] || SMART_HOJ_THEMES.defaultLight
  const [marker, property, valuePattern] = rule
  for (const part of [theme.main, theme.admin, theme.new]) {
    const css = String(part || '')
    const rulePattern = /([^{}]+)\{([^{}]*)\}/g
    let match
    while ((match = rulePattern.exec(css))) {
      const selector = match[1].trim()
      const matchesSelector = key === 'CodeBlockRadius'
        ? selector.split(',').some((item) => item.trim() === marker)
        : selector.includes(marker)
      if (!matchesSelector) continue
      const declaration = match[2].split(';').map((item) => item.trim()).find((item) => item.toLowerCase().startsWith(`${property.toLowerCase()}:`))
      if (!declaration) continue
      const rawValue = declaration.slice(declaration.indexOf(':') + 1).replace(/!important.*$/i, '').trim()
      const value = valuePattern ? valuePattern.exec(rawValue) : [null, rawValue]
      if (!value || !value[1]) continue
      const length = value[1].trim()
      return /^0(?:px|rem|em|%)?$/i.test(length) ? '0px' : length
    }
  }
  return ''
}

export function getSmartHojDefaultBackground(builtinStyle) {
  const styleKey = `${String(builtinStyle || 'Default').toLowerCase()}Light`
  const theme = SMART_HOJ_THEMES[styleKey] || SMART_HOJ_THEMES.defaultLight
  const marker = THEME_COLOR_RULES.CardBackground[0]
  for (const part of [theme.main, theme.admin, theme.new]) {
    const css = String(part || '')
    const rulePattern = /([^{}]+)\{([^{}]*)\}/g
    let match
    while ((match = rulePattern.exec(css))) {
      if (!match[1].includes(marker)) continue
      const declaration = /(?:^|;)\s*background\s*:\s*([^;]+?)(?:\s*!important)?\s*(?:;|$)/i.exec(match[2])
      if (declaration && declaration[1]) return declaration[1].trim()
    }
  }
  return ''
}

export function getSmartHojDefaultColor(key, builtinStyle) {
  const rule = THEME_COLOR_RULES[key]
  if (!rule) return ''
  const styleKey = `${String(builtinStyle || 'Default').toLowerCase()}Light`
  const theme = SMART_HOJ_THEMES[styleKey] || SMART_HOJ_THEMES.defaultLight
  const marker = rule[0]
  const property = rule[1]
  for (const part of [theme.main, theme.admin, theme.new]) {
    const css = String(part || '')
    const rulePattern = /([^{}]+)\{([^{}]*)\}/g
    let match
    while ((match = rulePattern.exec(css))) {
      if (!match[1].includes(marker)) continue
      const declaration = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;!}]+)`, 'i').exec(match[2])
      if (!declaration) continue
      const color = toPickerColor(declaration[1])
      if (color) return color
    }
  }
  return key === 'ListBackgroundGreen' ? '#E6FFDF60' : ''
}
