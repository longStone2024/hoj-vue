export const SYNTAX_GUIDE = [
  {
    id: 'form', category: 'Form', title: '表单 Form', items: [
      { name: 'el-radio', title: 'Radio 单选框', url: 'https://element.eleme.cn/#/zh-CN/component/radio', snippet: ':::el-radio-group{v-model="form.radio"}\n::el-radio[选项一]{label=1}\n::el-radio[选项二]{label=2}\n:::' },
      { name: 'el-checkbox', title: 'Checkbox 多选框', url: 'https://element.eleme.cn/#/zh-CN/component/checkbox', snippet: ':::el-checkbox-group{v-model="form.checks"}\n::el-checkbox[写作]{label=写作}\n::el-checkbox[编程]{label=编程}\n:::' },
      { name: 'el-input', title: 'Input 输入框', url: 'https://element.eleme.cn/#/zh-CN/component/input', snippet: '::el-input{v-model="form.name" placeholder="请输入姓名" clearable}' },
      { name: 'el-input-number', title: 'InputNumber 计数器', url: 'https://element.eleme.cn/#/zh-CN/component/input-number', snippet: '::el-input-number{v-model="form.count" min=0 max=10}' },
      { name: 'el-select', title: 'Select 选择器', url: 'https://element.eleme.cn/#/zh-CN/component/select', snippet: ':::el-select{v-model="form.city" placeholder="请选择城市"}\n::el-option{label=香港 value=hk}\n::\n::el-option{label=台北 value=tp}\n::\n:::' },
      { name: 'el-cascader', title: 'Cascader 级联选择器', url: 'https://element.eleme.cn/#/zh-CN/component/cascader', snippet: '::el-cascader{v-model="form.region" v-bind:options="regions" clearable}' },
      { name: 'el-switch', title: 'Switch 开关', url: 'https://element.eleme.cn/#/zh-CN/component/switch', snippet: '::el-switch{v-model="form.enabled" active-text=开启 inactive-text=关闭}' },
      { name: 'el-slider', title: 'Slider 滑块', url: 'https://element.eleme.cn/#/zh-CN/component/slider', snippet: '::el-slider{v-model="form.progress" v-bind:max="100"}' },
      { name: 'el-time-picker', title: 'TimePicker 时间选择器', url: 'https://element.eleme.cn/#/zh-CN/component/time-picker', snippet: '::el-time-picker{v-model="form.time" placeholder="选择时间"}' },
      { name: 'el-date-picker', title: 'DatePicker 日期选择器', url: 'https://element.eleme.cn/#/zh-CN/component/date-picker', snippet: '::el-date-picker{v-model="form.date" type=date placeholder="选择日期"}' },
      { name: 'el-date-picker', title: 'DateTimePicker 日期时间选择器', url: 'https://element.eleme.cn/#/zh-CN/component/datetime-picker', snippet: '::el-date-picker{v-model="form.datetime" type=datetime placeholder="选择日期时间"}' },
      { name: 'el-upload', title: 'Upload 上传', url: 'https://element.eleme.cn/#/zh-CN/component/upload', snippet: ':::el-upload{action="#" list-type=text disabled}\n:::el-button{size=small type=primary disabled} 上传示例（演示禁用，避免真实提交）\n:::\n:::' },
      { name: 'el-rate', title: 'Rate 评分', url: 'https://element.eleme.cn/#/zh-CN/component/rate', snippet: '::el-rate{v-model="form.rating" v-bind:max="5" show-text}' },
      { name: 'el-color-picker', title: 'ColorPicker 颜色选择器', url: 'https://element.eleme.cn/#/zh-CN/component/color-picker', snippet: '::el-color-picker{v-model="form.color"}' },
      { name: 'el-transfer', title: 'Transfer 穿梭框', url: 'https://element.eleme.cn/#/zh-CN/component/transfer', snippet: '::el-transfer{v-model="form.transfer" v-bind:data="transferOptions"}' },
      { name: 'el-form', title: 'Form 表单', url: 'https://element.eleme.cn/#/zh-CN/component/form', snippet: ':::el-form{v-bind:model="form" label-width="80px"}\n:::el-form-item{label=姓名}\n::el-input{v-model="form.name"}\n:::\n:::el-form-item{label=启用}\n::el-switch{v-model="form.enabled"}\n:::\n:::' }
    ]
  },
  {
    id: 'data', category: 'Data', title: '数据展示 Data', items: [
      { name: 'el-table', title: 'Table 表格', url: 'https://element.eleme.cn/#/zh-CN/component/table', snippet: ':::el-table{v-bind:data="rows" border stripe}\n:::el-table-column{prop=name label=姓名}\n:::\n:::el-table-column{label=状态}\n:el-tag[启用]{if="$slot.row.active" type=success} :el-tag[停用]{if="!$slot.row.active" type=info}\n:::\n:::' },
      { name: 'el-tag', title: 'Tag 标签', url: 'https://element.eleme.cn/#/zh-CN/component/tag', snippet: ':el-tag[默认]\n:el-tag[成功]{type=success}\n:el-tag[警告]{type=warning effect=dark}' },
      { name: 'el-progress', title: 'Progress 进度条', url: 'https://element.eleme.cn/#/zh-CN/component/progress', snippet: '::el-progress{v-bind:percentage="progress" status=success}' },
      { name: 'el-tree', title: 'Tree 树形控件', url: 'https://element.eleme.cn/#/zh-CN/component/tree', snippet: '::el-tree{v-bind:data="treeData" default-expand-all}' },
      { name: 'el-pagination', title: 'Pagination 分页', url: 'https://element.eleme.cn/#/zh-CN/component/pagination', snippet: '::el-pagination{v-bind:total="120" v-bind:page-size="10" layout="total, prev, pager, next"}' },
      { name: 'el-badge', title: 'Badge 标记', url: 'https://element.eleme.cn/#/zh-CN/component/badge', snippet: ':::el-badge{v-bind:value="12"}\n:::el-button{size=small} 消息\n:::\n:::' },
      { name: 'el-avatar', title: 'Avatar 头像', url: 'https://element.eleme.cn/#/zh-CN/component/avatar', snippet: '::el-avatar{size=40 icon="el-icon-user-solid"}' },
      { name: 'el-skeleton', title: 'Skeleton 骨架屏', url: 'https://element.eleme.cn/#/zh-CN/component/skeleton', snippet: '::el-skeleton{v-bind:rows="3" animated}' },
      { name: 'el-empty', title: 'Empty 空状态', url: 'https://element.eleme.cn/#/zh-CN/component/empty', snippet: '::el-empty{description="暂无数据"}' },
      { name: 'el-link', title: 'Link 链接', url: 'https://element.eleme.cn/#/zh-CN/component/link', snippet: '::el-link[查看 Element UI 文档]{href="https://element.eleme.cn" type=primary target=_blank}' },
      { name: 'el-descriptions', title: 'Descriptions 描述列表', url: 'https://element.eleme.cn/#/zh-CN/component/descriptions', snippet: ':::el-descriptions{title="用户信息" border}\n:::el-descriptions-item{label=姓名}\nAda\n:::\n:::el-descriptions-item{label=城市}\nHong Kong\n:::\n:::' },
      { name: 'el-result', title: 'Result 结果', url: 'https://element.eleme.cn/#/zh-CN/component/result', snippet: '::el-result{icon=success title="操作成功" sub-title="内容已保存"}' },
      { name: 'el-statistic', title: 'Statistic 统计数值', url: 'https://element.eleme.cn/#/zh-CN/component/statistic', snippet: '::el-statistic{title="在线用户" v-bind:value="1280"}' }
    ]
  },
  {
    id: 'notice', category: 'Notice', title: '通知 Notice', items: [
      { name: 'el-alert', title: 'Alert 警告', url: 'https://element.eleme.cn/#/zh-CN/component/alert', snippet: ':::el-alert{title="成功提示" type=success show-icon}\n操作已完成。\n:::' },
      { name: 'el-loading', title: 'Loading 加载（服务 API）', noteKey: 'Editor_ElementMarkdownServiceNote', url: 'https://element.eleme.cn/#/zh-CN/component/loading', snippet: ':::vue-op\n$actions.showLoading = function () {\n  $scope.form.loading = true\n  const instance = $vm.$loading({ lock: false, text: "Loading…" })\n  setTimeout(function () { instance.close(); $scope.form.loading = false }, 900)\n}\n:::\n:::el-card{v-loading="form.loading" style="min-height:80px"}\n:::el-button{on-click="showLoading" type=primary}\n点击体验 Loading 指令与服务\n:::\n:::' },
      { name: 'el-message', title: 'Message 消息提示（服务 API）', noteKey: 'Editor_ElementMarkdownServiceNote', url: 'https://element.eleme.cn/#/zh-CN/component/message', snippet: ':::vue-op\n$actions.showMessage = function () { $vm.$message.success("Element Message preview") }\n:::\n:::el-button{on-click="showMessage"}\n显示 Message\n:::' },
      { name: 'el-message-box', title: 'MessageBox 弹框（服务 API）', noteKey: 'Editor_ElementMarkdownServiceNote', url: 'https://element.eleme.cn/#/zh-CN/component/message-box', snippet: ':::vue-op\n$actions.showMessageBox = function () { $vm.$confirm("This is the MessageBox service preview.", "MessageBox", { type: "info" }).catch(function () {}) }\n:::\n:::el-button{on-click="showMessageBox"}\n打开 MessageBox\n:::' },
      { name: 'el-notification', title: 'Notification 通知（服务 API）', noteKey: 'Editor_ElementMarkdownServiceNote', url: 'https://element.eleme.cn/#/zh-CN/component/notification', snippet: ':::vue-op\n$actions.showNotification = function () { $vm.$notify({ title: "Notification", message: "Element Notification preview", type: "success" }) }\n:::\n:::el-button{on-click="showNotification"}\n显示 Notification\n:::' }
    ]
  },
  {
    id: 'others', category: 'Others', title: '其他 Others', items: [
      { name: 'el-dialog', title: 'Dialog 对话框', url: 'https://element.eleme.cn/#/zh-CN/component/dialog', snippet: ':::el-dialog{v-model:visible="form.dialog" title="对话框" width="420px" append-to-body}\n对话框正文。\n:::' },
      { name: 'el-tooltip', title: 'Tooltip 文字提示', url: 'https://element.eleme.cn/#/zh-CN/component/tooltip', snippet: ':::el-tooltip{content="这里是提示" placement=top}\n:::el-button{size=small} 悬停查看\n:::\n:::' },
      { name: 'el-popover', title: 'Popover 弹出框', url: 'https://element.eleme.cn/#/zh-CN/component/popover', snippet: ':::el-popover{placement=top title="说明" trigger=hover}\n更多信息\n:::slot{name=reference}\n:::el-button{size=small} 悬停查看\n:::\n:::\n:::' },
      { name: 'el-popconfirm', title: 'Popconfirm 气泡确认框', url: 'https://element.eleme.cn/#/zh-CN/component/popconfirm', snippet: ':::vue-op\n$actions.notify = function () { $vm.$message.success("Action completed") }\n:::\n:::el-popconfirm{title="确认继续吗？" on-confirm="notify"}\n:::el-button{type=danger size=small} 删除\n:::\n:::' },
      { name: 'el-card', title: 'Card 卡片', url: 'https://element.eleme.cn/#/zh-CN/component/card', snippet: ':::el-card{shadow=hover}\n卡片正文支持 **Markdown**。\n:::' },
      { name: 'el-carousel', title: 'Carousel 走马灯', url: 'https://element.eleme.cn/#/zh-CN/component/carousel', snippet: ':::el-carousel{height="160px" v-bind:autoplay="false"}\n:::el-carousel-item\n:::el-image{v-bind:src="carouselImages[0]" alt="轮播图片一" style="width:100%;height:160px;object-fit:cover"}\n:::\n:::\n:::el-carousel-item\n:::el-image{v-bind:src="carouselImages[1]" alt="轮播图片二" style="width:100%;height:160px;object-fit:cover"}\n:::\n:::\n:::el-carousel-item\n:::el-image{v-bind:src="carouselImages[2]" alt="轮播图片三" style="width:100%;height:160px;object-fit:cover"}\n:::\n:::\n:::' },
      { name: 'el-collapse', title: 'Collapse 折叠面板', url: 'https://element.eleme.cn/#/zh-CN/component/collapse', snippet: ':::el-collapse{v-model="form.collapse"}\n:::el-collapse-item{title="第一项" name=first}\n面板内容\n:::\n:::' },
      { name: 'el-timeline', title: 'Timeline 时间线', url: 'https://element.eleme.cn/#/zh-CN/component/timeline', snippet: ':::el-timeline\n:::el-timeline-item{timestamp="2026-12-28" placement=top}\n事件内容\n:::\n:::' },
      { name: 'el-divider', title: 'Divider 分割线', url: 'https://element.eleme.cn/#/zh-CN/component/divider', snippet: ':::el-divider{content-position=left}\n章节分隔\n:::' },
      { name: 'el-calendar', title: 'Calendar 日历', url: 'https://element.eleme.cn/#/zh-CN/component/calendar', snippet: '::el-calendar{v-model="form.date"}' },
      { name: 'el-image', title: 'Image 图片', url: 'https://element.eleme.cn/#/zh-CN/component/image', snippet: '::el-image{src="https://dummyimage.com/240x100/edf4ff/409eff.png&text=Element+Markdown" alt="示例图片" style="width:240px"}' },
      { name: 'el-infinite-scroll', title: 'InfiniteScroll 无限滚动（指令）', noteKey: 'Editor_ElementMarkdownDirectiveNote', url: 'https://element.eleme.cn/#/zh-CN/component/infiniteScroll', snippet: ':::vue-op\n$actions.loadMore = function () {\n  $scope.infiniteCounter += 1\n  $scope.moreRows.push("Loaded item " + $scope.infiniteCounter)\n}\n:::\n:::el-card{v-infinite-scroll="loadMore" style="height:120px;overflow:auto"}\n:::el-tag{v-for="row in moreRows"}\n{{ row }}\n:::\n:::' },
      { name: 'el-drawer', title: 'Drawer 抽屉', url: 'https://element.eleme.cn/#/zh-CN/component/drawer', snippet: ':::vue-op\n$scope.form.drawer = false\n$actions.openDrawer = function () { $scope.form.drawer = true }\n$actions.closeDrawer = function () { $scope.form.drawer = false }\n:::\n:::el-button{on-click="openDrawer"}\n打开抽屉\n:::\n:::el-drawer{v-model:visible="form.drawer" title="抽屉" size="320px"}\n抽屉内容\n:::slot{name=footer}\n:::el-button{on-click="closeDrawer"}关闭\n:::\n:::\n:::' }
    ]
  }
]

export const SYNTAX_RULES = `:::el-button{type=primary} 主要按钮\n:::\n\n::el-tag[成功]{type=success}\n\n:::el-card{shadow=never}\n卡片容器内容可继续写 Markdown。\n:::slot{name=header}\n卡片标题\n:::\n:::`
