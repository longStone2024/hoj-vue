/**
 * Element UI component safety metadata.
 * Form controls can accept user input and are disabled by default while safety
 * mode is on. Keep this list as the single classification source for rendering.
 */
export const FORM_COMPONENTS = [
  { name: 'el-form', title: '表单' },
  { name: 'el-form-item', title: '表单项' },
  { name: 'el-input', title: '输入框' },
  { name: 'el-input-number', title: '计数器' },
  { name: 'el-autocomplete', title: '自动补全' },
  { name: 'el-select', title: '选择器' },
  { name: 'el-option', title: '选项' },
  { name: 'el-option-group', title: '选项组' },
  { name: 'el-radio', title: '单选框' },
  { name: 'el-radio-group', title: '单选框组' },
  { name: 'el-radio-button', title: '单选按钮' },
  { name: 'el-checkbox', title: '多选框' },
  { name: 'el-checkbox-group', title: '多选框组' },
  { name: 'el-checkbox-button', title: '多选按钮' },
  { name: 'el-switch', title: '开关' },
  { name: 'el-slider', title: '滑块' },
  { name: 'el-rate', title: '评分' },
  { name: 'el-color-picker', title: '颜色选择器' },
  { name: 'el-date-picker', title: '日期选择器' },
  { name: 'el-time-picker', title: '时间选择器' },
  { name: 'el-time-select', title: '时间选择' },
  { name: 'el-cascader', title: '级联选择器' },
  { name: 'el-cascader-panel', title: '级联面板' },
  { name: 'el-upload', title: '上传' },
  { name: 'el-transfer', title: '穿梭框' }
]

const FORM_NAMES = new Set(FORM_COMPONENTS.map(item => item.name))

export function isFormComponent(name) {
  return FORM_NAMES.has(String(name || '').toLowerCase())
}
