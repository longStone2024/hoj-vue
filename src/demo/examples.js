export const ELEMENT_MARKDOWN_EXAMPLE = `:::el-alert{title="Welcome" type=success show-icon}
Element components can be authored with **Markdown** directives.
:::

:::el-table{v-bind:data="rows" border stripe}
:::el-table-column{prop=name label=Name width=120}
:::
:::el-table-column{label=Status}
:el-tag[Active]{if="$slot.row.active" type=success} :el-tag[Inactive]{if="!$slot.row.active" type=info}
:::
:::`

export const ELEMENT_MARKDOWN_SCOPE = {
  rows: [
    { name: 'Ada', active: true },
    { name: 'Grace', active: false }
  ]
}
