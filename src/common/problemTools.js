import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const PROBLEM_TOOLS_PROFILE_FIELD = 'problemTools'
export const PROBLEM_TOOLS_SETTINGS_EVENT = 'hoj-problem-tools-settings-changed'

export const DEFAULT_PROBLEM_TOOLS_CONFIG = {
  cphEnabled: false,
  cphPort: 27121,
  realCPHurl: false,
  copyMarkdownEnabled: false,
  allowUnavailableLanguages: false,
  betterThemeLanguageSelect: false,
  betterCfLanguageSelect: false,
  autoSampleJudgeEnabled: false,
  autoSampleJudgeExpansion: 'firstFailed'
}

export function normalizeProblemToolsConfig(config) {
  const source = config && typeof config === 'object' ? config : {}
  const requestedCphPort = Number(source.cphPort)
  const cphPort = Number.isInteger(requestedCphPort) && requestedCphPort >= 1 && requestedCphPort <= 65535
    ? requestedCphPort
    : DEFAULT_PROBLEM_TOOLS_CONFIG.cphPort
  const supportedAutoSampleJudgeExpansions = ['firstFailed', 'always', 'never', 'failed', 'first']
  const autoSampleJudgeExpansion = supportedAutoSampleJudgeExpansions.includes(source.autoSampleJudgeExpansion)
    ? source.autoSampleJudgeExpansion
    : DEFAULT_PROBLEM_TOOLS_CONFIG.autoSampleJudgeExpansion
  return {
    cphEnabled: source.cphEnabled === true,
    cphPort,
    realCPHurl: source.realCPHurl === true,
    copyMarkdownEnabled: source.copyMarkdownEnabled === true,
    allowUnavailableLanguages: source.allowUnavailableLanguages === true,
    betterThemeLanguageSelect: source.betterThemeLanguageSelect === true,
    betterCfLanguageSelect: source.betterCfLanguageSelect === true,
    autoSampleJudgeEnabled: source.autoSampleJudgeEnabled === true,
    autoSampleJudgeExpansion
  }
}

export function getProblemToolsConfig(origin) {
  try {
    return normalizeProblemToolsConfig(getOjProfileField(origin, PROBLEM_TOOLS_PROFILE_FIELD, null))
  } catch (error) {
    return { ...DEFAULT_PROBLEM_TOOLS_CONFIG }
  }
}

export function saveProblemToolsConfig(origin, config) {
  if (!origin) throw new Error('m.SelectOjBeforeSavingProblemTools')
  const normalized = normalizeProblemToolsConfig(config)
  setOjProfileField(origin, PROBLEM_TOOLS_PROFILE_FIELD, normalized)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROBLEM_TOOLS_SETTINGS_EVENT))
  return normalized
}

const HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
  nbsp: '\u00a0'
}

export function decodeExampleText(value) {
  return String(value == null ? '' : value).replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const codePoint = entity[1].toLowerCase() === 'x'
        ? parseInt(entity.slice(2), 16)
        : parseInt(entity.slice(1), 10)
      if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10ffff) return match
      try {
        return String.fromCodePoint(codePoint)
      } catch (error) {
        return match
      }
    }
    return Object.prototype.hasOwnProperty.call(HTML_ENTITIES, entity.toLowerCase())
      ? HTML_ENTITIES[entity.toLowerCase()]
      : match
  })
}

export function normalizeCphTests(examples) {
  if (!Array.isArray(examples)) return []
  return examples
    .filter(example => example && typeof example === 'object')
    .map(example => ({
      input: decodeExampleText(example.input).replace(/^\s+|\s+$/g, ''),
      // Keep leading output whitespace; only trailing line breaks are discarded.
      output: decodeExampleText(example.output).replace(/[\r\n]+$/, '')
    }))
    .filter(example => example.input.length > 0 || example.output.length > 0)
}

export function getCphProblemUrl(problemId, currentUrl, useRealProblemUrl) {
  if (!useRealProblemUrl || !problemId) return currentUrl
  const id = String(problemId)
  const cfMatch = id.match(/^CF-(\d+)(.+)$/i)
  if (cfMatch) return `https://codeforces.com/problemset/problem/${cfMatch[1]}/${cfMatch[2]}`
  const gymMatch = id.match(/^GYM-(\d+)(.+)$/i)
  if (gymMatch) return `https://codeforces.com/gym/${gymMatch[1]}/problem/${gymMatch[2]}`
  return currentUrl
}

function createBatchId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
    const random = Math.random() * 16 | 0
    return (char === 'x' ? random : (random & 0x3 | 0x8)).toString(16)
  })
}

export function buildCphProblemPayload(problem, fallbackProblemId, currentUrl, useRealProblemUrl) {
  if (!problem || typeof problem !== 'object') return null
  const tests = normalizeCphTests(problem.examples)
  if (!tests.length) return null
  const problemId = problem.problemId || problem.displayId || fallbackProblemId || ''
  return {
    name: `HOJ - ${problemId}`,
    url: getCphProblemUrl(problemId, currentUrl, useRealProblemUrl),
    memoryLimit: Number(problem.memoryLimit) || 0,
    timeLimit: Number(problem.timeLimit) || 0,
    group: 'HOJ',
    tests: tests.map((test, index) => ({ ...test, id: index })),
    testType: 'single',
    input: { type: 'stdin' },
    output: { type: 'stdout' },
    languages: { java: { mainClass: 'Main', taskClass: '' } },
    batch: { id: createBatchId(), size: 1 }
  }
}
